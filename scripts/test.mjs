import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

// 1. Syntax check webview JS & verify command icon assets
execFileSync(process.execPath, ['--check', path.join(root, 'media', 'studio.js')], { stdio: 'inherit' });
const pkgJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
for (const cmd of pkgJson.contributes?.commands || []) {
  if (cmd.icon && typeof cmd.icon === 'object') {
    assert.ok(fs.existsSync(path.join(root, cmd.icon.light)), `Missing light icon: ${cmd.icon.light}`);
    assert.ok(fs.existsSync(path.join(root, cmd.icon.dark)), `Missing dark icon: ${cmd.icon.dark}`);
  }
}
console.log('[test] media/studio.js syntax & package.json icon checks passed');

// 2. Verify compiled modules & path normalization utilities
const outPdfExporter = path.join(root, 'out', 'pdfExporter.js');
const outPrintHtml = path.join(root, 'out', 'printHtml.js');
const outPathUtils = path.join(root, 'out', 'pathUtils.js');
const outPdfTocParser = path.join(root, 'out', 'pdfTocParser.js');
const outHostI18n = path.join(root, 'out', 'hostI18n.js');
const outMarkdownScanner = path.join(root, 'out', 'markdownScanner.js');
assert.ok(fs.existsSync(outPdfExporter), 'Missing out/pdfExporter.js');
assert.ok(fs.existsSync(outPrintHtml), 'Missing out/printHtml.js');
assert.ok(fs.existsSync(outPathUtils), 'Missing out/pathUtils.js');
assert.ok(fs.existsSync(outPdfTocParser), 'Missing out/pdfTocParser.js');
assert.ok(fs.existsSync(outHostI18n), 'Missing out/hostI18n.js');
assert.ok(fs.existsSync(outMarkdownScanner), 'Missing out/markdownScanner.js');
const { exportMarkdownToPdf, findBrowserExecutable, buildHeaderFooterTemplates } = require(outPdfExporter);
const { buildPrintHtml } = require(outPrintHtml);
const { isSameFsPath, normalizeFsPath } = require(outPathUtils);
const { extractDestinationPageMap } = require(outPdfTocParser);
const { getHostStrings, resolveActiveLang } = require(outHostI18n);
const { scanMarkdownDir, resolveFolderScanMode, isPathInsideDir } = require(outMarkdownScanner);

assert.equal(resolveActiveLang('vi-VN', 'auto'), 'vi');
assert.equal(resolveActiveLang('ja-JP', 'auto'), 'ja');
assert.equal(resolveActiveLang('en-US', 'vi'), 'vi');
assert.ok(getHostStrings('vi').pdfExported('a.pdf').includes('Đã xuất PDF'));
console.log('[test] hostI18n (en/ja/vi) checks passed');

