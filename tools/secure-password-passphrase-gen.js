export function mount(container) {
  const CHARS = {
    lower: 'abcdefghijklmnopqrstuvwxyz',
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    nums: '0123456789',
    syms: '!@#$%^&*()-_=+[]{}|;:,.<>?',
  };

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const ctrlCard = document.createElement('div');
  ctrlCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;align-items:end;';

  const lenInp = document.createElement('input');
  lenInp.type = 'number';
  lenInp.value = '20';
  lenInp.min = '8';
  lenInp.max = '128';
  lenInp.style.cssText = inputStyle;

  const symSel = document.createElement('select');
  symSel.style.cssText = inputStyle;
  [
    { v: 'all', t: 'Letters + Numbers + Symbols' },
    { v: 'alnum', t: 'Letters + Numbers Only' },
  ].forEach((o) => {
    const opt = document.createElement('option');
    opt.value = o.v;
    opt.textContent = o.t;
    symSel.appendChild(opt);
  });

  const genBtn = document.createElement('button');
  genBtn.type = 'button';
  genBtn.textContent = 'Generate Password';
  genBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;height:42px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  ctrlCard.appendChild(makeField('Length (8-128)', lenInp));
  ctrlCard.appendChild(makeField('Character Set', symSel));
  ctrlCard.appendChild(genBtn);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outInp = document.createElement('input');
  outInp.type = 'text';
  outInp.readOnly = true;
  outInp.style.cssText = inputStyle + 'font-family:monospace;font-size:1.1rem;color:#86efac;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Password';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:start;';

  outCard.appendChild(outInp);
  outCard.appendChild(copyBtn);

  wrap.appendChild(ctrlCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function generate() {
    const len = Math.min(128, Math.max(8, Math.floor(Number(lenInp.value) || 20)));
    const pool = symSel.value === 'all'
      ? CHARS.lower + CHARS.upper + CHARS.nums + CHARS.syms
      : CHARS.lower + CHARS.upper + CHARS.nums;
    const rnd = new Uint32Array(len);
    crypto.getRandomValues(rnd);
    outInp.value = Array.from(rnd, (x) => pool[x % pool.length]).join('');
  }

  genBtn.addEventListener('click', generate);
  lenInp.addEventListener('change', generate);
  symSel.addEventListener('change', generate);
  copyBtn.addEventListener('click', () => navigator.clipboard.writeText(outInp.value).catch(() => {}));

  generate();
}
