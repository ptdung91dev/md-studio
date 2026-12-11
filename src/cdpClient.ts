import crypto from 'node:crypto';
import net from 'node:net';

interface PendingCall {
  resolve: (value: unknown) => void;
  reject: (err: Error) => void;
  timer: NodeJS.Timeout;
}

interface EventWaiter {
  resolve: () => void;
  reject: (err: Error) => void;
  timer: NodeJS.Timeout;
}

/**
 * Minimal dependency-free RFC-6455 WebSocket client for localhost Chrome DevTools Protocol.
 */
export class CdpClient {
  private socket: net.Socket | null = null;
  private buffer = Buffer.alloc(0);
  private nextId = 1;
  private pending = new Map<number, PendingCall>();
  private eventWaiters = new Map<string, EventWaiter[]>();
  private fragmentChunks: Buffer[] = [];

  async connect(wsUrl: string): Promise<void> {
    const parsed = new URL(wsUrl);
    const port = Number(parsed.port);
    const host = parsed.hostname;
    const reqPath = `${parsed.pathname}${parsed.search}`;

    await new Promise<void>((resolve, reject) => {
      const socket = net.createConnection({ host, port });
      this.socket = socket;

      const key = crypto.randomBytes(16).toString('base64');
      let upgraded = false;

      const onError = (err: Error) => {
        cleanupPreUpgrade();
        reject(err);
      };
      const onPreUpgradeClose = () => {
        cleanupPreUpgrade();
        reject(new Error('CDP socket closed before WebSocket upgrade completed'));
      };
      const cleanupPreUpgrade = () => {
        socket.off('error', onError);
        socket.off('close', onPreUpgradeClose);
      };
      socket.once('error', onError);
      socket.once('close', onPreUpgradeClose);

      socket.on('connect', () => {
        const headers = [
          `GET ${reqPath} HTTP/1.1`,
          `Host: ${host}:${port}`,
          'Upgrade: websocket',
          'Connection: Upgrade',
          `Sec-WebSocket-Key: ${key}`,
          'Sec-WebSocket-Version: 13',
          '\r\n',
        ].join('\r\n');
        socket.write(headers);
      });

      socket.on('data', (chunk: Buffer) => {
        this.buffer = Buffer.concat([this.buffer, chunk]);
        if (!upgraded) {
          const headerEnd = this.buffer.indexOf('\r\n\r\n');
          if (headerEnd === -1) return;
          const headerText = this.buffer.slice(0, headerEnd).toString('utf8');
          if (!headerText.includes('101')) {
            cleanupPreUpgrade();
            reject(new Error(`WebSocket upgrade failed: ${headerText.split('\r\n')[0]}`));
            socket.destroy();
            return;
          }
          upgraded = true;
          this.buffer = this.buffer.slice(headerEnd + 4);
          cleanupPreUpgrade();
          socket.on('error', (err) => this.rejectAll(err));
          socket.on('close', () => this.rejectAll(new Error('CDP WebSocket closed')));
          resolve();
        }
        this.drainFrames();
      });
    });
  }

  private rejectAll(err: Error): void {
    this.fragmentChunks = [];
    for (const p of this.pending.values()) {
      clearTimeout(p.timer);
      p.reject(err);
    }
    this.pending.clear();

    for (const waiters of this.eventWaiters.values()) {
      for (const w of waiters) {
        clearTimeout(w.timer);
        w.reject(err);
      }
    }
    this.eventWaiters.clear();
  }