// 2a. markdownScanner unit checks (current folder vs flat all)
assert.equal(resolveFolderScanMode('current', undefined), 'current');
assert.equal(resolveFolderScanMode('flat', 'current'), 'current');
assert.equal(resolveFolderScanMode(undefined, undefined), 'flat');
const scanTmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'md-studio-scan-'));
try {
  fs.writeFileSync(path.join(scanTmpDir, 'README.md'), '# Root', 'utf8');
  fs.writeFileSync(path.join(scanTmpDir, 'notes.markdown'), '# Notes', 'utf8');
  fs.writeFileSync(path.join(scanTmpDir, 'ignore.txt'), 'not md', 'utf8');
  fs.mkdirSync(path.join(scanTmpDir, 'docs', 'deep'), { recursive: true });
  fs.writeFileSync(path.join(scanTmpDir, 'docs', 'guide.md'), '# Guide', 'utf8');
  fs.writeFileSync(path.join(scanTmpDir, 'docs', 'deep', 'nested.md'), '# Nested', 'utf8');
  fs.mkdirSync(path.join(scanTmpDir, 'node_modules', 'pkg'), { recursive: true });
  fs.writeFileSync(path.join(scanTmpDir, 'node_modules', 'pkg', 'README.md'), '# Ignored', 'utf8');
  fs.mkdirSync(path.join(scanTmpDir, '.hidden'), { recursive: true });
  fs.writeFileSync(path.join(scanTmpDir, '.hidden', 'secret.md'), '# Hidden', 'utf8');

  const currentFiles = scanMarkdownDir(scanTmpDir, { mode: 'current' });
  assert.deepEqual(
    currentFiles.map((f) => f.relPath),
    ['notes.markdown', 'README.md']
  );

  const flatFiles = scanMarkdownDir(scanTmpDir, { mode: 'flat' });
  assert.deepEqual(
    flatFiles.map((f) => f.relPath),
    ['docs/deep/nested.md', 'docs/guide.md', 'notes.markdown', 'README.md']
  );

  assert.equal(isPathInsideDir(scanTmpDir, path.join(scanTmpDir, 'docs', 'guide.md')), true);
  assert.equal(isPathInsideDir(scanTmpDir, path.join(os.tmpdir(), 'outside.md')), false);
  console.log('[test] markdownScanner (current vs flat) unit checks passed');
} finally {
  fs.rmSync(scanTmpDir, { recursive: true, force: true });
}

if (process.platform === 'win32') {
  assert.equal(isSameFsPath('C:\\Apps\\Foo.md', 'c:\\apps\\foo.md'), true);
  assert.equal(normalizeFsPath('C:\\Apps\\Foo.md'), normalizeFsPath('c:\\Apps\\foo.md'));
}
assert.equal(isSameFsPath('', 'c:\\Apps\\Foo.md'), false);
console.log('[test] pathUtils unit checks passed');

// 2b. Header / Footer / Page Number template builder unit checks
const hfDefault = buildHeaderFooterTemplates({
  title: 'Architecture <v1>.md',
  sourceFilePath: 'C:\\docs\\arch.md',
  marginMm: 14,
  dateStr: '2026-12-11',
});
assert.equal(hfDefault.displayHeaderFooter, true);
assert.equal(hfDefault.hasHeader, true);
assert.equal(hfDefault.hasFooter, true);
assert.ok(hfDefault.headerTemplate.includes('Architecture &lt;v1&gt;.md'), 'Header should escape HTML special chars');
assert.ok(hfDefault.footerTemplate.includes('<span class="pageNumber"></span> / <span class="totalPages"></span>'));

const hfHeaderOffFooterCenter = buildHeaderFooterTemplates({
  title: 'Spec.md',
  marginMm: 20,
  settings: {
    showHeader: false,
    showFooter: true,
    footerLeft: 'Confidential {date}',
    showPageNumber: true,
    pageNumberPosition: 'footer-center',
    pageNumberFormat: 'Page {page}',
  },
  dateStr: '2026-12-11',
});
assert.equal(hfHeaderOffFooterCenter.hasHeader, false);
assert.equal(hfHeaderOffFooterCenter.hasFooter, true);
assert.equal(hfHeaderOffFooterCenter.headerTemplate, '<span></span>');
assert.ok(hfHeaderOffFooterCenter.footerTemplate.includes('Confidential 2026-12-11'));
assert.ok(hfHeaderOffFooterCenter.footerTemplate.includes('Page <span class="pageNumber"></span>'));

const hfAllOff = buildHeaderFooterTemplates({
  title: 'Spec.md',
  marginMm: 14,
  settings: { showHeader: false, showFooter: false, showPageNumber: false },
});
assert.equal(hfAllOff.displayHeaderFooter, false);
assert.equal(hfAllOff.hasHeader, false);
assert.equal(hfAllOff.hasFooter, false);
console.log('[test] header/footer/pageNumber unit checks passed');

const browser = findBrowserExecutable();
assert.ok(browser, 'Expected Edge or Chrome executable for E2E PDF test');
console.log(`[test] Using headless browser: ${browser}`);

