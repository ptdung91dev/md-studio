export type SupportedLang = 'en' | 'ja' | 'vi';

export interface HostStrings {
  openFolderLabel: string;
  openFileLabel: string;
  savePdfTitle: string;
  saveHtmlTitle: string;
  exportingPdfProgress: (fileName: string) => string;
  openPdfAction: string;
  openInBrowserAction: string;
  pdfExported: (filePath: string) => string;
  htmlExported: (filePath: string) => string;
  pdfExportFailed: (msg: string) => string;
  htmlExportFailed: (msg: string) => string;
  selectMdToExportPdf: string;
  selectMdToExportHtml: string;
  selectFolderInStudioLabel: string;
  fileNotFound: (p: string) => string;
  linkNotFound: (p: string) => string;
  openFolderBeforeCreate: string;
  promptNewMd: string;
  invalidNewFilePath: string;
  newDocTemplate: (title: string) => string;
  savedStatus: (name: string) => string;
  handlerError: (type: string, msg: string) => string;
  moveWindowFailed: (msg: string) => string;
}

const HOST_STRINGS: Record<SupportedLang, HostStrings> = {
  en: {
    openFolderLabel: 'Open Markdown Folder',
    openFileLabel: 'Open Markdown File',
    savePdfTitle: 'Save PDF Document',
    saveHtmlTitle: 'Save Print-Ready HTML',
    exportingPdfProgress: (f) => `MD Studio: Exporting PDF (${f})...`,
    openPdfAction: 'Open PDF',
    openInBrowserAction: 'Open in Browser',
    pdfExported: (p) => `Exported PDF: ${p}`,
    htmlExported: (p) => `Exported HTML: ${p}`,
    pdfExportFailed: (m) => `PDF export failed: ${m}`,
    htmlExportFailed: (m) => `HTML export failed: ${m}`,
    selectMdToExportPdf: 'Please open or select a .md file to export to PDF.',
    selectMdToExportHtml: 'Please open or select a .md file to export to HTML.',
    selectFolderInStudioLabel: 'Open Folder in MD Studio',
    fileNotFound: (p) => `File not found: ${p}`,
    linkNotFound: (p) => `Linked file not found: ${p}`,
    openFolderBeforeCreate: 'Please open a folder before creating a new Markdown file.',
    promptNewMd: 'Enter new Markdown filename (e.g. docs/note.md)',
    invalidNewFilePath: 'Filename must stay inside the active folder.',
    newDocTemplate: (title) => `# ${title}\n\n> Created: ${new Date().toISOString().slice(0, 16).replace('T', ' ')}\n\n## 1. Overview\n\n`,
    savedStatus: (n) => `MD Studio: Saved ${n}`,
    handlerError: (t, m) => `MD Studio error (${t}): ${m}`,
    moveWindowFailed: (m) => `Could not detach MD Studio into a new window: ${m}`,
  },
  ja: {
    openFolderLabel: 'Markdown フォルダを開く',
    openFileLabel: 'Markdown ファイルを開く',
    savePdfTitle: 'PDF を保存',
    saveHtmlTitle: '印刷用 HTML を保存',
    exportingPdfProgress: (f) => `MD Studio: PDF を出力中 (${f})...`,
    openPdfAction: 'PDF を開く',
    openInBrowserAction: 'ブラウザで開く',
    pdfExported: (p) => `PDF を出力しました: ${p}`,
    htmlExported: (p) => `HTML を出力しました: ${p}`,
    pdfExportFailed: (m) => `PDF 出力に失敗しました: ${m}`,
    htmlExportFailed: (m) => `HTML 出力に失敗しました: ${m}`,
    selectMdToExportPdf: 'PDF に出力する .md ファイルを開いてください。',
    selectMdToExportHtml: 'HTML に出力する .md ファイルを開いてください。',
    selectFolderInStudioLabel: 'MD Studio でフォルダを開く',
    fileNotFound: (p) => `ファイルが見つかりません: ${p}`,
    linkNotFound: (p) => `リンク先が見つかりません: ${p}`,
    openFolderBeforeCreate: '新規 Markdown ファイルを作成する前にフォルダを開いてください。',
    promptNewMd: '新規 Markdown ファイル名を入力 (例: docs/note.md)',
    invalidNewFilePath: 'ファイル名は現在のフォルダ内に指定してください。',
    newDocTemplate: (title) => `# ${title}\n\n> 作成日時: ${new Date().toISOString().slice(0, 16).replace('T', ' ')}\n\n## 1. 概要\n\n`,
    savedStatus: (n) => `MD Studio: 保存しました ${n}`,
    handlerError: (t, m) => `MD Studio エラー (${t}): ${m}`,
    moveWindowFailed: (m) => `MD Studio を新しいウィンドウに移動できませんでした: ${m}`,
  },
  vi: {
    openFolderLabel: 'Mở thư mục Markdown',
    openFileLabel: 'Mở file Markdown',
    savePdfTitle: 'Lưu tài liệu PDF',
    saveHtmlTitle: 'Lưu HTML chuẩn in ấn',
    exportingPdfProgress: (f) => `MD Studio: Đang xuất PDF (${f})...`,
    openPdfAction: 'Mở PDF',
    openInBrowserAction: 'Mở trong trình duyệt',
    pdfExported: (p) => `Đã xuất PDF: ${p}`,
    htmlExported: (p) => `Đã xuất HTML: ${p}`,
    pdfExportFailed: (m) => `Xuất PDF thất bại: ${m}`,
    htmlExportFailed: (m) => `Xuất HTML thất bại: ${m}`,
    selectMdToExportPdf: 'Vui lòng mở hoặc chọn file .md để xuất PDF.',
    selectMdToExportHtml: 'Vui lòng mở hoặc chọn file .md để xuất HTML.',
    selectFolderInStudioLabel: 'Mở thư mục trong MD Studio',
    fileNotFound: (p) => `Không tìm thấy file: ${p}`,
    linkNotFound: (p) => `Không tìm thấy file liên kết: ${p}`,
    openFolderBeforeCreate: 'Vui lòng mở thư mục trước khi tạo file Markdown mới.',
    promptNewMd: 'Nhập tên file Markdown mới (ví dụ: docs/note.md)',
    invalidNewFilePath: 'Tên file phải nằm trong thư mục đang mở.',
    newDocTemplate: (title) => `# ${title}\n\n> Tạo lúc: ${new Date().toLocaleString('vi-VN')}\n\n## 1. Tổng quan\n\n`,
    savedStatus: (n) => `MD Studio: Đã lưu ${n}`,
    handlerError: (t, m) => `Lỗi MD Studio (${t}): ${m}`,
    moveWindowFailed: (m) => `Không thể tách MD Studio sang cửa sổ mới: ${m}`,
  },
};

export function resolveActiveLang(
  envLang: string,
  cfgLang: 'auto' | SupportedLang,
  savedLang?: string
): SupportedLang {
  if (savedLang === 'vi' || savedLang === 'ja' || savedLang === 'en') return savedLang;
  if (cfgLang === 'vi' || cfgLang === 'ja' || cfgLang === 'en') return cfgLang;
  const lower = (envLang || '').toLowerCase();
  if (lower.startsWith('vi')) return 'vi';
  if (lower.startsWith('ja')) return 'ja';
  return 'en';
}

export function getHostStrings(lang?: SupportedLang): HostStrings {
  if (lang === 'vi' || lang === 'ja') return HOST_STRINGS[lang];
  return HOST_STRINGS.en;
}
