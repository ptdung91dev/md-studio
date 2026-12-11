import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import * as vscode from 'vscode';
import { getHostStrings, resolveActiveLang, type SupportedLang } from './hostI18n';
import {
  isPathInsideDir,
  resolveFolderScanMode,
  scanMarkdownDir,
  type FolderScanMode,
} from './markdownScanner';
import type { PdfExportConfig } from './pdfExporter';
import { readPdfExportConfig, updatePdfExportConfig } from './pdfSettings';
import { isSameFsPath, normalizeFsPath } from './pathUtils';

export interface StudioFileEntry {
  id: string;
  name: string;
  relPath: string;
  fsPath: string;
  content: string;
  dirty: boolean;
}

export interface PdfExportRequest {
  filePath?: string;
  title: string;
  markdown: string;
  uiTheme: 'light' | 'dark';
}

function safeReadFileUtf8(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
}

function getLocalResourceRoots(
  extensionUri: vscode.Uri,
  activeRootDir?: string | null,
  activeFilePath?: string | null
): vscode.Uri[] {
  const seen = new Set<string>();
  const roots: vscode.Uri[] = [];
  const pushDir = (uri: vscode.Uri) => {
    const key = uri.toString();
    if (!seen.has(key)) {
      seen.add(key);
      roots.push(uri);
    }
  };

  pushDir(vscode.Uri.joinPath(extensionUri, 'media'));
  for (const wf of vscode.workspace.workspaceFolders || []) {
    pushDir(wf.uri);
  }
  if (activeRootDir) {
    pushDir(vscode.Uri.file(activeRootDir));
    const driveRoot = path.parse(activeRootDir).root;
    if (driveRoot) pushDir(vscode.Uri.file(driveRoot));
  }
  if (activeFilePath) {
    const dir = path.dirname(activeFilePath);
    pushDir(vscode.Uri.file(dir));
    const driveRoot = path.parse(dir).root;
    if (driveRoot) pushDir(vscode.Uri.file(driveRoot));
  }
  return roots;
}

export class StudioSession {
  private static readonly instances = new Set<StudioSession>();

  public static getOpenFilePaths(): string[] {
    const seen = new Set<string>();
    const result: string[] = [];
    const addPath = (fsPath?: string | null) => {
      if (!fsPath) return;
      const norm = normalizeFsPath(fsPath);
      if (!seen.has(norm)) {
        seen.add(norm);
        result.push(norm);
      }
    };

    for (const group of vscode.window.tabGroups.all) {
      for (const tab of group.tabs) {
        if (
          tab.input instanceof vscode.TabInputCustom &&
          tab.input.viewType === MdStudioCustomEditorProvider.viewType
        ) {
          addPath(tab.input.uri.fsPath);
        }
      }
    }

    for (const session of StudioSession.instances) {
      addPath(session.activeFilePath);
    }
    return result;
  }

  public static broadcastOpenFiles(): void {
    const openFiles = StudioSession.getOpenFilePaths();
    for (const session of StudioSession.instances) {
      session.postMessage({
        type: 'openFilesUpdated',
        openFiles,
      });
    }
  }

  private static async revealExistingTabIfOpen(
    fsPath: string,
    excludeSession?: StudioSession
  ): Promise<boolean> {
    for (const session of StudioSession.instances) {
      if (session === excludeSession) continue;
      if (isSameFsPath(session.activeFilePath, fsPath)) {
        session.reveal();
        return true;
      }
      if (session.boundDocument && isSameFsPath(session.boundDocument.uri.fsPath, fsPath)) {
        await session.switchToFile(fsPath);
        session.reveal();
        return true;
      }
    }
    for (const group of vscode.window.tabGroups.all) {
      const existing = group.tabs.find(
        (tab) =>
          tab.input instanceof vscode.TabInputCustom &&
          tab.input.viewType === MdStudioCustomEditorProvider.viewType &&
          isSameFsPath(tab.input.uri.fsPath, fsPath)
      );
      if (existing) {
        if (excludeSession?.boundDocument && isSameFsPath(excludeSession.boundDocument.uri.fsPath, fsPath)) {
          continue;
        }
        const matchedSession = Array.from(StudioSession.instances).find(
          (s) => s !== excludeSession && s.boundDocument && isSameFsPath(s.boundDocument.uri.fsPath, fsPath)
        );
        if (matchedSession && !isSameFsPath(matchedSession.activeFilePath, fsPath)) {
          await matchedSession.switchToFile(fsPath);
        }
        await vscode.commands.executeCommand(
          'vscode.openWith',
          vscode.Uri.file(fsPath),
          MdStudioCustomEditorProvider.viewType,
          group.viewColumn
        );
        return true;
      }
    }
    return false;
  }

  public readonly panel: vscode.WebviewPanel;
  private readonly context: vscode.ExtensionContext;
  private readonly onRequestExportPdf: (req: PdfExportRequest) => Promise<void>;
  private readonly onRequestExportHtml: (req: PdfExportRequest) => Promise<void>;
  private readonly onActiveChanged?: (session: StudioSession, active: boolean) => void;
  private readonly onDisposeCallback: () => void;

  private boundDocument: vscode.TextDocument | null;
  private activeFilePath: string | null = null;
  private activeRootDir: string | null = null;
  private isApplyingDocumentEdit = false;
  private isDisposed = false;
  private disposables: vscode.Disposable[] = [];
  private fsWatcher: vscode.FileSystemWatcher | null = null;
  private fsWatcherDisposables: vscode.Disposable[] = [];
  private fsRefreshTimer: NodeJS.Timeout | null = null;
  private latestDraftByPath = new Map<string, string>();
  private uiLang: SupportedLang;
  private folderScanMode: FolderScanMode;
  private messageQueue: Promise<void> = Promise.resolve();

