import fs from 'node:fs';
import path from 'node:path';

export type FolderScanMode = 'current' | 'flat';

export interface ScannedMarkdownFile {
  name: string;
  relPath: string;
  fsPath: string;
}

export const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  '.next',
  '.vscode',
  'out',
  'dist',
  'build',
  'coverage',
]);

export function resolveFolderScanMode(
  cfgMode?: string,
  savedMode?: string
): FolderScanMode {
  if (savedMode === 'current' || savedMode === 'flat') return savedMode;
  if (cfgMode === 'current' || cfgMode === 'flat') return cfgMode;
  return 'flat';
}

export function isPathInsideDir(parentDir: string, targetPath: string): boolean {
  if (!parentDir || !targetPath) return false;
  const rel = path.relative(path.resolve(parentDir), path.resolve(targetPath));
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

export function scanMarkdownDir(
  rootDir: string,
  options: { mode?: FolderScanMode; limit?: number } = {}
): ScannedMarkdownFile[] {
  const mode: FolderScanMode = options.mode === 'current' ? 'current' : 'flat';
  const limit = options.limit ?? 300;
  const results: ScannedMarkdownFile[] = [];

  function readEntries(dir: string): fs.Dirent[] {
    try {
      return fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return [];
    }
  }

  function walk(dir: string): void {
    if (results.length >= limit) return;
    const entries = readEntries(dir);
    for (const entry of entries) {
      if (results.length >= limit) break;
      if (entry.isDirectory()) {
        if (mode === 'current') continue;
        if (entry.name.startsWith('.') || IGNORED_DIRS.has(entry.name)) continue;
        walk(path.join(dir, entry.name));
      } else if (entry.isFile() && /\.(md|markdown)$/i.test(entry.name)) {
        const fullPath = path.join(dir, entry.name);
        const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');
        results.push({ name: entry.name, relPath, fsPath: fullPath });
      }
    }
  }

  walk(rootDir);
  results.sort((a, b) => a.relPath.localeCompare(b.relPath));
  return results;
}
