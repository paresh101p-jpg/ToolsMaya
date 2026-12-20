export function mount(container) {
  const currencies = [
    ['USD', '$'], ['EUR', '€'], ['GBP', '£'], ['INR', '₹'],
    ['CAD', 'C$'], ['AUD', 'A$'], ['JPY', '¥'], ['AED', 'AED '],
    ['SGD', 'S$'], ['CHF', 'CHF '], ['CNY', '¥'], ['SAR', 'SAR ']
  ];

  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;';

  const makeField = (label, type, val, opts = {}) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    wrap.textContent = label;
    let el;
    if (type === 'select') {
      el = document.createElement('select');
      for (const [code, sym] of opts.items) {
        const o = document.createElement('option');
        o.value = code;
        o.textContent = `${code} (${sym.trim()})`;
        if (code === val) o.selected = true;
        el.appendChild(o);
      }
    } else {
      el = document.createElement('input');
      el.type = 'number';
      el.value = String(val);
      if (opts.min !== undefined) el.min = String(opts.min);
      if (opts.step !== undefined) el.step = String(opts.step);
    }
    el.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
    wrap.appendChild(el);
    return { wrap, el };
  };

  const currF = makeField('Currency', 'select', 'USD', { items: currencies });
  const billF = makeField('Monthly Electricity Bill', 'number', 180, { min: 10, step: 10 });
  const rateF = makeField('Electricity Rate (/kWh)', 'number', 0.16, { min: 0.01, step: 0.01 });
  const sunF = makeField('Peak Sun Hours / Day', 'number', 4.8, { min: 1, step: 0.2 });
  const costKwF = makeField('Installed Cost / kW', 'number', 2800, { min: 200, step: 100 });
  const incF = makeField('Tax Credit / Subsidy (%)', 'number', 30, { min: 0, step: 5 });

  grid.append(currF.wrap, billF.wrap, rateF.wrap, sunF.wrap, costKwF.wrap, incF.wrap);

  const cards = document.createElement('div');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:12px;';
  const makeCard = (t) => {
    const c = document.createElement('div');
    c.style.cssText = 'padding:14px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));';
    const l = document.createElement('div');
    l.style.cssText = 'font-size:12px;opacity:.75;font-weight:600;';
    l.textContent = t;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:20px;font-weight:700;margin-top:4px;';
    c.append(l, v);
    return { c, v };
  };

  const cSize = makeCard('System Size Needed');
  const cPanels = makeCard('400W Panels Needed');
  const cNetCost = makeCard('Net System Cost');
  const cPayback = makeCard('Payback Period');
  cards.append(cSize.c, cPanels.c, cNetCost.c, cPayback.c);

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy Solar Estimate';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(grid, cards, copyBtn);
  container.appendChild(root);

  let lastSummary = '';

  const update = () => {
    const code = currF.el.value;
    const sym = (currencies.find(x => x[0] === code) || ['USD', '$'])[1];
    const fmt = (n) => `${sym}${Math.round(n).toLocaleString()}`;

    const bill = Math.max(10, Number(billF.el.value) || 10);
    const rate = Math.max(0.01, Number(rateF.el.value) || 0.15);
    const sun = Math.max(1, Number(sunF.el.value) || 4.5);
    const costKw = Math.max(100, Number(costKwF.el.value) || 2800);
    const inc = Math.max(0, Math.min(80, Number(incF.el.value) || 0));

    const dailyKwh = (bill / rate) / 30;
    const kwNeeded = dailyKwh / (sun * 0.8);
    const panels = Math.ceil((kwNeeded * 1000) / 400);
    const grossCost = kwNeeded * costKw;
    const netCost = grossCost * (1 - inc / 100);
    const annualSavings = bill * 12;
    const paybackYrs = annualSavings > 0 ? netCost / annualSavings : 0;

    cSize.v.textContent = `${kwNeeded.toFixed(1)} kW`;
    cPanels.v.textContent = `${panels} panels`;
    cNetCost.v.textContent = fmt(netCost);
    cPayback.v.textContent = `${paybackYrs.toFixed(1)} yrs`;

    lastSummary = [
      `Home Solar Estimate (${code})`,
      `Monthly Bill: ${fmt(bill)} | System Size: ${kwNeeded.toFixed(1)} kW (${panels} × 400W panels)`,
      `Net Cost (after ${inc}% credit): ${fmt(netCost)}`,
      `Annual Savings: ${fmt(annualSavings)} | Payback: ${paybackYrs.toFixed(1)} years`
    ].join('\n');
  };

  for (const f of [currF, billF, rateF, sunF, costKwF, incF]) {
    f.el.addEventListener('input', update);
    f.el.addEventListener('change', update);
  }

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Solar Estimate'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
