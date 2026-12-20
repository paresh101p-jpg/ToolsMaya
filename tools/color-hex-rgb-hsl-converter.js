export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:120px 1fr;gap:14px;align-items:center;';

  const picker = document.createElement('input');
  picker.type = 'color';
  picker.value = '#6366f1';
  picker.style.cssText = 'width:100%;height:70px;border:none;border-radius:10px;background:transparent;cursor:pointer;';

  const hexInp = document.createElement('input');
  hexInp.type = 'text';
  hexInp.value = '#6366f1';
  hexInp.style.cssText = inputStyle;

  const box = document.createElement('div');
  const lbl = document.createElement('label');
  lbl.textContent = 'HEX Color Code';
  lbl.style.cssText = labelStyle;
  box.appendChild(lbl);
  box.appendChild(hexInp);

  inCard.appendChild(picker);
  inCard.appendChild(box);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  function makeOutRow(label) {
    const b = document.createElement('div');
    const l = document.createElement('label');
    l.textContent = label;
    l.style.cssText = labelStyle;
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.readOnly = true;
    inp.style.cssText = inputStyle + 'color:#86efac;';
    b.appendChild(l);
    b.appendChild(inp);
    return { b, inp };
  }

  const rgbRow = makeOutRow('RGB');
  const hslRow = makeOutRow('HSL');
  const cssVarRow = makeOutRow('CSS Custom Property');

  outCard.appendChild(rgbRow.b);
  outCard.appendChild(hslRow.b);
  outCard.appendChild(cssVarRow.b);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function updateFromHex(raw) {
    const h = raw.trim().replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return;
    picker.value = `#${h}`;
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);

    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    let hue = 0;
    let sat = 0;
    const light = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      sat = light > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === rn) hue = (gn - bn) / d + (gn < bn ? 6 : 0);
      else if (max === gn) hue = (bn - rn) / d + 2;
      else hue = (rn - gn) / d + 4;
      hue /= 6;
    }

    rgbRow.inp.value = `rgb(${r}, ${g}, ${b})`;
    hslRow.inp.value = `hsl(${Math.round(hue * 360)}, ${Math.round(sat * 100)}%, ${Math.round(light * 100)}%)`;
    cssVarRow.inp.value = `--brand-color: #${h.toLowerCase()};`;
  }

  picker.addEventListener('input', () => {
    hexInp.value = picker.value;
    updateFromHex(picker.value);
  });

  hexInp.addEventListener('input', () => updateFromHex(hexInp.value));
  updateFromHex('#6366f1');
}
