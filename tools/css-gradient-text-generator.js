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

  const textInp = document.createElement('input');
  textInp.type = 'text';
  textInp.value = 'Gradient Headline';
  textInp.style.cssText = inputStyle;

  const c1Inp = document.createElement('input');
  c1Inp.type = 'color';
  c1Inp.value = '#6366f1';
  c1Inp.style.cssText = inputStyle + 'height:40px;padding:2px;';

  const c2Inp = document.createElement('input');
  c2Inp.type = 'color';
  c2Inp.value = '#ec4899';
  c2Inp.style.cssText = inputStyle + 'height:40px;padding:2px;';

  const angleInp = document.createElement('input');
  angleInp.type = 'range';
  angleInp.min = '0';
  angleInp.max = '360';
  angleInp.value = '135';
  angleInp.style.cssText = 'width:100%;accent-color:var(--accent,#6366f1);';

  ctrlCard.appendChild(makeField('Preview Text', textInp));
  ctrlCard.appendChild(makeField('Start Color', c1Inp));
  ctrlCard.appendChild(makeField('End Color', c2Inp));
  ctrlCard.appendChild(makeField('Angle (deg)', angleInp));

  const stage = document.createElement('div');
  stage.style.cssText = cardStyle + 'padding:36px 20px;text-align:center;background:var(--bg,#0d1117);';

  const previewHeading = document.createElement('div');
  previewHeading.style.cssText = 'font-size:2.4rem;font-weight:800;line-height:1.2;display:inline-block;';
  stage.appendChild(previewHeading);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const codeBox = document.createElement('pre');
  codeBox.style.cssText = 'margin:0;padding:14px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-family:monospace;font-size:0.88rem;overflow-x:auto;color:#86efac;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Gradient Text CSS';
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

  function update() {
    const grad = `linear-gradient(${angleInp.value}deg, ${c1Inp.value}, ${c2Inp.value})`;
    previewHeading.textContent = textInp.value || 'Gradient Headline';
    previewHeading.style.background = grad;
    previewHeading.style.webkitBackgroundClip = 'text';
    previewHeading.style.backgroundClip = 'text';
    previewHeading.style.color = 'transparent';

    lastCss = [
      `background: ${grad};`,
      `-webkit-background-clip: text;`,
      `background-clip: text;`,
      `color: transparent;`,
    ].join('\n');

    codeBox.textContent = lastCss;
  }

  [textInp, c1Inp, c2Inp, angleInp].forEach((el) => {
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
