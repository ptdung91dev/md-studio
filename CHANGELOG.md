# Release Notes / Changelog

All notable changes to **MD Studio** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.1] - 2026-12-28

### Fixed
- **Right Sidebar (Outline) Cleanup**: Removed the accidentally duplicated folder scan mode bar (`Current folder` / `Flat all`) and its duplicate element IDs (`btnScanCurrent`, `btnScanFlat`) from the Outline panel (`#tocPanel`).
- **Outline & Local Files Scrolling**: Fixed a Flexbox layout bug where `.toc-item` entries (having `overflow: hidden` without `flex-shrink: 0`) shrank and overlapped instead of enabling vertical scrolling when headings exceeded panel height. Added `min-height: 0`, `overflow-x: hidden`, `overscroll-behavior: contain` on `.toc-list` / `.file-list`, switched `.toc-list` to `display: block`, added `flex-shrink: 0` on `.file-item`, and improved scrollbar thumb contrast on hover.
- **Outline Scroll Isolation & Auto-Scroll**: Applied `overflow: clip` (with `overflow: hidden` fallback) on `.app-shell`, `.workspace`, `.sidebar`, and `.toc-panel` so programmatic scroll or focus cannot shift panel headers. Scroll-spy now adjusts `#tocList.scrollTop` directly (skipped while the pointer is inside the Outline) and resets when switching or closing files.

## [1.1.0] - 2026-12-11

### Added
- **VS Code-Style Find & Replace (`Ctrl+F` / `Ctrl+H`)**:
  - Floating top-right Find & Replace bar across **Preview**, **Split**, and **Edit** modes without forcing a view-mode switch when opening or applying Replace in Preview mode.
  - Supports **Match Case** (`Alt+C`), **Match Whole Word** (`Alt+W`, Unicode-aware), **Use Regular Expression** (`Alt+R`, multiline `m` support with `$1`–`$99`, `$&`, `$$`, `\n`, `\t` replacement expansion), and **Preserve Case** (`Alt+P`).
  - Highlights all matches and the active match simultaneously via a synchronized editor backdrop (`#editorBackdrop`), live Preview DOM highlights, and search match markers on the Document Minimap.
  - Non-jumping live search while typing: stays at your current scroll position until you navigate with `Enter` / `F3` (`Next`), `Shift+Enter` / `Shift+F3` (`Previous`), or the arrow buttons.
  - Supports single **Replace** (`Enter` in Replace box), **Replace All** (`Ctrl+Alt+Enter`), and `Ctrl+Z` undo in both Edit/Split and Preview modes.
- **Folder Scan Modes (`Current folder` vs. `Flat all`)**:
  - Added a segmented mode switcher in the **Local Files** sidebar and `mdStudio.folderScanMode` setting to toggle between listing only top-level Markdown files in the active folder (`current`) or recursively flattening all subfolders (`flat`).
- **`MD-tab` & `MD-win` Actions and Context Menus**:
  - Added `mdStudio.openInTab` (`MD-tab`) to open a `.md`/`.markdown` file in a dedicated Custom Editor tab, and `mdStudio.openInWindow` (`MD-win`) to detach it into a floating VS Code / Antigravity window.
  - Added custom light/dark SVG badge icons (`MD`, `MD-tab`, `MD-win`) replacing the generic `$(open-preview)` icon across the editor title bar, tab title context menu, editor context menu, and Explorer context menu.
- **Single-Tab-Per-File Sidebar Navigation**:
  - Clicking a Markdown file in **Local Files** opens it directly in the current tab (or focuses its existing tab if already open elsewhere).
  - Hovering over an unopened file displays an `MD-TAB` button to open it in a new tab; files already open in any tab hide the button to enforce one tab per file.
- **Language Switcher Icons**:
  - Replaced the native `<select>` with a custom flat dropdown featuring crisp inline SVG icons: Vietnam & Japan flags and a Globe icon for **English** (consistent across Windows, macOS, and Linux).

### Fixed & Improved
- Guarded against disposed webview `postMessage` calls, transient file-read errors during external saves, and malformed `#anchor` percent-encoding in Markdown links.
- Properly tracked and disposed `FileSystemWatcher` event subscriptions and cleared per-folder drafts/undo history when switching folders.
- Hardened headless browser CDP cleanup (`httpGetJson` timeout/status checks, pre-upgrade WebSocket close handling, immediate process exit check, and stray Mermaid error DOM cleanup).
- Added unit tests for `markdownScanner` (`current` vs. `flat`) and `package.json` command icon verification in `scripts/test.mjs`.

## [1.0.0] - 2026-12-10

### Added
- Initial release of **MD Studio** for VS Code (`^1.85.0`).
- Dark-mode flat engineering workspace with **Preview · Split · Edit** modes, synchronized scrolling, and Markdown/Mermaid snippet toolbar.
- Collapsible **Local Files** (`Ctrl+B`) and **Outline** scroll-spy (`Ctrl+Shift+O`) sidebars, live **Document Minimap** (`M`), water-column Zoom rail (`10%`–`500%`), and fullscreen interactive Mermaid diagram viewer.
- Offline two-pass PDF exporter (with clickable Page 1 Table of Contents, PDF `/Outlines`, customizable headers/footers/page numbers, and A4/Letter/Legal auto-fit) and standalone print-ready HTML export.
- Multilingual UI supporting **English**, **日本語**, and **Tiếng Việt**.
