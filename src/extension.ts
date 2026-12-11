import fs from 'node:fs';
import path from 'node:path';
import * as vscode from 'vscode';
import { getHostStrings, resolveActiveLang, type SupportedLang } from './hostI18n';
import { exportMarkdownToPdf } from './pdfExporter';
import { readPdfExportConfig } from './pdfSettings';
import { isSameFsPath } from './pathUtils';
import { buildPrintHtml } from './printHtml';
import {
  MdStudioCustomEditorProvider,
  StudioSession,
  type PdfExportRequest,
} from './studioProvider';

let standaloneSession: StudioSession | null = null;
let activeStudioSession: StudioSession | null = null;

function resolveTargetMarkdownFromArgs(resourceUri?: vscode.Uri): {
  filePath?: string;
  markdown?: string;
  title?: string;
} {
  if (resourceUri && resourceUri.fsPath && fs.existsSync(resourceUri.fsPath)) {
    const stat = fs.statSync(resourceUri.fsPath);
    if (stat.isFile()) {
      const openDoc = vscode.workspace.textDocuments.find(
        (d) => isSameFsPath(d.uri.fsPath, resourceUri.fsPath)
      );
      let markdown = '';
      if (openDoc) {
        markdown = openDoc.getText();
      } else {
        try {
          markdown = fs.readFileSync(resourceUri.fsPath, 'utf8');
        } catch {
          return {};
        }
      }
      return {
        filePath: resourceUri.fsPath,
        markdown,
        title: path.basename(resourceUri.fsPath),
      };
    }
  }

  const activeEditor = vscode.window.activeTextEditor;
  if (activeEditor && /\.(md|markdown)$/i.test(activeEditor.document.fileName)) {
    return {
      filePath: activeEditor.document.uri.fsPath,
      markdown: activeEditor.document.getText(),
      title: path.basename(activeEditor.document.fileName),
    };
  }

  const studioPayload =
    activeStudioSession?.getCurrentExportPayload() ??
    standaloneSession?.getCurrentExportPayload();
  if (studioPayload) {
    return studioPayload;
  }

  return {};
}

async function resolveTargetMarkdownUri(
  context: vscode.ExtensionContext,
  resourceUri?: vscode.Uri
): Promise<vscode.Uri | null> {
  if (resourceUri && resourceUri.fsPath && fs.existsSync(resourceUri.fsPath)) {
    const stat = fs.statSync(resourceUri.fsPath);
    if (stat.isFile()) {
      return resourceUri;
    }
  }

  const activeEditor = vscode.window.activeTextEditor;
  if (activeEditor && /\.(md|markdown)$/i.test(activeEditor.document.fileName)) {
    return activeEditor.document.uri;
  }

  const activeTabInput = vscode.window.tabGroups.activeTabGroup.activeTab?.input;
  if (
    activeTabInput instanceof vscode.TabInputCustom &&
    activeTabInput.viewType === MdStudioCustomEditorProvider.viewType
  ) {
    return activeTabInput.uri;
  }

  const studioPath =
    activeStudioSession?.getCurrentExportPayload()?.filePath ??
    standaloneSession?.getCurrentExportPayload()?.filePath;
  if (studioPath && fs.existsSync(studioPath)) {
    return vscode.Uri.file(studioPath);
  }

  const s = getHostStrings(getActiveLang(context));
  const picked = await vscode.window.showOpenDialog({
    canSelectFolders: false,
    canSelectFiles: true,
    canSelectMany: false,
    filters: { Markdown: ['md', 'markdown'] },
    openLabel: s.openFileLabel,
  });
  return picked?.[0] ?? null;
}

function isCustomTabActiveForUri(uri: vscode.Uri): boolean {
  const activeTab = vscode.window.tabGroups.activeTabGroup.activeTab;
  if (!activeTab) return false;
  const input = activeTab.input;
  if (input instanceof vscode.TabInputCustom) {
    return (
      input.viewType === MdStudioCustomEditorProvider.viewType &&
      isSameFsPath(input.uri.fsPath, uri.fsPath)
    );
  }
  return false;
}

async function openUriInStudioCustomTab(uri: vscode.Uri): Promise<void> {
  let targetColumn: vscode.ViewColumn = vscode.ViewColumn.Active;
  for (const group of vscode.window.tabGroups.all) {
    const existing = group.tabs.find(
      (tab) =>
        tab.input instanceof vscode.TabInputCustom &&
        tab.input.viewType === MdStudioCustomEditorProvider.viewType &&
        isSameFsPath(tab.input.uri.fsPath, uri.fsPath)
    );
    if (existing) {
      targetColumn = group.viewColumn;
      break;
    }
  }
  await vscode.commands.executeCommand(
    'vscode.openWith',
    uri,
    MdStudioCustomEditorProvider.viewType,
    targetColumn
  );
}