  constructor(options: {
    context: vscode.ExtensionContext;
    panel: vscode.WebviewPanel;
    boundDocument?: vscode.TextDocument | null;
    initialFilePath?: string | null;
    initialRootDir?: string | null;
    onRequestExportPdf: (req: PdfExportRequest) => Promise<void>;
    onRequestExportHtml: (req: PdfExportRequest) => Promise<void>;
    onActiveChanged?: (session: StudioSession, active: boolean) => void;
    onDispose: () => void;
  }) {
    this.context = options.context;
    this.panel = options.panel;
    this.boundDocument = options.boundDocument ?? null;
    this.activeFilePath = options.initialFilePath ?? this.boundDocument?.uri.fsPath ?? null;
    this.activeRootDir =
      options.initialRootDir ??
      (this.activeFilePath ? path.dirname(this.activeFilePath) : null) ??
      vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ??
      null;
    this.onRequestExportPdf = options.onRequestExportPdf;
    this.onRequestExportHtml = options.onRequestExportHtml;
    this.onActiveChanged = options.onActiveChanged;
    this.onDisposeCallback = options.onDispose;
    StudioSession.instances.add(this);

    const cfgLang = vscode.workspace.getConfiguration('mdStudio').get<'auto' | SupportedLang>('defaultLanguage', 'auto');
    const savedLang = this.context.globalState.get<string>('mdStudio.lang');
    this.uiLang = resolveActiveLang(vscode.env.language, cfgLang, savedLang);

    const cfgScanMode = vscode.workspace.getConfiguration('mdStudio').get<string>('folderScanMode', 'flat');
    const savedScanMode = this.context.globalState.get<string>('mdStudio.folderScanMode');
    this.folderScanMode = resolveFolderScanMode(cfgScanMode, savedScanMode);

    this.refreshWebviewOptions();
    this.panel.webview.html = this.buildWebviewHtml();

    this.panel.onDidDispose(() => this.dispose(), null, this.disposables);

    this.panel.onDidChangeViewState(
      (e) => {
        this.onActiveChanged?.(this, e.webviewPanel.active);
      },
      null,
      this.disposables
    );
    if (this.panel.active) {
      this.onActiveChanged?.(this, true);
    }

    this.panel.webview.onDidReceiveMessage(
      (msg) => {
        this.messageQueue = this.messageQueue.then(async () => {
          if (this.isDisposed) return;
          try {
            await this.handleWebviewMessage(msg);
          } catch (err) {
            vscode.window.showErrorMessage(
              getHostStrings(this.uiLang).handlerError(String(msg?.type || 'unknown'), err instanceof Error ? err.message : String(err))
            );
          }
        });
      },
      null,
      this.disposables
    );

    vscode.workspace.onDidChangeTextDocument(
      (e) => {
        if (this.isDisposed || this.isApplyingDocumentEdit) return;
        const docPath = e.document.uri.fsPath;
        if (isSameFsPath(docPath, this.activeFilePath)) {
          this.postMessage({
            type: 'externalContentUpdate',
            fsPath: docPath,
            content: e.document.getText(),
            dirty: e.document.isDirty,
          });
        }
      },
      null,
      this.disposables
    );

    vscode.workspace.onDidSaveTextDocument(
      (doc) => {
        if (this.isDisposed) return;
        if (isSameFsPath(doc.uri.fsPath, this.activeFilePath)) {
          this.latestDraftByPath.delete(normalizeFsPath(doc.uri.fsPath));
          this.postMessage({
            type: 'fileSaved',
            fsPath: doc.uri.fsPath,
            content: doc.getText(),
          });
        }
      },
      null,
      this.disposables
    );

    vscode.workspace.onDidChangeConfiguration(
      (e) => {
        if (this.isDisposed) return;
        if (e.affectsConfiguration('mdStudio')) {
          this.postMessage({
            type: 'pdfSettingsUpdated',
            pdfConfig: readPdfExportConfig(),
          });
        }
      },
      null,
      this.disposables
    );
  }

  public reveal(): void {
    if (this.isDisposed) return;
    this.panel.reveal(this.panel.viewColumn);
  }

  public async switchToFile(fsPath: string): Promise<void> {
    if (this.isDisposed || !fsPath || !fs.existsSync(fsPath)) return;
    this.activeFilePath = fsPath;
    this.refreshWebviewOptions();
    const openDoc = vscode.workspace.textDocuments.find(
      (d) => isSameFsPath(d.uri.fsPath, fsPath)
    );
    const draftText = this.latestDraftByPath.get(normalizeFsPath(fsPath));
    const diskText = draftText ?? (openDoc ? openDoc.getText() : safeReadFileUtf8(fsPath));
    if (diskText === null) return;
    const baseUri = this.panel.webview.asWebviewUri(vscode.Uri.file(path.dirname(fsPath))).toString();
    this.postMessage({
      type: 'loadFileContent',
      fsPath,
      name: path.basename(fsPath),
      relPath: this.activeRootDir ? path.relative(this.activeRootDir, fsPath).replace(/\\/g, '/') : path.basename(fsPath),
      content: diskText,
      dirty: Boolean(draftText !== undefined || openDoc?.isDirty),
      baseUri,
    });
    StudioSession.broadcastOpenFiles();
  }

  public async openFileOrFolder(targetFilePath?: string | null, rootDir?: string | null): Promise<void> {
    const rootChanged = Boolean(rootDir && (!this.activeRootDir || !isSameFsPath(rootDir, this.activeRootDir)));
    if (rootDir) {
      this.activeRootDir = rootDir;
    } else if (targetFilePath && !this.activeRootDir) {
      this.activeRootDir = path.dirname(targetFilePath);
    }
    if (targetFilePath) {
      this.activeFilePath = targetFilePath;
    } else if (rootChanged) {
      this.activeFilePath = null;
    }
    await this.pushWorkspaceState();
  }

  public getCurrentExportPayload(): PdfExportRequest | null {
    if (this.activeFilePath && fs.existsSync(this.activeFilePath)) {
      const normalized = normalizeFsPath(this.activeFilePath);
      const draftText = this.latestDraftByPath.get(normalized);
      const openDoc = vscode.workspace.textDocuments.find(
        (d) => isSameFsPath(d.uri.fsPath, this.activeFilePath)
      );
      return {
        filePath: this.activeFilePath,
        title: path.basename(this.activeFilePath),
        markdown: draftText ?? (openDoc ? openDoc.getText() : (safeReadFileUtf8(this.activeFilePath) ?? '')),
        uiTheme: 'dark',
      };
    }
    if (this.boundDocument) {
      return {
        filePath: this.boundDocument.uri.fsPath,
        title: path.basename(this.boundDocument.uri.fsPath),
        markdown: this.boundDocument.getText(),
        uiTheme: 'dark',
      };
    }
    return null;
  }

  private postMessage(payload: unknown): void {
    if (this.isDisposed) return;
    try {
      void this.panel.webview.postMessage(payload).then(undefined, () => { });
    } catch {
      // Panel may already be disposed during teardown
    }
  }

