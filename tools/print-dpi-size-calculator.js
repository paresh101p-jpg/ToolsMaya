export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inputCard = document.createElement('div');
  inputCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;';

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

  const widthPxInp = makeNumberInput(6000, 10, 100000, 100);
  const heightPxInp = makeNumberInput(4000, 10, 100000, 100);
  const dpiInp = makeNumberInput(300, 36, 2400, 10);

  inputCard.appendChild(makeField('Image Width (pixels)', widthPxInp));
  inputCard.appendChild(makeField('Image Height (pixels)', heightPxInp));
  inputCard.appendChild(makeField('Target Print DPI / PPI', dpiInp));

  const resultsCard = document.createElement('div');
  resultsCard.style.cssText = cardStyle;

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:14px;';

  function makeStat(title) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.25rem;font-weight:700;color:var(--text,#f3f4f6);';
    box.appendChild(t);
    box.appendChild(v);
    return { box, valEl: v };
  }

  const inchesStat = makeStat('Max Print Size (Inches)');
  const cmStat = makeStat('Max Print Size (cm)');
  const mpStat = makeStat('Total Megapixels');
  const aspectStat = makeStat('Aspect Ratio');

  [inchesStat, cmStat, mpStat, aspectStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Print Size';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  resultsCard.appendChild(grid);
  resultsCard.appendChild(actions);

  wrap.appendChild(inputCard);
  wrap.appendChild(resultsCard);
  container.replaceChildren(wrap);

  let lastSummary = '';

  function gcd(a, b) {
    return b === 0 ? a : gcd(b, a % b);
  }

  function calculate() {
    const w = Math.max(1, Math.round(Number(widthPxInp.value) || 6000));
    const h = Math.max(1, Math.round(Number(heightPxInp.value) || 4000));
    const dpi = Math.max(1, Number(dpiInp.value) || 300);

    const inW = w / dpi;
    const inH = h / dpi;
    const cmW = inW * 2.54;
    const cmH = inH * 2.54;
    const mp = (w * h) / 1e6;
    const g = gcd(w, h);

    inchesStat.valEl.textContent = `${inW.toFixed(1)}" × ${inH.toFixed(1)}"`;
    cmStat.valEl.textContent = `${cmW.toFixed(1)} × ${cmH.toFixed(1)} cm`;
    mpStat.valEl.textContent = `${mp.toFixed(1)} MP`;
    aspectStat.valEl.textContent = `${w / g}:${h / g}`;

    lastSummary = [
      `Print DPI & Size Estimate`,
      `Resolution: ${w} × ${h} px (${mp.toFixed(1)} MP)`,
      `Target DPI: ${dpi} DPI`,
      `Print Size: ${inW.toFixed(1)}" × ${inH.toFixed(1)}" (${cmW.toFixed(1)} × ${cmH.toFixed(1)} cm)`,
    ].join('\n');
  }

  [widthPxInp, heightPxInp, dpiInp].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  calculate();
}
