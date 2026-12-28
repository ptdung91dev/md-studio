(() => {
  'use strict';

  const vscode = acquireVsCodeApi();

  // ================= I18N (EN / JA — Extensible) =================
  const I18N = {
    en: {
      toggleFilesTitle: 'Toggle Local Files sidebar (Ctrl+B)',
      toggleTocTitle: 'Toggle Outline sidebar (Ctrl+Shift+O)',
      hidePanelTitle: 'Collapse panel',
      openFolder: 'Folder',
      openFolderTitle: 'Select workspace Markdown folder',
      openFile: 'Open',
      openFileTitle: 'Open local Markdown file',
      newFileTitle: 'Create new Markdown file',
      save: 'Save',
      saveTitle: 'Save file (Ctrl+S)',
      noFileSelected: 'No file selected',
      modePreview: 'Preview',
      modeSplit: 'Split',
      modeEdit: 'Edit',
      zoomTitle: 'Preview zoom (Ctrl + / - / 0)',
      zoomOut: 'Zoom out',
      zoomIn: 'Zoom in',
      zoomReset: 'Reset 100%',
      zoomSliderTitle: 'Water-column zoom gauge — drag or scroll (10%–500%)',
      toggleMinimapTitle: 'Toggle Minimap (M)',
      minimapTitle: 'Document Minimap — click or drag to jump',
      exportPdf: 'PDF',
      exportPdfTitle: 'Export Markdown & Mermaid diagrams to PDF (Ctrl+Alt+P)',
      exportHtml: 'HTML',
      exportHtmlTitle: 'Export print-ready HTML',
      openRawTitle: 'Open file in VS Code Text Editor',
      focusTitle: 'Focus mode — hide sidebars',
      filesTitle: 'Local Files',
      refreshDirTitle: 'Rescan folder',
      searchFilesPlaceholder: 'Filter files...',
      folderStatusDefault: 'Select <b>Folder</b> to browse local .md files.',
      folderStatusLinked: (name) => `Folder: <b>${name}</b>`,
      noFilesEmpty: 'No Markdown files.<br/>Open <b>Folder</b> or click <b>+</b> to create.',
      tocTitle: 'Outline',
      searchTocPlaceholder: 'Filter headings...',
      noHeadings: 'No headings',
      noMatchingHeadings: 'No matching headings',
      emptyPreviewHint: 'Select a Markdown file on the left or click <b>Open</b> to start.',
      edBold: 'Bold',
      edItalic: 'Italic',
      edCode: 'Inline code',
      edCodeBlock: 'Code block',
      edList: 'Bullet list',
      edListLabel: 'List',
      edTask: 'Checklist',
      edTaskLabel: 'Task',
      edQuote: 'Blockquote',
      edQuoteLabel: 'Quote',
      edTable: 'Insert table',
      edTableLabel: 'Table',
      edMermaid: 'Insert Mermaid diagram',
      syncScroll: 'Sync scroll',
      editorPlaceholder: 'Write Markdown here...',
      diagramModalTitle: 'Diagram Viewer — Drag to pan · Scroll to zoom',
      closeModal: 'Close (Esc)',
      mermaidLabel: 'mermaid',
      mermaidZoom: 'Expand',
      mermaidCopy: 'Copy',
      mermaidError: 'Mermaid syntax error',
      copyCode: 'Copy',
      copied: 'Copied',
      statusMode: (m) => `Mode: ${m}`,
      statusFolder: (name) => `Folder: ${name}`,
      statusSourceNone: 'VS Code',
      statusStats: (l, w, c) => `${l.toLocaleString()} ln · ${w.toLocaleString()} wd · ${c.toLocaleString()} ch`,
      statusShortcutsText: 'Ctrl+F Find · M Minimap · Ctrl+S Save · Ctrl+Alt+P PDF · Ctrl+B Files',
      scanModeCurrent: 'Current folder',
      scanModeCurrentTitle: 'List only Markdown files in the current folder',
      scanModeFlat: 'Flat all',
      scanModeFlatTitle: 'Flatten and list all Markdown files across subfolders',
      openFileInNewTabTitle: 'Open in new tab',
      findBtnTitle: 'Find & Replace (Ctrl+F / Ctrl+H)',
      findToggleReplaceTitle: 'Toggle Replace (Ctrl+H)',
      findPlaceholder: 'Find',
      replacePlaceholder: 'Replace',
      findCaseTitle: 'Match Case (Alt+C)',
      findWordTitle: 'Match Whole Word (Alt+W)',
      findRegexTitle: 'Use Regular Expression (Alt+R)',
      findPreserveCaseTitle: 'Preserve Case (Alt+P)',
      findPrevTitle: 'Previous Match (Shift+Enter / Shift+F3)',
      findNextTitle: 'Next Match (Enter / F3)',
      findCloseTitle: 'Close (Escape)',
      replaceOneTitle: 'Replace (Enter)',
      replaceAllTitle: 'Replace All (Ctrl+Alt+Enter)',
      findNoResults: 'No results',
      findCountFmt: (cur, total) => `${cur} of ${total}`,
      toastReplacedAll: (count) => `Replaced ${count} occurrence${count === 1 ? '' : 's'}`,
      toastCannotReplacePreviewSpan: 'Match spans Markdown syntax; use Split/Edit view to replace this match.',
      toastCopiedMermaid: 'Copied Mermaid source',
      toastCopyFailed: 'Could not copy to clipboard',
      toastSaved: (name) => `Saved: ${name}`,
      pdfSettingsBtnTitle: 'PDF Settings (Header, Footer, Page Numbers, A4)',
      pdfSettingsTitle: 'PDF Export Settings',
      pdfPaperTheme: 'Theme',
      pdfThemeLight: 'Light',
      pdfThemeDark: 'Dark',
      pdfFormatLabel: 'Page Size',
      pdfMarginLabel: 'Margin (mm)',
      pdfIncludeTocLabel: 'Include clickable Page 1 Table of Contents',
      pdfHeaderSection: 'Header',
      pdfHeaderLeftLabel: 'Header Left',
      pdfHeaderRightLabel: 'Header Right',
      pdfFooterSection: 'Footer',
      pdfFooterLeftLabel: 'Footer Left',
      pdfFooterRightLabel: 'Footer Right',
      pdfPageNumSection: 'Page Number',
      pdfPageNumPosLabel: 'Position',
      pdfPageNumFmtLabel: 'Format',
      pdfPosFooterRight: 'Footer Right',
      pdfPosFooterCenter: 'Footer Center',
      pdfPosFooterLeft: 'Footer Left',
      pdfPosHeaderRight: 'Header Right',
      pdfPosHeaderLeft: 'Header Left',
      pdfPlaceholderHint: 'Placeholders: {title}, {filename}, {date}, {page}, {total}',
      pdfApplyAndExport: 'Save & Export PDF',
      pdfCloseBtn: 'Close',
      toastPdfSettingsSaved: 'Saved PDF export settings',
    },
    ja: {
      toggleFilesTitle: 'ローカルファイル一覧の表示切替 (Ctrl+B)',
      toggleTocTitle: '目次の表示切替 (Ctrl+Shift+O)',
      hidePanelTitle: 'パネルを閉じる',
      openFolder: 'フォルダ',
      openFolderTitle: 'ローカルの Markdown フォルダを選択',
      openFile: '開く',
      openFileTitle: 'ローカルの Markdown ファイルを開く',
      newFileTitle: '新規 Markdown ファイル作成',
      save: '保存',
      saveTitle: 'ファイルを保存 (Ctrl+S)',
      noFileSelected: 'ファイル未選択',
      modePreview: 'プレビュー',
      modeSplit: '分割',
      modeEdit: '編集',
      zoomTitle: '拡大縮小 (Ctrl + / - / 0)',
      zoomOut: '縮小',
      zoomIn: '拡大',
      zoomReset: '100% に戻す',
      zoomSliderTitle: '水位ズームバー — ドラッグまたはホイールで拡大縮小 (10%〜500%)',
      toggleMinimapTitle: 'ミニマップの表示切替 (M)',
      minimapTitle: 'ミニマップ — クリック／ドラッグで移動',
      exportPdf: 'PDF',
      exportPdfTitle: 'Markdown と Mermaid 図を PDF に出力 (Ctrl+Alt+P)',
      exportHtml: 'HTML',
      exportHtmlTitle: '印刷用 HTML を出力',
      openRawTitle: 'VS Code テキストエディタで並べて開く',
      focusTitle: 'フォーカスモード（左右パネル非表示）',
      filesTitle: 'ローカルファイル',
      refreshDirTitle: 'フォルダを再スキャン',
      searchFilesPlaceholder: 'ファイル絞り込み...',
      folderStatusDefault: '<b>フォルダ</b>を選択して .md ファイルを一覧表示します。',
      folderStatusLinked: (name) => `フォルダ: <b>${name}</b>`,
      noFilesEmpty: 'ファイルがありません。<br/><b>フォルダ</b>を開くか <b>+</b> で新規作成してください。',
      tocTitle: '目次',
      searchTocPlaceholder: '見出し絞り込み...',
      noHeadings: '見出しなし',
      noMatchingHeadings: '一致なし',
      emptyPreviewHint: '左側の Markdown ファイルを選択するか、<b>開く</b> をクリックしてください。',
      edBold: '太字',
      edItalic: '斜体',
      edCode: 'インラインコード',
      edCodeBlock: 'コードブロック',
      edList: '箇条書き',
      edListLabel: 'リスト',
      edTask: 'タスク',
      edTaskLabel: 'タスク',
      edQuote: '引用',
      edQuoteLabel: '引用',
      edTable: '表',
      edTableLabel: '表',
      edMermaid: 'Mermaid 図を挿入',
      syncScroll: 'スクロール同期',
      editorPlaceholder: 'ここに Markdown を入力...',
      diagramModalTitle: 'ダイアグラム表示 — ドラッグ移動 · ホイール拡大縮小',
      closeModal: '閉じる (Esc)',
      mermaidLabel: 'mermaid',
      mermaidZoom: '拡大',
      mermaidCopy: 'コピー',
      mermaidError: 'Mermaid 構文エラー',
      copyCode: 'コピー',
      copied: 'コピー済',
      statusMode: (m) => `モード: ${m}`,
      statusFolder: (name) => `フォルダ: ${name}`,
      statusSourceNone: 'VS Code',
      statusStats: (l, w, c) => `${l.toLocaleString()} 行 · ${w.toLocaleString()} 語 · ${c.toLocaleString()} 文字`,
      statusShortcutsText: 'Ctrl+F 検索 · M ミニマップ · Ctrl+S 保存 · Ctrl+Alt+P PDF',
      scanModeCurrent: '現在のフォルダ',
      scanModeCurrentTitle: '現在のフォルダ内の Markdown ファイルのみ表示',
      scanModeFlat: 'すべて平坦化',
      scanModeFlatTitle: 'サブフォルダを含むすべての Markdown ファイルを平坦化して表示',
      openFileInNewTabTitle: '新しいタブで開く',
      findBtnTitle: '検索と置換 (Ctrl+F / Ctrl+H)',
      findToggleReplaceTitle: '置換の表示切替 (Ctrl+H)',
      findPlaceholder: '検索',
      replacePlaceholder: '置換',
      findCaseTitle: '大文字と小文字を区別 (Alt+C)',
      findWordTitle: '単語単位で検索 (Alt+W)',
      findRegexTitle: '正規表現を使用 (Alt+R)',
      findPreserveCaseTitle: '大文字/小文字を保持 (Alt+P)',
      findPrevTitle: '前の一致 (Shift+Enter / Shift+F3)',
      findNextTitle: '次の一致 (Enter / F3)',
      findCloseTitle: '閉じる (Escape)',
      replaceOneTitle: '置換 (Enter)',
      replaceAllTitle: 'すべて置換 (Ctrl+Alt+Enter)',
      findNoResults: '結果なし',
      findCountFmt: (cur, total) => `${cur} / ${total}`,
      toastReplacedAll: (count) => `${count} 件置換しました`,
      toastCannotReplacePreviewSpan: 'Markdown 構文をまたぐ一致のため、分割/編集モードで置換してください。',
      toastCopiedMermaid: 'Mermaid ソースをコピーしました',
      toastCopyFailed: 'クリップボードにコピーできませんでした',
      toastSaved: (name) => `保存しました: ${name}`,
      pdfSettingsBtnTitle: 'PDF 設定 (ヘッダー・フッター・ページ番号・用紙)',
      pdfSettingsTitle: 'PDF 出力設定',
      pdfPaperTheme: 'テーマ',
      pdfThemeLight: 'ライト',
      pdfThemeDark: 'ダーク',
      pdfFormatLabel: '用紙サイズ',
      pdfMarginLabel: '余白 (mm)',
      pdfIncludeTocLabel: '先頭ページにクリック可能な目次を生成',
      pdfHeaderSection: 'ヘッダー',
      pdfHeaderLeftLabel: 'ヘッダー左',
      pdfHeaderRightLabel: 'ヘッダー右',
      pdfFooterSection: 'フッター',
      pdfFooterLeftLabel: 'フッター左',
      pdfFooterRightLabel: 'フッター右',
      pdfPageNumSection: 'ページ番号',
      pdfPageNumPosLabel: '表示位置',
      pdfPageNumFmtLabel: '書式',
      pdfPosFooterRight: 'フッター右',
      pdfPosFooterCenter: 'フッター中央',
      pdfPosFooterLeft: 'フッター左',
      pdfPosHeaderRight: 'ヘッダー右',
      pdfPosHeaderLeft: 'ヘッダー左',
      pdfPlaceholderHint: 'プレースホルダー: {title}, {filename}, {date}, {page}, {total}',
      pdfApplyAndExport: '保存して PDF 出力',
      pdfCloseBtn: '閉じる',
      toastPdfSettingsSaved: 'PDF 出力設定を保存しました',
    },
    vi: {
      toggleFilesTitle: 'Ẩn/hiện danh sách file cục bộ (Ctrl+B)',
      toggleTocTitle: 'Ẩn/hiện mục lục (Ctrl+Shift+O)',
      hidePanelTitle: 'Thu gọn bảng',
      openFolder: 'Thư mục',
      openFolderTitle: 'Chọn thư mục chứa file Markdown',
      openFile: 'Mở file',
      openFileTitle: 'Mở file Markdown cục bộ',
      newFileTitle: 'Tạo file Markdown mới',
      save: 'Lưu',
      saveTitle: 'Lưu file (Ctrl+S)',
      noFileSelected: 'Chưa chọn file',
      modePreview: 'Xem trước',
      modeSplit: 'Chia đôi',
      modeEdit: 'Soạn thảo',
      zoomTitle: 'Thu phóng xem trước (Ctrl + / - / 0)',
      zoomOut: 'Thu nhỏ',
      zoomIn: 'Phóng to',
      zoomReset: 'Đặt lại 100%',
      zoomSliderTitle: 'Cột nước thu phóng — kéo hoặc cuộn chuột (10%–500%)',
      toggleMinimapTitle: 'Ẩn/hiện bản đồ thu nhỏ (M)',
      minimapTitle: 'Bản đồ tài liệu — click hoặc kéo để cuộn nhanh',
      exportPdf: 'PDF',
      exportPdfTitle: 'Xuất Markdown & sơ đồ Mermaid ra PDF (Ctrl+Alt+P)',
      exportHtml: 'HTML',
      exportHtmlTitle: 'Xuất HTML chuẩn in ấn',
      openRawTitle: 'Mở file song song trong trình soạn thảo VS Code',
      focusTitle: 'Chế độ tập trung — ẩn hai thanh bên',
      filesTitle: 'File cục bộ',
      refreshDirTitle: 'Quét lại thư mục',
      searchFilesPlaceholder: 'Lọc file...',
      folderStatusDefault: 'Chọn <b>Thư mục</b> để duyệt các file .md cục bộ.',
      folderStatusLinked: (name) => `Thư mục: <b>${name}</b>`,
      noFilesEmpty: 'Chưa có file Markdown.<br/>Mở <b>Thư mục</b> hoặc bấm <b>+</b> để tạo mới.',
      tocTitle: 'Mục lục',
      searchTocPlaceholder: 'Lọc tiêu đề...',
      noHeadings: 'Không có tiêu đề',
      noMatchingHeadings: 'Không tìm thấy tiêu đề',
      emptyPreviewHint: 'Chọn một file Markdown bên trái hoặc bấm <b>Mở file</b> để bắt đầu.',
      edBold: 'In đậm',
      edItalic: 'In nghiêng',
      edCode: 'Mã nội dòng',
      edCodeBlock: 'Khối mã',
      edList: 'Danh sách gạch đầu dòng',
      edListLabel: 'Danh sách',
      edTask: 'Danh sách việc cần làm',
      edTaskLabel: 'Công việc',
      edQuote: 'Trích dẫn',
      edQuoteLabel: 'Trích dẫn',
      edTable: 'Chèn bảng',
      edTableLabel: 'Bảng',
      edMermaid: 'Chèn sơ đồ Mermaid',
      syncScroll: 'Cuộn đồng bộ',
      editorPlaceholder: 'Nhập nội dung Markdown tại đây...',
      diagramModalTitle: 'Trình xem sơ đồ — Kéo để di chuyển · Cuộn để thu phóng',
      closeModal: 'Đóng (Esc)',
      mermaidLabel: 'mermaid',
      mermaidZoom: 'Phóng to',
      mermaidCopy: 'Sao chép',
      mermaidError: 'Lỗi cú pháp Mermaid',
      copyCode: 'Sao chép',
      copied: 'Đã chép',
      statusMode: (m) => `Chế độ: ${m}`,
      statusFolder: (name) => `Thư mục: ${name}`,
      statusSourceNone: 'VS Code',
      statusStats: (l, w, c) => `${l.toLocaleString()} dòng · ${w.toLocaleString()} từ · ${c.toLocaleString()} ký tự`,
      statusShortcutsText: 'Ctrl+F Tìm · M Bản đồ · Ctrl+S Lưu · Ctrl+Alt+P PDF',
      scanModeCurrent: 'Thư mục hiện tại',
      scanModeCurrentTitle: 'Chỉ liệt kê file Markdown ở thư mục hiện tại',
      scanModeFlat: 'Gộp tất cả',
      scanModeFlatTitle: 'Quét và gộp toàn bộ file Markdown ở các thư mục con',
      openFileInNewTabTitle: 'Mở trong tab mới',
      findBtnTitle: 'Tìm kiếm & Thay thế (Ctrl+F / Ctrl+H)',
      findToggleReplaceTitle: 'Ẩn/hiện Thay thế (Ctrl+H)',
      findPlaceholder: 'Tìm kiếm',
      replacePlaceholder: 'Thay thế',
      findCaseTitle: 'Phân biệt hoa/thường (Alt+C)',
      findWordTitle: 'Khớp toàn bộ từ (Alt+W)',
      findRegexTitle: 'Dùng biểu thức chính quy (Alt+R)',
      findPreserveCaseTitle: 'Giữ nguyên kiểu chữ hoa/thường (Alt+P)',
      findPrevTitle: 'Kết quả trước (Shift+Enter / Shift+F3)',
      findNextTitle: 'Kết quả tiếp theo (Enter / F3)',
      findCloseTitle: 'Đóng (Escape)',
      replaceOneTitle: 'Thay thế (Enter)',
      replaceAllTitle: 'Thay thế tất cả (Ctrl+Alt+Enter)',
      findNoResults: 'Không có kết quả',
      findCountFmt: (cur, total) => `${cur} / ${total}`,
      toastReplacedAll: (count) => `Đã thay thế ${count} vị trí`,
      toastCannotReplacePreviewSpan: 'Kết quả vắt qua cú pháp Markdown; hãy dùng chế độ Chia đôi/Soạn thảo để thay thế.',
      toastCopiedMermaid: 'Đã sao chép mã nguồn Mermaid',
      toastCopyFailed: 'Không thể sao chép vào clipboard',
      toastSaved: (name) => `Đã lưu: ${name}`,
      pdfSettingsBtnTitle: 'Cài đặt PDF (Header, Footer, Số trang, Khổ A4)',
      pdfSettingsTitle: 'Cài đặt xuất PDF',
      pdfPaperTheme: 'Giao diện',
      pdfThemeLight: 'Nền sáng (Light)',
      pdfThemeDark: 'Nền tối (Dark)',
      pdfFormatLabel: 'Khổ giấy',
      pdfMarginLabel: 'Lề (mm)',
      pdfIncludeTocLabel: 'Tạo mục lục trang đầu (click đi đến trang đích)',
      pdfHeaderSection: 'Đầu trang (Header)',
      pdfHeaderLeftLabel: 'Header trái',
      pdfHeaderRightLabel: 'Header phải',
      pdfFooterSection: 'Chân trang (Footer)',
      pdfFooterLeftLabel: 'Footer trái',
      pdfFooterRightLabel: 'Footer phải',
      pdfPageNumSection: 'Số trang (Page Number)',
      pdfPageNumPosLabel: 'Vị trí hiển thị',
      pdfPageNumFmtLabel: 'Định dạng',
      pdfPosFooterRight: 'Footer phải',
      pdfPosFooterCenter: 'Footer giữa',
      pdfPosFooterLeft: 'Footer trái',
      pdfPosHeaderRight: 'Header phải',
      pdfPosHeaderLeft: 'Header trái',
      pdfPlaceholderHint: 'Biến hỗ trợ: {title}, {filename}, {date}, {page}, {total}',
      pdfApplyAndExport: 'Lưu & Xuất PDF',
      pdfCloseBtn: 'Đóng',
      toastPdfSettingsSaved: 'Đã lưu cài đặt xuất PDF',
    },
  };

  const persisted = vscode.getState() || {};

  const state = {
    lang: persisted.lang || document.documentElement.lang || 'en',
    folderScanMode: persisted.folderScanMode === 'current' ? 'current' : 'flat',
    files: [],
    openFiles: new Set(),
    drafts: new Map(), // normPath -> { content, savedContent, dirty }
    activeFile: null,
    rootDir: '',
    rootName: 'Workspace',
    viewMode: 'preview',
    zoom: 1,
    sidebarOpen: persisted.sidebarOpen !== undefined ? persisted.sidebarOpen : true,
    tocOpen: persisted.tocOpen !== undefined ? persisted.tocOpen : true,
    minimapOpen: persisted.minimapOpen !== undefined ? persisted.minimapOpen : true,
    zenMode: false,
    tocItems: [],
    find: {
      open: false,
      replaceOpen: false,
      query: '',
      replaceText: '',
      matchCase: Boolean(persisted.findMatchCase),
      wholeWord: Boolean(persisted.findWholeWord),
      useRegex: Boolean(persisted.findUseRegex),
      preserveCase: Boolean(persisted.findPreserveCase),
      matches: [],
      activeIndex: -1,
      error: '',
    },
    diagScale: 1,
    diagX: 0,
    diagY: 0,
    diagDragging: false,
    diagStartX: 0,
    diagStartY: 0,
    pdfConfig: {
      theme: 'light',
      pageFormat: 'A4',
      marginMm: 14,
      includeToc: true,
      showHeader: true,
      headerLeft: '{title}',
      headerRight: 'MD Studio',
      showFooter: true,
      footerLeft: '',
      footerRight: '',
      showPageNumber: true,
      pageNumberPosition: 'footer-right',
      pageNumberFormat: '{page} / {total}',
    },
  };

  const t = (key, ...args) => {
    const dict = I18N[state.lang] || I18N.en;
    const val = dict[key] ?? I18N.en[key] ?? key;
    return typeof val === 'function' ? val(...args) : val;
  };

  function persistUiPrefs() {
    vscode.setState({
      lang: state.lang,
      folderScanMode: state.folderScanMode,
      sidebarOpen: state.sidebarOpen,
      tocOpen: state.tocOpen,
      minimapOpen: state.minimapOpen,
      findMatchCase: state.find.matchCase,
      findWholeWord: state.find.wholeWord,
      findUseRegex: state.find.useRegex,
      findPreserveCase: state.find.preserveCase,
    });
  }

  const $ = (id) => document.getElementById(id);
  const elApp = $('app');
  const elSidebar = $('sidebar');
  const elTocPanel = $('tocPanel');
  const elFileList = $('fileList');
  const elFileCount = $('fileCount');
  const elFileSearch = $('fileSearchInput');
  const elBtnScanCurrent = $('btnScanCurrent');
  const elBtnScanFlat = $('btnScanFlat');
  const elTocList = $('tocList');
  const elTocCount = $('tocCount');
  const elTocSearch = $('tocSearchInput');
  const elEditorPane = $('editorPane');
  const elEditorBackdrop = $('editorBackdrop');
  const elPreviewWrap = $('previewWrap');
  const elPreviewPane = $('previewPane');
  const elTextarea = $('editorTextarea');
  const elMdPreview = $('mdPreview');
  const elFindWidget = $('findWidget');
  const elFindInputBox = $('findInputBox');
  const elFindInput = $('findInput');
  const elReplaceInput = $('replaceInput');
  const elReplaceRow = $('replaceRow');
  const elBtnToggleReplace = $('btnToggleReplace');
  const elBtnFindCase = $('btnFindCase');
  const elBtnFindWord = $('btnFindWord');
  const elBtnFindRegex = $('btnFindRegex');
  const elBtnPreserveCase = $('btnPreserveCase');
  const elFindMatchesCount = $('findMatchesCount');
  const elBtnFindPrev = $('btnFindPrev');
  const elBtnFindNext = $('btnFindNext');
  const elBtnReplaceOne = $('btnReplaceOne');
  const elBtnReplaceAll = $('btnReplaceAll');
  const elFindErrorMsg = $('findErrorMsg');
  const elActiveName = $('activeFileName');
  const elDirtyDot = $('dirtyDot');
  const elBtnSave = $('btnSave');
  const elZoomLabel = $('zoomLabel');
  const elZoomRail = $('zoomRail');
  const elZoomTrack = $('zoomTrack');
  const elZoomFill = $('zoomFill');
  const elRailZoomLabel = $('railZoomLabel');
  const elMinimapBox = $('minimapBox');
  const elMinimapCanvas = $('minimapCanvas');
  const elMinimapViewport = $('minimapViewport');
  const elFolderStatus = $('folderStatusText');
  const elStatusMode = $('statusMode');
  const elStatusStorage = $('statusStorage');
  const elStatusStats = $('statusStats');
  const elStatusShortcuts = $('statusShortcuts');
  const elToast = $('toast');
  const elDiagModal = $('diagramModal');
  const elDiagCanvas = $('diagramCanvas');
  const elDiagStage = $('diagramStage');
  const elDiagZoomLabel = $('diagZoomLabel');
  const elPdfModal = $('pdfSettingsModal');

  let toastTimer = null;
  function showToast(msg) {
    elToast.textContent = msg;
    elToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elToast.classList.remove('show'), 2500);
  }

  function normPath(p) {
    if (!p) return '';
    const unified = String(p).replace(/\\/g, '/');
    return /^[a-zA-Z]:\//.test(unified) ? unified.toLowerCase() : unified;
  }

  function samePath(a, b) {
    if (!a || !b) return false;
    return normPath(a) === normPath(b);
  }

  function normalizeEol(str) {
    return String(str || '').replace(/\r\n/g, '\n');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function slugify(text, usedMap) {
    const base = String(text)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .trim()
      .replace(/\s+/g, '-') || 'section';
    const count = usedMap.get(base) || 0;
    usedMap.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  }

  function syncLangDropdownUi() {
    const active = I18N[state.lang] ? state.lang : 'en';
    const langBtnFlag = $('langBtnFlag');
    const langBtnLabel = $('langBtnLabel');
    document.querySelectorAll('#langMenu .lang-option').forEach((opt) => {
      const isAct = opt.dataset.lang === active;
      opt.classList.toggle('active', isAct);
      opt.setAttribute('aria-selected', String(isAct));
      if (isAct && langBtnFlag && langBtnLabel) {
        const flagSvg = opt.querySelector('.lang-flag');
        const labelEl = opt.querySelector('.lang-option-label');
        langBtnFlag.innerHTML = flagSvg ? flagSvg.outerHTML : '';
        langBtnLabel.textContent = labelEl ? labelEl.textContent : active;
      }
    });
  }

  function applyI18n() {
    document.documentElement.lang = state.lang;
    syncLangDropdownUi();

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    elStatusShortcuts.textContent = t('statusShortcutsText');
    elFolderStatus.innerHTML = state.rootDir
      ? t('folderStatusLinked', escapeHtml(state.rootName))
      : t('folderStatusDefault');

    setViewMode(state.viewMode);
    applyFolderScanModeUi();
    updateFindStatusUi();
    updateHeaderAndStats();
    renderFileList();
    renderTocList();

    if (state.activeFile) {
      elMdPreview.querySelectorAll('.btn-diag-open').forEach((b) => { b.textContent = t('mermaidZoom'); });
      elMdPreview.querySelectorAll('.btn-diag-copy').forEach((b) => { b.textContent = t('mermaidCopy'); });
      elMdPreview.querySelectorAll('.copy-code-btn').forEach((b) => { b.textContent = t('copyCode'); });
    } else {
      elMdPreview.innerHTML = `<p style="color:var(--text-muted)">${t('emptyPreviewHint')}</p>`;
    }
  }

  function setLanguage(lang, notifyHost = true) {
    if (!I18N[lang]) return;
    state.lang = lang;
    persistUiPrefs();
    if (notifyHost) {
      vscode.postMessage({ type: 'setLang', lang });
    }
    applyI18n();
  }

  function configureMermaid() {
    if (typeof window.mermaid === 'undefined') return;
    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme: 'dark',
      themeVariables: {
        darkMode: true,
        background: '#0b0d11',
        primaryColor: '#1c2128',
        primaryTextColor: '#e6edf3',
        primaryBorderColor: '#388bfd',
        lineColor: '#6e7681',
        secondaryColor: '#161b22',
        tertiaryColor: '#0d1117',
      },
      flowchart: { htmlLabels: true, curve: 'basis' },
    });
  }

  let renderSeq = 0;
  async function renderMarkdown(mdText, options = {}) {
    const seq = ++renderSeq;
    let rawHtml = '';
    if (typeof window.marked !== 'undefined') {
      window.marked.setOptions({ gfm: true, breaks: false });
      rawHtml = window.marked.parse(mdText || '');
    } else {
      rawHtml = `<pre><code>${escapeHtml(mdText || '')}</code></pre>`;
    }

    elMdPreview.innerHTML = rawHtml;

    const baseUri = state.activeFile?.baseUri;
    if (baseUri) {
      elMdPreview.querySelectorAll('img').forEach((img) => {
        const src = img.getAttribute('src');
        if (!src) return;
        if (/^(https?:|data:|blob:|vscode-webview:|#)/i.test(src) || src.startsWith('/')) return;
        const cleanBase = baseUri.replace(/\/+$/, '');
        try {
          img.setAttribute('src', new URL(src, `${cleanBase}/`).href);
        } catch {
          const cleanSrc = src.replace(/^\.\//, '');
          img.setAttribute('src', `${cleanBase}/${cleanSrc}`);
        }
      });
    }

    elMdPreview.querySelectorAll('table').forEach((tbl) => {
      if (tbl.parentElement && tbl.parentElement.classList.contains('table-scroll')) return;
      const wrap = document.createElement('div');
      wrap.className = 'table-scroll';
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });

    elMdPreview.querySelectorAll('blockquote').forEach((bq) => {
      const firstP = bq.querySelector('p');
      if (!firstP) return;
      const m = firstP.innerHTML.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(?:<br\s*\/?>)?/i);
      if (m) {
        const type = m[1].toLowerCase();
        bq.classList.add(`alert-${type}`);
        firstP.innerHTML = firstP.innerHTML.replace(
          m[0],
          `<span class="alert-title">${type.toUpperCase()}</span><br/>`
        );
      }
    });

    elMdPreview.querySelectorAll('a[href]').forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          let targetId = href.slice(1);
          try {
            targetId = decodeURIComponent(targetId);
          } catch {
            // Keep raw anchor id if percent-encoding is malformed
          }
          const targetEl = document.getElementById(targetId);
          if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      } else if (!/^(https?:|mailto:|tel:)/i.test(href)) {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          vscode.postMessage({ type: 'openRelativeLink', href });
        });
      }
    });

    const usedIds = new Map();
    const toc = [];
    elMdPreview.querySelectorAll('h1, h2, h3, h4').forEach((h) => {
      const level = parseInt(h.tagName.slice(1), 10);
      const text = h.textContent.trim();
      const id = slugify(text, usedIds);
      h.id = id;
      toc.push({ id, level, text });
    });
    state.tocItems = toc;
    renderTocList();

    const mermaidBlocks = [];
    elMdPreview.querySelectorAll('pre').forEach((pre, idx) => {
      const codeEl = pre.querySelector('code');
      const isMermaid = codeEl && (
        codeEl.classList.contains('language-mermaid') ||
        codeEl.classList.contains('mermaid')
      );

      if (isMermaid) {
        const code = codeEl.textContent || '';
        const card = document.createElement('div');
        card.className = 'mermaid-card';
        card.innerHTML = `
          <div class="mermaid-head">
            <span class="mermaid-head-label">${escapeHtml(t('mermaidLabel'))}</span>
            <div style="display:flex;gap:4px;">
              <button type="button" class="btn btn-outline btn-diag-open" style="height:22px;padding:0 8px;font-size:11px;">${escapeHtml(t('mermaidZoom'))}</button>
              <button type="button" class="btn btn-outline btn-diag-copy" style="height:22px;padding:0 8px;font-size:11px;">${escapeHtml(t('mermaidCopy'))}</button>
            </div>
          </div>
          <div class="mermaid-body" id="mermaid-slot-${seq}-${idx}">
            <pre style="width:100%"><code>${escapeHtml(code)}</code></pre>
          </div>
        `;
        card.querySelector('.btn-diag-copy').addEventListener('click', () => {
          navigator.clipboard?.writeText(code)
            .then(() => showToast(t('toastCopiedMermaid')))
            .catch(() => showToast(t('toastCopyFailed')));
        });
        card.querySelector('.btn-diag-open').addEventListener('click', () => {
          const slot = card.querySelector('.mermaid-body');
          openDiagramModal(slot.innerHTML);
        });
        pre.replaceWith(card);
        mermaidBlocks.push({ slotId: `mermaid-slot-${seq}-${idx}`, code });
      } else {
        const wrap = document.createElement('div');
        wrap.className = 'code-wrap';
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'copy-code-btn';
        copyBtn.textContent = t('copyCode');
        copyBtn.addEventListener('click', () => {
          navigator.clipboard?.writeText(pre.textContent || '')
            .then(() => {
              copyBtn.textContent = t('copied');
              setTimeout(() => { copyBtn.textContent = t('copyCode'); }, 1500);
            })
            .catch(() => showToast(t('toastCopyFailed')));
        });
        pre.parentNode.insertBefore(wrap, pre);
        wrap.appendChild(pre);
        wrap.appendChild(copyBtn);
      }
    });

    if (mermaidBlocks.length > 0 && typeof window.mermaid !== 'undefined') {
      configureMermaid();
      for (let k = 0; k < mermaidBlocks.length; k++) {
        if (seq !== renderSeq) return;
        const { slotId, code } = mermaidBlocks[k];
        const slot = document.getElementById(slotId);
        if (!slot) continue;
        const renderId = `mmd_svg_${seq}_${k}`;
        try {
          const { svg } = await window.mermaid.render(renderId, code);
          if (seq !== renderSeq) {
            document.getElementById(`d${renderId}`)?.remove();
            return;
          }
          slot.innerHTML = svg;
        } catch (err) {
          document.getElementById(`d${renderId}`)?.remove();
          slot.innerHTML = `<div style="width:100%"><div style="color:var(--err);font-size:12px;margin-bottom:6px;font-weight:600;">${escapeHtml(t('mermaidError'))}: ${escapeHtml(err?.message || err)}</div><pre><code>${escapeHtml(code)}</code></pre></div>`;
        }
      }
    }

    updateScrollSpy();
    if (!options.skipFind && state.find.open && state.find.query && !state.find.error) {
      if (state.viewMode === 'preview') {
        runFind({ scroll: false, preserveIndex: true });
      } else {
        applyPreviewHighlightsOnly();
      }
    }
    scheduleMinimapDraw();
  }

  // ================= LIVE DOCUMENT MINIMAP =================
  let minimapRaf = null;
  function scheduleMinimapDraw() {
    if (minimapRaf) cancelAnimationFrame(minimapRaf);
    minimapRaf = requestAnimationFrame(() => {
      minimapRaf = null;
      drawMinimap();
    });
  }

  function updateMinimapViewport() {
    if (!state.minimapOpen || state.viewMode === 'edit') return;
    const mapH = elMinimapBox.clientHeight;
    const scrollH = elPreviewPane.scrollHeight;
    const clientH = elPreviewPane.clientHeight;
    if (mapH <= 0 || scrollH <= 0 || clientH <= 0) return;

    const maxScroll = Math.max(0, scrollH - clientH);
    const vpH = maxScroll === 0 ? mapH : Math.max(16, Math.min(mapH, (clientH / scrollH) * mapH));
    const ratio = maxScroll > 0 ? elPreviewPane.scrollTop / maxScroll : 0;
    const vpTop = ratio * Math.max(0, mapH - vpH);

    elMinimapViewport.style.height = `${vpH}px`;
    elMinimapViewport.style.top = `${vpTop}px`;
  }

  function drawMinimap() {
    if (!state.minimapOpen || state.viewMode === 'edit') return;
    const w = elMinimapBox.clientWidth;
    const h = elMinimapBox.clientHeight;
    if (w <= 0 || h <= 0) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (elMinimapCanvas.width !== Math.round(w * dpr) || elMinimapCanvas.height !== Math.round(h * dpr)) {
      elMinimapCanvas.width = Math.round(w * dpr);
      elMinimapCanvas.height = Math.round(h * dpr);
    }

    const ctx = elMinimapCanvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const scrollH = Math.max(elPreviewPane.scrollHeight, elPreviewPane.clientHeight, 1);
    const paneRect = elPreviewPane.getBoundingClientRect();
    const padX = 7;
    const usableW = w - padX * 2;
    const blocks = elMdPreview.querySelectorAll('h1, h2, h3, h4, p, pre, .mermaid-card, .table-scroll, blockquote, ul, ol, hr');

    for (const el of blocks) {
      if (el.closest('blockquote, .mermaid-card, ul, ol') && el.tagName === 'P') continue;
      if (el.closest('ul, ol') && (el.tagName === 'UL' || el.tagName === 'OL') && el.parentElement.closest('ul, ol')) continue;
      if (el.tagName === 'PRE' && el.closest('.mermaid-card')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.height <= 0) continue;
      const relTop = rect.top - paneRect.top + elPreviewPane.scrollTop;
      const y = (relTop / scrollH) * h;
      const bh = Math.max(1.5, (rect.height / scrollH) * h);

      if (el.tagName === 'H1') {
        ctx.fillStyle = 'rgba(230, 237, 243, 0.85)';
        ctx.fillRect(padX, y, usableW * 0.88, Math.max(2.5, Math.min(bh, 4)));
      } else if (el.tagName === 'H2') {
        ctx.fillStyle = 'rgba(121, 192, 255, 0.72)';
        ctx.fillRect(padX, y, usableW * 0.75, Math.max(2, Math.min(bh, 3.2)));
      } else if (el.tagName === 'H3' || el.tagName === 'H4') {
        ctx.fillStyle = 'rgba(173, 186, 199, 0.52)';
        ctx.fillRect(padX, y, usableW * 0.6, Math.max(1.5, Math.min(bh, 2.5)));
      } else if (el.classList.contains('mermaid-card')) {
        ctx.fillStyle = 'rgba(163, 113, 247, 0.25)';
        ctx.fillRect(padX, y, usableW, Math.max(3, bh));
        ctx.fillStyle = 'rgba(163, 113, 247, 0.7)';
        ctx.fillRect(padX, y, 2, Math.max(3, bh));
      } else if (el.classList.contains('table-scroll')) {
        ctx.fillStyle = 'rgba(63, 185, 80, 0.2)';
        ctx.fillRect(padX, y, usableW, Math.max(2.5, bh));
      } else if (el.tagName === 'PRE') {
        ctx.fillStyle = 'rgba(56, 139, 253, 0.2)';
        ctx.fillRect(padX, y, usableW, Math.max(2, bh));
      } else if (el.tagName === 'BLOCKQUOTE') {
        ctx.fillStyle = 'rgba(210, 153, 34, 0.16)';
        ctx.fillRect(padX, y, usableW * 0.94, Math.max(2, bh));
        ctx.fillStyle = 'rgba(210, 153, 34, 0.75)';
        ctx.fillRect(padX, y, 2, Math.max(2, bh));
      } else if (el.tagName === 'HR') {
        ctx.fillStyle = 'rgba(110, 118, 129, 0.35)';
        ctx.fillRect(padX, y, usableW, 1);
      } else {
        ctx.fillStyle = 'rgba(173, 186, 199, 0.22)';
        const lines = Math.max(1, Math.min(18, Math.round(bh / 2.6)));
        for (let ln = 0; ln < lines; ln++) {
          const ly = y + ln * (bh / lines);
          const lw = ln === lines - 1 ? usableW * 0.65 : usableW * 0.92;
          ctx.fillRect(padX, ly, lw, Math.min(1.5, Math.max(1, bh / lines - 0.8)));
        }
      }
    }

    // Search match ticks on minimap
    if (state.find.open) {
      const marks = elMdPreview.querySelectorAll('.preview-find-hl');
      const total = marks.length;
      if (total > 0) {
        const step = total > 600 ? Math.ceil(total / 600) : 1;
        for (let i = 0; i < total; i += step) {
          const mk = marks[i];
          const r = mk.getBoundingClientRect();
          if (r.height <= 0) continue;
          const relTop = r.top - paneRect.top + elPreviewPane.scrollTop;
          const my = (relTop / scrollH) * h;
          const isCur = mk.classList.contains('current');
          ctx.fillStyle = isCur ? '#ffd18b' : 'rgba(240, 136, 62, 0.88)';
          ctx.fillRect(w - 6, my, 5, isCur ? 3 : 2);
        }
      }
    }

    updateMinimapViewport();
  }

  function renderTocList() {
    const q = (elTocSearch.value || '').trim().toLowerCase();
    const filtered = q
      ? state.tocItems.filter((item) => item.text.toLowerCase().includes(q))
      : state.tocItems;
    elTocCount.textContent = String(state.tocItems.length);

    if (filtered.length === 0) {
      elTocList.innerHTML = `<div style="padding:18px 12px;text-align:center;color:var(--text-muted);font-size:12px;">${escapeHtml(state.tocItems.length === 0 ? t('noHeadings') : t('noMatchingHeadings'))}</div>`;
      return;
    }

    elTocList.innerHTML = '';
    for (const item of filtered) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `toc-item toc-lvl-${Math.min(4, item.level)}`;
      btn.dataset.targetId = item.id;
      btn.textContent = item.text;
      btn.title = item.text;
      btn.addEventListener('click', () => {
        if (state.viewMode === 'edit') setViewMode('split');
        const target = document.getElementById(item.id);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      elTocList.appendChild(btn);
    }
  }

  let lastActiveTocId = null;
  let tocPointerInside = false;
  elTocList.addEventListener('mouseenter', () => { tocPointerInside = true; });
  elTocList.addEventListener('mouseleave', () => { tocPointerInside = false; });

  function updateScrollSpy() {
    if (!state.tocItems.length) {
      lastActiveTocId = null;
      return;
    }
    const containerTop = elPreviewPane.getBoundingClientRect().top;
    let activeId = state.tocItems[0].id;
    for (const item of state.tocItems) {
      const el = document.getElementById(item.id);
      if (!el) continue;
      if (el.getBoundingClientRect().top - containerTop <= 72) {
        activeId = item.id;
      } else {
        break;
      }
    }
    let activeBtn = null;
    elTocList.querySelectorAll('.toc-item').forEach((btn) => {
      const isActive = btn.dataset.targetId === activeId;
      btn.classList.toggle('active', isActive);
      if (isActive) activeBtn = btn;
    });
    if (activeId !== lastActiveTocId) {
      lastActiveTocId = activeId;
      if (activeBtn && !tocPointerInside && elTocList.scrollHeight > elTocList.clientHeight) {
        const listRect = elTocList.getBoundingClientRect();
        const btnRect = activeBtn.getBoundingClientRect();
        if (btnRect.top < listRect.top) {
          elTocList.scrollTop += btnRect.top - listRect.top;
        } else if (btnRect.bottom > listRect.bottom) {
          elTocList.scrollTop += btnRect.bottom - listRect.bottom;
        }
      }
    }
  }

  function renderFileList() {
    const q = (elFileSearch.value || '').trim().toLowerCase();
    const list = q
      ? state.files.filter((f) => f.name.toLowerCase().includes(q) || (f.relPath || '').toLowerCase().includes(q))
      : state.files;

    elFileCount.textContent = String(state.files.length);
    elFileList.innerHTML = '';

    if (list.length === 0) {
      elFileList.innerHTML = `<div style="padding:20px 12px;text-align:center;color:var(--text-muted);font-size:12px;line-height:1.6;">${t('noFilesEmpty')}</div>`;
      return;
    }

    const activePath = state.activeFile?.fsPath;
    for (const file of list) {
      const isActive = samePath(activePath, file.fsPath);
      const isOpenInAnyTab = isActive || state.openFiles.has(normPath(file.fsPath));
      const draft = state.drafts.get(normPath(file.fsPath));
      const isDirty = isActive ? Boolean(state.activeFile.dirty) : Boolean(draft?.dirty);
      const dirtyPrefix = isDirty ? '● ' : '';
      const row = document.createElement('div');
      row.setAttribute('role', 'button');
      row.tabIndex = 0;
      row.className = `file-item ${isActive ? 'active' : ''}`;
      const newTabBtnHtml = isOpenInAnyTab
        ? ''
        : `
          <button type="button" class="file-open-tab-btn" title="${escapeHtml(t('openFileInNewTabTitle'))}" aria-label="${escapeHtml(t('openFileInNewTabTitle'))}">
            <svg class="md-tab-mini-ico" viewBox="0 0 16 16" aria-hidden="true">
              <text x="8" y="7.4" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif" font-size="7.8" font-weight="800" letter-spacing="-0.3" fill="currentColor">MD</text>
              <rect x="0.5" y="8.8" width="15" height="6.7" rx="1.2" fill="var(--accent)"/>
              <text x="8" y="14.0" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif" font-size="5.2" font-weight="800" letter-spacing="0.1" fill="#ffffff">TAB</text>
            </svg>
          </button>`;
      row.innerHTML = `
        <span class="file-item-icon">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M13 2H5v20h14V8l-6-6z"/><polyline points="13 2 13 8 19 8"/></svg>
        </span>
        <div class="file-item-main">
          <div class="file-item-name">${dirtyPrefix}${escapeHtml(file.name)}</div>
          <div class="file-item-path">${escapeHtml(file.relPath || file.name)}</div>
        </div>
        <div class="file-item-actions">
          ${newTabBtnHtml}
          <span class="file-tag ${isDirty ? 'mod' : 'rw'}">${isDirty ? 'MOD' : 'RW'}</span>
        </div>
      `;
      const openInCurrentTab = () => {
        if (state.activeFile && !samePath(state.activeFile.fsPath, file.fsPath)) {
          const prevKey = normPath(state.activeFile.fsPath);
          if (state.activeFile.dirty) {
            state.drafts.set(prevKey, {
              content: state.activeFile.content,
              savedContent: state.activeFile.savedContent,
              dirty: true,
            });
          } else {
            state.drafts.delete(prevKey);
          }
        }
        vscode.postMessage({ type: 'selectFile', fsPath: file.fsPath });
      };
      row.addEventListener('click', openInCurrentTab);
      row.addEventListener('keydown', (e) => {
        if (e.target !== row) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openInCurrentTab();
        }
      });
      const openTabBtn = row.querySelector('.file-open-tab-btn');
      if (openTabBtn) {
        openTabBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          vscode.postMessage({ type: 'openFileInNewTab', fsPath: file.fsPath });
        });
      }
      elFileList.appendChild(row);
    }
  }

  function updateHeaderAndStats() {
    const file = state.activeFile;
    if (!file) {
      elActiveName.textContent = t('noFileSelected');
      elDirtyDot.style.display = 'none';
      elBtnSave.disabled = true;
      elStatusStorage.textContent = t('statusSourceNone');
      elStatusStats.textContent = t('statusStats', 0, 0, 0);
      return;
    }

    elActiveName.textContent = file.relPath || file.name;
    elActiveName.title = file.relPath || file.name;
    elDirtyDot.style.display = file.dirty ? 'inline' : 'none';
    elBtnSave.disabled = false;
    elStatusStorage.textContent = t('statusFolder', state.rootName || 'Workspace');

    const text = file.content || '';
    const lines = text ? text.split('\n').length : 0;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    elStatusStats.textContent = t('statusStats', lines, words, text.length);
  }

  let editTimer = null;
  let syncTimer = null;

  function setActiveFileData(fileObj, scrollTopZero = true) {
    clearTimeout(editTimer);
    clearTimeout(syncTimer);
    const prevFsPath = state.activeFile?.fsPath || '';
    if (!fileObj) {
      state.activeFile = null;
      elTextarea.value = '';
      elMdPreview.innerHTML = `<p style="color:var(--text-muted)">${t('emptyPreviewHint')}</p>`;
      state.tocItems = [];
      lastActiveTocId = null;
      elTocList.scrollTop = 0;
      state.find.matches = [];
      state.find.activeIndex = -1;
      renderTocList();
      updateHeaderAndStats();
      renderFileList();
      if (state.find.open) runFind({ scroll: false });
      scheduleMinimapDraw();
      return;
    }
    if (!samePath(prevFsPath, fileObj.fsPath)) {
      lastActiveTocId = null;
      elTocList.scrollTop = 0;
      state.find.matches = [];
      state.find.activeIndex = -1;
    }
    const cachedDraft = state.drafts.get(normPath(fileObj.fsPath));
    const content = cachedDraft ? cachedDraft.content : fileObj.content || '';
    const savedContent = cachedDraft
      ? cachedDraft.savedContent
      : fileObj.dirty
        ? ''
        : fileObj.content || '';
    const dirty = cachedDraft ? Boolean(cachedDraft.dirty) : Boolean(fileObj.dirty);

    state.activeFile = {
      fsPath: fileObj.fsPath,
      name: fileObj.name,
      relPath: fileObj.relPath,
      content,
      savedContent,
      dirty,
      baseUri: fileObj.baseUri || '',
    };
    elTextarea.value = state.activeFile.content;
    updateHeaderAndStats();
    renderFileList();
    renderMarkdown(state.activeFile.content);
    if (scrollTopZero) elPreviewPane.scrollTop = 0;
    if (state.find.open && state.viewMode !== 'preview') {
      runFind({ scroll: false });
    }
  }

  function setSidebarOpen(open) {
    state.sidebarOpen = Boolean(open);
    if (state.zenMode && state.sidebarOpen) setZenMode(false);
    elSidebar.classList.toggle('collapsed', !state.sidebarOpen);
    $('btnToggleSidebar').classList.toggle('active', state.sidebarOpen && !state.zenMode);
    persistUiPrefs();
  }

  function setTocOpen(open) {
    state.tocOpen = Boolean(open);
    if (state.zenMode && state.tocOpen) setZenMode(false);
    elTocPanel.classList.toggle('collapsed', !state.tocOpen);
    $('btnToggleToc').classList.toggle('active', state.tocOpen && !state.zenMode);
    persistUiPrefs();
  }

  function setMinimapOpen(open) {
    state.minimapOpen = Boolean(open);
    elMinimapBox.classList.toggle('hidden', !state.minimapOpen);
    elPreviewWrap.classList.toggle('minimap-off', !state.minimapOpen);
    $('btnToggleMinimap').classList.toggle('active', state.minimapOpen);
    persistUiPrefs();
    if (state.minimapOpen) scheduleMinimapDraw();
  }

  function setZenMode(zen) {
    state.zenMode = Boolean(zen);
    elApp.classList.toggle('zen', state.zenMode);
    $('btnZen').classList.toggle('active', state.zenMode);
    $('btnToggleSidebar').classList.toggle('active', state.sidebarOpen && !state.zenMode);
    $('btnToggleToc').classList.toggle('active', state.tocOpen && !state.zenMode);
  }

  function setViewMode(mode) {
    const prevMode = state.viewMode;
    state.viewMode = mode;
    $('modePreview').classList.toggle('active', mode === 'preview');
    $('modeSplit').classList.toggle('active', mode === 'split');
    $('modeEdit').classList.toggle('active', mode === 'edit');
    elEditorPane.classList.toggle('hidden', mode === 'preview');
    elPreviewWrap.classList.toggle('hidden', mode === 'edit');
    elFindWidget.classList.toggle('below-toolbar', mode !== 'preview');
    const modeLabels = { preview: t('modePreview'), split: t('modeSplit'), edit: t('modeEdit') };
    elStatusMode.textContent = t('statusMode', modeLabels[mode]);
    if (mode !== 'edit') scheduleMinimapDraw();
    if (state.find.open && mode !== prevMode) {
      runFind({ scroll: false });
    }
  }

  function applyFolderScanModeUi() {
    const isCurrent = state.folderScanMode === 'current';
    elBtnScanCurrent.classList.toggle('active', isCurrent);
    elBtnScanCurrent.setAttribute('aria-selected', String(isCurrent));
    elBtnScanFlat.classList.toggle('active', !isCurrent);
    elBtnScanFlat.setAttribute('aria-selected', String(!isCurrent));
  }

  function setFolderScanMode(mode) {
    const next = mode === 'current' ? 'current' : 'flat';
    if (state.folderScanMode === next) return;
    state.folderScanMode = next;
    persistUiPrefs();
    applyFolderScanModeUi();
    vscode.postMessage({ type: 'setFolderScanMode', mode: next });
  }

  // ================= VS CODE STYLE FIND & REPLACE =================
  const WORD_CHAR_RE = /[\p{L}\p{N}_]/u;
  const BLOCK_TAGS = new Set([
    'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
    'LI', 'TD', 'TH', 'DT', 'DD', 'PRE', 'BLOCKQUOTE', 'FIGCAPTION', 'HR',
  ]);

  function isWordChar(ch) {
    return ch ? WORD_CHAR_RE.test(ch) : false;
  }

  function buildFindRegex(query, opts) {
    if (!query) return { regex: null, error: '' };
    const flags = (opts.matchCase ? 'g' : 'gi') + (opts.useRegex ? 'm' : '');
    const pattern = opts.useRegex
      ? query
      : query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      return { regex: new RegExp(pattern, flags), error: '' };
    } catch (err) {
      return { regex: null, error: err?.message || 'Invalid regular expression' };
    }
  }

  function collectMatchesInText(text, regex, wholeWord) {
    const matches = [];
    if (!regex) return matches;
    const re = new RegExp(regex.source, regex.flags);
    let m;
    while ((m = re.exec(text)) !== null) {
      const start = m.index;
      const matchText = m[0];
      const end = start + matchText.length;

      let valid = true;
      if (wholeWord && matchText.length > 0) {
        if (isWordChar(matchText[0]) && start > 0 && isWordChar(text[start - 1])) {
          valid = false;
        }
        if (valid && isWordChar(matchText[matchText.length - 1]) && end < text.length && isWordChar(text[end])) {
          valid = false;
        }
      }

      if (valid) {
        matches.push({
          start,
          end,
          matchText,
          groups: m.slice(1),
        });
        if (matches.length >= 20000) break;
      }

      if (matchText.length === 0) {
        if (start >= text.length) break;
        re.lastIndex = start + 1;
      }
    }
    return matches;
  }

  function clearEditorHighlights() {
    elEditorBackdrop.innerHTML = '';
  }

  function renderEditorHighlights() {
    if (!state.find.open || state.viewMode === 'preview' || !state.find.query || state.find.matches.length === 0) {
      clearEditorHighlights();
      return;
    }
    const val = elTextarea.value;
    const matches = state.find.matches;
    const activeIdx = state.find.activeIndex;
    const parts = [];
    let cursor = 0;

    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      if (m.start > cursor) {
        parts.push(escapeHtml(val.slice(cursor, m.start)));
      }
      const cls = i === activeIdx ? 'find-hl current' : 'find-hl';
      const seg = val.slice(m.start, m.end);
      parts.push(`<mark class="${cls}">${seg ? escapeHtml(seg) : '&#8203;'}</mark>`);
      cursor = m.end;
    }
    if (cursor < val.length) {
      parts.push(escapeHtml(val.slice(cursor)));
    }
    if (val.endsWith('\n')) {
      parts.push(' ');
    }
    elEditorBackdrop.innerHTML = parts.join('');
    elEditorBackdrop.scrollTop = elTextarea.scrollTop;
    elEditorBackdrop.scrollLeft = elTextarea.scrollLeft;
  }

  function clearPreviewHighlights() {
    const marks = elMdPreview.querySelectorAll('mark.preview-find-hl');
    if (marks.length === 0) return;
    const parents = new Set();
    marks.forEach((mark) => {
      const parent = mark.parentNode;
      if (!parent) return;
      parents.add(parent);
      while (mark.firstChild) {
        parent.insertBefore(mark.firstChild, mark);
      }
      parent.removeChild(mark);
    });
    parents.forEach((p) => p.normalize());
  }

  function getNearestBlockAncestor(node) {
    let cur = node.parentElement;
    while (cur && cur !== elMdPreview) {
      if (BLOCK_TAGS.has(cur.tagName) || cur.tagName === 'DIV') {
        return cur;
      }
      cur = cur.parentElement;
    }
    return elMdPreview;
  }

  function collectPreviewTextRuns() {
    const runs = [];
    let currentRun = null;
    let currentBlock = null;

    const walker = document.createTreeWalker(
      elMdPreview,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (parent.closest('svg, script, style, .copy-code-btn, .mermaid-head, .btn-diag-open, .btn-diag-copy')) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      }
    );

    let textNode;
    while ((textNode = walker.nextNode())) {
      const block = getNearestBlockAncestor(textNode);
      if (!currentRun || block !== currentBlock) {
        currentBlock = block;
        currentRun = { text: '', segments: [] };
        runs.push(currentRun);
      }
      const start = currentRun.text.length;
      const val = textNode.nodeValue;
      currentRun.text += val;
      currentRun.segments.push({ node: textNode, start, end: start + val.length });
    }
    return runs;
  }

  function highlightPreviewWithRegex(regex, wholeWord) {
    clearPreviewHighlights();
    if (!regex) return [];

    const runs = collectPreviewTextRuns();
    const nodeSlices = new Map();
    const previewMatches = [];
    let matchIdx = 0;

    for (const run of runs) {
      const matches = collectMatchesInText(run.text, regex, wholeWord);
      for (const m of matches) {
        if (m.end === m.start) continue;
        for (const seg of run.segments) {
          if (seg.end <= m.start) continue;
          if (seg.start >= m.end) break;
          const localStart = Math.max(0, m.start - seg.start);
          const localEnd = Math.min(seg.end - seg.start, m.end - seg.start);
          if (localEnd > localStart) {
            let arr = nodeSlices.get(seg.node);
            if (!arr) {
              arr = [];
              nodeSlices.set(seg.node, arr);
            }
            arr.push({ start: localStart, end: localEnd, idx: matchIdx });
          }
        }
        previewMatches.push({
          idx: matchIdx,
          text: m.matchText,
          groups: m.groups,
          before: run.text.slice(Math.max(0, m.start - 32), m.start),
          after: run.text.slice(m.end, m.end + 32),
        });
        matchIdx++;
        if (matchIdx >= 20000) break;
      }
      if (matchIdx >= 20000) break;
    }

    for (const [textNode, slices] of nodeSlices.entries()) {
      slices.sort((a, b) => b.start - a.start);
      for (const s of slices) {
        if (s.end < textNode.nodeValue.length) {
          textNode.splitText(s.end);
        }
        const matchNode = s.start > 0 ? textNode.splitText(s.start) : textNode;
        const mark = document.createElement('mark');
        mark.className = 'preview-find-hl';
        mark.dataset.findIdx = String(s.idx);
        matchNode.parentNode.insertBefore(mark, matchNode);
        mark.appendChild(matchNode);
      }
    }

    return previewMatches;
  }

  function stripMdSyntaxForMatch(s) {
    return String(s || '')
      .replace(/[*_`~#>\[\]]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function mapPreviewMatchesToSource(previewMatches, fullText, regex, wholeWord) {
    const srcMatches = collectMatchesInText(fullText, regex, wholeWord);
    if (previewMatches.length === 0 || srcMatches.length === 0) return [];
    if (previewMatches.length === srcMatches.length) {
      return srcMatches;
    }

    const mapped = new Array(previewMatches.length).fill(null);
    let sCursor = 0;
    const caseSensitive = state.find.matchCase;

    for (let i = 0; i < previewMatches.length; i++) {
      const pm = previewMatches[i];
      const pNorm = caseSensitive ? pm.text : pm.text.toLowerCase();
      const pBefore = stripMdSyntaxForMatch(pm.before).slice(-14);
      const pAfter = stripMdSyntaxForMatch(pm.after).slice(0, 14);

      let bestIdx = -1;
      let bestScore = -1;
      const maxSearch = Math.min(srcMatches.length, sCursor + 40);

      for (let j = sCursor; j < maxSearch; j++) {
        const sm = srcMatches[j];
        const sNorm = caseSensitive ? sm.matchText : sm.matchText.toLowerCase();
        if (sNorm !== pNorm) continue;

        let score = 1;
        if (pBefore) {
          const sBefore = stripMdSyntaxForMatch(fullText.slice(Math.max(0, sm.start - 48), sm.start));
          if (sBefore.endsWith(pBefore)) score += 4;
          else if (pBefore.length >= 4 && sBefore.includes(pBefore.slice(-6))) score += 2;
        }
        if (pAfter) {
          const sAfter = stripMdSyntaxForMatch(fullText.slice(sm.end, Math.min(fullText.length, sm.end + 48)));
          if (sAfter.startsWith(pAfter)) score += 4;
          else if (pAfter.length >= 4 && sAfter.includes(pAfter.slice(0, 6))) score += 2;
        }
        const lineStart = fullText.lastIndexOf('\n', sm.start) + 1;
        if (/\]\([^)]*$/.test(fullText.slice(lineStart, sm.start))) {
          score -= 3;
        }

        if (score > bestScore) {
          bestScore = score;
          bestIdx = j;
          if (score >= 9) break;
        }
      }

      if (bestIdx >= 0 && bestScore > 0) {
        mapped[i] = srcMatches[bestIdx];
        sCursor = bestIdx + 1;
      }
    }
    return mapped;
  }

  function applyPreviewHighlightsOnly() {
    const { regex } = buildFindRegex(state.find.query, state.find);
    highlightPreviewWithRegex(regex, state.find.wholeWord);
  }

  function updatePreviewCurrentHighlight(scrollIntoView = false) {
    elMdPreview.querySelectorAll('mark.preview-find-hl.current').forEach((el) => {
      el.classList.remove('current');
    });
    if (state.find.activeIndex < 0) return;
    const targets = elMdPreview.querySelectorAll(`mark.preview-find-hl[data-find-idx="${state.find.activeIndex}"]`);
    targets.forEach((el) => el.classList.add('current'));
    if (scrollIntoView && targets.length > 0) {
      targets[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function updateFindStatusUi() {
    elBtnFindCase.classList.toggle('active', state.find.matchCase);
    elBtnFindCase.setAttribute('aria-pressed', String(state.find.matchCase));
    elBtnFindWord.classList.toggle('active', state.find.wholeWord);
    elBtnFindWord.setAttribute('aria-pressed', String(state.find.wholeWord));
    elBtnFindRegex.classList.toggle('active', state.find.useRegex);
    elBtnPreserveCase.classList.toggle('active', state.find.preserveCase);
    elBtnFindRegex.setAttribute('aria-pressed', String(state.find.useRegex));
    elBtnPreserveCase.setAttribute('aria-pressed', String(state.find.preserveCase));

    elBtnToggleReplace.classList.toggle('expanded', state.find.replaceOpen);
    elBtnToggleReplace.setAttribute('aria-expanded', String(state.find.replaceOpen));
    elReplaceRow.classList.toggle('hidden', !state.find.replaceOpen);

    const hasError = Boolean(state.find.error);
    elFindInputBox.classList.toggle('error', hasError);
    elFindErrorMsg.textContent = state.find.error || '';
    elFindErrorMsg.classList.toggle('hidden', !hasError);

    const total = state.find.matches.length;
    if (!state.find.query) {
      elFindMatchesCount.textContent = '';
      elFindMatchesCount.classList.remove('empty');
    } else if (hasError || total === 0) {
      elFindMatchesCount.textContent = t('findNoResults');
      elFindMatchesCount.classList.add('empty');
    } else {
      const cur = state.find.activeIndex >= 0 ? state.find.activeIndex + 1 : 0;
      elFindMatchesCount.textContent = t('findCountFmt', cur, total);
      elFindMatchesCount.classList.remove('empty');
    }

    const canNav = total > 0 && !hasError;
    elBtnFindPrev.disabled = !canNav;
    elBtnFindNext.disabled = !canNav;
    elBtnReplaceOne.disabled = !canNav || !state.activeFile;
    elBtnReplaceAll.disabled = !canNav || !state.activeFile;
  }

  function scrollToActiveMatch(forceScroll = true) {
    const total = state.find.matches.length;
    if (total === 0 || state.find.activeIndex < 0) return;

    if (state.viewMode === 'preview') {
      updatePreviewCurrentHighlight(forceScroll);
      scheduleMinimapDraw();
      return;
    }

    renderEditorHighlights();
    const curMark = elEditorBackdrop.querySelector('mark.find-hl.current');
    if (curMark && forceScroll) {
      const top = curMark.offsetTop;
      const viewTop = elTextarea.scrollTop;
      const viewBottom = viewTop + elTextarea.clientHeight;
      if (top < viewTop + 20 || top > viewBottom - 36) {
        elTextarea.scrollTop = Math.max(0, top - elTextarea.clientHeight * 0.35);
      }
      elEditorBackdrop.scrollTop = elTextarea.scrollTop;
      elEditorBackdrop.scrollLeft = elTextarea.scrollLeft;
    }
    if (document.activeElement === elTextarea) {
      const m = state.find.matches[state.find.activeIndex];
      if (m) elTextarea.setSelectionRange(m.start, m.end);
    }
  }

  function runFind(options = {}) {
    const scroll = options.scroll !== false;
    const preserveIndex = Boolean(options.preserveIndex);
    const preferredStart = typeof options.preferredStart === 'number' ? options.preferredStart : null;

    if (!state.find.open) {
      clearEditorHighlights();
      clearPreviewHighlights();
      scheduleMinimapDraw();
      return;
    }

    const { regex, error } = buildFindRegex(state.find.query, state.find);
    state.find.error = error;

    if (!regex || error || !state.activeFile) {
      state.find.matches = [];
      state.find.activeIndex = -1;
      clearEditorHighlights();
      clearPreviewHighlights();
      updateFindStatusUi();
      scheduleMinimapDraw();
      return;
    }

    if (state.viewMode === 'preview') {
      clearEditorHighlights();
      const previewMatches = highlightPreviewWithRegex(regex, state.find.wholeWord);
      const count = previewMatches.length;
      state.find.matches = previewMatches;
      if (count === 0) {
        state.find.activeIndex = -1;
      } else if (typeof options.preferredPreviewIndex === 'number') {
        state.find.activeIndex = ((options.preferredPreviewIndex % count) + count) % count;
      } else if (preserveIndex && state.find.activeIndex >= 0 && state.find.activeIndex < count) {
        // keep current index
      } else {
        state.find.activeIndex = scroll ? 0 : -1;
      }
      updateFindStatusUi();
      if (count > 0 && state.find.activeIndex >= 0) {
        updatePreviewCurrentHighlight(scroll);
      }
      scheduleMinimapDraw();
      return;
    }

    // Edit or Split mode: search Markdown source
    const text = elTextarea.value;
    const matches = collectMatchesInText(text, regex, state.find.wholeWord);
    state.find.matches = matches;

    if (matches.length === 0) {
      state.find.activeIndex = -1;
    } else if (preserveIndex && state.find.activeIndex >= 0 && state.find.activeIndex < matches.length) {
      // keep current index
    } else if (!scroll && preferredStart === null) {
      state.find.activeIndex = -1;
    } else {
      const anchor = preferredStart !== null ? preferredStart : (elTextarea.selectionStart || 0);
      const nextIdx = matches.findIndex((m) => m.start >= anchor);
      state.find.activeIndex = nextIdx >= 0 ? nextIdx : 0;
    }

    if (state.viewMode === 'split') {
      highlightPreviewWithRegex(regex, state.find.wholeWord);
    } else {
      clearPreviewHighlights();
    }

    updateFindStatusUi();
    renderEditorHighlights();
    if (matches.length > 0 && scroll && state.find.activeIndex >= 0) {
      scrollToActiveMatch(true);
    }
    scheduleMinimapDraw();
  }

  function stepFind(delta) {
    if (!state.find.open) return;
    if (!state.find.query) {
      elFindInput.focus();
      return;
    }
    const total = state.find.matches.length;
    if (total === 0) return;
    if (state.find.activeIndex < 0) {
      state.find.activeIndex = delta >= 0 ? 0 : total - 1;
    } else {
      state.find.activeIndex = (state.find.activeIndex + delta + total) % total;
    }
    updateFindStatusUi();
    scrollToActiveMatch(true);
  }

  function expandReplacement(tpl, matchObj, fullText) {
    let out = tpl;
    if (state.find.useRegex) {
      out = tpl.replace(/\\(\\|n|r|t)/g, (_, ch) => {
        if (ch === '\\') return '\\';
        if (ch === 'n') return '\n';
        if (ch === 'r') return '\r';
        if (ch === 't') return '\t';
        return ch;
      });
      out = out.replace(/\$(?:\$|&|`|'|(\d{1,2}))/g, (token, num) => {
        if (token === '$$') return '$';
        if (token === '$&') return matchObj.matchText;
        if (token === '$`') return fullText.slice(0, matchObj.start);
        if (token === "$'") return fullText.slice(matchObj.end);
        if (num) {
          const idx = parseInt(num, 10);
          if (idx >= 1 && idx <= matchObj.groups.length) {
            return matchObj.groups[idx - 1] ?? '';
          }
          if (num.length === 2) {
            const first = parseInt(num[0], 10);
            if (first >= 1 && first <= matchObj.groups.length) {
              return (matchObj.groups[first - 1] ?? '') + num[1];
            }
          }
        }
        return token;
      });
    }
    if (state.find.preserveCase && matchObj.matchText) {
      const src = matchObj.matchText;
      const hasUpper = /\p{Lu}/u.test(src);
      const hasLower = /\p{Ll}/u.test(src);
      if (hasUpper && !hasLower) {
        out = out.toUpperCase();
      } else if (!hasUpper && hasLower) {
        out = out.toLowerCase();
      } else if (/^\p{Lu}/u.test(src) && !/\p{Lu}/u.test(src.slice(1))) {
        out = out.charAt(0).toUpperCase() + out.slice(1).toLowerCase();
      }
    }
    return out;
  }

  function applyTextareaReplacement(start, end, replacement, restoreFocusEl) {
    if (start === end && replacement === '') return;
    const scrollBefore = elTextarea.scrollTop;
    elTextarea.focus();
    elTextarea.setSelectionRange(start, end);
    let applied = false;
    try {
      applied = replacement === ''
        ? document.execCommand('delete', false)
        : document.execCommand('insertText', false, replacement);
    } catch {
      applied = false;
    }
    if (!applied) {
      const val = elTextarea.value;
      elTextarea.value = val.slice(0, start) + replacement + val.slice(end);
      elTextarea.selectionStart = elTextarea.selectionEnd = start + replacement.length;
      elTextarea.dispatchEvent(new Event('input'));
    }
    elTextarea.scrollTop = scrollBefore;
    if (restoreFocusEl && typeof restoreFocusEl.focus === 'function') {
      restoreFocusEl.focus();
    }
  }

  const previewUndoMap = new Map();

  function pushPreviewUndo(fsPath, prevContent) {
    const key = normPath(fsPath);
    if (!key) return;
    let stack = previewUndoMap.get(key);
    if (!stack) {
      stack = [];
      previewUndoMap.set(key, stack);
      if (previewUndoMap.size > 15) {
        const oldestKey = previewUndoMap.keys().next().value;
        if (oldestKey !== undefined) previewUndoMap.delete(oldestKey);
      }
    }
    if (stack[stack.length - 1] === prevContent) return;
    stack.push(prevContent);
    if (stack.length > 30) stack.shift();
  }

  async function commitPreviewContentUpdate(nextText, recordUndo = true) {
    if (!state.activeFile) return;
    const activePath = state.activeFile.fsPath;
    const activeKey = normPath(activePath);
    if (recordUndo) {
      pushPreviewUndo(activePath, state.activeFile.content);
    }
    clearTimeout(editTimer);
    clearTimeout(syncTimer);
    elTextarea.value = nextText;
    state.activeFile.content = nextText;
    state.activeFile.dirty = normalizeEol(nextText) !== normalizeEol(state.activeFile.savedContent);
    if (state.activeFile.dirty) {
      state.drafts.set(activeKey, {
        content: nextText,
        savedContent: state.activeFile.savedContent,
        dirty: true,
      });
    } else {
      state.drafts.delete(activeKey);
    }
    updateHeaderAndStats();
    renderFileList();
    vscode.postMessage({
      type: 'editContent',
      fsPath: activePath,
      content: nextText,
    });
    await renderMarkdown(nextText, { skipFind: true });
  }

  async function replaceCurrentMatch() {
    if (!state.activeFile) return;
    const matches = state.find.matches;
    if (matches.length === 0) return;
    const targetIdx = state.find.activeIndex >= 0 ? state.find.activeIndex : 0;

    if (state.viewMode === 'preview') {
      const { regex } = buildFindRegex(state.find.query, state.find);
      if (!regex) return;
      const fullText = elTextarea.value;
      const mapped = mapPreviewMatchesToSource(matches, fullText, regex, state.find.wholeWord);
      const m = mapped[targetIdx];
      if (!m) {
        showToast(t('toastCannotReplacePreviewSpan'));
        return;
      }
      const rep = expandReplacement(elReplaceInput.value, m, fullText);
      const nextText = fullText.slice(0, m.start) + rep + fullText.slice(m.end);
      const repSelfMatches = collectMatchesInText(rep, regex, state.find.wholeWord).length;
      const scrollBefore = elPreviewPane.scrollTop;
      await commitPreviewContentUpdate(nextText, true);
      elPreviewPane.scrollTop = scrollBefore;
      runFind({ scroll: true, preferredPreviewIndex: targetIdx + repSelfMatches });
      return;
    }

    const m = matches[targetIdx];
    const fullText = elTextarea.value;
    const rep = expandReplacement(elReplaceInput.value, m, fullText);
    const activeBefore = document.activeElement;
    applyTextareaReplacement(m.start, m.end, rep, activeBefore === elReplaceInput ? elReplaceInput : null);
    runFind({ scroll: true, preferredStart: m.start + rep.length });
  }

  async function replaceAllMatches() {
    if (!state.activeFile) return;
    const matches = state.find.matches;
    if (matches.length === 0) return;
    const fullText = elTextarea.value;
    const tpl = elReplaceInput.value;

    if (state.viewMode === 'preview') {
      const { regex } = buildFindRegex(state.find.query, state.find);
      if (!regex) return;
      const mapped = mapPreviewMatchesToSource(matches, fullText, regex, state.find.wholeWord);
      const valid = mapped
        .filter((m) => Boolean(m))
        .sort((a, b) => a.start - b.start);
      if (valid.length === 0) {
        showToast(t('toastCannotReplacePreviewSpan'));
        return;
      }
      const parts = [];
      let cursor = 0;
      let count = 0;
      for (const m of valid) {
        if (m.start < cursor) continue;
        if (m.start > cursor) parts.push(fullText.slice(cursor, m.start));
        parts.push(expandReplacement(tpl, m, fullText));
        cursor = m.end;
        count++;
      }
      if (cursor < fullText.length) parts.push(fullText.slice(cursor));
      const nextText = parts.join('');
      const scrollBefore = elPreviewPane.scrollTop;
      await commitPreviewContentUpdate(nextText, true);
      elPreviewPane.scrollTop = scrollBefore;
      runFind({ scroll: false });
      showToast(t('toastReplacedAll', count));
      return;
    }

    const parts = [];
    let cursor = 0;
    for (const m of matches) {
      if (m.start > cursor) {
        parts.push(fullText.slice(cursor, m.start));
      }
      parts.push(expandReplacement(tpl, m, fullText));
      cursor = m.end;
    }
    if (cursor < fullText.length) {
      parts.push(fullText.slice(cursor));
    }
    const nextText = parts.join('');
    const count = matches.length;
    const activeBefore = document.activeElement;
    applyTextareaReplacement(0, fullText.length, nextText, activeBefore === elReplaceInput ? elReplaceInput : null);
    runFind({ scroll: false });
    showToast(t('toastReplacedAll', count));
  }

  function getSelectionSeedText() {
    if (state.viewMode !== 'preview' && document.activeElement === elTextarea) {
      const sel = elTextarea.value.slice(elTextarea.selectionStart, elTextarea.selectionEnd);
      if (sel && !sel.includes('\n') && sel.length <= 300) return sel;
    }
    const winSel = window.getSelection?.()?.toString() || '';
    if (winSel && !winSel.includes('\n') && winSel.length <= 300) {
      return winSel;
    }
    if (state.viewMode !== 'preview') {
      const sel = elTextarea.value.slice(elTextarea.selectionStart, elTextarea.selectionEnd);
      if (sel && !sel.includes('\n') && sel.length <= 300) return sel;
    }
    return '';
  }

  function openFindWidget(withReplace = false) {
    const wasOpen = state.find.open;
    const seed = getSelectionSeedText();
    state.find.open = true;
    if (withReplace) {
      state.find.replaceOpen = true;
    } else if (!wasOpen) {
      state.find.replaceOpen = false;
    }

    elFindWidget.classList.remove('hidden');
    elFindWidget.classList.toggle('below-toolbar', state.viewMode !== 'preview');
    $('btnFind').classList.add('active');

    if (seed) {
      state.find.query = seed;
      elFindInput.value = seed;
    } else {
      elFindInput.value = state.find.query;
    }
    elReplaceInput.value = state.find.replaceText;

    runFind({ scroll: false });
    if (withReplace && wasOpen && state.find.query && document.activeElement === elFindInput) {
      elReplaceInput.focus();
      elReplaceInput.select();
    } else {
      elFindInput.focus();
      elFindInput.select();
    }
  }

  function closeFindWidget() {
    if (!state.find.open) return;
    const lastMatch = state.find.activeIndex >= 0 ? state.find.matches[state.find.activeIndex] : null;
    state.find.open = false;
    elFindWidget.classList.add('hidden');
    $('btnFind').classList.remove('active');
    clearEditorHighlights();
    clearPreviewHighlights();
    scheduleMinimapDraw();
    if (state.viewMode !== 'preview' && state.activeFile) {
      elTextarea.focus();
      if (lastMatch && typeof lastMatch.start === 'number') {
        elTextarea.setSelectionRange(lastMatch.start, lastMatch.end);
      }
    }
  }

  const ZOOM_MIN = 0.1;  // 10%
  const ZOOM_MAX = 5.0;  // 500%

  function setZoom(nextZoom) {
    const clamped = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(nextZoom * 100) / 100));
    state.zoom = clamped;
    document.documentElement.style.setProperty('--preview-zoom', String(clamped));
    const pctInt = Math.round(clamped * 100);
    const pctText = `${pctInt}%`;
    elZoomLabel.textContent = pctText;
    elRailZoomLabel.textContent = pctText;
    const ratioPct = ((clamped - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN)) * 100;
    elZoomFill.style.height = `${ratioPct}%`;
    elZoomTrack.setAttribute('aria-valuenow', String(pctInt));
    scheduleMinimapDraw();
  }

  function stepZoom(direction) {
    const cur = state.zoom;
    const step = cur >= 2.0 ? 0.25 : 0.1;
    setZoom(cur + direction * step);
  }

  function saveCurrentFile() {
    if (!state.activeFile) return;
    clearTimeout(syncTimer);
    vscode.postMessage({
      type: 'saveFile',
      fsPath: state.activeFile.fsPath,
      content: state.activeFile.content,
    });
  }

  function requestExportPdf() {
    const content = state.activeFile ? state.activeFile.content : '';
    const title = state.activeFile ? state.activeFile.name : 'document.md';
    vscode.postMessage({
      type: 'exportPdf',
      fsPath: state.activeFile?.fsPath || '',
      title,
      content,
    });
  }

  function requestExportHtml() {
    const content = state.activeFile ? state.activeFile.content : '';
    const title = state.activeFile ? state.activeFile.name : 'document.md';
    vscode.postMessage({
      type: 'exportHtml',
      fsPath: state.activeFile?.fsPath || '',
      title,
      content,
    });
  }

  function insertSnippet(type) {
    const ta = elTextarea;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const val = ta.value;
    const sel = val.slice(start, end);

    const snippets = {
      h1: `# ${sel || 'Heading 1'}`,
      h2: `## ${sel || 'Heading 2'}`,
      h3: `### ${sel || 'Heading 3'}`,
      bold: `**${sel || 'bold'}**`,
      italic: `*${sel || 'italic'}*`,
      code: `\`${sel || 'code'}\``,
      codeblock: `\n\`\`\`js\n${sel || '// code'}\n\`\`\`\n`,
      list: `\n- ${sel || 'Item 1'}\n- Item 2\n`,
      task: `\n- [ ] ${sel || 'Task 1'}\n- [x] Task 2\n`,
      quote: `\n> ${sel || 'Note'}\n`,
      table: `\n| Column 1 | Column 2 | Column 3 |\n| :--- | :--- | :--- |\n| Value 1 | Value 2 | Value 3 |\n`,
      mermaid: `\n\`\`\`mermaid\nflowchart TD\n    A["Start"] --> B{"Condition?"}\n    B -- "Yes" --> C["Action A"]\n    B -- "No" --> D["Action B"]\n\`\`\`\n`,
    };

    const insert = snippets[type] || '';
    ta.value = val.slice(0, start) + insert + val.slice(end);
    ta.selectionStart = ta.selectionEnd = start + insert.length;
    ta.focus();
    ta.dispatchEvent(new Event('input'));
  }

  // Diagram Fullscreen Modal
  function applyDiagTransform() {
    elDiagStage.style.transform = `translate(${state.diagX}px, ${state.diagY}px) scale(${state.diagScale})`;
    elDiagZoomLabel.textContent = `${Math.round(state.diagScale * 100)}%`;
  }

  function openDiagramModal(svgHtml) {
    elDiagStage.innerHTML = svgHtml;
    state.diagScale = 1.25;
    state.diagX = 0;
    state.diagY = 0;
    applyDiagTransform();
    elDiagModal.classList.add('open');
  }

  function closeDiagramModal() {
    elDiagModal.classList.remove('open');
    elDiagStage.innerHTML = '';
  }

  $('btnDiagZoomIn').addEventListener('click', () => { state.diagScale = Math.min(4, state.diagScale + 0.2); applyDiagTransform(); });
  $('btnDiagZoomOut').addEventListener('click', () => { state.diagScale = Math.max(0.3, state.diagScale - 0.2); applyDiagTransform(); });
  $('btnDiagReset').addEventListener('click', () => { state.diagScale = 1; state.diagX = 0; state.diagY = 0; applyDiagTransform(); });
  $('btnDiagClose').addEventListener('click', closeDiagramModal);

  elDiagCanvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.12 : -0.12;
    state.diagScale = Math.min(4, Math.max(0.3, state.diagScale + delta));
    applyDiagTransform();
  }, { passive: false });

  elDiagCanvas.addEventListener('mousedown', (e) => {
    state.diagDragging = true;
    state.diagStartX = e.clientX - state.diagX;
    state.diagStartY = e.clientY - state.diagY;
  });
  window.addEventListener('mousemove', (e) => {
    if (!state.diagDragging) return;
    state.diagX = e.clientX - state.diagStartX;
    state.diagY = e.clientY - state.diagStartY;
    applyDiagTransform();
  });
  window.addEventListener('mouseup', () => { state.diagDragging = false; });
  window.addEventListener('blur', () => { state.diagDragging = false; });

  // UI Events
  $('btnToggleSidebar').addEventListener('click', () => setSidebarOpen(!state.sidebarOpen || state.zenMode));
  $('btnCloseSidebar').addEventListener('click', () => setSidebarOpen(false));
  $('btnToggleToc').addEventListener('click', () => setTocOpen(!state.tocOpen || state.zenMode));
  $('btnCloseToc').addEventListener('click', () => setTocOpen(false));
  $('btnZen').addEventListener('click', () => setZenMode(!state.zenMode));
  $('btnToggleMinimap').addEventListener('click', () => setMinimapOpen(!state.minimapOpen));

  const elLangDropdown = $('langDropdown');
  const elLangBtn = $('langBtn');
  const elLangMenu = $('langMenu');

  function setLangMenuOpen(open) {
    const isOpen = Boolean(open);
    elLangDropdown.classList.toggle('open', isOpen);
    elLangMenu.classList.toggle('hidden', !isOpen);
    elLangBtn.setAttribute('aria-expanded', String(isOpen));
  }

  elLangBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setLangMenuOpen(elLangMenu.classList.contains('hidden'));
  });

  elLangMenu.querySelectorAll('.lang-option').forEach((opt) => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      const lang = opt.dataset.lang;
      setLangMenuOpen(false);
      setLanguage(lang, true);
    });
  });

  document.addEventListener('click', (e) => {
    if (!elLangDropdown.contains(e.target)) {
      setLangMenuOpen(false);
    }
  });
  window.addEventListener('blur', () => setLangMenuOpen(false));
  elLangDropdown.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !elLangMenu.classList.contains('hidden')) {
      e.preventDefault();
      e.stopPropagation();
      setLangMenuOpen(false);
      elLangBtn.focus();
    }
  });

  $('modePreview').addEventListener('click', () => setViewMode('preview'));
  $('modeSplit').addEventListener('click', () => setViewMode('split'));
  $('modeEdit').addEventListener('click', () => setViewMode('edit'));

  $('btnZoomIn').addEventListener('click', () => stepZoom(1));
  $('btnZoomOut').addEventListener('click', () => stepZoom(-1));
  elZoomLabel.addEventListener('click', () => setZoom(1));
  elRailZoomLabel.addEventListener('click', () => setZoom(1));

  // Water-column vertical zoom bar drag + wheel + keyboard (10% - 500%)
  let zoomTrackDragging = false;
  function applyZoomFromClientY(clientY) {
    const rect = elZoomTrack.getBoundingClientRect();
    if (rect.height <= 0) return;
    const ratio = Math.min(1, Math.max(0, (rect.bottom - clientY) / rect.height));
    const raw = ZOOM_MIN + ratio * (ZOOM_MAX - ZOOM_MIN);
    let snapped = Math.round(raw * 20) / 20;
    if (Math.abs(snapped - 1.0) <= 0.05 && Math.abs(raw - 1.0) <= 0.04) {
      snapped = 1.0;
    }
    setZoom(snapped);
  }
  elZoomTrack.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    zoomTrackDragging = true;
    elZoomTrack.classList.add('dragging');
    elZoomRail.classList.add('active-drag');
    applyZoomFromClientY(e.clientY);
    e.preventDefault();
  });
  window.addEventListener('mousemove', (e) => {
    if (zoomTrackDragging) applyZoomFromClientY(e.clientY);
  });
  const releaseZoomDrag = () => {
    if (!zoomTrackDragging) return;
    zoomTrackDragging = false;
    elZoomTrack.classList.remove('dragging');
    elZoomRail.classList.remove('active-drag');
  };
  window.addEventListener('mouseup', releaseZoomDrag);
  window.addEventListener('blur', releaseZoomDrag);
  elZoomRail.addEventListener('wheel', (e) => {
    e.preventDefault();
    stepZoom(e.deltaY < 0 ? 1 : -1);
  }, { passive: false });
  elZoomTrack.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); stepZoom(1); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); stepZoom(-1); }
    else if (e.key === 'Home') { e.preventDefault(); setZoom(ZOOM_MIN); }
    else if (e.key === 'End') { e.preventDefault(); setZoom(ZOOM_MAX); }
  });

  // Minimap scrubbing
  let minimapDragging = false;
  function scrollFromMinimapY(clientY) {
    const rect = elMinimapBox.getBoundingClientRect();
    const mapH = rect.height;
    const scrollH = elPreviewPane.scrollHeight;
    const clientH = elPreviewPane.clientHeight;
    const maxScroll = Math.max(0, scrollH - clientH);
    if (mapH <= 0 || maxScroll <= 0) return;
    const vpH = Math.max(16, Math.min(mapH, (clientH / scrollH) * mapH));
    const localY = clientY - rect.top;
    const denom = Math.max(1, mapH - vpH);
    const ratio = Math.min(1, Math.max(0, (localY - vpH / 2) / denom));
    const prevBehavior = elPreviewPane.style.scrollBehavior;
    elPreviewPane.style.scrollBehavior = 'auto';
    elPreviewPane.scrollTop = ratio * maxScroll;
    elPreviewPane.style.scrollBehavior = prevBehavior;
  }
  elMinimapBox.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    minimapDragging = true;
    elMinimapBox.classList.add('dragging');
    scrollFromMinimapY(e.clientY);
    e.preventDefault();
  });
  window.addEventListener('mousemove', (e) => {
    if (minimapDragging) scrollFromMinimapY(e.clientY);
  });
  const releaseMinimapDrag = () => {
    if (!minimapDragging) return;
    minimapDragging = false;
    elMinimapBox.classList.remove('dragging');
  };
  window.addEventListener('mouseup', releaseMinimapDrag);
  window.addEventListener('blur', releaseMinimapDrag);
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      scheduleMinimapDraw();
      if (state.find.open && state.viewMode !== 'preview') {
        elEditorBackdrop.scrollTop = elTextarea.scrollTop;
        elEditorBackdrop.scrollLeft = elTextarea.scrollLeft;
      }
    });
    ro.observe(elPreviewPane);
    ro.observe(elMdPreview);
    ro.observe(elTextarea);
  }
  window.addEventListener('resize', scheduleMinimapDraw);

  elPreviewPane.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      stepZoom(e.deltaY < 0 ? 1 : -1);
    }
  }, { passive: false });

  $('btnOpenFolder').addEventListener('click', () => vscode.postMessage({ type: 'openFolderPicker' }));
  $('btnOpenFiles').addEventListener('click', () => vscode.postMessage({ type: 'openFilePicker' }));
  $('btnNewFile').addEventListener('click', () => vscode.postMessage({ type: 'createNewFile' }));
  $('btnRefreshDir').addEventListener('click', () => vscode.postMessage({ type: 'refreshFolder' }));
  elBtnScanCurrent.addEventListener('click', () => setFolderScanMode('current'));
  elBtnScanFlat.addEventListener('click', () => setFolderScanMode('flat'));
  $('btnFind').addEventListener('click', () => {
    if (state.find.open) closeFindWidget();
    else openFindWidget(false);
  });

  // Find & Replace widget events
  elBtnToggleReplace.addEventListener('click', () => {
    state.find.replaceOpen = !state.find.replaceOpen;
    updateFindStatusUi();
    if (state.find.replaceOpen) elReplaceInput.focus();
    else elFindInput.focus();
  });
  elBtnFindCase.addEventListener('click', () => {
    state.find.matchCase = !state.find.matchCase;
    persistUiPrefs();
    runFind({ scroll: false });
    elFindInput.focus();
  });
  elBtnFindWord.addEventListener('click', () => {
    state.find.wholeWord = !state.find.wholeWord;
    persistUiPrefs();
    runFind({ scroll: false });
    elFindInput.focus();
  });
  elBtnFindRegex.addEventListener('click', () => {
    state.find.useRegex = !state.find.useRegex;
    persistUiPrefs();
    runFind({ scroll: false });
    elFindInput.focus();
  });
  elBtnPreserveCase.addEventListener('click', () => {
    state.find.preserveCase = !state.find.preserveCase;
    persistUiPrefs();
    updateFindStatusUi();
    elReplaceInput.focus();
  });
  elBtnFindPrev.addEventListener('click', () => stepFind(-1));
  elBtnFindNext.addEventListener('click', () => stepFind(1));
  $('btnFindClose').addEventListener('click', closeFindWidget);
  elBtnReplaceOne.addEventListener('click', replaceCurrentMatch);
  elBtnReplaceAll.addEventListener('click', replaceAllMatches);

  elFindInput.addEventListener('input', () => {
    state.find.query = elFindInput.value;
    runFind({ scroll: false });
  });
  elFindInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      stepFind(e.shiftKey ? -1 : 1);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeFindWidget();
    }
  });
  elReplaceInput.addEventListener('input', () => {
    state.find.replaceText = elReplaceInput.value;
  });
  elReplaceInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.altKey) {
      e.preventDefault();
      replaceAllMatches();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      replaceCurrentMatch();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeFindWidget();
    }
  });

  $('btnSave').addEventListener('click', saveCurrentFile);
  $('btnExportPdf').addEventListener('click', requestExportPdf);
  $('btnExportHtml').addEventListener('click', requestExportHtml);

  // PDF Settings Modal (Header, Footer, Page Number, A4 Layout)
  function syncPdfInputDisabledState() {
    const hOn = $('pdfShowHeaderChk').checked;
    const fOn = $('pdfShowFooterChk').checked;
    const pOn = $('pdfShowPageNumChk').checked;
    $('pdfHeaderLeftInput').disabled = !hOn;
    $('pdfHeaderRightInput').disabled = !hOn;
    $('pdfFooterLeftInput').disabled = !fOn;
    $('pdfFooterRightInput').disabled = !fOn;
    $('pdfPageNumPosSelect').disabled = !pOn;
    $('pdfPageNumFmtInput').disabled = !pOn;
  }

  function populatePdfSettingsForm(cfg) {
    const c = cfg || state.pdfConfig;
    $('pdfThemeSelect').value = c.theme === 'dark' ? 'dark' : 'light';
    $('pdfFormatSelect').value = c.pageFormat || 'A4';
    $('pdfMarginInput').value = String(c.marginMm ?? 14);
    $('pdfIncludeTocChk').checked = c.includeToc !== false;
    $('pdfShowHeaderChk').checked = c.showHeader !== false;
    $('pdfHeaderLeftInput').value = c.headerLeft ?? '{title}';
    $('pdfHeaderRightInput').value = c.headerRight ?? 'MD Studio';
    $('pdfShowFooterChk').checked = c.showFooter !== false;
    $('pdfFooterLeftInput').value = c.footerLeft ?? '';
    $('pdfFooterRightInput').value = c.footerRight ?? '';
    $('pdfShowPageNumChk').checked = c.showPageNumber !== false;
    $('pdfPageNumPosSelect').value = c.pageNumberPosition || 'footer-right';
    $('pdfPageNumFmtInput').value = c.pageNumberFormat ?? '{page} / {total}';
    syncPdfInputDisabledState();
  }

  function collectPdfSettingsFromForm() {
    const marginVal = Number($('pdfMarginInput').value);
    return {
      theme: $('pdfThemeSelect').value === 'dark' ? 'dark' : 'light',
      pageFormat: $('pdfFormatSelect').value || 'A4',
      marginMm: Number.isFinite(marginVal) ? Math.min(40, Math.max(0, marginVal)) : 14,
      includeToc: $('pdfIncludeTocChk').checked,
      showHeader: $('pdfShowHeaderChk').checked,
      headerLeft: $('pdfHeaderLeftInput').value,
      headerRight: $('pdfHeaderRightInput').value,
      showFooter: $('pdfShowFooterChk').checked,
      footerLeft: $('pdfFooterLeftInput').value,
      footerRight: $('pdfFooterRightInput').value,
      showPageNumber: $('pdfShowPageNumChk').checked,
      pageNumberPosition: $('pdfPageNumPosSelect').value,
      pageNumberFormat: $('pdfPageNumFmtInput').value,
    };
  }

  function openPdfSettingsModal() {
    populatePdfSettingsForm(state.pdfConfig);
    elPdfModal.classList.add('open');
  }

  function closePdfSettingsModal() {
    elPdfModal.classList.remove('open');
  }

  $('btnPdfSettings').addEventListener('click', openPdfSettingsModal);
  $('btnClosePdfSettings').addEventListener('click', closePdfSettingsModal);
  $('btnCancelPdfSettings').addEventListener('click', closePdfSettingsModal);
  elPdfModal.addEventListener('click', (e) => {
    if (e.target === elPdfModal) closePdfSettingsModal();
  });
  $('pdfShowHeaderChk').addEventListener('change', syncPdfInputDisabledState);
  $('pdfShowFooterChk').addEventListener('change', syncPdfInputDisabledState);
  $('pdfShowPageNumChk').addEventListener('change', syncPdfInputDisabledState);

  $('btnSavePdfSettings').addEventListener('click', () => {
    const next = collectPdfSettingsFromForm();
    state.pdfConfig = { ...state.pdfConfig, ...next };
    vscode.postMessage({ type: 'updatePdfSettings', settings: next });
    closePdfSettingsModal();
    showToast(t('toastPdfSettingsSaved'));
  });

  $('btnSaveAndExportPdf').addEventListener('click', () => {
    const next = collectPdfSettingsFromForm();
    state.pdfConfig = { ...state.pdfConfig, ...next };
    vscode.postMessage({ type: 'updatePdfSettings', settings: next });
    closePdfSettingsModal();
    requestExportPdf();
  });
  $('btnOpenRaw').addEventListener('click', () => {
    if (state.activeFile) {
      vscode.postMessage({ type: 'openInVscodeEditor', fsPath: state.activeFile.fsPath });
    }
  });

  elFileSearch.addEventListener('input', renderFileList);
  elTocSearch.addEventListener('input', renderTocList);

  document.querySelectorAll('.ed-btn[data-md]').forEach((btn) => {
    btn.addEventListener('click', () => insertSnippet(btn.dataset.md));
  });

  elTextarea.addEventListener('input', () => {
    if (!state.activeFile) return;
    const activePath = state.activeFile.fsPath;
    const activeKey = normPath(activePath);
    state.activeFile.content = elTextarea.value;
    state.activeFile.dirty = normalizeEol(state.activeFile.content) !== normalizeEol(state.activeFile.savedContent);
    if (state.activeFile.dirty) {
      state.drafts.set(activeKey, {
        content: state.activeFile.content,
        savedContent: state.activeFile.savedContent,
        dirty: true,
      });
    } else {
      state.drafts.delete(activeKey);
    }
    updateHeaderAndStats();
    renderFileList();
    if (state.find.open && state.viewMode !== 'preview') {
      runFind({ scroll: false });
    }

    clearTimeout(editTimer);
    editTimer = setTimeout(() => {
      if (state.activeFile && samePath(state.activeFile.fsPath, activePath)) {
        renderMarkdown(state.activeFile.content);
      }
    }, 200);

    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      if (state.activeFile && samePath(state.activeFile.fsPath, activePath)) {
        vscode.postMessage({
          type: 'editContent',
          fsPath: activePath,
          content: state.activeFile.content,
        });
      }
    }, 150);
  });

  elTextarea.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = elTextarea.selectionStart;
      const end = elTextarea.selectionEnd;
      elTextarea.value = elTextarea.value.slice(0, s) + '  ' + elTextarea.value.slice(end);
      elTextarea.selectionStart = elTextarea.selectionEnd = s + 2;
      elTextarea.dispatchEvent(new Event('input'));
    }
  });

  elTextarea.addEventListener('scroll', () => {
    elEditorBackdrop.scrollTop = elTextarea.scrollTop;
    elEditorBackdrop.scrollLeft = elTextarea.scrollLeft;
    if (state.viewMode !== 'split' || !$('chkSyncScroll').checked) return;
    const maxEd = elTextarea.scrollHeight - elTextarea.clientHeight;
    const maxPv = elPreviewPane.scrollHeight - elPreviewPane.clientHeight;
    if (maxEd > 0 && maxPv > 0) {
      elPreviewPane.scrollTop = (elTextarea.scrollTop / maxEd) * maxPv;
    }
  });

  elPreviewPane.addEventListener('scroll', () => {
    updateScrollSpy();
    updateMinimapViewport();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && elPdfModal.classList.contains('open')) {
      closePdfSettingsModal();
      return;
    }
    if (e.key === 'Escape' && elDiagModal.classList.contains('open')) {
      closeDiagramModal();
      return;
    }
    if (e.key === 'Escape' && state.find.open) {
      e.preventDefault();
      closeFindWidget();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'z') {
      const tag = document.activeElement?.tagName;
      if (
        tag !== 'INPUT' &&
        tag !== 'TEXTAREA' &&
        state.viewMode === 'preview' &&
        state.activeFile
      ) {
        const stack = previewUndoMap.get(normPath(state.activeFile.fsPath));
        if (stack && stack.length > 0) {
          e.preventDefault();
          const prevText = stack.pop();
          const scrollBefore = elPreviewPane.scrollTop;
          void commitPreviewContentUpdate(prevText, false).then(() => {
            elPreviewPane.scrollTop = scrollBefore;
            if (state.find.open) runFind({ scroll: false, preserveIndex: true });
          });
          return;
        }
      }
    }
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      openFindWidget(false);
    } else if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'h') {
      e.preventDefault();
      openFindWidget(true);
    } else if (e.key === 'F3' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      if (!state.find.open) {
        openFindWidget(false);
      } else {
        stepFind(e.shiftKey ? -1 : 1);
      }
    } else if (state.find.open && e.altKey && !e.ctrlKey && !e.metaKey) {
      const k = e.key.toLowerCase();
      if (k === 'c') {
        e.preventDefault();
        elBtnFindCase.click();
        return;
      } else if (k === 'w') {
        e.preventDefault();
        elBtnFindWord.click();
        return;
      } else if (k === 'r') {
        e.preventDefault();
        elBtnFindRegex.click();
        return;
      } else if (k === 'p' && state.find.replaceOpen) {
        e.preventDefault();
        elBtnPreserveCase.click();
        return;
      }
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveCurrentFile();
    } else if ((e.ctrlKey || e.metaKey) && e.altKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      requestExportPdf();
    } else if ((e.ctrlKey || e.metaKey) && (e.key === '=' || e.key === '+')) {
      e.preventDefault();
      stepZoom(1);
    } else if ((e.ctrlKey || e.metaKey) && e.key === '-') {
      e.preventDefault();
      stepZoom(-1);
    } else if ((e.ctrlKey || e.metaKey) && e.key === '0') {
      e.preventDefault();
      setZoom(1);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b' && document.activeElement !== elTextarea) {
      e.preventDefault();
      setSidebarOpen(!state.sidebarOpen || state.zenMode);
    } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
      e.preventDefault();
      setTocOpen(!state.tocOpen || state.zenMode);
    } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = document.activeElement?.tagName;
      if (
        tag !== 'INPUT' &&
        tag !== 'TEXTAREA' &&
        tag !== 'SELECT' &&
        !elPdfModal.classList.contains('open') &&
        !elDiagModal.classList.contains('open')
      ) {
        if (e.key.toLowerCase() === 'm') setMinimapOpen(!state.minimapOpen);
      }
    }
  });

  window.addEventListener('message', (event) => {
    const msg = event.data;
    if (!msg || typeof msg !== 'object') return;

    switch (msg.type) {
      case 'initState': {
        const nextRoot = msg.rootDir || '';
        if (state.rootDir && nextRoot && !samePath(state.rootDir, nextRoot)) {
          state.drafts.clear();
          previewUndoMap.clear();
        }
        state.files = Array.isArray(msg.files) ? msg.files : [];
        if (Array.isArray(msg.openFiles)) {
          state.openFiles = new Set(msg.openFiles.map((p) => normPath(p)).filter(Boolean));
        }
        state.rootDir = nextRoot;
        state.rootName = msg.rootName || 'Workspace';
        if (msg.folderScanMode === 'current' || msg.folderScanMode === 'flat') {
          state.folderScanMode = msg.folderScanMode;
        }
        if (msg.lang && I18N[msg.lang]) {
          state.lang = msg.lang;
        }
        persistUiPrefs();
        if (msg.pdfConfig && typeof msg.pdfConfig === 'object') {
          state.pdfConfig = { ...state.pdfConfig, ...msg.pdfConfig };
        }
        applyI18n();
        setActiveFileData(msg.activeFile, true);
        break;
      }
      case 'pdfSettingsUpdated': {
        if (msg.pdfConfig && typeof msg.pdfConfig === 'object') {
          state.pdfConfig = { ...state.pdfConfig, ...msg.pdfConfig };
          if (elPdfModal.classList.contains('open')) {
            populatePdfSettingsForm(state.pdfConfig);
          }
        }
        break;
      }
      case 'loadFileContent': {
        setActiveFileData(msg, true);
        break;
      }
      case 'filesUpdated': {
        state.files = Array.isArray(msg.files) ? msg.files : [];
        if (Array.isArray(msg.openFiles)) {
          state.openFiles = new Set(msg.openFiles.map((p) => normPath(p)).filter(Boolean));
        }
        if (msg.folderScanMode === 'current' || msg.folderScanMode === 'flat') {
          state.folderScanMode = msg.folderScanMode;
          persistUiPrefs();
          applyFolderScanModeUi();
        }
        renderFileList();
        break;
      }
      case 'openFilesUpdated': {
        state.openFiles = new Set(
          (Array.isArray(msg.openFiles) ? msg.openFiles : [])
            .map((p) => normPath(p))
            .filter(Boolean)
        );
        renderFileList();
        break;
      }
      case 'diskFileChanged': {
        if (!state.activeFile || !samePath(state.activeFile.fsPath, msg.fsPath)) return;
        if (state.activeFile.dirty) return;
        if (state.activeFile.content === msg.content) return;
        clearTimeout(editTimer);
        clearTimeout(syncTimer);
        state.activeFile.content = msg.content;
        state.activeFile.savedContent = msg.content;
        elTextarea.value = msg.content;
        updateHeaderAndStats();
        renderFileList();
        renderMarkdown(msg.content);
        if (state.find.open && state.viewMode !== 'preview') {
          runFind({ scroll: false, preserveIndex: true });
        }
        break;
      }
      case 'externalContentUpdate': {
        if (!state.activeFile || !samePath(state.activeFile.fsPath, msg.fsPath)) return;
        state.activeFile.dirty = Boolean(msg.dirty);
        if (!state.activeFile.dirty) {
          state.activeFile.savedContent = msg.content;
          state.drafts.delete(normPath(msg.fsPath));
        }
        if (normalizeEol(elTextarea.value) === normalizeEol(msg.content)) {
          updateHeaderAndStats();
          renderFileList();
          return;
        }
        clearTimeout(editTimer);
        clearTimeout(syncTimer);
        state.activeFile.content = msg.content;
        elTextarea.value = msg.content;
        updateHeaderAndStats();
        renderFileList();
        renderMarkdown(msg.content);
        if (state.find.open && state.viewMode !== 'preview') {
          runFind({ scroll: false, preserveIndex: true });
        }
        break;
      }
      case 'fileSaved': {
        state.drafts.delete(normPath(msg.fsPath));
        if (!state.activeFile || !samePath(state.activeFile.fsPath, msg.fsPath)) {
          renderFileList();
          return;
        }
        state.activeFile.savedContent = msg.content ?? state.activeFile.content;
        state.activeFile.dirty = false;
        updateHeaderAndStats();
        renderFileList();
        showToast(t('toastSaved', state.activeFile.name));
        break;
      }
    }
  });

  // Initial UI defaults before initState arrives
  setZoom(1);
  setSidebarOpen(state.sidebarOpen);
  setTocOpen(state.tocOpen);
  setMinimapOpen(state.minimapOpen);
  applyI18n();
  vscode.postMessage({ type: 'ready' });
})();