  private drainFrames(): void {
    while (this.buffer.length >= 2) {
      const b0 = this.buffer[0];
      const b1 = this.buffer[1];
      const fin = (b0 & 0x80) !== 0;
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (this.buffer.length < offset + 2) return;
        payloadLen = this.buffer.readUInt16BE(offset);
        offset += 2;
      } else if (payloadLen === 127) {
        if (this.buffer.length < offset + 8) return;
        const hi = this.buffer.readUInt32BE(offset);
        const lo = this.buffer.readUInt32BE(offset + 4);
        payloadLen = hi * 0x100000000 + lo;
        offset += 8;
      }

      const maskLen = masked ? 4 : 0;
      if (this.buffer.length < offset + maskLen + payloadLen) return;

      let payload = this.buffer.subarray(offset + maskLen, offset + maskLen + payloadLen);
      if (masked) {
        const mask = this.buffer.subarray(offset, offset + 4);
        payload = Buffer.from(payload);
        for (let i = 0; i < payload.length; i++) {
          payload[i] ^= mask[i % 4];
        }
      }

      this.buffer = this.buffer.subarray(offset + maskLen + payloadLen);

      if (opcode === 0x8) {
        this.close();
        return;
      }
      if (opcode === 0x9) {
        this.sendRawFrame(0x0a, payload);
        continue;
      }
      if (opcode === 0x1) {
        if (fin) {
          this.fragmentChunks = [];
          this.handleMessage(payload.toString('utf8'));
        } else {
          this.fragmentChunks = [Buffer.from(payload)];
        }
      } else if (opcode === 0x0 && this.fragmentChunks.length > 0) {
        this.fragmentChunks.push(Buffer.from(payload));
        if (fin) {
          const full = Buffer.concat(this.fragmentChunks);
          this.fragmentChunks = [];
          this.handleMessage(full.toString('utf8'));
        }
      }
    }
  }

  private handleMessage(raw: string): void {
    let msg: { id?: number; method?: string; result?: unknown; error?: { message?: string } };
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }

    if (typeof msg.id === 'number') {
      const call = this.pending.get(msg.id);
      if (!call) return;
      clearTimeout(call.timer);
      this.pending.delete(msg.id);
      if (msg.error) {
        call.reject(new Error(msg.error.message || 'CDP error'));
      } else {
        call.resolve(msg.result);
      }
      return;
    }

    if (msg.method) {
      const waiters = this.eventWaiters.get(msg.method);
      if (waiters && waiters.length > 0) {
        this.eventWaiters.delete(msg.method);
        for (const w of waiters) {
          clearTimeout(w.timer);
          w.resolve();
        }
      }
    }
  }

  private sendRawFrame(opcode: number, data: Buffer): void {
    if (!this.socket || this.socket.destroyed) {
      throw new Error('CDP socket is not connected');
    }
    const mask = crypto.randomBytes(4);
    const len = data.length;
    let header: Buffer;
    if (len < 126) {
      header = Buffer.alloc(6);
      header[0] = 0x80 | opcode;
      header[1] = 0x80 | len;
      mask.copy(header, 2);
    } else if (len < 65536) {
      header = Buffer.alloc(8);
      header[0] = 0x80 | opcode;
      header[1] = 0x80 | 126;
      header.writeUInt16BE(len, 2);
      mask.copy(header, 4);
    } else {
      header = Buffer.alloc(14);
      header[0] = 0x80 | opcode;
      header[1] = 0x80 | 127;
      header.writeUInt32BE(Math.floor(len / 0x100000000), 2);
      header.writeUInt32BE(len >>> 0, 6);
      mask.copy(header, 10);
    }

    const maskedData = Buffer.from(data);
    for (let i = 0; i < maskedData.length; i++) {
      maskedData[i] ^= mask[i % 4];
    }
    this.socket.write(Buffer.concat([header, maskedData]));
  }

  send<T = unknown>(
    method: string,
    params: Record<string, unknown> = {},
    timeoutMs = 30000
  ): Promise<T> {
    const id = this.nextId++;
    const payload = Buffer.from(JSON.stringify({ id, method, params }), 'utf8');
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP call timed out (${timeoutMs}ms): ${method}`));
      }, timeoutMs);

      this.pending.set(id, {
        resolve: (v) => resolve(v as T),
        reject,
        timer,
      });

      try {
        this.sendRawFrame(0x1, payload);
      } catch (err) {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    });
  }

  waitForEvent(method: string, timeoutMs = 15000): Promise<void> {
    return new Promise((resolve, reject) => {
      const waiter: EventWaiter = {
        resolve,
        reject,
        timer: setTimeout(() => {
          const list = this.eventWaiters.get(method);
          if (list) {
            const next = list.filter((w) => w !== waiter);
            if (next.length > 0) this.eventWaiters.set(method, next);
            else this.eventWaiters.delete(method);
          }
          reject(new Error(`Timed out waiting for CDP event ${method}`));
        }, timeoutMs),
      };
      const list = this.eventWaiters.get(method) ?? [];
      list.push(waiter);
      this.eventWaiters.set(method, list);
    });
  }

  close(): void {
    this.rejectAll(new Error('CDP client closed'));
    this.buffer = Buffer.alloc(0);
    if (this.socket && !this.socket.destroyed) {
      this.socket.destroy();
    }
    this.socket = null;
  }
}