// 3. E2E PDF & HTML export test (Light + Dark, Page 1 clickable TOC, A4 optimization, wide/tall Mermaid diagrams)
const sampleMd = `# 1. Kiến trúc hệ thống — A4 PDF & Mục lục

> [!TIP]
> Tài liệu kiểm thử trang 1 Mục lục tự động trỏ đúng trang và tối ưu sơ đồ Mermaid trên khổ A4.

## 1.1 Sơ đồ luồng xử lý ngang (Wide Flowchart)

\`\`\`mermaid
flowchart LR
    A["Client Web / VS Code"] --> B["API Gateway & Auth"]
    B --> C["Validation Layer"]
    C --> D["Business Rules Engine"]
    D --> E["PostgreSQL / Prisma"]
    E --> F["PDF Renderer (CDP)"]
    F --> G["Output A4 Document"]
\`\`\`

| Hạng mục | Tiêu chí A4 | Trạng thái | Đường dẫn dài để kiểm tra tự xuống dòng |
| :--- | :--- | :--- | :--- |
| Mục lục trang đầu | Click nhảy đúng trang, giữ nguyên bố cục | OK | https://example.com/very/long/api/endpoint/documentation/path/that/must/wrap/cleanly/on/a4 |
| Bảng biểu nhiều cột | Tự co giãn và lặp lại header | OK | module/container_manager/purchase_history/consumption_tax_rate_handler |

## 2. Quy trình tuần tự dọc (Tall Sequence Diagram)

\`\`\`mermaid
sequenceDiagram
    participant U as User
    participant V as VS Code Extension
    participant H as Print HTML Builder
    participant E as Headless Edge (CDP)
    participant P as PDF TOC Parser
    U->>V: Export PDF (A4)
    V->>H: Build offline HTML + Page 1 TOC
    H-->>V: Document + maxDiagram bounds
    V->>E: Navigate & render Mermaid SVGs
    E->>E: Pass 1 Page.printToPDF
    E-->>P: Pass 1 PDF bytes
    P-->>V: Heading -> Exact Page Map
    V->>E: Stamp Page numbers onto TOC
    E->>E: Pass 2 Page.printToPDF
    E-->>U: Final Clickable A4 PDF
\`\`\`

## 3. Đoạn mã dài kiểm tra xuống dòng A4 (Code Wrapping)

\`\`\`ts
export const LONG_CONFIG_SAMPLE = { endpoint: "https://internal.service.local/api/v2/containers/purchase-history/create-with-consumption-tax-and-audit-trail", note: "Long single line code must wrap cleanly inside A4 printable bounds without clipping" };
\`\`\`
`;

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'md-studio-test-'));
const outPdfLight = path.join(tmpDir, 'sample-light.pdf');
const outPdfDark = path.join(tmpDir, 'sample-dark.pdf');

