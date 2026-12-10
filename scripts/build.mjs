import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const watch = process.argv.includes('--watch');

function copyVendorFiles() {
  const vendorDir = path.join(root, 'media', 'vendor');
  fs.mkdirSync(vendorDir, { recursive: true });

  const copies = [
    [path.join(root, 'node_modules', 'marked', 'marked.min.js'), path.join(vendorDir, 'marked.min.js')],
    [path.join(root, 'node_modules', 'mermaid', 'dist', 'mermaid.min.js'), path.join(vendorDir, 'mermaid.min.js')],
  ];

  for (const [src, dest] of copies) {
    if (!fs.existsSync(src)) {
      throw new Error(`Missing vendor file: ${src}`);
    }
    fs.copyFileSync(src, dest);
  }
  console.log('[build] Copied marked.min.js and mermaid.min.js to media/vendor/');
}

copyVendorFiles();

const tscBin = path.join(root, 'node_modules', 'typescript', 'bin', 'tsc');
const args = watch ? [tscBin, '-p', root, '--watch'] : [tscBin, '-p', root];

execFileSync(process.execPath, args, { stdio: 'inherit' });
console.log('[build] TypeScript compilation finished cleanly.');
