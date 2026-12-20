export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';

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

  function makeRange(val) {
    const inp = document.createElement('input');
    inp.type = 'range';
    inp.min = '0';
    inp.max = '100';
    inp.value = String(val);
    inp.style.cssText = 'width:100%;accent-color:var(--accent,#6366f1);';
    return inp;
  }

  const tlInp = makeRange(30);
  const trInp = makeRange(70);
  const brInp = makeRange(70);
  const blInp = makeRange(30);

  ctrlCard.appendChild(makeField('Top-Left (%)', tlInp));
  ctrlCard.appendChild(makeField('Top-Right (%)', trInp));
  ctrlCard.appendChild(makeField('Bottom-Right (%)', brInp));
  ctrlCard.appendChild(makeField('Bottom-Left (%)', blInp));

  const stage = document.createElement('div');
  stage.style.cssText = cardStyle + 'padding:36px 20px;display:flex;justify-content:center;align-items:center;background:var(--bg,#0d1117);';

  const shape = document.createElement('div');
  shape.style.cssText = 'width:200px;height:200px;background:linear-gradient(135deg,#6366f1,#ec4899);';
  stage.appendChild(shape);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const codeBox = document.createElement('pre');
  codeBox.style.cssText = 'margin:0;padding:14px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-family:monospace;font-size:0.9rem;color:#86efac;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy border-radius CSS';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;justify-self:start;';

  outCard.appendChild(codeBox);
  outCard.appendChild(copyBtn);

  wrap.appendChild(ctrlCard);
  wrap.appendChild(stage);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  let lastCss = '';

  function update() {
    const val = `${tlInp.value}% ${trInp.value}% ${brInp.value}% ${blInp.value}%`;
    shape.style.borderRadius = val;
    lastCss = `border-radius: ${val};`;
    codeBox.textContent = lastCss;
  }

  [tlInp, trInp, brInp, blInp].forEach((el) => el.addEventListener('input', update));
  copyBtn.addEventListener('click', () => navigator.clipboard.writeText(lastCss).catch(() => {}));
  update();
}
