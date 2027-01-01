/*
 * Markdown to HTML Converter — client-side, zero-dependency parser.
 * Converts headings, paragraphs, emphasis, strikethrough, inline code,
 * fenced code blocks, blockquotes, ordered/unordered lists, tables,
 * horizontal rules, links, and images into clean escaped HTML.
 */

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeUrl(raw) {
  const url = String(raw || '').trim();
  if (/^(https?:\/\/|mailto:|#|\/)/i.test(url)) return escHtml(url);
  return '';
}

function parseInline(text) {
  // Protect inline code spans first so inner markdown characters aren't parsed.
  const codeSpans = [];
  let s = String(text).replace(/`([^`]+)`/g, (_, code) => {
    const token = `\u0000CODE${codeSpans.length}\u0000`;
    codeSpans.push(`<code>${escHtml(code)}</code>`);
    return token;
  });

  s = escHtml(s);

  // Images before links
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, url) => {
    const safe = safeUrl(url);
    if (!safe) return escHtml(`![${alt}](${url})`);
    return `<img src="${safe}" alt="${alt}">`;
  });

  // Links
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    const safe = safeUrl(url);
    if (!safe) return label;
    return `<a href="${safe}">${label}</a>`;
  });

  // Bold + italic, bold, italic, strikethrough
  s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  // Restore protected inline code spans
  s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeSpans[Number(idx)] || '');
  return s;
}

function splitTableRow(row) {
  return row
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

export function mdToHtml(md, { fullDocument = false, title = 'Converted Markdown' } = {}) {
  const source = String(md ?? '');
  if (!source.trim()) return '';

  const lines = source.split(/\r?\n/);
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fenceMatch = line.match(/^```([\w-]*)\s*$/);
    if (fenceMatch) {
      const lang = fenceMatch[1];
      const codeLines = [];
      i += 1;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const cls = lang ? ` class="language-${escHtml(lang)}"` : '';
      out.push(`<pre><code${cls}>${escHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    // Heading h1..h6
    const hMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (hMatch) {
      const lvl = hMatch[1].length;
      out.push(`<h${lvl}>${parseInline(hMatch[2].trim())}</h${lvl}>`);
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      out.push('<hr>');
      i += 1;
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(line)) {
      const qLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        qLines.push(lines[i].replace(/^>\s?/, ''));
        i += 1;
      }
      out.push(`<blockquote>\n  <p>${qLines.map((l) => parseInline(l)).join('<br>\n  ')}</p>\n</blockquote>`);
      continue;
    }

    // GFM Table
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:-]+\|[\s|:-]+\|?\s*$/.test(lines[i + 1])
    ) {
      const headers = splitTableRow(line);
      i += 2;
      const bodyRows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        bodyRows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const thead = `<thead>\n  <tr>${headers.map((h) => `<th>${parseInline(h)}</th>`).join('')}</tr>\n</thead>`;
      const tbody = bodyRows.length
        ? `\n<tbody>\n${bodyRows
            .map((r) => `  <tr>${headers.map((_, idx) => `<td>${parseInline(r[idx] || '')}</td>`).join('')}</tr>`)
            .join('\n')}\n</tbody>`
        : '';
      out.push(`<table>\n${thead}${tbody}\n</table>`);
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i])) {
        items.push(`  <li>${parseInline(lines[i].replace(/^[-*+]\s+/, ''))}</li>`);
        i += 1;
      }
      out.push(`<ul>\n${items.join('\n')}\n</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(`  <li>${parseInline(lines[i].replace(/^\d+\.\s+/, ''))}</li>`);
        i += 1;
      }
      out.push(`<ol>\n${items.join('\n')}\n</ol>`);
      continue;
    }

    // Paragraph (join consecutive plain lines)
    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^```/.test(lines[i]) &&
      !/^#{1,6}\s+/.test(lines[i]) &&
      !/^>\s?/.test(lines[i]) &&
      !/^[-*+]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i]) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      pLines.push(lines[i].trim());
      i += 1;
    }
    out.push(`<p>${pLines.map((l) => parseInline(l)).join(' ')}</p>`);
  }

  const body = out.join('\n');
  if (!fullDocument) return body;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escHtml(title)}</title>
</head>
<body>
${body}
</body>
</html>`;
}

