import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export type PaperFormat = 'A4' | 'Letter' | 'Legal';

export interface PrintHtmlOptions {
  extensionPath: string;
  markdown: string;
  title: string;
  sourceFilePath?: string;
  theme: 'light' | 'dark';
  pageFormat: PaperFormat;
  marginMm: number;
  topMarginMm?: number;
  bottomMarginMm?: number;
  autoPrintDialog?: boolean;
  lang?: 'en' | 'ja' | 'vi';
  includeToc?: boolean;
}

const PAPER_DIMS_MM: Record<PaperFormat, { w: number; h: number }> = {
  A4: { w: 210, h: 297 },
  Letter: { w: 215.9, h: 279.4 },
  Legal: { w: 215.9, h: 355.6 },
};

const MM_TO_PX = 96 / 25.4;

function escapeHtmlAttr(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeInlineScript(code: string): string {
  return code.replace(/<\/script>/gi, '<\\/script>');
}

/**
 * Generates a 100% self-contained, offline HTML document for printing / PDF export,
 * featuring an A4-optimized layout, Page 1 clickable Table of Contents, crisp GitHub Alerts,
 * and proportional fit-to-page Mermaid vector diagrams.
 */
export function buildPrintHtml(opts: PrintHtmlOptions): string {
  const mediaDir = path.join(opts.extensionPath, 'media');
  const studioCss = fs.readFileSync(path.join(mediaDir, 'studio.css'), 'utf8');
  const markedJs = safeInlineScript(fs.readFileSync(path.join(mediaDir, 'vendor', 'marked.min.js'), 'utf8'));
  const mermaidJs = safeInlineScript(fs.readFileSync(path.join(mediaDir, 'vendor', 'mermaid.min.js'), 'utf8'));

  const baseHref = opts.sourceFilePath
    ? pathToFileURL(path.dirname(opts.sourceFilePath) + path.sep).href
    : '';

  const paper = PAPER_DIMS_MM[opts.pageFormat] || PAPER_DIMS_MM.A4;
  const safeMarginMm = Math.max(0, Number.isFinite(opts.marginMm) ? opts.marginMm : 14);
  const topMm = Math.max(safeMarginMm, Number.isFinite(opts.topMarginMm) ? Number(opts.topMarginMm) : safeMarginMm);
  const bottomMm = Math.max(safeMarginMm, Number.isFinite(opts.bottomMarginMm) ? Number(opts.bottomMarginMm) : safeMarginMm);
  const contentWidthMm = Math.max(80, paper.w - 2 * safeMarginMm);
  const contentHeightMm = Math.max(100, paper.h - topMm - bottomMm);

  // Reserve .mermaid-body padding + border so diagrams stay inside a single A4 page cleanly
  const maxDiagramWpx = Math.max(240, Math.floor((contentWidthMm - 8) * MM_TO_PX));
  const maxDiagramHpx = Math.max(280, Math.floor((contentHeightMm - 18) * MM_TO_PX));
  const maxImageHeightMm = Math.max(80, Math.floor(contentHeightMm - 16));

  const lang: 'en' | 'ja' | 'vi' = opts.lang === 'vi' ? 'vi' : opts.lang === 'ja' ? 'ja' : 'en';
  const tocTitle = lang === 'vi' ? 'Mục lục' : lang === 'ja' ? '目次' : 'Table of Contents';
  const exportedLabel = lang === 'vi' ? 'Xuất lúc' : lang === 'ja' ? '出力日時' : 'Generated';
  const generatedAt = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';

  const payloadJson = JSON.stringify({
    markdown: opts.markdown,
    title: opts.title,
    theme: opts.theme,
    autoPrintDialog: Boolean(opts.autoPrintDialog),
    includeToc: opts.includeToc !== false,
    lang,
    tocTitle,
    exportedLabel,
    generatedAt,
    maxDiagramWpx,
    maxDiagramHpx,
  }).replace(/</g, '\\u003c');

  const isDark = opts.theme === 'dark';

  return `<!DOCTYPE html>
<html lang="${lang}" data-theme="${opts.theme}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  ${baseHref ? `<base href="${escapeHtmlAttr(baseHref)}" />` : ''}
  <title>${escapeHtmlAttr(opts.title)}</title>
  <style>
${studioCss}

    @page {
      size: ${opts.pageFormat};
      margin: ${safeMarginMm}mm;
    }

    html, body {
      height: auto !important;
      overflow: visible !important;
      background: ${isDark ? '#0f1115' : '#ffffff'} !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    .print-shell {
      max-width: 900px;
      margin: 0 auto;
      padding: 20px 24px 36px;
    }

    .print-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 9px 14px;
      margin-bottom: 18px;
      border-radius: 0;
      background: var(--bg-chrome);
      border: 1px solid var(--border-hairline);
      font-size: 12.5px;
    }

    .print-paper {
      background: ${isDark ? '#0f1115' : '#ffffff'};
      border: 1px solid var(--border-hairline);
      border-radius: 0;
      padding: 28px 34px;
    }

    /* ===== Page 1 Table of Contents ===== */
    .pdf-toc-section {
      margin-bottom: 24px;
      padding-bottom: 16px;
      break-after: page;
      page-break-after: always;
    }
    .pdf-toc-section.hidden {
      display: none !important;
    }
    .pdf-toc-hero {
      border-left: 3px solid var(--accent);
      padding: 2px 0 2px 14px;
      margin-bottom: 18px;
    }
    .pdf-toc-kicker {
      font-family: var(--font-mono);
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--accent-text);
      margin-bottom: 4px;
    }
    .pdf-toc-doc-title {
      margin: 0 0 6px 0;
      font-size: 20px;
      font-weight: 700;
      line-height: 1.25;
      color: var(--text-primary);
      word-break: break-word;
    }
    .pdf-toc-meta {
      font-family: var(--font-mono);
      font-size: 10.5px;
      color: var(--text-muted);
    }
    .pdf-toc-heading-bar {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-secondary);
      padding-bottom: 6px;
      margin-bottom: 8px;
      border-bottom: 1px solid var(--border-hairline);
    }
    .pdf-toc-list {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .pdf-toc-link {
      display: flex;
      align-items: baseline;
      gap: 6px;
      padding: 4px 4px;
      text-decoration: none;
      color: var(--text-secondary);
      font-size: 12.2px;
      line-height: 1.45;
      break-inside: avoid;
      page-break-inside: avoid;
      border-left: 2px solid transparent;
    }
    .pdf-toc-link:hover {
      background: var(--bg-hover);
      color: var(--text-primary);
      border-left-color: var(--accent);
    }
    .pdf-toc-link.lvl-1 {
      font-weight: 600;
      font-size: 12.8px;
      color: var(--text-primary);
      margin-top: 4px;
    }
    .pdf-toc-link.lvl-2 { padding-left: 16px; }
    .pdf-toc-link.lvl-3 { padding-left: 30px; font-size: 11.6px; color: var(--text-muted); }
    .pdf-toc-link.lvl-4 { padding-left: 44px; font-size: 11.2px; color: var(--text-muted); }
    .pdf-toc-text {
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .pdf-toc-leader {
      flex: 1 1 auto;
      min-width: 14px;
      border-bottom: 1px dotted var(--border-strong);
      transform: translateY(-2px);
      opacity: 0.65;
    }
    .pdf-toc-page {
      flex: 0 0 auto;
      min-width: 3.4ch;
      text-align: right;
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--text-secondary);
    }

    /* ===== A4 & Print Typography / Pagination ===== */
    .md-body {
      font-size: 13.5px;
      line-height: 1.62;
      overflow-wrap: anywhere;
    }
    .md-body p,
    .md-body li {
      orphans: 3;
      widows: 3;
    }
    .md-body a {
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    .md-body h1, .md-body h2, .md-body h3, .md-body h4 {
      break-after: avoid !important;
      page-break-after: avoid !important;
      scroll-margin-top: 12px;
    }
    .md-body blockquote.alert-note,
    .md-body blockquote.alert-tip,
    .md-body blockquote.alert-important,
    .md-body blockquote.alert-warning,
    .md-body blockquote.alert-caution {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    /* Code blocks: wrap lines so nothing clips off A4 right edge; only short blocks keep together */
    .code-wrap.pre-keep,
    .md-body pre.pre-keep {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .md-body pre {
      white-space: pre-wrap !important;
      overflow-wrap: anywhere !important;
      word-break: break-word !important;
      overflow: visible !important;
      font-size: 11.6px;
      line-height: 1.5;
      padding: 0.85em 1em;
    }

    /* Tables: wrap cells cleanly, repeat thead, keep rows intact, break naturally across pages */
    .table-scroll {
      overflow: visible !important;
      border: none !important;
      margin: 1em 0;
    }
    .md-body table {
      width: 100% !important;
      max-width: 100% !important;
      table-layout: auto;
      border-collapse: collapse;
      border: 1px solid var(--border-hairline);
      font-size: 11.8px;
      break-inside: auto !important;
      page-break-inside: auto !important;
    }
    .md-body thead {
      display: table-header-group;
    }
    .md-body tr {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }
    .md-body th, .md-body td {
      padding: 0.45em 0.65em;
      overflow-wrap: anywhere;
      word-break: break-word;
    }

    /* Images: fit safely inside A4 printable area */
    .md-body img {
      max-width: 100% !important;
      max-height: ${maxImageHeightMm}mm !important;
      width: auto !important;
      height: auto !important;
      object-fit: contain;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    /* Diagrams: keep entire diagram card intact, fit crisply inside A4 printable bounds */
    .mermaid-head,
    .copy-code-btn {
      display: none !important;
    }
    .mermaid-card {
      margin: 1.05em 0;
      border: 1px solid var(--border-hairline);
      background: ${isDark ? '#0b0d11' : '#ffffff'};
      break-inside: avoid !important;
      page-break-inside: avoid !important;
      overflow: visible !important;
    }
    .mermaid-body {
      padding: 10px 12px !important;
      overflow: visible !important;
      display: flex;
      justify-content: center;
      align-items: center;
      background: ${isDark ? '#0b0d11' : '#ffffff'};
    }
    .mermaid-body svg {
      display: block !important;
      max-width: 100% !important;
      overflow: visible !important;
    }
    .mermaid-body svg foreignObject {
      overflow: visible !important;
    }
    .mermaid-body svg text,
    .mermaid-body svg span,
    .mermaid-body svg div {
      font-family: var(--font-sans) !important;
    }

    @media print {
      .print-toolbar {
        display: none !important;
      }
      .print-shell {
        max-width: none;
        padding: 0;
        margin: 0;
      }
      .print-paper {
        border: none !important;
        border-radius: 0 !important;
        padding: 0 !important;
        box-shadow: none !important;
        background: ${isDark ? '#0f1115' : '#ffffff'} !important;
      }
    }
  </style>
</head>
<body>
  <div class="print-shell">
    <div class="print-toolbar">
      <span><strong>${escapeHtmlAttr(opts.title)}</strong> · Print-Ready Document</span>
      <button class="btn btn-primary" onclick="window.print()">Print / Save PDF</button>
    </div>
    <div class="print-paper">
      <section id="pdfTocSection" class="pdf-toc-section hidden">
        <div class="pdf-toc-hero">
          <div class="pdf-toc-kicker">MD Studio</div>
          <h1 id="pdfTocDocTitle" class="pdf-toc-doc-title">${escapeHtmlAttr(opts.title.replace(/\.(md|markdown)$/i, ''))}</h1>
          <div id="pdfTocMeta" class="pdf-toc-meta"></div>
        </div>
        <div class="pdf-toc-heading-bar">${escapeHtmlAttr(tocTitle)}</div>
        <nav id="pdfTocList" class="pdf-toc-list" aria-label="${escapeHtmlAttr(tocTitle)}"></nav>
      </section>
      <article id="mdPreview" class="md-body"></article>
    </div>
  </div>

  <script>${markedJs}</script>
  <script>${mermaidJs}</script>
  <script>
    (() => {
      const DATA = ${payloadJson};
      const container = document.getElementById('mdPreview');
      const tocSection = document.getElementById('pdfTocSection');
      const tocList = document.getElementById('pdfTocList');
      const tocMeta = document.getElementById('pdfTocMeta');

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
          .replace(/[\\u0300-\\u036f]/g, '')
          .replace(/[^\\p{L}\\p{N}\\s-]/gu, '')
          .trim()
          .replace(/\\s+/g, '-') || 'section';
        const count = usedMap.get(base) || 0;
        usedMap.set(base, count + 1);
        return count === 0 ? base : base + '-' + count;
      }

      function fitDiagramSvg(svg) {
        if (!svg) return;
        svg.style.setProperty('max-width', 'none', 'important');
        svg.style.setProperty('overflow', 'visible', 'important');

        let natW = 0;
        let natH = 0;
        const vb = svg.viewBox && svg.viewBox.baseVal;
        if (vb && vb.width > 0 && vb.height > 0) {
          natW = vb.width;
          natH = vb.height;
        } else {
          try {
            const box = svg.getBBox();
            if (box && box.width > 0 && box.height > 0) {
              const pad = 12;
              natW = box.width + pad * 2;
              natH = box.height + pad * 2;
              svg.setAttribute('viewBox', (box.x - pad) + ' ' + (box.y - pad) + ' ' + natW + ' ' + natH);
            }
          } catch {}
        }

        if (!natW || !natH) {
          const rect = svg.getBoundingClientRect();
          natW = Math.max(1, rect.width || 600);
          natH = Math.max(1, rect.height || 300);
        }

        const scale = Math.min(1.1, DATA.maxDiagramWpx / natW, DATA.maxDiagramHpx / natH);
        const targetW = Math.max(120, natW * scale);
        const targetH = Math.max(40, natH * scale);

        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        svg.removeAttribute('height');
        svg.setAttribute('width', String(Math.round(targetW)));
        svg.style.setProperty('width', targetW.toFixed(1) + 'px', 'important');
        svg.style.setProperty('height', targetH.toFixed(1) + 'px', 'important');
        svg.style.display = 'block';
        svg.style.margin = '0 auto';
      }

      function buildPageOneToc() {
        const headings = Array.from(container.querySelectorAll('h1, h2, h3, h4'));
        const usedIds = new Map();
        const items = [];
        for (const h of headings) {
          const level = parseInt(h.tagName.slice(1), 10);
          const text = (h.textContent || '').trim();
          if (!text) continue;
          const id = slugify(text, usedIds);
          h.id = id;
          items.push({ id, level, text });
        }

        if (!DATA.includeToc || items.length === 0) {
          tocSection.classList.add('hidden');
          return;
        }

        const countLabel = DATA.lang === 'vi'
          ? items.length + ' mục'
          : DATA.lang === 'ja'
            ? items.length + ' セクション'
            : items.length + ' section' + (items.length === 1 ? '' : 's');
        tocMeta.textContent = countLabel + '  ·  ' + DATA.exportedLabel + ': ' + DATA.generatedAt;

        tocList.innerHTML = '';
        for (const item of items) {
          const link = document.createElement('a');
          link.className = 'pdf-toc-link lvl-' + Math.min(4, item.level);
          link.setAttribute('href', '#' + item.id);

          const labelSpan = document.createElement('span');
          labelSpan.className = 'pdf-toc-text';
          labelSpan.textContent = item.text;

          const leaderSpan = document.createElement('span');
          leaderSpan.className = 'pdf-toc-leader';

          const pageSpan = document.createElement('span');
          pageSpan.className = 'pdf-toc-page';
          pageSpan.dataset.targetId = item.id;
          pageSpan.textContent = '\\u00a0';

          link.appendChild(labelSpan);
          link.appendChild(leaderSpan);
          link.appendChild(pageSpan);
          tocList.appendChild(link);
        }
        tocSection.classList.remove('hidden');
      }

      async function renderAll() {
        if (typeof window.marked !== 'undefined') {
          window.marked.setOptions({ gfm: true, breaks: false });
          container.innerHTML = window.marked.parse(DATA.markdown || '');
        } else {
          container.textContent = DATA.markdown || '';
        }

        // Generate heading IDs and populate Page 1 clickable TOC
        buildPageOneToc();

        // Wrap tables cleanly
        container.querySelectorAll('table').forEach((tbl) => {
          const wrap = document.createElement('div');
          wrap.className = 'table-scroll';
          tbl.parentNode.insertBefore(wrap, tbl);
          wrap.appendChild(tbl);
        });

        // Style GitHub Alerts
        container.querySelectorAll('blockquote').forEach((bq) => {
          const firstP = bq.querySelector('p');
          if (!firstP) return;
          const m = firstP.innerHTML.match(/^\\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\\]\\s*(?:<br\\s*\\/?>)?/i);
          if (m) {
            const type = m[1].toLowerCase();
            bq.classList.add('alert-' + type);
            firstP.innerHTML = firstP.innerHTML.replace(m[0], '<span class="alert-title">' + type.toUpperCase() + '</span><br/>');
          }
        });

        // Mark short code blocks to stay intact while long ones paginate cleanly
        container.querySelectorAll('pre').forEach((pre) => {
          const codeEl = pre.querySelector('code');
          const isMermaid = codeEl && (
            codeEl.classList.contains('language-mermaid') ||
            codeEl.classList.contains('mermaid')
          );
          if (isMermaid) return;
          const lineCount = (pre.textContent || '').split('\\n').length;
          if (lineCount <= 22) {
            pre.classList.add('pre-keep');
          }
        });

        // Render Mermaid diagrams with fit-to-page scaling
        const mermaidBlocks = [];
        container.querySelectorAll('pre').forEach((pre, idx) => {
          const codeEl = pre.querySelector('code');
          const isMermaid = codeEl && (
            codeEl.classList.contains('language-mermaid') ||
            codeEl.classList.contains('mermaid')
          );
          if (!isMermaid) return;
          const code = codeEl.textContent || '';
          const card = document.createElement('div');
          card.className = 'mermaid-card';
          card.innerHTML = '<div class="mermaid-body" id="print-mmd-' + idx + '"><pre><code>' + escapeHtml(code) + '</code></pre></div>';
          pre.replaceWith(card);
          mermaidBlocks.push({ slotId: 'print-mmd-' + idx, code });
        });

        if (mermaidBlocks.length > 0 && typeof window.mermaid !== 'undefined') {
          const lightVars = {
            darkMode: false,
            background: '#ffffff',
            primaryColor: '#eef4fc',
            primaryTextColor: '#1f2328',
            primaryBorderColor: '#0969da',
            lineColor: '#32383f',
            secondaryColor: '#f6f8fa',
            tertiaryColor: '#ffffff',
            edgeLabelBackground: '#ffffff',
            clusterBkg: '#f6f8fa',
            clusterBorder: '#afb8c1',
          };
          const darkVars = {
            darkMode: true,
            background: '#0b0d11',
            primaryColor: '#1c2128',
            primaryTextColor: '#e6edf3',
            primaryBorderColor: '#388bfd',
            lineColor: '#8b949e',
            secondaryColor: '#161b22',
            tertiaryColor: '#0d1117',
            edgeLabelBackground: '#161b22',
            clusterBkg: '#12161d',
            clusterBorder: '#323846',
          };
          window.mermaid.initialize({
            startOnLoad: false,
            securityLevel: 'loose',
            theme: DATA.theme === 'dark' ? 'dark' : 'default',
            themeVariables: DATA.theme === 'dark' ? darkVars : lightVars,
            flowchart: { htmlLabels: true, useMaxWidth: false, padding: 14, curve: 'basis' },
            sequence: { useMaxWidth: false, mirrorActors: false },
            class: { useMaxWidth: false },
            state: { useMaxWidth: false },
            er: { useMaxWidth: false },
            gantt: { useMaxWidth: false },
            gitGraph: { useMaxWidth: false },
            mindmap: { useMaxWidth: false },
          });
          for (let i = 0; i < mermaidBlocks.length; i++) {
            const item = mermaidBlocks[i];
            const slot = document.getElementById(item.slotId);
            if (!slot) continue;
            try {
              const res = await window.mermaid.render('print_mmd_svg_' + i, item.code);
              slot.innerHTML = res.svg;
              fitDiagramSvg(slot.querySelector('svg'));
            } catch (err) {
              var strayMmd = document.getElementById('dprint_mmd_svg_' + i);
              if (strayMmd) strayMmd.remove();
              slot.innerHTML = '<pre><code>' + escapeHtml(item.code) + '</code></pre>';
            }
          }
        }

        // Wait for images to finish decoding (with per-image timeout so broken remote URLs don't hang)
        const imgs = Array.from(container.querySelectorAll('img'));
        await Promise.all(imgs.map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise((res) => {
            const timer = setTimeout(res, 4000);
            const done = () => {
              clearTimeout(timer);
              res();
            };
            img.addEventListener('load', done, { once: true });
            img.addEventListener('error', done, { once: true });
          });
        }));

        window.__MD_PDF_DONE__ = true;
        if (DATA.autoPrintDialog) {
          setTimeout(() => window.print(), 150);
        }
      }

      window.__MD_PDF_READY__ = renderAll();
    })();
  </script>
</body>
</html>`;
}
