export function mount(container) {
  const CURRENCIES = [
    { code: 'USD', symbol: '$' },
    { code: 'EUR', symbol: '€' },
    { code: 'GBP', symbol: '£' },
    { code: 'INR', symbol: '₹' },
    { code: 'CAD', symbol: 'CA$' },
    { code: 'AUD', symbol: 'A$' },
    { code: 'JPY', symbol: '¥' },
    { code: 'AED', symbol: 'AED ' },
    { code: 'SGD', symbol: 'S$' },
    { code: 'CHF', symbol: 'CHF ' },
    { code: 'BRL', symbol: 'R$' },
    { code: 'MXN', symbol: 'MX$' },
  ];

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

  const currencySel = document.createElement('select');
  currencySel.style.cssText = inputStyle;
  CURRENCIES.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.code;
    opt.textContent = `${c.code} (${c.symbol.trim()})`;
    currencySel.appendChild(opt);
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

  const monthlyKmInp = makeNumberInput(1500, 0, 50000, 50);
  const batteryKwhInp = makeNumberInput(65, 10, 200, 1);
  const evEffInp = makeNumberInput(16, 5, 50, 0.5);
  const elecRateInp = makeNumberInput(0.15, 0.01, 5, 0.01);
  const gasPriceInp = makeNumberInput(1.05, 0.1, 20, 0.05);
  const gasEffInp = makeNumberInput(8.0, 1, 30, 0.2);

  inputCard.appendChild(makeField('Currency', currencySel));
  inputCard.appendChild(makeField('Monthly Distance (km)', monthlyKmInp));
  inputCard.appendChild(makeField('EV Battery Size (kWh)', batteryKwhInp));
  inputCard.appendChild(makeField('EV Consumption (kWh / 100 km)', evEffInp));
  inputCard.appendChild(makeField('Home Electricity Rate (/kWh)', elecRateInp));
  inputCard.appendChild(makeField('Petrol/Gas Price (/Liter)', gasPriceInp));
  inputCard.appendChild(makeField('Gas Car Fuel Use (L / 100 km)', gasEffInp));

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

  const fullChargeStat = makeStat('Full Charge Cost (0-100%)');
  const monthlyEvStat = makeStat('Monthly EV Charging Cost');
  const monthlyGasStat = makeStat('Monthly Gas Car Cost');
  const monthlySaveStat = makeStat('Monthly Fuel Savings');
  const annualSaveStat = makeStat('Annual Fuel Savings');
  const fiveYearSaveStat = makeStat('5-Year Fuel Savings');

  [fullChargeStat, monthlyEvStat, monthlyGasStat, monthlySaveStat, annualSaveStat, fiveYearSaveStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy EV Savings Summary';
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

  function fmt(val, sym) {
    return sym + val.toFixed(2);
  }

  function calculate() {
    const cur = CURRENCIES.find((c) => c.code === currencySel.value) || CURRENCIES[0];
    const km = Math.max(0, Number(monthlyKmInp.value) || 0);
    const bat = Math.max(1, Number(batteryKwhInp.value) || 65);
    const evKwh100 = Math.max(1, Number(evEffInp.value) || 16);
    const elecRate = Math.max(0, Number(elecRateInp.value) || 0);
    const gasPrice = Math.max(0, Number(gasPriceInp.value) || 0);
    const gasL100 = Math.max(0.5, Number(gasEffInp.value) || 8);

    const fullChargeCost = bat * elecRate;
    const monthlyKwh = (km / 100) * evKwh100;
    const monthlyEvCost = monthlyKwh * elecRate;
    const monthlyLiters = (km / 100) * gasL100;
    const monthlyGasCost = monthlyLiters * gasPrice;
    const monthlySavings = monthlyGasCost - monthlyEvCost;
    const annualSavings = monthlySavings * 12;
    const fiveYearSavings = annualSavings * 5;

    fullChargeStat.valEl.textContent = fmt(fullChargeCost, cur.symbol);
    monthlyEvStat.valEl.textContent = fmt(monthlyEvCost, cur.symbol);
    monthlyGasStat.valEl.textContent = fmt(monthlyGasCost, cur.symbol);
    monthlySaveStat.valEl.textContent = fmt(monthlySavings, cur.symbol);
    annualSaveStat.valEl.textContent = `${cur.symbol}${Math.round(annualSavings).toLocaleString('en-US')}`;
    fiveYearSaveStat.valEl.textContent = `${cur.symbol}${Math.round(fiveYearSavings).toLocaleString('en-US')}`;

    lastSummary = [
      `EV Home Charging Savings (${cur.code})`,
      `Monthly Distance: ${km} km`,
      `Full Charge Cost (${bat} kWh): ${fmt(fullChargeCost, cur.symbol)}`,
      `Monthly EV Cost: ${fmt(monthlyEvCost, cur.symbol)}`,
      `Monthly Gas Cost: ${fmt(monthlyGasCost, cur.symbol)}`,
      `Monthly Savings: ${fmt(monthlySavings, cur.symbol)}`,
      `Annual Savings: ${cur.symbol}${Math.round(annualSavings).toLocaleString('en-US')}`,
      `5-Year Savings: ${cur.symbol}${Math.round(fiveYearSavings).toLocaleString('en-US')}`,
    ].join('\n');
  }

  [currencySel, monthlyKmInp, batteryKwhInp, evEffInp, elecRateInp, gasPriceInp, gasEffInp].forEach((el) => {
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