function getActiveLang(context: vscode.ExtensionContext): SupportedLang {
  const cfgLang = vscode.workspace.getConfiguration('mdStudio').get<'auto' | SupportedLang>('defaultLanguage', 'auto');
  const savedLang = context.globalState.get<string>('mdStudio.lang');
  return resolveActiveLang(vscode.env.language, cfgLang, savedLang);
}

async function handleExportPdf(context: vscode.ExtensionContext, req: PdfExportRequest): Promise<void> {
  const lang = getActiveLang(context);
  const s = getHostStrings(lang);
  const baseName = req.title.replace(/\.(md|markdown)$/i, '') || 'document';
  const defaultDir = req.filePath
    ? path.dirname(req.filePath)
    : vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
  const defaultUri = defaultDir
    ? vscode.Uri.file(path.join(defaultDir, `${baseName}.pdf`))
    : vscode.Uri.file(`${baseName}.pdf`);

  const saveUri = await vscode.window.showSaveDialog({
    title: s.savePdfTitle,
    defaultUri,
    filters: { 'PDF Document': ['pdf'] },
  });
  if (!saveUri) return;

  const settings = readPdfExportConfig();

  await vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: s.exportingPdfProgress(path.basename(saveUri.fsPath)),
      cancellable: false,
    },
    async () => {
      await exportMarkdownToPdf({
        extensionPath: context.extensionPath,
        markdown: req.markdown,
        title: req.title,
        sourceFilePath: req.filePath,
        outputPdfPath: saveUri.fsPath,
        theme: settings.theme,
        pageFormat: settings.pageFormat,
        marginMm: settings.marginMm,
        browserExecutablePath: settings.browserExecutablePath,
        lang,
        includeToc: settings.includeToc,
        headerFooter: {
          showHeader: settings.showHeader,
          headerLeft: settings.headerLeft,
          headerRight: settings.headerRight,
          showFooter: settings.showFooter,
          footerLeft: settings.footerLeft,
          footerRight: settings.footerRight,
          showPageNumber: settings.showPageNumber,
          pageNumberPosition: settings.pageNumberPosition,
          pageNumberFormat: settings.pageNumberFormat,
        },
      });
    }
  );

  if (settings.openPdfAfterExport) {
    await vscode.env.openExternal(saveUri);
    vscode.window.showInformationMessage(s.pdfExported(saveUri.fsPath));
  } else {
    const picked = await vscode.window.showInformationMessage(
      s.pdfExported(saveUri.fsPath),
      s.openPdfAction
    );
    if (picked) {
      await vscode.env.openExternal(saveUri);
    }
  }
}

async function handleExportHtml(context: vscode.ExtensionContext, req: PdfExportRequest): Promise<void> {
  const lang = getActiveLang(context);
  const s = getHostStrings(lang);
  const baseName = req.title.replace(/\.(md|markdown)$/i, '') || 'document';
  const defaultDir = req.filePath
    ? path.dirname(req.filePath)
    : vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
  const defaultUri = defaultDir
    ? vscode.Uri.file(path.join(defaultDir, `${baseName}.print.html`))
    : vscode.Uri.file(`${baseName}.print.html`);

  const saveUri = await vscode.window.showSaveDialog({
    title: s.saveHtmlTitle,
    defaultUri,
    filters: { 'HTML Document': ['html', 'htm'] },
  });
  if (!saveUri) return;

  const settings = readPdfExportConfig();
  const html = buildPrintHtml({
    extensionPath: context.extensionPath,
    markdown: req.markdown,
    title: req.title,
    sourceFilePath: req.filePath,
    theme: settings.theme,
    pageFormat: settings.pageFormat,
    marginMm: settings.marginMm,
    autoPrintDialog: false,
    lang,
    includeToc: settings.includeToc,
  });
  fs.writeFileSync(saveUri.fsPath, html, 'utf8');

  const picked = await vscode.window.showInformationMessage(
    s.htmlExported(saveUri.fsPath),
    s.openInBrowserAction
  );
  if (picked === s.openInBrowserAction) {
    await vscode.env.openExternal(saveUri);
  }
}

function openOrReuseStudio(
  context: vscode.ExtensionContext,
  targetFilePath?: string,
  rootDir?: string
): void {
  if (standaloneSession) {
    standaloneSession.reveal();
    void standaloneSession.openFileOrFolder(targetFilePath, rootDir);
    return;
  }

  const panel = vscode.window.createWebviewPanel(
    'mdStudio.standalone',
    'MD Studio',
    vscode.ViewColumn.Active,
    {
      enableScripts: true,
      retainContextWhenHidden: true,
    }
  );
  panel.iconPath = vscode.Uri.joinPath(context.extensionUri, 'media', 'icon.png');

  const trackActiveSession = (session: StudioSession, active: boolean) => {
    if (active) {
      activeStudioSession = session;
    } else if (activeStudioSession === session) {
      activeStudioSession = null;
    }
  };

  standaloneSession = new StudioSession({
    context,
    panel,
    initialFilePath: targetFilePath || null,
    initialRootDir: rootDir || null,
    onRequestExportPdf: (req) => handleExportPdf(context, req),
    onRequestExportHtml: (req) => handleExportHtml(context, req),
    onActiveChanged: trackActiveSession,
    onDispose: () => {
      if (activeStudioSession === standaloneSession) {
        activeStudioSession = null;
      }
      standaloneSession = null;
    },
  });
}

