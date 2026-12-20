export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const ctrlCard = document.createElement('div');
  ctrlCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  function makeRange(val, min, max, step) {
    const inp = document.createElement('input');
    inp.type = 'range';
    inp.value = String(val);
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.style.cssText = 'width:100%;accent-color:var(--accent,#6366f1);';
    return inp;
  }

  const xInp = makeRange(0, -60, 60, 1);
  const yInp = makeRange(18, -60, 60, 1);
  const blurInp = makeRange(36, 0, 100, 1);
  const spreadInp = makeRange(-6, -40, 40, 1);
  const alphaInp = makeRange(0.45, 0, 1, 0.05);
  const colorInp = document.createElement('input');
  colorInp.type = 'color';
  colorInp.value = '#6366f1';
  colorInp.style.cssText = inputStyle + 'height:40px;padding:2px;';

  ctrlCard.appendChild(makeField('Horizontal Offset (X)', xInp));
  ctrlCard.appendChild(makeField('Vertical Offset (Y)', yInp));
  ctrlCard.appendChild(makeField('Blur Radius', blurInp));
  ctrlCard.appendChild(makeField('Spread Radius', spreadInp));
  ctrlCard.appendChild(makeField('Opacity', alphaInp));
  ctrlCard.appendChild(makeField('Shadow Color', colorInp));

  const stage = document.createElement('div');
  stage.style.cssText = cardStyle + 'padding:44px 20px;display:flex;justify-content:center;align-items:center;background:var(--bg,#0d1117);';

  const boxPreview = document.createElement('div');
  boxPreview.textContent = 'Box Shadow Preview';
  boxPreview.style.cssText = 'width:240px;height:110px;border-radius:14px;background:var(--surface,#141824);border:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:center;font-weight:700;';
  stage.appendChild(boxPreview);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const codeBox = document.createElement('pre');
  codeBox.style.cssText = 'margin:0;padding:14px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-family:monospace;font-size:0.9rem;overflow-x:auto;color:#86efac;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy box-shadow CSS';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  outCard.appendChild(codeBox);
  outCard.appendChild(actions);

  wrap.appendChild(ctrlCard);
  wrap.appendChild(stage);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  let lastCss = '';

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return {
      r: parseInt(h.slice(0, 2), 16) || 99,
      g: parseInt(h.slice(2, 4), 16) || 102,
      b: parseInt(h.slice(4, 6), 16) || 241,
    };
  }

  function update() {
    const { r, g, b } = hexToRgb(colorInp.value);
    const val = `${xInp.value}px ${yInp.value}px ${blurInp.value}px ${spreadInp.value}px rgba(${r}, ${g}, ${b}, ${alphaInp.value})`;
    boxPreview.style.boxShadow = val;
    lastCss = `box-shadow: ${val};`;
    codeBox.textContent = lastCss;
  }

  [xInp, yInp, blurInp, spreadInp, alphaInp, colorInp].forEach((el) => {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastCss);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  update();
}
