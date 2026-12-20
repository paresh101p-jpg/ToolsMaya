export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const ctrlCard = document.createElement('div');
  ctrlCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  function makeNum(val, min, max) {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.value = String(val);
    inp.min = String(min);
    inp.max = String(max);
    inp.style.cssText = inputStyle;
    return inp;
  }

  const colsInp = makeNum(3, 1, 12);
  const rowsInp = makeNum(2, 1, 12);
  const gapInp = makeNum(16, 0, 80);

  ctrlCard.appendChild(makeField('Columns', colsInp));
  ctrlCard.appendChild(makeField('Rows', rowsInp));
  ctrlCard.appendChild(makeField('Gap (px)', gapInp));

  const previewCard = document.createElement('div');
  previewCard.style.cssText = cardStyle;

  const gridPreview = document.createElement('div');
  previewCard.appendChild(gridPreview);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const codeBox = document.createElement('pre');
  codeBox.style.cssText = 'margin:0;padding:14px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-family:monospace;font-size:0.9rem;overflow-x:auto;color:#86efac;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy CSS Grid';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  outCard.appendChild(codeBox);
  outCard.appendChild(actions);

  wrap.appendChild(ctrlCard);
  wrap.appendChild(previewCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  let lastCss = '';

  function update() {
    const cols = Math.min(12, Math.max(1, Math.floor(Number(colsInp.value) || 3)));
    const rows = Math.min(12, Math.max(1, Math.floor(Number(rowsInp.value) || 2)));
    const gap = Math.min(80, Math.max(0, Math.floor(Number(gapInp.value) || 16)));

    gridPreview.style.cssText = `display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));grid-template-rows:repeat(${rows},minmax(48px,auto));gap:${gap}px;`;
    gridPreview.replaceChildren();
    for (let i = 1; i <= cols * rows; i++) {
      const cell = document.createElement('div');
      cell.textContent = String(i);
      cell.style.cssText = 'background:rgba(99,102,241,0.18);border:1px solid rgba(99,102,241,0.5);border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:700;padding:10px;';
      gridPreview.appendChild(cell);
    }

    lastCss = [
      `.grid-container {`,
      `  display: grid;`,
      `  grid-template-columns: repeat(${cols}, minmax(0, 1fr));`,
      `  grid-template-rows: repeat(${rows}, auto);`,
      `  gap: ${gap}px;`,
      `}`,
    ].join('\n');

    codeBox.textContent = lastCss;
  }

  [colsInp, rowsInp, gapInp].forEach((el) => {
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
