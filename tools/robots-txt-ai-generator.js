export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const sitemapInp = document.createElement('input');
  sitemapInp.type = 'text';
  sitemapInp.value = 'https://example.com/sitemap.xml';
  sitemapInp.style.cssText = inputStyle;

  const disallowInp = document.createElement('input');
  disallowInp.type = 'text';
  disallowInp.value = '/admin/, /api/, /private/';
  disallowInp.style.cssText = inputStyle;

  const aiSel = document.createElement('select');
  aiSel.style.cssText = inputStyle;
  [
    { v: 'allow', t: 'Allow AI Crawlers (GPTBot, ClaudeBot, Google-Extended)' },
    { v: 'block', t: 'Block AI Training Crawlers' },
  ].forEach((o) => {
    const opt = document.createElement('option');
    opt.value = o.v;
    opt.textContent = o.t;
    aiSel.appendChild(opt);
  });

  inCard.appendChild(makeField('Sitemap URL', sitemapInp));
  inCard.appendChild(makeField('Disallowed Paths (comma-separated)', disallowInp));
  inCard.appendChild(makeField('AI Crawler Policy', aiSel));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outArea = document.createElement('textarea');
  outArea.rows = 10;
  outArea.readOnly = true;
  outArea.style.cssText = inputStyle + 'font-family:monospace;resize:vertical;color:#86efac;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy robots.txt';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  outCard.appendChild(outArea);
  outCard.appendChild(actions);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function update() {
    const lines = ['User-agent: *', 'Allow: /'];
    const disallows = disallowInp.value.split(',').map((s) => s.trim()).filter(Boolean);
    disallows.forEach((p) => lines.push(`Disallow: ${p}`));

    if (aiSel.value === 'block') {
      lines.push('');
      ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot'].forEach((bot) => {
        lines.push(`User-agent: ${bot}`);
        lines.push('Disallow: /');
      });
    }

    const sm = sitemapInp.value.trim();
    if (sm) {
      lines.push('');
      lines.push(`Sitemap: ${sm}`);
    }

    outArea.value = lines.join('\n');
  }

  [sitemapInp, disallowInp, aiSel].forEach((el) => {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(outArea.value);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  update();
}