  private async handleWebviewMessage(msg: { type: string;[key: string]: unknown }): Promise<void> {
    switch (msg.type) {
      case 'ready': {
        await this.pushWorkspaceState();
        break;
      }
      case 'selectFile': {
        const s = getHostStrings(this.uiLang);
        const fsPath = String(msg.fsPath || '');
        if (!fsPath || !fs.existsSync(fsPath)) {
          vscode.window.showWarningMessage(s.fileNotFound(fsPath));
          return;
        }
        if (await StudioSession.revealExistingTabIfOpen(fsPath, this)) {
          return;
        }
        await this.switchToFile(fsPath);
        break;
      }
      case 'openFileInNewTab': {
        const s = getHostStrings(this.uiLang);
        const fsPath = String(msg.fsPath || '');
        if (!fsPath || !fs.existsSync(fsPath)) {
          vscode.window.showWarningMessage(s.fileNotFound(fsPath));
          return;
        }
        if (await StudioSession.revealExistingTabIfOpen(fsPath)) {
          return;
        }
        await vscode.commands.executeCommand(
          'vscode.openWith',
          vscode.Uri.file(fsPath),
          MdStudioCustomEditorProvider.viewType,
          vscode.ViewColumn.Active
        );
        break;
      }
      case 'openRelativeLink': {
        const rawHref = String(msg.href || '').split('#')[0];
        if (!rawHref) return;
        const baseDir = this.activeFilePath ? path.dirname(this.activeFilePath) : this.activeRootDir;
        if (!baseDir) return;
        let decodedHref = rawHref;
        try {
          decodedHref = decodeURIComponent(rawHref);
        } catch {
          // Keep raw href when percent-encoding is malformed
        }
        const resolved = path.resolve(baseDir, decodedHref);
        if (!fs.existsSync(resolved)) {
          vscode.window.showWarningMessage(getHostStrings(this.uiLang).linkNotFound(resolved));
          return;
        }
        if (/\.(md|markdown)$/i.test(resolved)) {
          if (await StudioSession.revealExistingTabIfOpen(resolved, this)) {
            return;
          }
          if (this.activeRootDir && isPathInsideDir(this.activeRootDir, resolved)) {
            await this.switchToFile(resolved);
          } else {
            this.activeFilePath = resolved;
            await this.pushWorkspaceState();
          }
        } else {
          await vscode.env.openExternal(vscode.Uri.file(resolved));
        }
        break;
      }
      case 'editContent': {
        const fsPath = String(msg.fsPath || this.activeFilePath || '');
        const content = String(msg.content ?? '');
        if (fsPath) {
          this.latestDraftByPath.set(normalizeFsPath(fsPath), content);
        }
        if (this.boundDocument && fsPath && isSameFsPath(this.boundDocument.uri.fsPath, fsPath)) {
          await this.applyTextDocumentReplace(this.boundDocument, content);
        }
        break;
      }
      case 'saveFile': {
        const fsPath = String(msg.fsPath || this.activeFilePath || '');
        const content = String(msg.content ?? '');
        await this.saveToDisk(fsPath, content);
        break;
      }
      case 'refreshFolder': {
        await this.pushWorkspaceState();
        break;
      }
      case 'openFolderPicker': {
        const s = getHostStrings(this.uiLang);
        const picked = await vscode.window.showOpenDialog({
          canSelectFolders: true,
          canSelectFiles: false,
          canSelectMany: false,
          openLabel: s.openFolderLabel,
        });
        if (picked && picked[0]) {
          this.latestDraftByPath.clear();
          this.activeRootDir = picked[0].fsPath;
          this.activeFilePath = null;
          await this.pushWorkspaceState();
        }
        break;
      }
      case 'openFilePicker': {
        const s = getHostStrings(this.uiLang);
        const picked = await vscode.window.showOpenDialog({
          canSelectFolders: false,
          canSelectFiles: true,
          canSelectMany: false,
          filters: { Markdown: ['md', 'markdown', 'txt'] },
          openLabel: s.openFileLabel,
        });
        if (picked && picked[0]) {
          const pickedPath = picked[0].fsPath;
          if (await StudioSession.revealExistingTabIfOpen(pickedPath, this)) {
            return;
          }
          this.activeFilePath = pickedPath;
          if (!this.activeRootDir) {
            this.activeRootDir = path.dirname(this.activeFilePath);
          }
          await this.pushWorkspaceState();
        }
        break;
      }
      case 'createNewFile': {
        const s = getHostStrings(this.uiLang);
        const targetDir = this.activeRootDir || vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
        if (!targetDir) {
          vscode.window.showWarningMessage(s.openFolderBeforeCreate);
          return;
        }
        const rawName = await vscode.window.showInputBox({
          prompt: s.promptNewMd,
          value: 'untitled.md',
        });
        if (!rawName || !rawName.trim()) return;
        const cleanName = rawName.trim().endsWith('.md') || rawName.trim().endsWith('.markdown')
          ? rawName.trim()
          : `${rawName.trim()}.md`;
        const newFilePath = path.resolve(targetDir, cleanName);
        const relCheck = path.relative(path.resolve(targetDir), newFilePath);
        if (!relCheck || relCheck.startsWith('..') || path.isAbsolute(relCheck)) {
          vscode.window.showWarningMessage(s.invalidNewFilePath);
          return;
        }
        if (!fs.existsSync(newFilePath)) {
          fs.mkdirSync(path.dirname(newFilePath), { recursive: true });
          const title = path.basename(cleanName).replace(/\.(md|markdown)$/i, '').replace(/[_-]+/g, ' ');
          const template = s.newDocTemplate(title);
          fs.writeFileSync(newFilePath, template, 'utf8');
        }
        if (await StudioSession.revealExistingTabIfOpen(newFilePath, this)) {
          return;
        }
        this.activeFilePath = newFilePath;
        await this.pushWorkspaceState();
        break;
      }
      case 'setLang': {
        const lang: SupportedLang = msg.lang === 'vi' ? 'vi' : msg.lang === 'ja' ? 'ja' : 'en';
        this.uiLang = lang;
        await this.context.globalState.update('mdStudio.lang', lang);
        break;
      }
      case 'setFolderScanMode': {
        const mode: FolderScanMode = msg.mode === 'current' ? 'current' : 'flat';
        this.folderScanMode = mode;
        await this.context.globalState.update('mdStudio.folderScanMode', mode);
        await this.refreshSidebarFilesOnly();
        break;
      }
      case 'exportPdf': {
        await this.onRequestExportPdf({
          filePath: String(msg.fsPath || this.activeFilePath || '') || undefined,
          title: String(msg.title || 'document.md'),
          markdown: String(msg.content ?? ''),
          uiTheme: 'dark',
        });
        break;
      }
      case 'exportHtml': {
        await this.onRequestExportHtml({
          filePath: String(msg.fsPath || this.activeFilePath || '') || undefined,
          title: String(msg.title || 'document.md'),
          markdown: String(msg.content ?? ''),
          uiTheme: 'dark',
        });
        break;
      }
      case 'openInVscodeEditor': {
        const fsPath = String(msg.fsPath || this.activeFilePath || '');
        if (fsPath && fs.existsSync(fsPath)) {
          const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(fsPath));
          await vscode.window.showTextDocument(doc, { viewColumn: vscode.ViewColumn.Beside });
        }
        break;
      }
      case 'showToast': {
        if (msg.message) {
          vscode.window.setStatusBarMessage(String(msg.message), 2500);
        }
        break;
      }
      case 'updatePdfSettings': {
        const updated = await updatePdfExportConfig((msg.settings || {}) as Partial<PdfExportConfig>);
        this.postMessage({
          type: 'pdfSettingsUpdated',
          pdfConfig: updated,
        });
        break;
      }
    }
  }

  private async applyTextDocumentReplace(doc: vscode.TextDocument, nextText: string): Promise<void> {
    if (doc.getText().replace(/\r\n/g, '\n') === nextText.replace(/\r\n/g, '\n')) return;
    const edit = new vscode.WorkspaceEdit();
    const lastLine = Math.max(0, doc.lineCount - 1);
    const fullRange = new vscode.Range(0, 0, lastLine, doc.lineAt(lastLine).text.length);
    edit.replace(doc.uri, fullRange, nextText);
    this.isApplyingDocumentEdit = true;
    try {
      await vscode.workspace.applyEdit(edit);
    } finally {
      this.isApplyingDocumentEdit = false;
    }
  }

  private async saveToDisk(fsPath: string, content: string): Promise<void> {
    if (!fsPath) {
      const uri = await vscode.window.showSaveDialog({
        filters: { Markdown: ['md', 'markdown'] },
        defaultUri: this.activeRootDir ? vscode.Uri.file(path.join(this.activeRootDir, 'untitled.md')) : undefined,
      });
      if (!uri) return;
      fsPath = uri.fsPath;
      this.activeFilePath = fsPath;
      if (!this.activeRootDir) this.activeRootDir = path.dirname(fsPath);
    }

    const openDoc = vscode.workspace.textDocuments.find(
      (d) => isSameFsPath(d.uri.fsPath, fsPath)
    );
    if (openDoc) {
      await this.applyTextDocumentReplace(openDoc, content);
      const saved = await openDoc.save();
      if (!saved) return;
    } else {
      fs.mkdirSync(path.dirname(fsPath), { recursive: true });
      fs.writeFileSync(fsPath, content, 'utf8');
    }

    this.latestDraftByPath.delete(normalizeFsPath(fsPath));
    this.postMessage({
      type: 'fileSaved',
      fsPath,
      content,
    });
    void this.refreshSidebarFilesOnly();
    StudioSession.broadcastOpenFiles();
    vscode.window.setStatusBarMessage(getHostStrings(this.uiLang).savedStatus(path.basename(fsPath)), 3000);
  }

  private refreshWebviewOptions(): void {
    if (this.isDisposed) return;
    this.panel.webview.options = {
      enableScripts: true,
      localResourceRoots: getLocalResourceRoots(
        this.context.extensionUri,
        this.activeRootDir,
        this.activeFilePath
      ),
    };
  }

  private disposeWatcher(): void {
    for (const d of this.fsWatcherDisposables) {
      d.dispose();
    }
    this.fsWatcherDisposables = [];
    this.fsWatcher?.dispose();
    this.fsWatcher = null;
  }

  private setupRootWatcher(): void {
    this.disposeWatcher();
    if (this.isDisposed || !this.activeRootDir || !fs.existsSync(this.activeRootDir)) return;

    const pattern = new vscode.RelativePattern(vscode.Uri.file(this.activeRootDir), '**/*.{md,markdown}');
    this.fsWatcher = vscode.workspace.createFileSystemWatcher(pattern);
    const scheduleRefresh = () => {
      if (this.isDisposed) return;
      if (this.fsRefreshTimer) clearTimeout(this.fsRefreshTimer);
      this.fsRefreshTimer = setTimeout(() => {
        this.fsRefreshTimer = null;
        if (!this.isDisposed) {
          void this.refreshSidebarFilesOnly();
        }
      }, 350);
    };
    this.fsWatcherDisposables.push(
      this.fsWatcher.onDidCreate(scheduleRefresh),
      this.fsWatcher.onDidDelete(scheduleRefresh),
      this.fsWatcher.onDidChange((uri) => {
        if (
          !this.isDisposed &&
          !this.isApplyingDocumentEdit &&
          isSameFsPath(uri.fsPath, this.activeFilePath)
        ) {
          const openDoc = vscode.workspace.textDocuments.find(
            (d) => isSameFsPath(d.uri.fsPath, uri.fsPath)
          );
          if (!openDoc && fs.existsSync(uri.fsPath)) {
            const diskText = safeReadFileUtf8(uri.fsPath);
            if (diskText !== null) {
              this.postMessage({
                type: 'diskFileChanged',
                fsPath: uri.fsPath,
                content: diskText,
              });
            }
          }
        }
      })
    );
  }

  private scanCurrentRoot(): Array<{ name: string; relPath: string; fsPath: string }> {
    const rootDir = this.activeRootDir;
    const scanned = rootDir && fs.existsSync(rootDir)
      ? scanMarkdownDir(rootDir, { mode: this.folderScanMode })
      : [];
    // Ensure activeFilePath appears in list if it lives outside activeRootDir
    if (this.activeFilePath && fs.existsSync(this.activeFilePath)) {
      const insideRoot = rootDir ? isPathInsideDir(rootDir, this.activeFilePath) : false;
      if (!insideRoot && !scanned.some((f) => isSameFsPath(f.fsPath, this.activeFilePath))) {
        scanned.unshift({
          name: path.basename(this.activeFilePath),
          relPath: path.basename(this.activeFilePath),
          fsPath: this.activeFilePath,
        });
      }
    }
    return scanned;
  }

  private async refreshSidebarFilesOnly(): Promise<void> {
    if (this.isDisposed) return;
    const scanned = this.scanCurrentRoot();
    this.postMessage({
      type: 'filesUpdated',
      files: scanned,
      folderScanMode: this.folderScanMode,
      openFiles: StudioSession.getOpenFilePaths(),
    });
  }

  private async pushWorkspaceState(): Promise<void> {
    if (this.isDisposed) return;
    this.refreshWebviewOptions();
    this.setupRootWatcher();
    const rootDir = this.activeRootDir;
    const scanned = this.scanCurrentRoot();

    const files = scanned.map((item) => ({
      name: item.name,
      relPath: item.relPath,
      fsPath: item.fsPath,
    }));

    const selectedPath = this.activeFilePath || files[0]?.fsPath || null;
    this.activeFilePath = selectedPath;

    let activeContent = '';
    let activeDirty = false;
    let baseUri = '';

    if (selectedPath && fs.existsSync(selectedPath)) {
      const normalized = normalizeFsPath(selectedPath);
      const draftText = this.latestDraftByPath.get(normalized);
      const openDoc = vscode.workspace.textDocuments.find(
        (d) => isSameFsPath(d.uri.fsPath, selectedPath)
      );
      activeContent = draftText ?? (openDoc ? openDoc.getText() : (safeReadFileUtf8(selectedPath) ?? ''));
      activeDirty = Boolean(draftText !== undefined || openDoc?.isDirty);
      baseUri = this.panel.webview.asWebviewUri(vscode.Uri.file(path.dirname(selectedPath))).toString();
    }

    this.postMessage({
      type: 'initState',
      lang: this.uiLang,
      folderScanMode: this.folderScanMode,
      rootDir: rootDir || '',
      rootName: rootDir ? path.basename(rootDir) : 'Workspace',
      files,
      openFiles: StudioSession.getOpenFilePaths(),
      pdfConfig: readPdfExportConfig(),
      activeFile: selectedPath
        ? {
          fsPath: selectedPath,
          name: path.basename(selectedPath),
          relPath: rootDir ? path.relative(rootDir, selectedPath).replace(/\\/g, '/') : path.basename(selectedPath),
          content: activeContent,
          dirty: activeDirty,
          baseUri,
        }
        : null,
    });
    StudioSession.broadcastOpenFiles();
  }

  private buildWebviewHtml(): string {
    const webview = this.panel.webview;
    const mediaUri = vscode.Uri.joinPath(this.context.extensionUri, 'media');
    const cssUri = webview.asWebviewUri(vscode.Uri.joinPath(mediaUri, 'studio.css'));
    const markedUri = webview.asWebviewUri(vscode.Uri.joinPath(mediaUri, 'vendor', 'marked.min.js'));
    const mermaidUri = webview.asWebviewUri(vscode.Uri.joinPath(mediaUri, 'vendor', 'mermaid.min.js'));
    const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(mediaUri, 'studio.js'));
    const nonce = crypto.randomBytes(16).toString('base64');

    // style-src allows 'unsafe-inline' because Mermaid renders inline SVG styles.
    const csp = [
      `default-src 'none'`,
      `img-src ${webview.cspSource} https: http: data: blob:`,
      `style-src ${webview.cspSource} 'unsafe-inline'`,
      `script-src 'nonce-${nonce}'`,
      `font-src ${webview.cspSource} data:`,
    ].join('; ');

    return `<!DOCTYPE html>
<html lang="${this.uiLang}" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="${csp}" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MD Studio</title>
  <link rel="stylesheet" href="${cssUri}" />
</head>
<body>
<div id="app" class="app-shell">
  <header class="topbar">
    <div class="topbar-left">
      <button id="btnToggleSidebar" class="btn btn-icon active" data-i18n-title="toggleFilesTitle">
        <svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
      </button>

      <button id="btnOpenFolder" class="btn btn-outline" data-i18n-title="openFolderTitle">
        <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M22 19H2V4h7l2 3h11v12z"/></svg>
        <span class="btn-label-hide-md" data-i18n="openFolder">Folder</span>
      </button>

      <button id="btnOpenFiles" class="btn" data-i18n-title="openFileTitle">
        <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M13 2H5v20h14V8l-6-6z"/><polyline points="13 2 13 8 19 8"/></svg>
        <span class="btn-label-hide-md" data-i18n="openFile">Open</span>
      </button>

      <button id="btnNewFile" class="btn btn-icon" data-i18n-title="newFileTitle">
        <svg class="ico" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      </button>

      <button id="btnSave" class="btn btn-primary" disabled data-i18n-title="saveTitle">
        <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M19 21H5V3h11l3 3v15z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
        <span id="saveBtnLabel" data-i18n="save">Save</span>
      </button>

      <div class="doc-identity" id="activeFilePill">
        <span id="dirtyDot" class="dirty-mark" style="display:none">●</span>
        <span id="activeFileName" class="name" data-i18n="noFileSelected">No file selected</span>
      </div>
    </div>

    <div class="topbar-center">
      <div class="mode-tabs" role="tablist">
        <button id="modePreview" class="active" type="button" data-i18n="modePreview">Preview</button>
        <button id="modeSplit" type="button" data-i18n="modeSplit">Split</button>
        <button id="modeEdit" type="button" data-i18n="modeEdit">Edit</button>
      </div>
    </div>

    <div class="topbar-right">
      <div class="zoom-strip" data-i18n-title="zoomTitle">
        <button id="btnZoomOut" type="button" data-i18n-title="zoomOut">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
        <span id="zoomLabel" class="zoom-label" data-i18n-title="zoomReset">100%</span>
        <button id="btnZoomIn" type="button" data-i18n-title="zoomIn">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
      </div>

      <button id="btnFind" class="btn btn-icon" data-i18n-title="findBtnTitle">
        <svg class="ico ico-sm" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      </button>

      <button id="btnToggleMinimap" class="btn btn-icon active" data-i18n-title="toggleMinimapTitle">
        <svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18"/><rect x="13" y="6" width="5" height="6"/><line x1="6" y1="7" x2="10" y2="7"/><line x1="6" y1="11" x2="10" y2="11"/><line x1="6" y1="15" x2="18" y2="15"/></svg>
      </button>

      <button id="btnExportPdf" class="btn btn-outline" data-i18n-title="exportPdfTitle">
        <svg class="ico ico-sm" viewBox="0 0 24 24"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4v-8h16v8h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
        <span class="btn-label-hide-md" data-i18n="exportPdf">PDF</span>
      </button>

      <button id="btnPdfSettings" class="btn btn-icon" data-i18n-title="pdfSettingsBtnTitle">
        <svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>
      </button>

      <button id="btnExportHtml" class="btn" data-i18n-title="exportHtmlTitle">
        <svg class="ico ico-sm" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
        <span class="btn-label-hide-md" data-i18n="exportHtml">HTML</span>
      </button>

      <button id="btnOpenRaw" class="btn btn-icon" data-i18n-title="openRawTitle">
        <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
      </button>

      <div id="langDropdown" class="lang-dropdown">
        <button id="langBtn" type="button" class="lang-select-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Language">
          <span id="langBtnFlag" class="lang-flag-slot"></span>
          <span id="langBtnLabel">English</span>
          <svg class="lang-caret" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg>
        </button>
        <div id="langMenu" class="lang-menu hidden" role="listbox" aria-label="Language">
          <button type="button" class="lang-option" role="option" data-lang="vi" aria-selected="false">
            <svg class="lang-flag" viewBox="0 0 24 16" aria-hidden="true">
              <rect width="24" height="16" fill="#da251d"/>
              <polygon points="12,3.2 13.3,7.1 17.4,7.1 14.1,9.5 15.3,13.4 12,11 8.7,13.4 9.9,9.5 6.6,7.1 10.7,7.1" fill="#ffeb00"/>
            </svg>
            <span class="lang-option-label">Tiếng Việt</span>
            <span class="lang-option-check" aria-hidden="true">✓</span>
          </button>
          <button type="button" class="lang-option" role="option" data-lang="en" aria-selected="false">
            <svg class="lang-flag lang-globe" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="var(--accent-text)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9.5"/>
              <ellipse cx="12" cy="12" rx="4.2" ry="9.5"/>
              <line x1="2.5" y1="12" x2="21.5" y2="12"/>
              <path d="M4.2 7.5h15.6M4.2 16.5h15.6"/>
            </svg>
            <span class="lang-option-label">English</span>
            <span class="lang-option-check" aria-hidden="true">✓</span>
          </button>
          <button type="button" class="lang-option" role="option" data-lang="ja" aria-selected="false">
            <svg class="lang-flag" viewBox="0 0 24 16" aria-hidden="true">
              <rect width="24" height="16" fill="#ffffff"/>
              <circle cx="12" cy="8" r="4.6" fill="#bc002d"/>
            </svg>
            <span class="lang-option-label">Japanese</span>
            <span class="lang-option-check" aria-hidden="true">✓</span>
          </button>
        </div>
      </div>

      <span class="tb-sep"></span>

      <button id="btnZen" class="btn btn-icon" data-i18n-title="focusTitle">
        <svg class="ico" viewBox="0 0 24 24"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>
      </button>

      <!-- Right Sidebar Toggle: Exact mirror of Left Sidebar Toggle (divider on right side x=15) -->
      <button id="btnToggleToc" class="btn btn-icon active" data-i18n-title="toggleTocTitle">
        <svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
      </button>
    </div>
  </header>

  <div class="workspace">
    <aside id="sidebar" class="sidebar">
      <div class="panel-inner">
        <div class="panel-head">
          <div class="panel-title-wrap">
            <span class="panel-title" data-i18n="filesTitle">Local Files</span>
            <span id="fileCount" class="panel-count">0</span>
          </div>
          <div class="panel-actions">
            <button id="btnRefreshDir" class="panel-icon-btn" data-i18n-title="refreshDirTitle">
              <svg class="ico ico-sm" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
            </button>
            <button id="btnCloseSidebar" class="panel-icon-btn" data-i18n-title="hidePanelTitle">
              <svg class="ico ico-sm" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
          </div>
        </div>
        <div class="scan-mode-bar" role="tablist" aria-label="Folder scan mode">
          <button id="btnScanCurrent" type="button" class="scan-mode-btn" data-scan-mode="current" data-i18n="scanModeCurrent" data-i18n-title="scanModeCurrentTitle">Current folder</button>
          <button id="btnScanFlat" type="button" class="scan-mode-btn active" data-scan-mode="flat" data-i18n="scanModeFlat" data-i18n-title="scanModeFlatTitle">Flat all</button>
        </div>
        <div class="panel-search">
          <svg class="ico ico-sm search-ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input id="fileSearchInput" type="search" data-i18n-placeholder="searchFilesPlaceholder" placeholder="Filter files..." />
        </div>
        <div id="fileList" class="file-list"></div>
        <div class="sidebar-footer">
          <div id="folderStatusText"></div>
        </div>
      </div>
    </aside>

    <main class="stage">
      <div class="panes">
        <div id="findWidget" class="find-widget hidden" role="region" aria-label="Find and Replace">
          <button id="btnToggleReplace" type="button" class="find-expand-btn" data-i18n-title="findToggleReplaceTitle" aria-expanded="false">
            <svg class="ico ico-sm" viewBox="0 0 24 24"><polyline points="9 6 15 12 9 18"/></svg>
          </button>
          <div class="find-rows">
            <div class="find-row">
              <div class="find-input-box" id="findInputBox">
                <input id="findInput" type="text" spellcheck="false" autocomplete="off" data-i18n-placeholder="findPlaceholder" placeholder="Find" />
                <div class="find-input-toggles">
                  <button id="btnFindCase" type="button" class="find-toggle-btn" data-i18n-title="findCaseTitle" aria-pressed="false">Aa</button>
                  <button id="btnFindWord" type="button" class="find-toggle-btn" data-i18n-title="findWordTitle" aria-pressed="false"><span class="word-ico">ab</span></button>
                  <button id="btnFindRegex" type="button" class="find-toggle-btn" data-i18n-title="findRegexTitle" aria-pressed="false">.*</button>
                </div>
              </div>
              <span id="findMatchesCount" class="find-matches-count"></span>
              <div class="find-nav-actions">
                <button id="btnFindPrev" type="button" class="find-action-btn" data-i18n-title="findPrevTitle">
                  <svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
                </button>
                <button id="btnFindNext" type="button" class="find-action-btn" data-i18n-title="findNextTitle">
                  <svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
                </button>
                <button id="btnFindClose" type="button" class="find-action-btn" data-i18n-title="findCloseTitle">
                  <svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
            </div>
            <div id="replaceRow" class="find-row replace-row hidden">
              <div class="find-input-box" id="replaceInputBox">
                <input id="replaceInput" type="text" spellcheck="false" autocomplete="off" data-i18n-placeholder="replacePlaceholder" placeholder="Replace" />
                <div class="find-input-toggles">
                  <button id="btnPreserveCase" type="button" class="find-toggle-btn" data-i18n-title="findPreserveCaseTitle" aria-pressed="false">AB</button>
                </div>
              </div>
              <div class="find-replace-actions">
                <button id="btnReplaceOne" type="button" class="find-action-btn" data-i18n-title="replaceOneTitle">
                  <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M4 7h11a4 4 0 0 1 0 8H9"/><polyline points="12 12 9 15 12 18"/></svg>
                </button>
                <button id="btnReplaceAll" type="button" class="find-action-btn" data-i18n-title="replaceAllTitle">
                  <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M4 5h10a3 3 0 0 1 0 6H9"/><polyline points="11 8 8 11 11 14"/><path d="M4 19h16"/></svg>
                </button>
              </div>
            </div>
            <div id="findErrorMsg" class="find-error-msg hidden"></div>
          </div>
        </div>
        <section id="editorPane" class="editor-pane hidden">
          <div class="editor-toolbar">
            <button class="ed-btn" data-md="h1" title="Heading 1">H1</button>
            <button class="ed-btn" data-md="h2" title="Heading 2">H2</button>
            <button class="ed-btn" data-md="h3" title="Heading 3">H3</button>
            <span class="ed-sep"></span>
            <button class="ed-btn" data-md="bold" data-i18n-title="edBold"><b>B</b></button>
            <button class="ed-btn" data-md="italic" data-i18n-title="edItalic"><i>I</i></button>
            <button class="ed-btn" data-md="code" data-i18n-title="edCode">&#96;code&#96;</button>
            <button class="ed-btn" data-md="codeblock" data-i18n-title="edCodeBlock">&#96;&#96;&#96;</button>
            <span class="ed-sep"></span>
            <button class="ed-btn" data-md="list" data-i18n-title="edList" data-i18n="edListLabel">List</button>
            <button class="ed-btn" data-md="task" data-i18n-title="edTask" data-i18n="edTaskLabel">Task</button>
            <button class="ed-btn" data-md="quote" data-i18n-title="edQuote" data-i18n="edQuoteLabel">Quote</button>
            <button class="ed-btn" data-md="table" data-i18n-title="edTable" data-i18n="edTableLabel">Table</button>
            <button class="ed-btn" data-md="mermaid" data-i18n-title="edMermaid">Mermaid</button>
            <span style="flex:1"></span>
            <label class="sync-label">
              <input id="chkSyncScroll" type="checkbox" checked />
              <span data-i18n="syncScroll">Sync scroll</span>
            </label>
          </div>
          <div class="editor-body-wrap">
            <div id="editorBackdrop" class="editor-backdrop" aria-hidden="true"></div>
            <textarea id="editorTextarea" class="editor-textarea" spellcheck="false" data-i18n-placeholder="editorPlaceholder" placeholder="Write Markdown here..."></textarea>
          </div>
        </section>

        <div id="previewWrap" class="preview-wrap">
          <section id="previewPane" class="preview-pane">
            <div id="previewPaper" class="preview-paper">
              <article id="mdPreview" class="md-body"></article>
            </div>
          </section>

          <div class="preview-overlay-dock">
            <aside id="zoomRail" class="zoom-rail" data-i18n-title="zoomSliderTitle">
              <span class="zoom-rail-cap">5x</span>
              <div class="zoom-rail-track-wrap">
                <div id="zoomTrack" class="zoom-track" role="slider" aria-label="Zoom" aria-valuemin="10" aria-valuemax="500" aria-valuenow="100" tabindex="0">
                  <div class="zoom-track-bg">
                    <div id="zoomFill" class="zoom-track-fill"></div>
                    <div class="zoom-track-tick" title="100%"></div>
                  </div>
                </div>
              </div>
              <span id="railZoomLabel" class="zoom-rail-pct" data-i18n-title="zoomReset">100%</span>
            </aside>

            <aside id="minimapBox" class="minimap-box" data-i18n-title="minimapTitle">
              <canvas id="minimapCanvas" class="minimap-canvas"></canvas>
              <div id="minimapViewport" class="minimap-viewport"></div>
            </aside>
          </div>
        </div>
      </div>
    </main>

    <aside id="tocPanel" class="toc-panel">
      <div class="panel-inner">
        <div class="panel-head">
          <div class="panel-title-wrap">
            <span class="panel-title" data-i18n="tocTitle">Outline</span>
            <span id="tocCount" class="panel-count">0</span>
          </div>
          <div class="panel-actions">
            <button id="btnCloseToc" class="panel-icon-btn" data-i18n-title="hidePanelTitle">
              <svg class="ico ico-sm" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
        </div>
        <div class="scan-mode-bar" role="tablist" aria-label="Folder scan mode">
          <button id="btnScanCurrent" type="button" class="scan-mode-btn" data-scan-mode="current" data-i18n="scanModeCurrent" data-i18n-title="scanModeCurrentTitle">Current folder</button>
          <button id="btnScanFlat" type="button" class="scan-mode-btn active" data-scan-mode="flat" data-i18n="scanModeFlat" data-i18n-title="scanModeFlatTitle">Flat all</button>
        </div>
        <div class="panel-search">
          <svg class="ico ico-sm search-ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input id="tocSearchInput" type="search" data-i18n-placeholder="searchTocPlaceholder" placeholder="Filter headings..." />
        </div>
        <nav id="tocList" class="toc-list" aria-label="Outline"></nav>
      </div>
    </aside>
  </div>

  <footer class="statusbar">
    <div class="statusbar-group">
      <span id="statusMode"></span>
      <span id="statusStorage"></span>
    </div>
    <div class="statusbar-group">
      <span id="statusStats"></span>
      <span id="statusShortcuts"></span>
    </div>
  </footer>
</div>

<div id="diagramModal" class="modal-backdrop" role="dialog" aria-modal="true">
  <div class="modal-bar">
    <strong style="font-size:12.5px;font-weight:600;color:var(--text-primary)" data-i18n="diagramModalTitle">Diagram Viewer — Drag to pan · Scroll to zoom</strong>
    <div style="display:flex;align-items:center;gap:4px;">
      <button id="btnDiagZoomOut" class="btn btn-outline btn-icon">−</button>
      <span id="diagZoomLabel" style="font-family:var(--font-mono);font-size:11.5px;min-width:46px;text-align:center;">100%</span>
      <button id="btnDiagZoomIn" class="btn btn-outline btn-icon">+</button>
      <button id="btnDiagReset" class="btn btn-outline">100%</button>
      <button id="btnDiagClose" class="btn btn-primary" data-i18n="closeModal">Close (Esc)</button>
    </div>
  </div>
  <div id="diagramCanvas" class="modal-canvas">
    <div id="diagramStage" class="modal-stage"></div>
  </div>
</div>

<div id="pdfSettingsModal" class="pdf-modal-backdrop" role="dialog" aria-modal="true">
  <div class="pdf-modal-card">
    <div class="pdf-modal-head">
      <div class="pdf-modal-title-wrap">
        <span class="pdf-modal-title" data-i18n="pdfSettingsTitle">PDF Export Settings</span>
      </div>
      <button id="btnClosePdfSettings" type="button" class="panel-icon-btn" data-i18n-title="pdfCloseBtn">
        <svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="pdf-modal-body">
      <div class="pdf-form-grid pdf-grid-3">
        <label class="pdf-field">
          <span class="pdf-label" data-i18n="pdfPaperTheme">Theme</span>
          <select id="pdfThemeSelect" class="pdf-select">
            <option value="light" data-i18n="pdfThemeLight">Light</option>
            <option value="dark" data-i18n="pdfThemeDark">Dark</option>
          </select>
        </label>
        <label class="pdf-field">
          <span class="pdf-label" data-i18n="pdfFormatLabel">Page Size</span>
          <select id="pdfFormatSelect" class="pdf-select">
            <option value="A4">A4</option>
            <option value="Letter">Letter</option>
            <option value="Legal">Legal</option>
          </select>
        </label>
        <label class="pdf-field">
          <span class="pdf-label" data-i18n="pdfMarginLabel">Margin (mm)</span>
          <input id="pdfMarginInput" class="pdf-input" type="number" min="0" max="40" step="1" />
        </label>
      </div>

      <label class="pdf-toggle-row">
        <input id="pdfIncludeTocChk" type="checkbox" />
        <span data-i18n="pdfIncludeTocLabel">Include clickable Page 1 Table of Contents</span>
      </label>

      <div class="pdf-section-box">
        <label class="pdf-toggle-row pdf-section-toggle">
          <input id="pdfShowHeaderChk" type="checkbox" />
          <strong data-i18n="pdfHeaderSection">Header</strong>
        </label>
        <div class="pdf-form-grid pdf-grid-2">
          <label class="pdf-field">
            <span class="pdf-label" data-i18n="pdfHeaderLeftLabel">Header Left</span>
            <input id="pdfHeaderLeftInput" class="pdf-input" type="text" />
          </label>
          <label class="pdf-field">
            <span class="pdf-label" data-i18n="pdfHeaderRightLabel">Header Right</span>
            <input id="pdfHeaderRightInput" class="pdf-input" type="text" />
          </label>
        </div>
      </div>

      <div class="pdf-section-box">
        <label class="pdf-toggle-row pdf-section-toggle">
          <input id="pdfShowFooterChk" type="checkbox" />
          <strong data-i18n="pdfFooterSection">Footer</strong>
        </label>
        <div class="pdf-form-grid pdf-grid-2">
          <label class="pdf-field">
            <span class="pdf-label" data-i18n="pdfFooterLeftLabel">Footer Left</span>
            <input id="pdfFooterLeftInput" class="pdf-input" type="text" />
          </label>
          <label class="pdf-field">
            <span class="pdf-label" data-i18n="pdfFooterRightLabel">Footer Right</span>
            <input id="pdfFooterRightInput" class="pdf-input" type="text" />
          </label>
        </div>
      </div>

      <div class="pdf-section-box">
        <label class="pdf-toggle-row pdf-section-toggle">
          <input id="pdfShowPageNumChk" type="checkbox" />
          <strong data-i18n="pdfPageNumSection">Page Number</strong>
        </label>
        <div class="pdf-form-grid pdf-grid-2">
          <label class="pdf-field">
            <span class="pdf-label" data-i18n="pdfPageNumPosLabel">Position</span>
            <select id="pdfPageNumPosSelect" class="pdf-select">
              <option value="footer-right" data-i18n="pdfPosFooterRight">Footer Right</option>
              <option value="footer-center" data-i18n="pdfPosFooterCenter">Footer Center</option>
              <option value="footer-left" data-i18n="pdfPosFooterLeft">Footer Left</option>
              <option value="header-right" data-i18n="pdfPosHeaderRight">Header Right</option>
              <option value="header-left" data-i18n="pdfPosHeaderLeft">Header Left</option>
            </select>
          </label>
          <label class="pdf-field">
            <span class="pdf-label" data-i18n="pdfPageNumFmtLabel">Format</span>
            <input id="pdfPageNumFmtInput" class="pdf-input" type="text" />
          </label>
        </div>
      </div>

      <div class="pdf-hint-line" data-i18n="pdfPlaceholderHint">Placeholders: {title}, {filename}, {date}, {page}, {total}</div>
    </div>
    <div class="pdf-modal-foot">
      <button id="btnCancelPdfSettings" type="button" class="btn btn-outline" data-i18n="pdfCloseBtn">Close</button>
      <div style="display:flex;gap:6px;">
        <button id="btnSavePdfSettings" type="button" class="btn btn-outline" data-i18n="save">Save</button>
        <button id="btnSaveAndExportPdf" type="button" class="btn btn-primary" data-i18n="pdfApplyAndExport">Save & Export PDF</button>
      </div>
    </div>
  </div>
</div>

<div id="toast" class="toast"></div>

<script nonce="${nonce}" src="${markedUri}"></script>
<script nonce="${nonce}" src="${mermaidUri}"></script>
<script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }

  public dispose(): void {
    if (this.isDisposed) return;
    this.isDisposed = true;
    StudioSession.instances.delete(this);
    if (this.fsRefreshTimer) {
      clearTimeout(this.fsRefreshTimer);
      this.fsRefreshTimer = null;
    }
    this.disposeWatcher();
    this.latestDraftByPath.clear();
    this.onActiveChanged?.(this, false);
    for (const d of this.disposables) {
      d.dispose();
    }
    this.disposables = [];
    this.messageQueue = Promise.resolve();
    this.onDisposeCallback();
    StudioSession.broadcastOpenFiles();
  }
}

export class MdStudioCustomEditorProvider implements vscode.CustomTextEditorProvider {
  public static readonly viewType = 'mdStudio.editor';

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly onRequestExportPdf: (req: PdfExportRequest) => Promise<void>,
    private readonly onRequestExportHtml: (req: PdfExportRequest) => Promise<void>,
    private readonly onActiveChanged?: (session: StudioSession, active: boolean) => void
  ) { }

  resolveCustomTextEditor(
    document: vscode.TextDocument,
    webviewPanel: vscode.WebviewPanel
  ): void {
    new StudioSession({
      context: this.context,
      panel: webviewPanel,
      boundDocument: document,
      initialFilePath: document.uri.fsPath,
      initialRootDir: path.dirname(document.uri.fsPath),
      onRequestExportPdf: this.onRequestExportPdf,
      onRequestExportHtml: this.onRequestExportHtml,
      onActiveChanged: this.onActiveChanged,
      onDispose: () => { },
    });
  }
}
