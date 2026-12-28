<div align="center">

<img src="media/icon.png" alt="MD Studio Icon" width="96" />

# MD Studio

**Dark-mode Markdown & Mermaid workspace for VS Code — featuring a flat engineering UI, collapsible Local Files & Outline scroll-spy sidebars, live Document Minimap, water-column Zoom (10%–500%), EN / 日本語 / Tiếng Việt localization, and offline two-pass PDF export with a clickable Page 1 Table of Contents.**

[![VS Code Engine](https://img.shields.io/badge/VS%20Code-%5E1.85.0-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white)](https://code.visualstudio.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Mermaid](https://img.shields.io/badge/Mermaid-v11%20Offline-FF3670?style=flat-square)](https://mermaid.js.org/)
[![Marked](https://img.shields.io/badge/Marked-v12%20Offline-222222?style=flat-square)](https://marked.js.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/Version-1.1.1-388BFD?style=flat-square)](CHANGELOG.md)
[![Languages](https://img.shields.io/badge/UI-EN%20%7C%20%E6%97%A5%E6%9C%AC%E8%AA%9E%20%7C%20VI-10B981?style=flat-square)](#multilingual-interface)

[English](README.md) · [Tiếng Việt](README.vi.md) · [日本語](README.ja.md) · [Release Notes](CHANGELOG.md)

</div>

---

## Preview & Sample Output

<p align="center">
  <img src="demo/screenshot_1.jpg" alt="MD Studio Dark-Mode Workspace in VS Code" width="100%" />
</p>
<p align="center">
  <em>Dark-mode MD Studio workspace: Local Files sidebar, live Markdown preview, Water-Column Zoom &amp; Document Minimap, and Outline scroll-spy.</em>
</p>

<p align="center">
  <img src="demo/screenshot_2.jpg" alt="Exported PDF Page 1 Clickable Table of Contents" width="680" />
</p>
<p align="center">
  <em>Two-pass offline PDF output (Light print theme) with Page 1 clickable Table of Contents, custom header/footer, and exact page numbers.</em>
</p>

> **Sample Exported PDF:** [Open `demo/README.pdf`](demo/README.pdf) *(exported directly from `README.md` using MD Studio — click on GitHub to view in the built-in PDF viewer or download).*

---

## Why MD Studio?

Standard Markdown previews fall short when working with architecture specs, Mermaid-heavy technical docs, and formal deliverables that need clean PDF pagination. **MD Studio** gives you a self-contained, offline-first documentation studio right inside VS Code:

- **Zero external runtime dependencies for rendering**: Bundles `marked` and `mermaid` locally into the extension (`media/vendor/`), so diagrams and previews work offline.
- **Built-in Two-Pass PDF Engine**: Uses your local Microsoft Edge or Google Chrome via a lightweight zero-dependency Chrome DevTools Protocol (CDP) client — generating vector Mermaid diagrams, clickable Page 1 Table of Contents with exact page numbers, PDF bookmarks (`/Outlines`), and customizable headers/footers.

---

## Key Features

### 1. Flat Dark-Mode Engineering Workspace
- **Preview · Split · Edit** modes with optional **Synchronized Scrolling** (`Sync scroll`).
- **VS Code-Style Find & Replace (`Ctrl+F` / `Ctrl+H`)**: Works across Preview, Split, and Edit modes without forcing view-mode switches; supports **Match Case** (`Alt+C`), **Whole Word** (`Alt+W`), **Regex** (`Alt+R` with `$1`–`$99` capture groups), **Preserve Case** (`Alt+P`), synchronized editor/preview highlights, Minimap match ticks, non-jumping typing, and `Ctrl+Z` undo.
- **Markdown & Mermaid Snippet Toolbar**: One-click insertion for `H1`–`H3`, Bold, Italic, inline code, code blocks, lists, task lists, blockquotes, tables, and Mermaid diagrams.
- **GitHub Flavored Markdown & Alerts**: Supports `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, and `[!CAUTION]` callouts plus one-click **Copy Code** buttons.
- **Focus Mode**: Hides surrounding sidebars for distraction-free reading and writing.

### 2. Navigation, Outline & Live Minimap
- **Collapsible Local Files Sidebar (`Ctrl+B`)**:
  - Toggle between **Current folder** (top-level `.md`/`.markdown` files only) and **Flat all** (recursive flatten across subfolders).
  - Click a file to open it in the current tab, or hover an unopened file and click **`MD-TAB`** to open it in a dedicated tab (one tab per file).
  - Create new `.md` files from a template or open raw text in VS Code's native editor.
- **`MD-tab` & `MD-win` Quick Launchers**: Distinct `MD-tab` (open in Custom Editor tab) and `MD-win` (detach into a floating VS Code/Antigravity window) buttons on editor title bars and right-click context menus.
- **Outline Scroll-Spy (`Ctrl+Shift+O`)**: Dedicated heading tree for the active document with instant search filtering, independent smooth scrolling for long documents, and auto-scroll tracking of the active section *(paused while your pointer is inside the Outline)*.
- **Live Document Minimap (`M`)**: Real-time canvas-rendered block minimap inside the preview pane with search match indicators and clickable/draggable viewport scrubbing.

### 3. Precision Zoom & Interactive Diagram Viewer
- **Water-Column Zoom Rail (10%–500%)**: Floating inside-right vertical zoom gauge synced with the topbar `− / 100% / +` strip and keyboard shortcuts (`Ctrl+=`, `Ctrl+-`, `Ctrl+0`).
- **Mermaid Diagram Cards & Lightbox Modal**:
  - Copy raw Mermaid source directly from any diagram card.
  - Open any diagram in a full-screen interactive modal with **drag-to-pan** and **scroll/button zoom (30%–400%)**.

### 4. Offline Two-Pass PDF & Print-Ready HTML Export
- **Page 1 Clickable Table of Contents**: Pass 1 prints the document and parses PDF `/Dests` to map every heading to its exact page number; Pass 2 stamps the real page numbers onto the Page 1 TOC and produces clickable internal links + PDF outline bookmarks.
- **Auto-Fitted Vector Mermaid Diagrams**: Wide and tall diagrams scale cleanly within A4 / Letter / Legal printable bounds without clipping.
- **Customizable Header, Footer & Page Numbers**: Configure directly inside the in-app **PDF Export Settings** modal or VS Code settings with dynamic placeholders (`{title}`, `{filename}`, `{date}`, `{page}`, `{total}`).
- **Light & Dark PDF Themes**: Use `light` for crisp printing or `dark` to match the Studio canvas.
- **Standalone Print-Ready HTML**: Export self-contained HTML files ready for browser viewing or archiving.

### 5. Multilingual Interface
Icon-equipped topbar dropdown (Globe for **English (`en`)**, country flags for **Tiếng Việt (`vi`)** and **日本語 (`ja`)**), or automatic detection from VS Code's display language (`mdStudio.defaultLanguage = "auto"`).

---

## Installation

### Option A: Install from Pre-built `.vsix` (Recommended for Users)
1. Download [`md-studio-1.1.1.vsix`](md-studio-1.1.1.vsix) directly from this repository (or from the **Releases** page).
2. In VS Code, open the **Extensions** view (`Ctrl+Shift+X`), click `...` (Views and More Actions) → **Install from VSIX...**, and select the downloaded `.vsix` file.
   - Or install via CLI:
     ```bash
     code --install-extension md-studio-1.1.1.vsix
     ```

### Option B: Build from Source (For Developers)
**Prerequisites:** Node.js 18+ and npm. For PDF export & E2E tests, Microsoft Edge, Google Chrome, or Chromium must be installed.

```bash
# 1. Clone the repository
git clone https://github.com/ptdung91dev/md-studio.git
cd md-studio

# 2. Install dependencies
npm install

# 3. Copy vendor assets (marked, mermaid) & compile TypeScript
npm run build

# 4. Run syntax, unit, and E2E PDF export tests
npm test

# 5. Package into a .vsix file
npm run package
```

To test in VS Code while developing, open the folder in VS Code and press `F5` (or launch an Extension Development Host with `--extensionDevelopmentPath=.`).

---

## Usage & Commands

| Command | Title | Access |
| :--- | :--- | :--- |
| `mdStudio.openInTab` | `MD Studio: Open in New Tab (MD-tab)` | Editor title bar, Tab title context menu, Editor context menu, Explorer `.md` context menu, Command Palette |
| `mdStudio.openInWindow` | `MD Studio: Open in New Window (MD-win)` | Editor title bar, Tab title context menu, Editor context menu, Explorer `.md` context menu, Command Palette |
| `mdStudio.openFile` | `MD Studio: Open Preview & Editor Studio` | Command Palette |
| `mdStudio.openFolder` | `MD Studio: Open Folder in Studio` | Explorer folder context menu, Command Palette |
| `mdStudio.exportPdf` | `MD Studio: Export Markdown to PDF` | Editor title bar, Editor context menu, Explorer `.md` context menu, Command Palette |
| `mdStudio.exportHtml` | `MD Studio: Export Print-Ready HTML` | Command Palette |
| `mdStudio.editor` | Custom Editor (`*.md`, `*.markdown`) | Right-click file → **Open With...** → **MD Studio** |

---

## Keyboard Shortcuts

| Shortcut (Windows/Linux) | Shortcut (macOS) | Action |
| :--- | :--- | :--- |
| `Ctrl+F` | `Cmd+F` | Open Find bar *(seeds from current selection)* |
| `Ctrl+H` | `Cmd+H` | Open Find & Replace bar |
| `Enter` / `F3` | `Enter` / `F3` | Jump to Next Match *(in Find input / global)* |
| `Shift+Enter` / `Shift+F3` | `Shift+Enter` / `Shift+F3` | Jump to Previous Match |
| `Ctrl+Alt+Enter` | `Cmd+Alt+Enter` | Replace All *(in Replace input)* |
| `Alt+C` / `Alt+W` / `Alt+R` / `Alt+P` | `Alt+C` / `Alt+W` / `Alt+R` / `Alt+P` | Toggle Match Case / Whole Word / Regex / Preserve Case |
| `Ctrl+S` | `Cmd+S` | Save current Markdown file |
| `Ctrl+Alt+P` | `Cmd+Alt+P` | Export Markdown to PDF |
| `Ctrl+B` | `Cmd+B` | Toggle Local Files sidebar *(outside textarea)* |
| `Ctrl+Shift+O` | `Cmd+Shift+O` | Toggle Outline sidebar |
| `M` | `M` | Toggle Live Document Minimap *(outside inputs/modals)* |
| `Ctrl+=` / `Ctrl+-` / `Ctrl+0` | `Cmd+=` / `Cmd+-` / `Cmd+0` | Zoom In / Zoom Out / Reset 100% |
| `Tab` | `Tab` | Insert 2 spaces inside the Markdown editor |
| `Esc` | `Esc` | Close Find bar, Diagram Viewer, or PDF Settings modal |

---

## Configuration

All settings are under the `mdStudio.*` namespace (and PDF layout options can also be adjusted from the in-app **PDF Settings** dialog):

| Setting | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `mdStudio.defaultLanguage` | `"auto" \| "en" \| "ja" \| "vi"` | `"auto"` | Default UI language (`auto` follows VS Code's language) |
| `mdStudio.folderScanMode` | `"current" \| "flat"` | `"flat"` | Default Local Files scan mode (`current` = current folder only, `flat` = flatten subfolders) |
| `mdStudio.pdfTheme` | `"light" \| "dark"` | `"light"` | PDF paper theme (`light` for printing, `dark` for Studio style) |
| `mdStudio.pdfFormat` | `"A4" \| "Letter" \| "Legal"` | `"A4"` | Paper format for exported PDFs |
| `mdStudio.pdfMarginMm` | `number` (`0`–`40`) | `14` | Page margin in millimeters |
| `mdStudio.pdfIncludeToc` | `boolean` | `true` | Include clickable Page 1 Table of Contents with page numbers |
| `mdStudio.pdfShowHeader` | `boolean` | `true` | Show page header on exported PDFs |
| `mdStudio.pdfHeaderLeft` | `string` | `"{title}"` | Left header text (`{title}`, `{filename}`, `{date}`) |
| `mdStudio.pdfHeaderRight` | `string` | `"MD Studio"` | Right header text (`{title}`, `{filename}`, `{date}`) |
| `mdStudio.pdfShowFooter` | `boolean` | `true` | Show page footer on exported PDFs |
| `mdStudio.pdfFooterLeft` | `string` | `""` | Left footer text (`{title}`, `{filename}`, `{date}`) |
| `mdStudio.pdfFooterRight` | `string` | `""` | Right footer text (`{title}`, `{filename}`, `{date}`) |
| `mdStudio.pdfShowPageNumber` | `boolean` | `true` | Show page numbers on exported PDFs |
| `mdStudio.pdfPageNumberPosition` | `"footer-right" \| "footer-center" \| "footer-left" \| "header-right" \| "header-left"` | `"footer-right"` | Position of page numbers in header or footer |
| `mdStudio.pdfPageNumberFormat` | `string` | `"{page} / {total}"` | Page number format (`{page}`, `{total}`) |
| `mdStudio.openPdfAfterExport` | `boolean` | `true` | Automatically open the generated PDF after export |
| `mdStudio.browserExecutablePath` | `string` | `""` | Custom path to Edge / Chrome / Chromium executable for PDF export |

---

## Project Architecture

```text
md-studio/
├── src/
│   ├── extension.ts        # Extension activation, commands, standalone & custom editor sessions
│   ├── studioProvider.ts   # Webview HTML shell, CustomTextEditorProvider, workspace file IPC
│   ├── markdownScanner.ts  # Current-folder vs recursive flat Markdown file scanner
│   ├── pdfExporter.ts      # Headless Edge/Chrome launcher & two-pass CDP PDF generator
│   ├── cdpClient.ts        # Zero-dependency Chrome DevTools Protocol WebSocket client
│   ├── printHtml.ts        # Offline print-ready HTML & Page 1 TOC builder
│   ├── pdfTocParser.ts     # PDF /Dests & /Outlines parser for exact heading page mapping
│   ├── pdfSettings.ts      # VS Code configuration reader/updater for PDF options
│   ├── hostI18n.ts         # Host-side EN / JA / VI localized messages
│   └── pathUtils.ts        # Cross-platform path normalization helpers
├── media/
│   ├── studio.js           # Webview controller (marked, mermaid, find/replace, minimap, zoom rail)
│   ├── studio.css          # Dark-mode flat engineering stylesheet
│   ├── md-*.svg            # Light/dark toolbar & menu icons (MD, MD-tab, MD-win)
│   └── icon.png            # Extension icon
├── scripts/
│   ├── build.mjs           # Copies marked & mermaid vendor bundles + runs tsc
│   └── test.mjs            # Syntax, unit, and real headless-browser E2E PDF tests
├── CHANGELOG.md            # Release notes for all versions
├── package.json
├── tsconfig.json
└── .vscodeignore
```

---

## PDF Export Browser Requirement

PDF export auto-detects **Microsoft Edge**, **Google Chrome**, or **Chromium** installed on Windows, macOS, or Linux. If your browser is installed in a non-standard location, set `mdStudio.browserExecutablePath` in VS Code Settings.

---

## License

This project is licensed under the [MIT License](LICENSE).
