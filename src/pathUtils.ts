import path from 'node:path';

/**
 * Normalizes a filesystem path for reliable comparison and Map indexing
 * (case-insensitive on Windows so `c:\...` matches `C:\...`).
 */
export function normalizeFsPath(fsPath: string): string {
  const resolved = path.resolve(fsPath);
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

export function isSameFsPath(a?: string | null, b?: string | null): boolean {
  if (!a || !b) return false;
  return normalizeFsPath(a) === normalizeFsPath(b);
}