const SAMPLE_MD = `# Release Notes

Write **clean** Markdown with *emphasis*, ~~deprecated notes~~, and \`*literal* code\`.

> Preview updates instantly as you type.

## Highlights

- Fenced code blocks
- Ordered and unordered lists
- Tables and safe links

1. Paste or type Markdown
2. Check the live preview
3. Copy or download HTML

| Feature | Status |
| --- | --- |
| Live Preview | Ready |
| HTML Export | Ready |

\`\`\`js
const greet = (name) => \`Hello, \${name}\`;
\`\`\`

[Tools Maya](https://toolsmaya.com)`;

export function mount(container) {
  const wrap = document.createElement('div');
  wrap.className = 'md-html-tool';
  wrap.style.cssText = 'max-width:960px;margin:0 auto;display:grid;gap:16px;font-family:inherit;width:100%;box-sizing:border-box;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border-outer,rgba(255,255,255,0.12));border-radius:14px;padding:16px;display:grid;gap:10px;min-width:0;box-sizing:border-box;';
  const labelStyle = 'display:block;font-size:0.86rem;font-weight:600;color:var(--text,#f3f4f6);';
  const areaStyle = 'width:100%;box-sizing:border-box;padding:11px 12px;border-radius:10px;border:1px solid var(--border-outer,rgba(255,255,255,0.16));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.88rem;line-height:1.5;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;resize:vertical;';
  const btnBase = 'padding:8px 14px;border-radius:9px;border:1px solid var(--border-outer,rgba(255,255,255,0.18));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.84rem;font-weight:600;cursor:pointer;';
  const btnPrimary = 'padding:8px 14px;border-radius:9px;border:none;background:var(--accent,#6366f1);color:#fff;font-size:0.84rem;font-weight:600;cursor:pointer;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px;min-width:0;';

  // Input card
  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle;

  const inHeader = document.createElement('div');
  inHeader.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;';

  const lbl = document.createElement('label');
  lbl.htmlFor = 'md-input';
  lbl.textContent = 'Markdown Input';
  lbl.style.cssText = labelStyle;

  const inBtns = document.createElement('div');
  inBtns.style.cssText = 'display:flex;gap:8px;';

  const sampleBtn = document.createElement('button');
  sampleBtn.type = 'button';
  sampleBtn.textContent = 'Load Sample';
  sampleBtn.style.cssText = btnBase;

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = btnBase;

  inBtns.append(sampleBtn, clearBtn);
  inHeader.append(lbl, inBtns);

  const mdInp = document.createElement('textarea');
  mdInp.id = 'md-input';
  mdInp.rows = 12;
  mdInp.placeholder = 'Type or paste Markdown here...';
  mdInp.value = SAMPLE_MD;
  mdInp.style.cssText = areaStyle;

  const optRow = document.createElement('div');
  optRow.style.cssText = 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:0.84rem;color:var(--muted,#9aa4b2);';

  const docToggle = document.createElement('input');
  docToggle.type = 'checkbox';
  docToggle.id = 'md-full-doc';

  const docLbl = document.createElement('label');
  docLbl.htmlFor = 'md-full-doc';
  docLbl.textContent = 'Wrap as full HTML document';
  docLbl.style.cssText = 'cursor:pointer;color:var(--text,#f3f4f6);';

  const statsEl = document.createElement('span');
  statsEl.id = 'md-stats';
  statsEl.style.cssText = 'margin-left:auto;font-size:0.8rem;';

  optRow.append(docToggle, docLbl, statsEl);
  inCard.append(inHeader, mdInp, optRow);

  // Output card
  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle;

  const outHeader = document.createElement('div');
  outHeader.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;';

  const outLbl = document.createElement('label');
  outLbl.htmlFor = 'md-html-output';
  outLbl.textContent = 'HTML Output';
  outLbl.style.cssText = labelStyle;

  const tabBar = document.createElement('div');
  tabBar.style.cssText = 'display:flex;gap:6px;';
  tabBar.setAttribute('role', 'tablist');

  const htmlTabBtn = document.createElement('button');
  htmlTabBtn.type = 'button';
  htmlTabBtn.textContent = 'HTML Code';
  htmlTabBtn.setAttribute('role', 'tab');
  htmlTabBtn.setAttribute('aria-selected', 'true');
  htmlTabBtn.style.cssText = btnPrimary;

  const previewTabBtn = document.createElement('button');
  previewTabBtn.type = 'button';
  previewTabBtn.textContent = 'Live Preview';
  previewTabBtn.setAttribute('role', 'tab');
  previewTabBtn.setAttribute('aria-selected', 'false');
  previewTabBtn.style.cssText = btnBase;

  tabBar.append(htmlTabBtn, previewTabBtn);
  outHeader.append(outLbl, tabBar);

  const outArea = document.createElement('textarea');
  outArea.id = 'md-html-output';
  outArea.rows = 12;
  outArea.readOnly = true;
  outArea.style.cssText = areaStyle + 'color:#86efac;';

  const previewBox = document.createElement('div');
  previewBox.id = 'md-preview';
  previewBox.hidden = true;
  previewBox.style.cssText = 'min-height:240px;max-height:360px;overflow:auto;padding:12px 14px;border-radius:10px;border:1px solid var(--border-outer,rgba(255,255,255,0.16));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;line-height:1.6;word-break:break-word;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy HTML';
  copyBtn.style.cssText = btnPrimary;

  const downloadBtn = document.createElement('button');
  downloadBtn.type = 'button';
  downloadBtn.textContent = 'Download .html';
  downloadBtn.style.cssText = btnBase;

  const statusMsg = document.createElement('span');
  statusMsg.id = 'md-status';
  statusMsg.setAttribute('role', 'status');
  statusMsg.setAttribute('aria-live', 'polite');
  statusMsg.style.cssText = 'font-size:0.83rem;color:var(--muted,#9aa4b2);';

  actions.append(copyBtn, downloadBtn, statusMsg);
  outCard.append(outHeader, outArea, previewBox, actions);

  grid.append(inCard, outCard);
  wrap.append(grid);
  container.replaceChildren(wrap);

  function setTab(mode) {
    const isHtml = mode === 'html';
    outArea.hidden = !isHtml;
    previewBox.hidden = isHtml;
    htmlTabBtn.setAttribute('aria-selected', String(isHtml));
    previewTabBtn.setAttribute('aria-selected', String(!isHtml));
    htmlTabBtn.style.cssText = isHtml ? btnPrimary : btnBase;
    previewTabBtn.style.cssText = isHtml ? btnBase : btnPrimary;
    outLbl.textContent = isHtml ? 'HTML Output' : 'Live Preview';
  }

  function update() {
    const raw = mdInp.value;
    if (!raw.trim()) {
      outArea.value = '';
      previewBox.innerHTML = '';
      statsEl.textContent = '0 words';
      copyBtn.disabled = true;
      downloadBtn.disabled = true;
      copyBtn.style.opacity = '0.5';
      downloadBtn.style.opacity = '0.5';
      statusMsg.textContent = 'Enter Markdown to convert.';
      return;
    }

    const bodyHtml = mdToHtml(raw, { fullDocument: false });
    const exportHtml = docToggle.checked ? mdToHtml(raw, { fullDocument: true }) : bodyHtml;
    outArea.value = exportHtml;
    previewBox.innerHTML = bodyHtml;

    const words = raw.trim().split(/\s+/).length;
    statsEl.textContent = `${words} word${words === 1 ? '' : 's'} · ${exportHtml.length} chars`;
    copyBtn.disabled = false;
    downloadBtn.disabled = false;
    copyBtn.style.opacity = '1';
    downloadBtn.style.opacity = '1';
    if (statusMsg.textContent === 'Enter Markdown to convert.') {
      statusMsg.textContent = '';
    }
  }

  mdInp.addEventListener('input', update);
  docToggle.addEventListener('change', update);
  htmlTabBtn.addEventListener('click', () => setTab('html'));
  previewTabBtn.addEventListener('click', () => setTab('preview'));

  sampleBtn.addEventListener('click', () => {
    mdInp.value = SAMPLE_MD;
    statusMsg.textContent = 'Sample loaded.';
    update();
  });

  clearBtn.addEventListener('click', () => {
    mdInp.value = '';
    update();
    mdInp.focus();
  });

  copyBtn.addEventListener('click', async () => {
    if (!outArea.value) return;
    try {
      await navigator.clipboard.writeText(outArea.value);
      statusMsg.textContent = 'Copied HTML to clipboard.';
    } catch {
      statusMsg.textContent = 'Copy failed. Select and copy manually.';
    }
  });

  downloadBtn.addEventListener('click', () => {
    if (!outArea.value) return;
    const blob = new Blob([outArea.value], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'converted.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    statusMsg.textContent = 'Downloaded converted.html.';
  });

  update();
}
