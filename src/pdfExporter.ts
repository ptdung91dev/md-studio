import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CdpClient } from './cdpClient';
import { extractDestinationPageMap } from './pdfTocParser';
import { buildPrintHtml, type PaperFormat } from './printHtml';

export type { PaperFormat };

export type PageNumberPosition =
  | 'footer-right'
  | 'footer-center'
  | 'footer-left'
  | 'header-right'
  | 'header-left';

export interface PdfHeaderFooterSettings {
  showHeader?: boolean;
  headerLeft?: string;
  headerRight?: string;
  showFooter?: boolean;
  footerLeft?: string;
  footerRight?: string;
  showPageNumber?: boolean;
  pageNumberPosition?: PageNumberPosition;
  pageNumberFormat?: string;
}

export interface PdfExportConfig extends PdfHeaderFooterSettings {
  theme: 'light' | 'dark';
  pageFormat: PaperFormat;
  marginMm: number;
  includeToc: boolean;
  openPdfAfterExport: boolean;
  browserExecutablePath: string;
}

export interface ExportPdfParams {
  extensionPath: string;
  markdown: string;
  title: string;
  sourceFilePath?: string;
  outputPdfPath: string;
  theme: 'light' | 'dark';
  pageFormat: PaperFormat;
  marginMm: number;
  browserExecutablePath?: string;
  lang?: 'en' | 'ja' | 'vi';
  includeToc?: boolean;
  headerFooter?: PdfHeaderFooterSettings;
}

const PAPER_SIZES_INCHES: Record<PaperFormat, { width: number; height: number }> = {
  A4: { width: 8.27, height: 11.69 },
  Letter: { width: 8.5, height: 11.0 },
  Legal: { width: 8.5, height: 14.0 },
};

function escapeHeaderText(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderCustomHeaderSlot(
  rawTemplate: string | undefined,
  ctx: { title: string; filename: string; date: string }
): string {
  if (!rawTemplate) return '';
  const expanded = String(rawTemplate)
    .replace(/\{title\}/gi, ctx.title)
    .replace(/\{filename\}/gi, ctx.filename)
    .replace(/\{date\}/gi, ctx.date);
  return escapeHeaderText(expanded.trim());
}

function renderPageNumberHtml(rawFormat: string | undefined): string {
  const fmt = (rawFormat && rawFormat.trim()) ? rawFormat.trim() : '{page} / {total}';
  return escapeHeaderText(fmt)
    .replace(/\{page\}/gi, '<span class="pageNumber"></span>')
    .replace(/\{total\}/gi, '<span class="totalPages"></span>');
}

export function buildHeaderFooterTemplates(opts: {
  title: string;
  sourceFilePath?: string;
  marginMm: number;
  settings?: PdfHeaderFooterSettings;
  dateStr?: string;
}): {
  displayHeaderFooter: boolean;
  hasHeader: boolean;
  hasFooter: boolean;
  headerTemplate: string;
  footerTemplate: string;
} {
  const s = opts.settings || {};
  const showHeader = s.showHeader !== false;
  const showFooter = s.showFooter !== false;
  const showPageNumber = s.showPageNumber !== false;
  const position: PageNumberPosition = s.pageNumberPosition || 'footer-right';
  const date = opts.dateStr || new Date().toISOString().slice(0, 10);
  const filename = opts.sourceFilePath ? path.basename(opts.sourceFilePath) : opts.title;
  const ctx = { title: opts.title, filename, date };

  const pageNumHtml = showPageNumber ? renderPageNumberHtml(s.pageNumberFormat) : '';

  let headerLeft = showHeader
    ? renderCustomHeaderSlot(s.headerLeft !== undefined ? s.headerLeft : '{title}', ctx)
    : '';
  let headerRight = showHeader
    ? renderCustomHeaderSlot(s.headerRight !== undefined ? s.headerRight : 'MD Studio', ctx)
    : '';

  if (showHeader && pageNumHtml) {
    if (position === 'header-left') {
      headerLeft = [pageNumHtml, headerLeft].filter(Boolean).join(' · ');
    } else if (position === 'header-right') {
      headerRight = [headerRight, pageNumHtml].filter(Boolean).join(' · ');
    }
  }

  let footerLeft = showFooter ? renderCustomHeaderSlot(s.footerLeft, ctx) : '';
  let footerCenter = '';
  let footerRight = showFooter ? renderCustomHeaderSlot(s.footerRight, ctx) : '';

  if (showFooter && pageNumHtml) {
    if (position === 'footer-left') {
      footerLeft = [pageNumHtml, footerLeft].filter(Boolean).join(' · ');
    } else if (position === 'footer-center') {
      footerCenter = pageNumHtml;
    } else if (position === 'footer-right') {
      footerRight = [footerRight, pageNumHtml].filter(Boolean).join(' · ');
    }
  }

  const hasHeader = showHeader && Boolean(headerLeft || headerRight);
  const hasFooter = showFooter && Boolean(footerLeft || footerCenter || footerRight);
  const padMm = Math.max(4, Number.isFinite(opts.marginMm) ? opts.marginMm : 14);
  const color = '#475569';
  const wrapStyle = `width:100%;font-size:8.5px;font-family:Segoe UI,Arial,sans-serif;color:${color};padding:0 ${padMm}mm;display:flex;align-items:center;gap:8px;`;

  const headerTemplate = hasHeader
    ? `<div style="${wrapStyle}"><span style="flex:1 1 0;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${headerLeft}</span><span style="flex:1 1 0;min-width:0;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${headerRight}</span></div>`
    : '<span></span>';

  const footerTemplate = hasFooter
    ? `<div style="${wrapStyle}"><span style="flex:1 1 0;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${footerLeft}</span>${footerCenter ? `<span style="flex:0 0 auto;text-align:center;">${footerCenter}</span>` : ''}<span style="flex:1 1 0;min-width:0;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${footerRight}</span></div>`
    : '<span></span>';

  return {
    displayHeaderFooter: hasHeader || hasFooter,
    hasHeader,
    hasFooter,
    headerTemplate,
    footerTemplate,
  };
}

export function findBrowserExecutable(customPath?: string): string | null {
  if (customPath && customPath.trim() && fs.existsSync(customPath.trim())) {
    return customPath.trim();
  }

  const candidates: string[] = [];
  if (process.platform === 'win32') {
    const pf86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    const pf = process.env['ProgramFiles'] || 'C:\\Program Files';
    const local = process.env['LOCALAPPDATA'] || '';
    candidates.push(
      path.join(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      ...(local
        ? [
            path.join(local, 'Google', 'Chrome', 'Application', 'chrome.exe'),
            path.join(local, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
          ]
        : [])
    );
  } else if (process.platform === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium'
    );
  } else {
    candidates.push(
      '/usr/bin/google-chrome',
      '/usr/bin/microsoft-edge',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium'
    );
  }

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function httpGetJson<T>(url: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      if (res.statusCode && (res.statusCode < 200 || res.statusCode >= 300)) {
        res.resume();
        reject(new Error(`HTTP ${res.statusCode} from ${url}`));
        return;
      }
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('error', reject);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body) as T);
        } catch (err) {
          reject(err);
        }
      });
    });
    req.setTimeout(3000, () => {
      req.destroy(new Error(`HTTP timeout for ${url}`));
    });
    req.on('error', reject);
  });
}

