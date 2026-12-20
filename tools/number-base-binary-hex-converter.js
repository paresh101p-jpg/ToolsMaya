export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:160px 1fr;gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const baseSel = document.createElement('select');
  baseSel.style.cssText = inputStyle;
  [
    { v: '10', t: 'Decimal (10)' },
    { v: '2', t: 'Binary (2)' },
    { v: '16', t: 'Hexadecimal (16)' },
    { v: '8', t: 'Octal (8)' },
  ].forEach((b) => {
    const opt = document.createElement('option');
    opt.value = b.v;
    opt.textContent = b.t;
    baseSel.appendChild(opt);
  });

  const valInp = document.createElement('input');
  valInp.type = 'text';
  valInp.value = '255';
  valInp.style.cssText = inputStyle;

  inCard.appendChild(makeField('Input Base', baseSel));
  inCard.appendChild(makeField('Number Value', valInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;';

  function makeStat(title) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.1rem;font-weight:700;font-family:monospace;color:#86efac;word-break:break-all;';
    box.appendChild(t);
    box.appendChild(v);
    return { box, valEl: v };
  }

  const decStat = makeStat('Decimal (Base 10)');
  const binStat = makeStat('Binary (Base 2)');
  const hexStat = makeStat('Hexadecimal (Base 16)');
  const octStat = makeStat('Octal (Base 8)');

  [decStat, binStat, hexStat, octStat].forEach((s) => outCard.appendChild(s.box));

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function update() {
    const base = Number(baseSel.value);
    const num = parseInt(valInp.value.trim(), base);
    if (Number.isNaN(num)) {
      decStat.valEl.textContent = 'Invalid';
      binStat.valEl.textContent = '-';
      hexStat.valEl.textContent = '-';
      octStat.valEl.textContent = '-';
      return;
    }
    decStat.valEl.textContent = num.toString(10);
    binStat.valEl.textContent = num.toString(2);
    hexStat.valEl.textContent = num.toString(16).toUpperCase();
    octStat.valEl.textContent = num.toString(8);
  }

  baseSel.addEventListener('change', update);
  valInp.addEventListener('input', update);
  update();
}
