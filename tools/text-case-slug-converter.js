export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  const lbl = document.createElement('label');
  lbl.textContent = 'Enter Text or Title';
  lbl.style.cssText = labelStyle;

  const txtInp = document.createElement('input');
  txtInp.type = 'text';
  txtInp.value = 'How to Build Fast Web Tools in 2026!';
  txtInp.style.cssText = inputStyle;

  inCard.appendChild(lbl);
  inCard.appendChild(txtInp);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  function makeRow(title) {
    const box = document.createElement('div');
    const l = document.createElement('label');
    l.textContent = title;
    l.style.cssText = labelStyle;
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.readOnly = true;
    inp.style.cssText = inputStyle + 'font-family:monospace;color:#86efac;';
    box.appendChild(l);
    box.appendChild(inp);
    return { box, inp };
  }

  const slugRow = makeRow('URL Slug (kebab-case)');
  const camelRow = makeRow('camelCase');
  const snakeRow = makeRow('snake_case');
  const titleRow = makeRow('Title Case');
  const upperRow = makeRow('UPPERCASE');

  [slugRow, camelRow, snakeRow, titleRow, upperRow].forEach((r) => outCard.appendChild(r.box));

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function update() {
    const raw = txtInp.value.trim();
    const words = raw.replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean);

    slugRow.inp.value = words.map((w) => w.toLowerCase()).join('-');
    snakeRow.inp.value = words.map((w) => w.toLowerCase()).join('_');
    camelRow.inp.value = words
      .map((w, i) => (i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
      .join('');
    titleRow.inp.value = raw.replace(/\b\w/g, (c) => c.toUpperCase());
    upperRow.inp.value = raw.toUpperCase();
  }

  txtInp.addEventListener('input', update);
  update();
}
