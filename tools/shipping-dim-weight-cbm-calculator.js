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

  const unitSel = document.createElement('select');
  unitSel.style.cssText = inputStyle;
  [
    { v: 'metric', t: 'Metric (cm / kg)' },
    { v: 'imperial', t: 'Imperial (in / lb)' },
  ].forEach((u) => {
    const opt = document.createElement('option');
    opt.value = u.v;
    opt.textContent = u.t;
    unitSel.appendChild(opt);
  });

  const carrierSel = document.createElement('select');
  carrierSel.style.cssText = inputStyle;
  [
    { v: 'air', t: 'Express Air (DHL/FedEx/UPS — 5000 / 139)' },
    { v: 'standard', t: 'Standard / Sea (6000 / 166)' },
  ].forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.v;
    opt.textContent = c.t;
    carrierSel.appendChild(opt);
  });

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

  const lenInp = makeNumberInput(50, 0.1, 10000, 0.5);
  const widInp = makeNumberInput(40, 0.1, 10000, 0.5);
  const hgtInp = makeNumberInput(30, 0.1, 10000, 0.5);
  const weightInp = makeNumberInput(8.5, 0.01, 50000, 0.1);
  const qtyInp = makeNumberInput(10, 1, 100000, 1);

  inputCard.appendChild(makeField('Unit System', unitSel));
  inputCard.appendChild(makeField('Carrier Divisor', carrierSel));
  inputCard.appendChild(makeField('Box Length', lenInp));
  inputCard.appendChild(makeField('Box Width', widInp));
  inputCard.appendChild(makeField('Box Height', hgtInp));
  inputCard.appendChild(makeField('Actual Weight / Box', weightInp));
  inputCard.appendChild(makeField('Number of Boxes', qtyInp));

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

  const cbmStat = makeStat('Total Volume (CBM)');
  const dimStat = makeStat('Dimensional Weight');
  const actStat = makeStat('Actual Total Weight');
  const billStat = makeStat('Billable Weight');

  [cbmStat, dimStat, actStat, billStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Shipping Summary';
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

  function calculate() {
    const isMetric = unitSel.value === 'metric';
    const isAir = carrierSel.value === 'air';
    const L = Math.max(0, Number(lenInp.value) || 0);
    const W = Math.max(0, Number(widInp.value) || 0);
    const H = Math.max(0, Number(hgtInp.value) || 0);
    const wt = Math.max(0, Number(weightInp.value) || 0);
    const qty = Math.max(1, Math.floor(Number(qtyInp.value) || 1));

    const divisor = isMetric ? (isAir ? 5000 : 6000) : (isAir ? 139 : 166);
    const unitLabel = isMetric ? 'kg' : 'lb';

    const cbmPerBox = isMetric ? (L * W * H) / 1e6 : (L * W * H) / 61023.7441;
    const totalCbm = cbmPerBox * qty;
    const dimPerBox = (L * W * H) / divisor;
    const totalDim = dimPerBox * qty;
    const totalActual = wt * qty;
    const billable = Math.max(totalDim, totalActual);

    cbmStat.valEl.textContent = `${totalCbm.toFixed(3)} m³`;
    dimStat.valEl.textContent = `${totalDim.toFixed(2)} ${unitLabel}`;
    actStat.valEl.textContent = `${totalActual.toFixed(2)} ${unitLabel}`;
    billStat.valEl.textContent = `${billable.toFixed(2)} ${unitLabel}`;

    lastSummary = [
      `Shipping CBM & Dimensional Weight (${isMetric ? 'Metric' : 'Imperial'})`,
      `Box: ${L} × ${W} × ${H} × ${qty} boxes`,
      `Total CBM: ${totalCbm.toFixed(3)} m³`,
      `Dimensional Weight: ${totalDim.toFixed(2)} ${unitLabel}`,
      `Actual Weight: ${totalActual.toFixed(2)} ${unitLabel}`,
      `Billable Weight: ${billable.toFixed(2)} ${unitLabel}`,
    ].join('\n');
  }

  [unitSel, carrierSel, lenInp, widInp, hgtInp, weightInp, qtyInp].forEach((el) => {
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
