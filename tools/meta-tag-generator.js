export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:900px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const selectStyle = inputStyle;
  const btnPrimary = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;font-size:0.9rem;';
  const btnGhost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:14px;';

  const title = document.createElement('div');
  title.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text,#f3f4f6);';
  title.textContent = 'Meta Tag Generator';

  const sub = document.createElement('div');
  sub.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:-6px;';
  sub.textContent = 'Generate HTML meta tags for SEO and social sharing — title, description, Open Graph, and Twitter Card tags — 100% in your browser.';

  const siteTitleInp = document.createElement('input');
  siteTitleInp.type = 'text';
  siteTitleInp.placeholder = 'My Page Title';
  siteTitleInp.style.cssText = inputStyle;

  const siteDescInp = document.createElement('textarea');
  siteDescInp.rows = '2';
  siteDescInp.placeholder = 'A short description of your page';
  siteDescInp.style.cssText = inputStyle + 'resize:vertical;';

  const siteUrlInp = document.createElement('input');
  siteUrlInp.type = 'url';
  siteUrlInp.placeholder = 'https://example.com/page';
  siteUrlInp.style.cssText = inputStyle;

  const ogTypeSel = document.createElement('select');
  ogTypeSel.style.cssText = selectStyle;
  ['website', 'article', 'profile', 'book'].forEach(v => {
    const o = document.createElement('option');
    o.value = v; o.textContent = v;
    if (v === 'website') o.selected = true;
    ogTypeSel.appendChild(o);
  });

  const twCardSel = document.createElement('select');
  twCardSel.style.cssText = selectStyle;
  ['summary', 'summary_large_image', 'app', 'player'].forEach(v => {
    const o = document.createElement('option');
    o.value = v; o.textContent = v;
    if (v === 'summary') o.selected = true;
    twCardSel.appendChild(o);
  });

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy meta tags';
  copyBtn.style.cssText = btnPrimary;

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = btnGhost;

  actionRow.appendChild(copyBtn);
  actionRow.appendChild(clearBtn);

  const preview = document.createElement('div');
  preview.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);background:rgba(255,255,255,0.04);border:1px solid var(--border,rgba(255,255,255,0.08));border-radius:6px;padding:10px 12px;white-space:pre-wrap;font-family:monospace;';
  preview.textContent = '<!-- Meta tags will appear here -->';

  const note = document.createElement('div');
  note.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  note.textContent = 'Paste the generated tags into your page\u2019s <head>. Open Graph tags control link previews on social platforms; Twitter Card tags do the same for X. Nothing is stored or sent.';

  inCard.appendChild(title);
  inCard.appendChild(sub);
  inCard.appendChild(makeField('Page title', siteTitleInp));
  inCard.appendChild(makeField('Description', siteDescInp));
  inCard.appendChild(makeField('Canonical URL', siteUrlInp));
  inCard.appendChild(makeField('Open Graph type', ogTypeSel));
  inCard.appendChild(makeField('Twitter Card type', twCardSel));
  inCard.appendChild(actionRow);
  inCard.appendChild(preview);
  inCard.appendChild(note);

  wrap.appendChild(inCard);
  container.replaceChildren(wrap);

  function esc(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function update() {
    const title = esc(siteTitleInp.value);
    const desc = esc(siteDescInp.value);
    const url = esc(siteUrlInp.value);
    const ogType = ogTypeSel.value;
    const twCard = twCardSel.value;

    const lines = [];
    if (title) lines.push('<title>' + title + '</title>');
    if (title) lines.push('<meta name="title" content="' + title + '">');
    if (desc) lines.push('<meta name="description" content="' + desc + '">');
    if (desc) lines.push('<meta property="og:title" content="' + title + '">');
    if (desc) lines.push('<meta property="og:description" content="' + desc + '">');
    if (url) lines.push('<meta property="og:url" content="' + url + '">');
    if (url) lines.push('<link rel="canonical" href="' + url + '">');
    lines.push('<meta property="og:type" content="' + ogType + '">');
    lines.push('<meta name="twitter:card" content="' + twCard + '">');
    if (title) lines.push('<meta name="twitter:title" content="' + title + '">');
    if (desc) lines.push('<meta name="twitter:description" content="' + desc + '">');

    preview.textContent = lines.join('\n');
  }

  [siteTitleInp, siteDescInp, siteUrlInp, ogTypeSel, twCardSel].forEach(el => {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(preview.textContent).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy meta tags'; }, 1500);
    });
  });

  clearBtn.addEventListener('click', () => {
    siteTitleInp.value = '';
    siteDescInp.value = '';
    siteUrlInp.value = '';
    preview.textContent = '<!-- Meta tags will appear here -->';
  });
}