try {
  const html = buildPrintHtml({
    extensionPath: root,
    markdown: sampleMd,
    title: 'sample-test.md',
    theme: 'dark',
    pageFormat: 'A4',
    marginMm: 14,
    lang: 'en',
    includeToc: true,
  });
  assert.ok(html.includes('data-theme="dark"'), 'Print HTML missing dark theme attribute');
  assert.ok(html.includes('id="pdfTocSection"'), 'Print HTML missing Page 1 TOC section');
  assert.ok(html.includes('window.__MD_PDF_READY__'), 'Print HTML missing render readiness marker');
  const htmlVi = buildPrintHtml({
    extensionPath: root,
    markdown: sampleMd,
    title: 'sample-test.md',
    theme: 'light',
    pageFormat: 'A4',
    marginMm: 14,
    lang: 'vi',
    includeToc: true,
  });
  assert.ok(htmlVi.includes('lang="vi"') && htmlVi.includes('Mục lục'), 'Vietnamese Print HTML missing Mục lục');
  console.log(`[test] Print HTML generation passed (${html.length.toLocaleString()} chars)`);

  await exportMarkdownToPdf({
    extensionPath: root,
    markdown: sampleMd,
    title: 'sample-test.md',
    outputPdfPath: outPdfLight,
    theme: 'light',
    pageFormat: 'A4',
    marginMm: 14,
    lang: 'en',
    includeToc: true,
  });
  const bufLight = fs.readFileSync(outPdfLight);
  assert.ok(bufLight.length > 10000, `Light PDF unexpectedly small: ${bufLight.length} bytes`);
  assert.equal(bufLight.subarray(0, 5).toString('ascii'), '%PDF-', 'Light output is not valid PDF');

  const tocParsedLight = extractDestinationPageMap(bufLight);
  console.log('[test] Light PDF TOC pages:', Object.fromEntries(tocParsedLight.destToPage));
  assert.ok(tocParsedLight.totalPages >= 3, `Expected >= 3 pages with TOC + content, got ${tocParsedLight.totalPages}`);
  assert.ok(tocParsedLight.destToPage.size >= 4, `Expected >= 4 heading destinations, got ${tocParsedLight.destToPage.size}`);
  const firstHeadingPage = tocParsedLight.destToPage.get('1-kien-truc-he-thong-a4-pdf-muc-luc');
  assert.equal(firstHeadingPage, 2, `Expected first heading on page 2 (right after Page 1 TOC), got ${firstHeadingPage}`);

  const pdfLatin1 = bufLight.toString('latin1');
  assert.ok(pdfLatin1.includes('/Subtype /Link'), 'Expected clickable /Link annotations in PDF');
  assert.ok(pdfLatin1.includes('/Outlines'), 'Expected PDF /Outlines bookmarks');
  console.log(`[test] Light PDF export succeeded (${bufLight.length.toLocaleString()} bytes, ${tocParsedLight.totalPages} pages, ${tocParsedLight.destToPage.size} clickable TOC links)`);

  await exportMarkdownToPdf({
    extensionPath: root,
    markdown: sampleMd,
    title: 'sample-test.md',
    outputPdfPath: outPdfDark,
    theme: 'dark',
    pageFormat: 'A4',
    marginMm: 14,
    lang: 'ja',
    includeToc: true,
  });
  const bufDark = fs.readFileSync(outPdfDark);
  assert.ok(bufDark.length > 10000, `Dark PDF unexpectedly small: ${bufDark.length} bytes`);
  assert.equal(bufDark.subarray(0, 5).toString('ascii'), '%PDF-', 'Dark output is not valid PDF');
  const tocParsedDark = extractDestinationPageMap(bufDark);
  assert.ok(tocParsedDark.totalPages >= 3 && tocParsedDark.destToPage.size >= 4, 'Dark PDF missing multi-page TOC destinations');
  console.log(`[test] Dark PDF export succeeded (${bufDark.length.toLocaleString()} bytes, ${tocParsedDark.totalPages} pages)`);

  // E2E export with header/footer/pageNumber disabled
  const outPdfNoHf = path.join(tmpDir, 'sample-no-hf.pdf');
  await exportMarkdownToPdf({
    extensionPath: root,
    markdown: sampleMd,
    title: 'sample-test.md',
    outputPdfPath: outPdfNoHf,
    theme: 'light',
    pageFormat: 'A4',
    marginMm: 14,
    lang: 'en',
    includeToc: true,
    headerFooter: {
      showHeader: false,
      showFooter: false,
      showPageNumber: false,
    },
  });
  const bufNoHf = fs.readFileSync(outPdfNoHf);
  assert.equal(bufNoHf.subarray(0, 5).toString('ascii'), '%PDF-');
  const tocParsedNoHf = extractDestinationPageMap(bufNoHf);
  assert.ok(tocParsedNoHf.totalPages >= 2, 'No-HF PDF should remain valid multi-page document');
  console.log(`[test] Header/Footer/PageNum disabled PDF succeeded (${bufNoHf.length.toLocaleString()} bytes, ${tocParsedNoHf.totalPages} pages)`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