export function activate(context: vscode.ExtensionContext): void {
  const customProvider = new MdStudioCustomEditorProvider(
    context,
    (req) => handleExportPdf(context, req),
    (req) => handleExportHtml(context, req),
    (session, active) => {
      if (active) {
        activeStudioSession = session;
      } else if (activeStudioSession === session) {
        activeStudioSession = null;
      }
    }
  );
  context.subscriptions.push(
    vscode.window.registerCustomEditorProvider(
      MdStudioCustomEditorProvider.viewType,
      customProvider,
      {
        webviewOptions: { retainContextWhenHidden: true },
        supportsMultipleEditorsPerDocument: false,
      }
    ),
    vscode.window.tabGroups.onDidChangeTabs(() => {
      StudioSession.broadcastOpenFiles();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('mdStudio.openFile', async (resourceUri?: vscode.Uri) => {
      const target = resolveTargetMarkdownFromArgs(resourceUri);
      const rootDir = target.filePath
        ? path.dirname(target.filePath)
        : vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
      openOrReuseStudio(context, target.filePath, rootDir);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('mdStudio.openInTab', async (resourceUri?: vscode.Uri) => {
      const targetUri = await resolveTargetMarkdownUri(context, resourceUri);
      if (!targetUri) return;
      await openUriInStudioCustomTab(targetUri);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('mdStudio.openInWindow', async (resourceUri?: vscode.Uri) => {
      const targetUri = await resolveTargetMarkdownUri(context, resourceUri);
      if (!targetUri) return;
      await openUriInStudioCustomTab(targetUri);
      const deadline = Date.now() + 2000;
      while (!isCustomTabActiveForUri(targetUri) && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
      if (!isCustomTabActiveForUri(targetUri)) {
        return;
      }
      try {
        await vscode.commands.executeCommand('workbench.action.moveEditorToNewWindow');
      } catch (err) {
        const s = getHostStrings(getActiveLang(context));
        const msg = err instanceof Error ? err.message : String(err);
        vscode.window.showWarningMessage(s.moveWindowFailed(msg));
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('mdStudio.openFolder', async (resourceUri?: vscode.Uri) => {
      const s = getHostStrings(getActiveLang(context));
      let folderPath = resourceUri?.fsPath;
      if (!folderPath || !fs.existsSync(folderPath) || !fs.statSync(folderPath).isDirectory()) {
        const picked = await vscode.window.showOpenDialog({
          canSelectFolders: true,
          canSelectFiles: false,
          canSelectMany: false,
          openLabel: s.selectFolderInStudioLabel,
        });
        folderPath = picked?.[0]?.fsPath;
      }
      if (!folderPath) return;
      openOrReuseStudio(context, undefined, folderPath);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('mdStudio.exportPdf', async (resourceUri?: vscode.Uri) => {
      const s = getHostStrings(getActiveLang(context));
      const target = resolveTargetMarkdownFromArgs(resourceUri);
      if (!target.markdown && target.markdown !== '') {
        vscode.window.showWarningMessage(s.selectMdToExportPdf);
        return;
      }
      try {
        await handleExportPdf(context, {
          filePath: target.filePath,
          title: target.title || 'document.md',
          markdown: target.markdown,
          uiTheme: 'dark',
        });
      } catch (err) {
        vscode.window.showErrorMessage(
          s.pdfExportFailed(err instanceof Error ? err.message : String(err))
        );
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('mdStudio.exportHtml', async (resourceUri?: vscode.Uri) => {
      const s = getHostStrings(getActiveLang(context));
      const target = resolveTargetMarkdownFromArgs(resourceUri);
      if (!target.markdown && target.markdown !== '') {
        vscode.window.showWarningMessage(s.selectMdToExportHtml);
        return;
      }
      try {
        await handleExportHtml(context, {
          filePath: target.filePath,
          title: target.title || 'document.md',
          markdown: target.markdown,
          uiTheme: 'dark',
        });
      } catch (err) {
        vscode.window.showErrorMessage(
          s.htmlExportFailed(err instanceof Error ? err.message : String(err))
        );
      }
    })
  );
}

export function deactivate(): void {
  standaloneSession = null;
  activeStudioSession = null;
}