function waitForDevToolsPort(proc: ChildProcess, timeoutMs = 10000): Promise<number> {
  return new Promise((resolve, reject) => {
    let stderrBuf = '';
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`Browser DevTools did not start in time. stderr=${stderrBuf}`));
    }, timeoutMs);

    const onData = (chunk: Buffer) => {
      stderrBuf += chunk.toString('utf8');
      const m = stderrBuf.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//);
      if (m) {
        cleanup();
        resolve(Number(m[1]));
      }
    };

    const onExit = (code: number | null) => {
      cleanup();
      reject(new Error(`Browser exited prematurely with code ${code}. stderr=${stderrBuf}`));
    };

    const onError = (err: Error) => {
      cleanup();
      reject(new Error(`Failed to launch browser: ${err.message}`));
    };

    const cleanup = () => {
      clearTimeout(timer);
      proc.stderr?.off('data', onData);
      proc.off('exit', onExit);
      proc.off('error', onError);
    };

    proc.stderr?.on('data', onData);
    proc.on('exit', onExit);
    proc.on('error', onError);
  });
}

async function getPageWebSocketUrl(port: number): Promise<string> {
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline) {
    try {
      const targets = await httpGetJson<Array<{ type: string; webSocketDebuggerUrl?: string }>>(
        `http://127.0.0.1:${port}/json/list`
      );
      const pageTarget = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (pageTarget?.webSocketDebuggerUrl) {
        return pageTarget.webSocketDebuggerUrl;
      }
    } catch {
      // DevTools HTTP endpoint may still be binding; retry until deadline
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('Could not find Chrome/Edge DevTools page target.');
}

export async function exportMarkdownToPdf(params: ExportPdfParams): Promise<void> {
  const browserPath = findBrowserExecutable(params.browserExecutablePath);
  const isJa = params.lang === 'ja';
  const isVi = params.lang === 'vi';
  if (!browserPath) {
    throw new Error(
      isVi
        ? 'Không tìm thấy Microsoft Edge hoặc Google Chrome. Hãy cài Edge/Chrome hoặc cấu hình mdStudio.browserExecutablePath.'
        : isJa
          ? 'Microsoft Edge または Google Chrome が見つかりません。Edge/Chrome をインストールするか mdStudio.browserExecutablePath を設定してください。'
          : 'Microsoft Edge or Google Chrome was not found. Install Edge/Chrome or configure mdStudio.browserExecutablePath.'
    );
  }

  const marginIn = Math.max(0, params.marginMm) / 25.4;
  const hf = buildHeaderFooterTemplates({
    title: params.title,
    sourceFilePath: params.sourceFilePath,
    marginMm: params.marginMm,
    settings: params.headerFooter,
  });
  const marginTopIn = hf.hasHeader ? Math.max(marginIn, 0.45) : marginIn;
  const marginBottomIn = hf.hasFooter ? Math.max(marginIn, 0.45) : marginIn;

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'md-studio-pdf-'));
  const tmpHtmlPath = path.join(tmpRoot, 'document.html');
  const tmpProfileDir = path.join(tmpRoot, 'profile');
  fs.mkdirSync(tmpProfileDir, { recursive: true });

  const html = buildPrintHtml({
    extensionPath: params.extensionPath,
    markdown: params.markdown,
    title: params.title,
    sourceFilePath: params.sourceFilePath,
    theme: params.theme,
    pageFormat: params.pageFormat,
    marginMm: params.marginMm,
    topMarginMm: marginTopIn * 25.4,
    bottomMarginMm: marginBottomIn * 25.4,
    autoPrintDialog: false,
    lang: params.lang,
    includeToc: params.includeToc,
  });
  fs.writeFileSync(tmpHtmlPath, html, 'utf8');

  let proc: ChildProcess | null = null;
  const cdp = new CdpClient();

  try {
    proc = spawn(
      browserPath,
      [
        '--headless=new',
        '--remote-debugging-port=0',
        `--user-data-dir=${tmpProfileDir}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-gpu',
        '--allow-file-access-from-files',
        'about:blank',
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] }
    );

    const port = await waitForDevToolsPort(proc);
    const pageWsUrl = await getPageWebSocketUrl(port);
    await cdp.connect(pageWsUrl);

    await cdp.send('Page.enable');
    const loadPromise = cdp.waitForEvent('Page.loadEventFired', 20000);
    await cdp.send('Page.navigate', { url: pathToFileURL(tmpHtmlPath).href });
    await loadPromise;

    await cdp.send('Runtime.evaluate', {
      expression: 'window.__MD_PDF_READY__',
      awaitPromise: true,
      returnByValue: true,
    });

    const paper = PAPER_SIZES_INCHES[params.pageFormat] || PAPER_SIZES_INCHES.A4;

    const printOptions = {
      printBackground: true,
      paperWidth: paper.width,
      paperHeight: paper.height,
      marginTop: marginTopIn,
      marginBottom: marginBottomIn,
      marginLeft: marginIn,
      marginRight: marginIn,
      preferCSSPageSize: false,
      generateDocumentOutline: true,
      displayHeaderFooter: hf.displayHeaderFooter,
      headerTemplate: hf.headerTemplate,
      footerTemplate: hf.footerTemplate,
    };

    const pass1Res = await cdp.send<{ data: string }>('Page.printToPDF', printOptions);
    let finalPdfBuffer = Buffer.from(pass1Res.data, 'base64');

    // Pass 2: Extract real page numbers for every heading destination and stamp them onto Page 1 TOC
    if (params.includeToc !== false) {
      const { destToPage } = extractDestinationPageMap(finalPdfBuffer);
      if (destToPage.size > 0) {
        const pageMapJson = JSON.stringify(Object.fromEntries(destToPage));
        const updatedCountRes = await cdp.send<{ result?: { value?: number } }>('Runtime.evaluate', {
          expression: `(() => {
            const map = ${pageMapJson};
            let updated = 0;
            document.querySelectorAll('.pdf-toc-page[data-target-id]').forEach((el) => {
              const id = el.dataset.targetId || '';
              const p = map[id] ?? map[encodeURIComponent(id)];
              if (p) {
                el.textContent = String(p);
                updated++;
              }
            });
            return updated;
          })()`,
          returnByValue: true,
        });
        if ((updatedCountRes?.result?.value || 0) > 0) {
          const pass2Res = await cdp.send<{ data: string }>('Page.printToPDF', printOptions);
          finalPdfBuffer = Buffer.from(pass2Res.data, 'base64');
        }
      }
    }

    fs.mkdirSync(path.dirname(params.outputPdfPath), { recursive: true });
    try {
      fs.writeFileSync(params.outputPdfPath, finalPdfBuffer);
    } catch (writeErr) {
      const code = (writeErr as NodeJS.ErrnoException)?.code;
      if (code === 'EBUSY' || code === 'EPERM' || code === 'EACCES') {
        throw new Error(
          isVi
            ? `Không ghi được file PDF (${params.outputPdfPath}) — hãy đóng file PDF nếu đang mở trong ứng dụng khác.`
            : isJa
              ? `PDF ファイル (${params.outputPdfPath}) に書き込めません — 他のアプリで開いている場合は閉じてください。`
              : `Cannot write PDF file (${params.outputPdfPath}) — please close it if it is open in another application.`
        );
      }
      throw writeErr;
    }
  } finally {
    cdp.close();
    if (proc && proc.exitCode === null && proc.signalCode === null && !proc.killed) {
      const exited = new Promise<void>((resolve) => proc!.once('exit', () => resolve()));
      proc.kill();
      await Promise.race([exited, new Promise<void>((resolve) => setTimeout(resolve, 400))]);
    }
    try {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    } catch {
      // Windows may briefly hold profile locks right after process exit
    }
  }
}
