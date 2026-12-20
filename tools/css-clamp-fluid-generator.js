export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inputCard = document.createElement('div');
  inputCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  function makeNumberInput(val, min, max, step) {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.value = String(val);
    if (min !== undefined) inp.min = String(min);
    if (max !== undefined) inp.max = String(max);
    if (step !== undefined) inp.step = String(step);
    inp.style.cssText = inputStyle;
    return inp;
  }

  const minValInp = makeNumberInput(16, 1, 500, 1);
  const maxValInp = makeNumberInput(48, 1, 1000, 1);
  const minVpInp = makeNumberInput(375, 200, 2000, 10);
  const maxVpInp = makeNumberInput(1440, 300, 4000, 10);
  const rootPxInp = makeNumberInput(16, 8, 32, 1);

  inputCard.appendChild(makeField('Min Size (px)', minValInp));
  inputCard.appendChild(makeField('Max Size (px)', maxValInp));
  inputCard.appendChild(makeField('Min Viewport (px)', minVpInp));
  inputCard.appendChild(makeField('Max Viewport (px)', maxVpInp));
  inputCard.appendChild(makeField('Root Font Size (px)', rootPxInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const codeBox = document.createElement('pre');
  codeBox.style.cssText = 'margin:0;padding:14px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-family:monospace;font-size:0.95rem;overflow-x:auto;color:#86efac;';

  const previewText = document.createElement('div');
  previewText.textContent = 'Fluid Responsive Preview Text';
  previewText.style.cssText = 'padding:12px;border-radius:10px;border:1px dashed var(--border,rgba(255,255,255,0.2));font-weight:700;text-align:center;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy CSS clamp()';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  outCard.appendChild(codeBox);
  outCard.appendChild(previewText);
  outCard.appendChild(actions);

  wrap.appendChild(inputCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  let lastCss = '';

  function calculate() {
    const minPx = Math.max(1, Number(minValInp.value) || 16);
    const maxPx = Math.max(minPx, Number(maxValInp.value) || 48);
    const minVp = Math.max(200, Number(minVpInp.value) || 375);
    const maxVp = Math.max(minVp + 1, Number(maxVpInp.value) || 1440);
    const root = Math.max(8, Number(rootPxInp.value) || 16);

    const minRem = minPx / root;
    const maxRem = maxPx / root;
    const slope = (maxPx - minPx) / (maxVp - minVp);
    const yAxisRem = (-minVp * slope + minPx) / root;
    const vw = slope * 100;

    const sign = yAxisRem >= 0 ? '+' : '-';
    const clampStr = `clamp(${minRem.toFixed(3)}rem, ${Math.abs(yAxisRem).toFixed(3)}rem ${sign} ${vw.toFixed(3)}vw, ${maxRem.toFixed(3)}rem)`;
    const cleanClamp = yAxisRem >= 0
      ? `clamp(${minRem.toFixed(3)}rem, ${yAxisRem.toFixed(3)}rem + ${vw.toFixed(3)}vw, ${maxRem.toFixed(3)}rem)`
      : `clamp(${minRem.toFixed(3)}rem, ${vw.toFixed(3)}vw - ${Math.abs(yAxisRem).toFixed(3)}rem, ${maxRem.toFixed(3)}rem)`;

    lastCss = `font-size: ${cleanClamp};`;
    codeBox.textContent = lastCss;
    previewText.style.fontSize = cleanClamp;
  }

  [minValInp, maxValInp, minVpInp, maxVpInp, rootPxInp].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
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

  calculate();
}
