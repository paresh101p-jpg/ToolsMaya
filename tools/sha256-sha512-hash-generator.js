export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  const lbl = document.createElement('label');
  lbl.textContent = 'Enter Text to Hash';
  lbl.style.cssText = labelStyle;

  const inArea = document.createElement('textarea');
  inArea.rows = 4;
  inArea.value = 'Tools Maya — 100% Client-Side Crypto';
  inArea.style.cssText = inputStyle + 'resize:vertical;';

  inCard.appendChild(lbl);
  inCard.appendChild(inArea);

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
    inp.style.cssText = inputStyle + 'color:#86efac;';
    box.appendChild(l);
    box.appendChild(inp);
    return { box, inp };
  }

  const sha256Row = makeRow('SHA-256 (Hex)');
  const sha512Row = makeRow('SHA-512 (Hex)');
  const sha1Row = makeRow('SHA-1 (Hex)');

  outCard.appendChild(sha256Row.box);
  outCard.appendChild(sha512Row.box);
  outCard.appendChild(sha1Row.box);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  async function digest(algo, text) {
    const bytes = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest(algo, bytes);
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function update() {
    const txt = inArea.value;
    const [h256, h512, h1] = await Promise.all([
      digest('SHA-256', txt),
      digest('SHA-512', txt),
      digest('SHA-1', txt),
    ]);
    sha256Row.inp.value = h256;
    sha512Row.inp.value = h512;
    sha1Row.inp.value = h1;
  }

  inArea.addEventListener('input', update);
  update();
}
