function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

const LANGS = [
  ['en', 'English (en)'],
  ['en-US', 'English - US (en-US)'],
  ['en-GB', 'English - UK (en-GB)'],
  ['hi', 'Hindi (hi)'],
  ['hi-IN', 'Hindi - India (hi-IN)'],
  ['es', 'Spanish (es)'],
  ['pt-BR', 'Portuguese - Brazil (pt-BR)'],
  ['fr', 'French (fr)'],
  ['de', 'German (de)'],
  ['ja', 'Japanese (ja)'],
  ['ar', 'Arabic (ar)'],
  ['ru', 'Russian (ru)'],
  ['id', 'Indonesian (id)'],
  ['tr', 'Turkish (tr)'],
  ['vi', 'Vietnamese (vi)'],
  ['zh-CN', 'Chinese Simplified (zh-CN)'],
  ['x-default', 'x-default (Fallback)']
];

export function mount(container) {
  const wrap = el('div', 'max-width:920px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const inputCss = 'width:100%;box-sizing:border-box;padding:9px 11px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.88rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  inCard.appendChild(el('div', 'font-size:1.05rem;font-weight:700;', 'Hreflang Tag Generator & Multi-Language SEO Builder'));

  const rowList = el('div', 'display:grid;gap:8px;');
  const addRowBtn = el('button', 'padding:9px 14px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;justify-self:start;', '+ Add Alternate URL');
  addRowBtn.type = 'button';

  const fmtRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const fmtSel = el('select', inputCss + 'width:auto;min-width:210px;');
  [
    ['html', 'HTML <link> Tags (Head)'],
    ['xml', 'XML Sitemap <xhtml:link>'],
    ['http', 'HTTP Link Header']
  ].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v;
    fmtSel.appendChild(o);
  });
  fmtRow.append(el('span', 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);', 'Output Format:'), fmtSel);

  inCard.append(rowList, addRowBtn, fmtRow);

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const outArea = el('textarea', inputCss + 'font-family:monospace;min-height:200px;resize:vertical;color:#86efac;line-height:1.5;');
  outArea.readOnly = true;

  const btnRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const copyBtn = el('button', 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Copy Code');
  copyBtn.type = 'button';
  const dlBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Download File');
  dlBtn.type = 'button';
  btnRow.append(copyBtn, dlBtn);

  outCard.append(el('div', 'font-size:0.95rem;font-weight:700;', 'Generated Hreflang Markup'), outArea, btnRow);

  wrap.append(inCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side technical SEO generator. Supports HTML, XML Sitemap, and HTTP headers.'));
  container.replaceChildren(wrap);

  let entries = [
    { url: 'https://example.com/', lang: 'x-default' },
    { url: 'https://example.com/', lang: 'en' },
    { url: 'https://example.com/hi/', lang: 'hi-IN' }
  ];

  function generate() {
    const valid = entries.filter((e) => e.url.trim());
    const fmt = fmtSel.value;
    if (fmt === 'html') {
      outArea.value = valid.map((e) => `<link rel="alternate" hreflang="${e.lang}" href="${e.url.trim()}" />`).join('\n');
    } else if (fmt === 'xml') {
      const inner = valid.map((e) => `  <xhtml:link rel="alternate" hreflang="${e.lang}" href="${e.url.trim()}" />`).join('\n');
      const primary = valid[0] ? valid[0].url.trim() : 'https://example.com/';
      outArea.value = `<url>\n  <loc>${primary}</loc>\n${inner}\n</url>`;
    } else {
      outArea.value = 'Link: ' + valid.map((e) => `<${e.url.trim()}>; rel="alternate"; hreflang="${e.lang}"`).join(', ');
    }
  }

  function renderRows() {
    rowList.replaceChildren();
    entries.forEach((e, idx) => {
      const row = el('div', 'display:grid;grid-template-columns:2fr 1fr auto;gap:8px;align-items:center;');
      const urlIn = el('input', inputCss);
      urlIn.type = 'url';
      urlIn.placeholder = 'https://example.com/page';
      urlIn.value = e.url;

      const langSel = el('select', inputCss);
      LANGS.forEach(([v, t]) => {
        const o = el('option', '', t); o.value = v; if (v === e.lang) o.selected = true;
        langSel.appendChild(o);
      });

      const delBtn = el('button', 'padding:8px 11px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text-muted,#9aa4b2);cursor:pointer;', '✕');
      delBtn.type = 'button';

      urlIn.addEventListener('input', () => { e.url = urlIn.value; generate(); });
      langSel.addEventListener('change', () => { e.lang = langSel.value; generate(); });
      delBtn.addEventListener('click', () => {
        if (entries.length > 1) {
          entries.splice(idx, 1);
          renderRows();
          generate();
        }
      });

      row.append(urlIn, langSel, delBtn);
      rowList.appendChild(row);
    });
    generate();
  }

  addRowBtn.addEventListener('click', () => {
    entries.push({ url: 'https://example.com/es/', lang: 'es' });
    renderRows();
  });
  fmtSel.addEventListener('change', generate);
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(outArea.value).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Code'; }, 1200);
    }).catch(() => {});
  });
  dlBtn.addEventListener('click', () => {
    const ext = fmtSel.value === 'xml' ? 'xml' : fmtSel.value === 'html' ? 'html' : 'txt';
    const blob = new Blob([outArea.value], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hreflang-tags.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  });

  renderRows();
}
