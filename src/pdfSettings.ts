import * as vscode from 'vscode';
import type { PageNumberPosition, PaperFormat, PdfExportConfig } from './pdfExporter';

const VALID_POSITIONS = new Set<PageNumberPosition>([
  'footer-right',
  'footer-center',
  'footer-left',
  'header-right',
  'header-left',
]);

const VALID_FORMATS = new Set<PaperFormat>(['A4', 'Letter', 'Legal']);

const SETTING_KEY_MAP: Record<keyof Omit<PdfExportConfig, 'openPdfAfterExport' | 'browserExecutablePath'>, string> = {
  theme: 'pdfTheme',
  pageFormat: 'pdfFormat',
  marginMm: 'pdfMarginMm',
  includeToc: 'pdfIncludeToc',
  showHeader: 'pdfShowHeader',
  headerLeft: 'pdfHeaderLeft',
  headerRight: 'pdfHeaderRight',
  showFooter: 'pdfShowFooter',
  footerLeft: 'pdfFooterLeft',
  footerRight: 'pdfFooterRight',
  showPageNumber: 'pdfShowPageNumber',
  pageNumberPosition: 'pdfPageNumberPosition',
  pageNumberFormat: 'pdfPageNumberFormat',
};

export function readPdfExportConfig(): PdfExportConfig {
  const cfg = vscode.workspace.getConfiguration('mdStudio');
  const rawTheme = cfg.get<string>('pdfTheme', 'light');
  const rawFormat = cfg.get<string>('pdfFormat', 'A4') as PaperFormat;
  const rawMargin = cfg.get<number>('pdfMarginMm', 14);
  const rawPos = cfg.get<string>('pdfPageNumberPosition', 'footer-right') as PageNumberPosition;

  return {
    theme: rawTheme === 'dark' ? 'dark' : 'light',
    pageFormat: VALID_FORMATS.has(rawFormat) ? rawFormat : 'A4',
    marginMm: Number.isFinite(rawMargin) ? Math.min(40, Math.max(0, rawMargin)) : 14,
    includeToc: cfg.get<boolean>('pdfIncludeToc', true),
    showHeader: cfg.get<boolean>('pdfShowHeader', true),
    headerLeft: cfg.get<string>('pdfHeaderLeft', '{title}'),
    headerRight: cfg.get<string>('pdfHeaderRight', 'MD Studio'),
    showFooter: cfg.get<boolean>('pdfShowFooter', true),
    footerLeft: cfg.get<string>('pdfFooterLeft', ''),
    footerRight: cfg.get<string>('pdfFooterRight', ''),
    showPageNumber: cfg.get<boolean>('pdfShowPageNumber', true),
    pageNumberPosition: VALID_POSITIONS.has(rawPos) ? rawPos : 'footer-right',
    pageNumberFormat: cfg.get<string>('pdfPageNumberFormat', '{page} / {total}'),
    openPdfAfterExport: cfg.get<boolean>('openPdfAfterExport', true),
    browserExecutablePath: cfg.get<string>('browserExecutablePath', ''),
  };
}

export async function updatePdfExportConfig(patch: Partial<PdfExportConfig>): Promise<PdfExportConfig> {
  const cfg = vscode.workspace.getConfiguration('mdStudio');
  for (const [prop, settingKey] of Object.entries(SETTING_KEY_MAP) as Array<[keyof typeof SETTING_KEY_MAP, string]>) {
    if (!(prop in patch) || patch[prop] === undefined) continue;
    let value: unknown = patch[prop];
    if (prop === 'marginMm') {
      const n = Number(value);
      value = Number.isFinite(n) ? Math.min(40, Math.max(0, n)) : 14;
    } else if (prop === 'theme') {
      value = value === 'dark' ? 'dark' : 'light';
    } else if (prop === 'pageFormat') {
      value = VALID_FORMATS.has(value as PaperFormat) ? value : 'A4';
    } else if (prop === 'pageNumberPosition') {
      value = VALID_POSITIONS.has(value as PageNumberPosition) ? value : 'footer-right';
    } else if (prop === 'includeToc' || prop === 'showHeader' || prop === 'showFooter' || prop === 'showPageNumber') {
      value = Boolean(value);
    } else {
      value = String(value);
    }

    const inspected = cfg.inspect(settingKey);
    const target = inspected?.workspaceValue !== undefined
      ? vscode.ConfigurationTarget.Workspace
      : vscode.ConfigurationTarget.Global;
    await cfg.update(settingKey, value, target);
  }
  return readPdfExportConfig();
}
