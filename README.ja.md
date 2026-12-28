<div align="center">

<img src="media/icon.png" alt="MD Studio Icon" width="96" />

# MD Studio

**VS Code 向けダークモード Markdown & Mermaid ワークスペース — フラットなエンジニアリング UI、折りたたみ可能な Local Files & Outline スクロールスパイ、ライブ Document Minimap、ウォーターカラム Zoom（10%–500%）、EN / 日本語 / Tiếng Việt 切替、クリック可能な1ページ目目次付きオフライン2パス PDF 出力を搭載。**

[![VS Code Engine](https://img.shields.io/badge/VS%20Code-%5E1.85.0-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white)](https://code.visualstudio.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Mermaid](https://img.shields.io/badge/Mermaid-v11%20Offline-FF3670?style=flat-square)](https://mermaid.js.org/)
[![Marked](https://img.shields.io/badge/Marked-v12%20Offline-222222?style=flat-square)](https://marked.js.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/Version-1.1.1-388BFD?style=flat-square)](CHANGELOG.md)
[![Languages](https://img.shields.io/badge/UI-EN%20%7C%20%E6%97%A5%E6%9C%AC%E8%AA%9E%20%7C%20VI-10B981?style=flat-square)](#%E5%A4%9A%E8%A8%80%E8%AA%9E-ui)

[English](README.md) · [Tiếng Việt](README.vi.md) · [日本語](README.ja.md) · [リリースノート (Release Notes)](CHANGELOG.md)

</div>

---

## スクリーンショット & サンプル PDF

<p align="center">
  <img src="demo/screenshot_1.jpg" alt="VS Code 上の MD Studio ダークモードワークスペース" width="100%" />
</p>
<p align="center">
  <em>ダークモードの MD Studio ワークスペース：Local Files サイドバー、ライブ Markdown プレビュー、ウォーターカラム Zoom・Document Minimap、Outline スクロールスパイ。</em>
</p>

<p align="center">
  <img src="demo/screenshot_2.jpg" alt="出力された PDF 1ページ目のクリック可能な目次" width="680" />
</p>
<p align="center">
  <em>オフライン2パス PDF 出力（印刷向けライトテーマ）：クリック可能な1ページ目目次、カスタムヘッダー・フッター、正確なページ番号付き。</em>
</p>

> **サンプル PDF 出力：** [`demo/README.pdf` を開く](demo/README.pdf) *（`README.md` から MD Studio で直接出力した PDF です。GitHub 上でクリックすると内蔵 PDF ビューアで閲覧・ダウンロードできます）*

---

## MD Studio を選ぶ理由

標準の Markdown プレビューだけでは、設計書・Mermaid 図を多用した技術ドキュメント・ページ構成を整えた PDF 成果物の作成には不十分なことがあります。**MD Studio** は VS Code 内で完結するオフラインファーストのドキュメント作成スタジオを提供します：

- **レンダリング時の外部通信不要**：`marked` と `mermaid` を拡張機能内にローカル同梱（`media/vendor/`）しているため、オフライン環境でもプレビューや作図が動作します。
- **内蔵2パス PDF 出力エンジン**：ゼロ依存の Chrome DevTools Protocol（CDP）クライアント経由でローカルの Microsoft Edge / Google Chrome を利用し、ベクター Mermaid 図、実ページ番号付きのクリック可能な1ページ目目次、PDF ブックマーク（`/Outlines`）、カスタマイズ可能なヘッダー・フッターを生成します。

---

## 主な機能

### 1. フラット・ダークモード エンジニアリング UI
- **Preview · Split · Edit** の3モード表示と **同期スクロール**（`Sync scroll`）に対応。
- **VS Code 風 検索 & 置換（`Ctrl+F` / `Ctrl+H`）**：Preview / Split / Edit の全モードで動作（Preview モードでも表示モードを強制切替せずに置換可能）。大文字/小文字区別（`Alt+C`）、単語単位（`Alt+W`）、正規表現（`Alt+R`、`$1`–`$99` キャプチャグループ展開対応）、大文字小文字保持（`Alt+P`）、エディタ/プレビュー同時ハイライト、Minimap 位置表示、入力中のスクロール抑制、`Ctrl+Z` 元に戻すに対応。
- **Markdown & Mermaid ツールバー**：`H1`–`H3`、太字、斜体、インラインコード、コードブロック、リスト、タスクリスト、引用、表、Mermaid テンプレートをワンクリック挿入。
- **GitHub Flavored Markdown & Alerts**：`[!NOTE]`、`[!TIP]`、`[!IMPORTANT]`、`[!WARNING]`、`[!CAUTION]` コールアウトとワンクリックの **Copy Code** ボタンに対応。
- **フォーカスモード（Focus Mode）**：左右のサイドバーを非表示にして執筆・閲覧に集中できます。

### 2. ナビゲーション・Outline・ライブ Minimap
- **Local Files サイドバー（`Ctrl+B`）**：
  - **現在のフォルダ（`Current folder`）** と **すべて平坦化（`Flat all`）** の2種類のスキャンモードをワンクリック切替。
  - ファイルをクリックすると現在のタブで開き、未開のファイルにホバーすると表示される **`MD-TAB`** ボタンで新しいタブに開けます（1ファイル1タブ原則）。
  - テンプレートから新規 `.md` ファイル作成や VS Code 標準エディタでの表示にも対応。
- **`MD-tab` & `MD-win` アクション**：エディタタイトルバーおよび右クリックメニューから、カスタムエディタタブで開く **`MD-tab`** とフローティングウィンドウへ切り離す **`MD-win`** を利用できます。
- **Outline スクロールスパイ（`Ctrl+Shift+O`）**：現在のドキュメント専用の見出しツリー。リアルタイム検索、長文でも独立して滑らかにスクロールできるレイアウト、アクティブセクションへの自動追従スクロール*（ポインタが Outline 内にある間は一時停止）*に対応。
- **ライブ Document Minimap（`M`）**：プレビュー内に Canvas 描画のミニマップを表示し、検索一致位置のマーカー表示やクリック／ドラッグによる高速移動に対応します。

### 3. 高精度ズーム & インタラクティブ図ビューア
- **ウォーターカラム Zoom レール（10%–500%）**：プレビュー右側に配置された縦型ズームゲージ。上部バーの `− / 100% / +` やショートカット（`Ctrl+=` / `Ctrl+-` / `Ctrl+0`）と双方向同期します。
- **Mermaid カード & ライトボックスモーダル**：
  - 各図カードから Mermaid ソースコードをワンクリックコピー。
  - フルスクリーンモーダルで **ドラッグ移動（パン）** と **ホイール／ボタン拡大縮小（30%–400%）** が可能。

### 4. オフライン2パス PDF & 印刷用 HTML 出力
- **クリック可能な1ページ目目次**：パス1で仮 PDF を生成し `/Dests` を解析して各見出しの正確なページ番号を取得、パス2で実ページ番号を1ページ目目次に埋め込み、クリック可能な内部リンクと PDF アウトラインしおりを構築します。
- **A4 / Letter / Legal 自動フィット**：横長・縦長の Mermaid 図も用紙サイズ内に収まるよう自動スケーリングして見切れを防止します。
- **ヘッダー・フッター・ページ番号の柔軟な設定**：アプリ内の **PDF 出力設定** モーダルまたは VS Code 設定から動的プレースホルダ（`{title}`、`{filename}`、`{date}`、`{page}`、`{total}`）を指定可能。
- **ライト／ダーク PDF テーマ**：印刷向けの `light` と、Studio 風の `dark` を選択できます。
- **印刷用スタンドアロン HTML 出力**：ブラウザ閲覧やアーカイブ用の自己完結型 HTML ファイルを書き出せます。

### 5. 多言語 UI
アイコン付きカスタムドロップダウン（**English（`en`）** は地球アイコン、**Tiếng Việt（`vi`）**・**日本語（`ja`）** は国旗アイコン）から即時切替可能。VS Code の表示言語に応じた自動判定（`mdStudio.defaultLanguage = "auto"`）にも対応しています。

---

## インストール

### 方法 1: ビルド済み `.vsix` からインストール（一般ユーザー向け推奨）
1. このリポジトリから [`md-studio-1.1.1.vsix`](md-studio-1.1.1.vsix) を直接ダウンロードします（または **Releases** ページから取得）。
2. VS Code の **拡張機能** ビュー（`Ctrl+Shift+X`）を開き、`...`（ビューとその他の操作）→ **VSIX からのインストール...** を選択してダウンロードした `.vsix` を指定します。
   - CLI からインストールする場合：
     ```bash
     code --install-extension md-studio-1.1.1.vsix
     ```

### 方法 2: ソースからビルド（開発者向け）
**前提環境:** Node.js 18+ および npm。PDF 出力と E2E テストには Microsoft Edge、Google Chrome、または Chromium が必要です。

```bash
# 1. リポジトリをクローン
git clone https://github.com/ptdung91dev/md-studio.git
cd md-studio

# 2. 依存パッケージをインストール
npm install

# 3. ベンダー資産（marked / mermaid）をコピーして TypeScript をコンパイル
npm run build

# 4. 構文チェック・単体テスト・実ブラウザによる PDF 出力 E2E テストを実行
npm test

# 5. .vsix パッケージを作成
npm run package
```

開発中の動作確認は、VS Code でプロジェクトフォルダを開き `F5` キー（Extension Development Host 起動）で行えます。

---

## コマンド一覧

| コマンド ID | 表示タイトル | 実行場所 |
| :--- | :--- | :--- |
| `mdStudio.openInTab` | `MD Studio: Open in New Tab (MD-tab)` | エディタタイトルバー、タブ右クリック、エディタ右クリック、エクスプローラー `.md` 右クリック、コマンドパレット |
| `mdStudio.openInWindow` | `MD Studio: Open in New Window (MD-win)` | エディタタイトルバー、タブ右クリック、エディタ右クリック、エクスプローラー `.md` 右クリック、コマンドパレット |
| `mdStudio.openFile` | `MD Studio: Open Preview & Editor Studio` | コマンドパレット |
| `mdStudio.openFolder` | `MD Studio: Open Folder in Studio` | エクスプローラーフォルダ右クリック、コマンドパレット |
| `mdStudio.exportPdf` | `MD Studio: Export Markdown to PDF` | エディタタイトルバー、エディタ右クリック、エクスプローラー `.md` 右クリック、コマンドパレット |
| `mdStudio.exportHtml` | `MD Studio: Export Print-Ready HTML` | コマンドパレット |
| `mdStudio.editor` | カスタムエディタ（`*.md`, `*.markdown`） | ファイルを右クリック → **次で開く...** → **MD Studio** |

---

## キーボードショートカット

| Windows / Linux | macOS | 動作 |
| :--- | :--- | :--- |
| `Ctrl+F` | `Cmd+F` | 検索バーを開く *（選択中テキストを自動入力）* |
| `Ctrl+H` | `Cmd+H` | 検索・置換バーを開く |
| `Enter` / `F3` | `Enter` / `F3` | 次の一致へ移動 |
| `Shift+Enter` / `Shift+F3` | `Shift+Enter` / `Shift+F3` | 前の一致へ移動 |
| `Ctrl+Alt+Enter` | `Cmd+Alt+Enter` | すべて置換 *（置換入力欄内）* |
| `Alt+C` / `Alt+W` / `Alt+R` / `Alt+P` | `Alt+C` / `Alt+W` / `Alt+R` / `Alt+P` | 大文字小文字区別 / 単語単位 / 正規表現 / 大文字小文字保持 切替 |
| `Ctrl+S` | `Cmd+S` | 現在の Markdown ファイルを保存 |
| `Ctrl+Alt+P` | `Cmd+Alt+P` | Markdown を PDF に出力 |
| `Ctrl+B` | `Cmd+B` | Local Files サイドバーの表示切替 *（エディタ入力欄外）* |
| `Ctrl+Shift+O` | `Cmd+Shift+O` | Outline サイドバーの表示切替 |
| `M` | `M` | Document Minimap の表示切替 *（入力欄・モーダル外）* |
| `Ctrl+=` / `Ctrl+-` / `Ctrl+0` | `Cmd+=` / `Cmd+-` / `Cmd+0` | 拡大 / 縮小 / 100% リセット |
| `Tab` | `Tab` | Markdown エディタ内でスペース2つを挿入 |
| `Esc` | `Esc` | 検索バー、図ビューア、または PDF 設定モーダルを閉じる |

---

## 設定（Settings）

すべての設定は `mdStudio.*` 名前空間に定義されています（PDF 関連項目はアプリ内の **PDF 設定** ダイアログからも変更できます）：

| 設定キー | 型 | デフォルト | 説明 |
| :--- | :--- | :--- | :--- |
| `mdStudio.defaultLanguage` | `"auto" \| "en" \| "ja" \| "vi"` | `"auto"` | デフォルト UI 言語（`auto` は VS Code の言語に追従） |
| `mdStudio.folderScanMode` | `"current" \| "flat"` | `"flat"` | Local Files スキャンモード（`current` = 現在フォルダのみ、`flat` = サブフォルダ含む平坦化） |
| `mdStudio.pdfTheme` | `"light" \| "dark"` | `"light"` | PDF 出力テーマ（印刷向け `light` / Studio 風 `dark`） |
| `mdStudio.pdfFormat` | `"A4" \| "Letter" \| "Legal"` | `"A4"` | 出力 PDF の用紙サイズ |
| `mdStudio.pdfMarginMm` | `number`（`0`–`40`） | `14` | ページ余白（mm） |
| `mdStudio.pdfIncludeToc` | `boolean` | `true` | 1ページ目にページ番号付き・クリック可能な目次を含める |
| `mdStudio.pdfShowHeader` | `boolean` | `true` | PDF ページヘッダーを表示する |
| `mdStudio.pdfHeaderLeft` | `string` | `"{title}"` | 左ヘッダー文字列（`{title}`, `{filename}`, `{date}` 対応） |
| `mdStudio.pdfHeaderRight` | `string` | `"MD Studio"` | 右ヘッダー文字列（`{title}`, `{filename}`, `{date}` 対応） |
| `mdStudio.pdfShowFooter` | `boolean` | `true` | PDF ページフッターを表示する |
| `mdStudio.pdfFooterLeft` | `string` | `""` | 左フッター文字列（`{title}`, `{filename}`, `{date}` 対応） |
| `mdStudio.pdfFooterRight` | `string` | `""` | 右フッター文字列（`{title}`, `{filename}`, `{date}` 対応） |
| `mdStudio.pdfShowPageNumber` | `boolean` | `true` | PDF にページ番号を表示する |
| `mdStudio.pdfPageNumberPosition` | `"footer-right" \| "footer-center" \| "footer-left" \| "header-right" \| "header-left"` | `"footer-right"` | ページ番号の表示位置 |
| `mdStudio.pdfPageNumberFormat` | `string` | `"{page} / {total}"` | ページ番号フォーマット（`{page}`, `{total}` 対応） |
| `mdStudio.openPdfAfterExport` | `boolean` | `true` | 出力完了後に生成された PDF を自動で開く |
| `mdStudio.browserExecutablePath` | `string` | `""` | PDF 出力に使用する Edge / Chrome / Chromium のカスタム実行ファイルパス |

---

## プロジェクト構成

```text
md-studio/
├── src/
│   ├── extension.ts        # 拡張機能のエントリポイント、コマンド登録、セッション管理
│   ├── studioProvider.ts   # Webview HTML シェル、CustomTextEditorProvider、ファイル IPC
│   ├── markdownScanner.ts  # 現在フォルダ／再帰平坦化 Markdown スキャナ
│   ├── pdfExporter.ts      # ヘッドレス Edge/Chrome 起動 & 2パス CDP PDF 生成
│   ├── cdpClient.ts        # ゼロ依存の Chrome DevTools Protocol WebSocket クライアント
│   ├── printHtml.ts        # 印刷用オフライン HTML & 1ページ目目次ビルダー
│   ├── pdfTocParser.ts     # 見出しページ番号特定用の PDF /Dests・/Outlines パーサ
│   ├── pdfSettings.ts      # VS Code 設定の読み書きヘルパー
│   ├── hostI18n.ts         # ホスト側 EN / JA / VI ローカライズ文字列
│   └── pathUtils.ts        # クロスプラットフォームのパス正規化ユーティリティ
├── media/
│   ├── studio.js           # Webview コントローラ（marked, mermaid, 検索/置換, minimap, zoom）
│   ├── studio.css          # ダークモード・フラットエンジニアリング用 CSS
│   ├── md-*.svg            # ライト／ダーク用コマンドアイコン（MD, MD-tab, MD-win）
│   └── icon.png            # 拡張機能アイコン
├── scripts/
│   ├── build.mjs           # marked / mermaid のコピーおよび tsc コンパイル
│   └── test.mjs            # 構文・単体・実ブラウザによる PDF 出力 E2E テスト
├── CHANGELOG.md            # バージョン別リリースノート
├── package.json
├── tsconfig.json
└── .vscodeignore
```

---

## PDF 出力に必要なブラウザ

PDF 出力は Windows / macOS / Linux にインストールされた **Microsoft Edge**、**Google Chrome**、または **Chromium** を自動検出します。標準以外の場所にインストールしている場合は、VS Code 設定の `mdStudio.browserExecutablePath` にパスを指定してください。

---

## ライセンス

本プロジェクトは [MIT License](LICENSE) の下で公開されています。
