export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const ctrlCard = document.createElement('div');
  ctrlCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;';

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

  const blurInp = makeRange(14, 0, 40, 1);
  const alphaInp = makeRange(0.22, 0, 0.9, 0.02);
  const satInp = makeRange(160, 100, 250, 5);
  const radiusInp = makeRange(16, 0, 40, 1);
  const colorInp = document.createElement('input');
  colorInp.type = 'color';
  colorInp.value = '#ffffff';
  colorInp.style.cssText = inputStyle + 'height:40px;padding:2px;';

  ctrlCard.appendChild(makeField('Blur (px)', blurInp));
  ctrlCard.appendChild(makeField('Transparency (Alpha)', alphaInp));
  ctrlCard.appendChild(makeField('Saturation (%)', satInp));
  ctrlCard.appendChild(makeField('Border Radius (px)', radiusInp));
  ctrlCard.appendChild(makeField('Tint Color', colorInp));

  const previewStage = document.createElement('div');
  previewStage.style.cssText = 'border-radius:14px;padding:36px 20px;display:flex;justify-content:center;align-items:center;background:linear-gradient(135deg,#6366f1 0%,#ec4899 50%,#f59e0b 100%);';

  const glassBox = document.createElement('div');
  glassBox.style.cssText = 'width:100%;max-width:380px;padding:28px;color:#fff;text-align:center;font-weight:700;font-size:1.1rem;';
  glassBox.textContent = 'Glassmorphism Live Preview';

  previewStage.appendChild(glassBox);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const codeBox = document.createElement('pre');
  codeBox.style.cssText = 'margin:0;padding:14px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-family:monospace;font-size:0.88rem;overflow-x:auto;color:#86efac;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Glassmorphism CSS';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  outCard.appendChild(codeBox);
  outCard.appendChild(actions);

  wrap.appendChild(ctrlCard);
  wrap.appendChild(previewStage);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  let lastCss = '';

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return {
      r: parseInt(h.slice(0, 2), 16) || 255,
      g: parseInt(h.slice(2, 4), 16) || 255,
      b: parseInt(h.slice(4, 6), 16) || 255,
    };
  }

  function update() {
    const blur = Number(blurInp.value);
    const alpha = Number(alphaInp.value);
    const sat = Number(satInp.value);
    const rad = Number(radiusInp.value);
    const { r, g, b } = hexToRgb(colorInp.value);

    const bg = `rgba(${r}, ${g}, ${b}, ${alpha})`;
    const filter = `blur(${blur}px) saturate(${sat}%)`;
    const border = `1px solid rgba(255, 255, 255, 0.25)`;

    glassBox.style.background = bg;
    glassBox.style.backdropFilter = filter;
    glassBox.style.webkitBackdropFilter = filter;
    glassBox.style.borderRadius = `${rad}px`;
    glassBox.style.border = border;

    lastCss = [
      `background: ${bg};`,
      `backdrop-filter: ${filter};`,
      `-webkit-backdrop-filter: ${filter};`,
      `border-radius: ${rad}px;`,
      `border: ${border};`,
    ].join('\n');

    codeBox.textContent = lastCss;
  }

  [blurInp, alphaInp, satInp, radiusInp, colorInp].forEach((el) => {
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
