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

  const KM_PER_MI = 1.60934;
  const L_PER_GAL = 3.78541;
  const MPG_K = 235.214583; // L/100km * MPG = 235.214583

  const DEFAULTS = {
    metric: {
      distance: 1500,
      battery: 65,
      evEff: 16,
      loss: 10,
      elecRate: 0.15,
      gasPrice: 1.05,
      gasEff: 8.0,
    },
    us: {
      distance: 1000,
      battery: 65,
      evEff: 3.8,
      loss: 10,
      elecRate: 0.16,
      gasPrice: 3.5,
      gasEff: 28,
    },
  };

  let activeUnit = 'metric';
  let lastSummary = '';

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inputCard = document.createElement('div');
  inputCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;';

  function makeField(id, labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.htmlFor = id;
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    el.id = id;
    box.appendChild(lbl);
    box.appendChild(el);
    return { box, labelEl: lbl };
  }

  function makeNumberInput(val, min, max, step) {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.value = String(val);
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.style.cssText = inputStyle;
    return inp;
  }

  const unitSel = document.createElement('select');
  unitSel.style.cssText = inputStyle;
  [
    { value: 'metric', text: 'Metric (km, kWh/100 km, L/100 km)' },
    { value: 'us', text: 'US / Imperial (mi, mi/kWh, MPG)' },
  ].forEach((u) => {
    const opt = document.createElement('option');
    opt.value = u.value;
    opt.textContent = u.text;
    unitSel.appendChild(opt);
  });

  const currencySel = document.createElement('select');
  currencySel.style.cssText = inputStyle;
  CURRENCIES.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.code;
    opt.textContent = `${c.code} (${c.symbol.trim()})`;
    currencySel.appendChild(opt);
  });

  const monthlyDistInp = makeNumberInput(DEFAULTS.metric.distance, 0, 50000, 50);
  const batteryKwhInp = makeNumberInput(DEFAULTS.metric.battery, 1, 300, 1);
  const evEffInp = makeNumberInput(DEFAULTS.metric.evEff, 1, 100, 0.1);
  const lossPctInp = makeNumberInput(DEFAULTS.metric.loss, 0, 40, 1);
  const elecRateInp = makeNumberInput(DEFAULTS.metric.elecRate, 0, 10, 0.01);
  const gasPriceInp = makeNumberInput(DEFAULTS.metric.gasPrice, 0, 50, 0.01);
  const gasEffInp = makeNumberInput(DEFAULTS.metric.gasEff, 1, 50, 0.1);

  const unitField = makeField('ev-unit', 'Unit System', unitSel);
  const currencyField = makeField('ev-currency', 'Currency', currencySel);
  const distField = makeField('ev-distance', 'Monthly Distance (km)', monthlyDistInp);
  const batteryField = makeField('ev-battery', 'EV Battery Size (kWh)', batteryKwhInp);
  const evEffField = makeField('ev-eff', 'EV Consumption (kWh / 100 km)', evEffInp);
  const lossField = makeField('ev-loss', 'Charging Loss (%)', lossPctInp);
  const elecField = makeField('ev-elec-rate', 'Home Electricity Rate (/kWh)', elecRateInp);
  const gasPriceField = makeField('ev-gas-price', 'Gas/Petrol Price (/Liter)', gasPriceInp);
  const gasEffField = makeField('ev-gas-eff', 'Gas Car Fuel Use (L / 100 km)', gasEffInp);

  [unitField, currencyField, distField, batteryField, evEffField, lossField, elecField, gasPriceField, gasEffField]
    .forEach((f) => inputCard.appendChild(f.box));

  const errorBanner = document.createElement('div');
  errorBanner.id = 'ev-error';
  errorBanner.setAttribute('role', 'alert');
  errorBanner.style.cssText = 'display:none;padding:12px 14px;border-radius:10px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.45);color:#fca5a5;font-size:0.9rem;font-weight:500;';

  const resultsCard = document.createElement('div');
  resultsCard.style.cssText = cardStyle;

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:14px;';

  function makeStat(id, title) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.id = id;
    v.style.cssText = 'font-size:1.25rem;font-weight:700;color:var(--text,#f3f4f6);';
    box.appendChild(t);
    box.appendChild(v);
    return { box, valEl: v };
  }

  const fullChargeStat = makeStat('ev-full-charge', 'Full Charge Cost (0–100%)');
  const monthlyEvStat = makeStat('ev-monthly-ev', 'Monthly EV Charging Cost');
  const monthlyGasStat = makeStat('ev-monthly-gas', 'Monthly Gas Car Cost');
  const monthlySaveStat = makeStat('ev-monthly-save', 'Monthly Fuel Savings');
  const annualSaveStat = makeStat('ev-annual-save', 'Annual Fuel Savings');
  const fiveYearSaveStat = makeStat('ev-five-year-save', '5-Year Fuel Savings');
  const allStats = [fullChargeStat, monthlyEvStat, monthlyGasStat, monthlySaveStat, annualSaveStat, fiveYearSaveStat];
  allStats.forEach((s) => grid.appendChild(s.box));

  const noteEl = document.createElement('p');
  noteEl.id = 'ev-note';
  noteEl.style.cssText = 'margin:0 0 12px;font-size:0.82rem;color:var(--text-muted,#9aa4b2);';
  noteEl.textContent = 'Includes wall-to-battery charging loss. Typical home Level 2 charging loses 8%–12%.';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.id = 'ev-copy';
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy EV Savings Summary';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const resetBtn = document.createElement('button');
  resetBtn.id = 'ev-reset';
  resetBtn.type = 'button';
  resetBtn.textContent = 'Reset Defaults';
  resetBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.id = 'ev-status';
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(resetBtn);
  actions.appendChild(statusMsg);

  resultsCard.appendChild(grid);
  resultsCard.appendChild(noteEl);
  resultsCard.appendChild(actions);

  wrap.appendChild(inputCard);
  wrap.appendChild(errorBanner);
  wrap.appendChild(resultsCard);
  container.replaceChildren(wrap);

  function fmt(val, sym) {
    const sign = val < 0 ? '-' : '';
    return `${sign}${sym}${Math.abs(val).toFixed(2)}`;
  }

  function fmtRounded(val, sym) {
    const sign = val < 0 ? '-' : '';
    return `${sign}${sym}${Math.abs(Math.round(val)).toLocaleString('en-US')}`;
  }

  function parseStrict(input, label, min, max) {
    const raw = input.value.trim();
    if (raw === '') return { error: `${label} is required.` };
    const n = Number(raw);
    if (!Number.isFinite(n)) return { error: `${label} must be a valid number.` };
    if (n < min || n > max) return { error: `${label} must be between ${min} and ${max}.` };
    return { value: n };
  }

  function clearOutputs(msg) {
    allStats.forEach((s) => { s.valEl.textContent = '—'; });
    lastSummary = '';
    copyBtn.disabled = true;
    copyBtn.style.opacity = '0.5';
    copyBtn.style.cursor = 'not-allowed';
    errorBanner.textContent = msg;
    errorBanner.style.display = 'block';
    statusMsg.textContent = '';
  }

  function updateLabelsForUnit(unit) {
    if (unit === 'us') {
      distField.labelEl.textContent = 'Monthly Distance (miles)';
      evEffField.labelEl.textContent = 'EV Efficiency (mi / kWh)';
      evEffInp.min = '0.5';
      evEffInp.max = '15';
      gasPriceField.labelEl.textContent = 'Gasoline Price (/Gallon)';
      gasEffField.labelEl.textContent = 'Gas Car Efficiency (MPG)';
      gasEffInp.min = '5';
      gasEffInp.max = '150';
    } else {
      distField.labelEl.textContent = 'Monthly Distance (km)';
      evEffField.labelEl.textContent = 'EV Consumption (kWh / 100 km)';
      evEffInp.min = '1';
      evEffInp.max = '100';
      gasPriceField.labelEl.textContent = 'Gas/Petrol Price (/Liter)';
      gasEffField.labelEl.textContent = 'Gas Car Fuel Use (L / 100 km)';
      gasEffInp.min = '1';
      gasEffInp.max = '50';
    }
  }

  function applyDefaults(unit) {
    const d = DEFAULTS[unit];
    activeUnit = unit;
    unitSel.value = unit;
    updateLabelsForUnit(unit);
    monthlyDistInp.value = String(d.distance);
    batteryKwhInp.value = String(d.battery);
    evEffInp.value = String(d.evEff);
    lossPctInp.value = String(d.loss);
    elecRateInp.value = String(d.elecRate);
    gasPriceInp.value = String(d.gasPrice);
    gasEffInp.value = String(d.gasEff);
    statusMsg.textContent = '';
    calculate();
  }

  function handleUnitChange() {
    const next = unitSel.value;
    if (next === activeUnit) return;
    const prevDist = Number(monthlyDistInp.value);
    const prevEv = Number(evEffInp.value);
    const prevGasPrice = Number(gasPriceInp.value);
    const prevGasEff = Number(gasEffInp.value);
    activeUnit = next;
    updateLabelsForUnit(next);

    if (next === 'us') {
      monthlyDistInp.value = Number.isFinite(prevDist) && prevDist >= 0 ? String(Math.round(prevDist / KM_PER_MI)) : String(DEFAULTS.us.distance);
      evEffInp.value = Number.isFinite(prevEv) && prevEv > 0 ? (100 / (prevEv * KM_PER_MI)).toFixed(2) : String(DEFAULTS.us.evEff);
      gasPriceInp.value = Number.isFinite(prevGasPrice) && prevGasPrice >= 0 ? (prevGasPrice * L_PER_GAL).toFixed(2) : String(DEFAULTS.us.gasPrice);
      gasEffInp.value = Number.isFinite(prevGasEff) && prevGasEff > 0 ? (MPG_K / prevGasEff).toFixed(1) : String(DEFAULTS.us.gasEff);
    } else {
      monthlyDistInp.value = Number.isFinite(prevDist) && prevDist >= 0 ? String(Math.round(prevDist * KM_PER_MI)) : String(DEFAULTS.metric.distance);
      evEffInp.value = Number.isFinite(prevEv) && prevEv > 0 ? (100 / (prevEv * KM_PER_MI)).toFixed(1) : String(DEFAULTS.metric.evEff);
      gasPriceInp.value = Number.isFinite(prevGasPrice) && prevGasPrice >= 0 ? (prevGasPrice / L_PER_GAL).toFixed(2) : String(DEFAULTS.metric.gasPrice);
      gasEffInp.value = Number.isFinite(prevGasEff) && prevGasEff > 0 ? (MPG_K / prevGasEff).toFixed(1) : String(DEFAULTS.metric.gasEff);
    }
    calculate();
  }

  function calculate() {
    const cur = CURRENCIES.find((c) => c.code === currencySel.value) || CURRENCIES[0];
    const isUs = activeUnit === 'us';

    const checks = [
      parseStrict(monthlyDistInp, isUs ? 'Monthly Distance (miles)' : 'Monthly Distance (km)', 0, 50000),
      parseStrict(batteryKwhInp, 'EV Battery Size (kWh)', 1, 300),
      isUs
        ? parseStrict(evEffInp, 'EV Efficiency (mi / kWh)', 0.5, 15)
        : parseStrict(evEffInp, 'EV Consumption (kWh / 100 km)', 1, 100),
      parseStrict(lossPctInp, 'Charging Loss (%)', 0, 40),
      parseStrict(elecRateInp, 'Home Electricity Rate (/kWh)', 0, 10),
      parseStrict(gasPriceInp, isUs ? 'Gasoline Price (/Gallon)' : 'Gas/Petrol Price (/Liter)', 0, 50),
      isUs
        ? parseStrict(gasEffInp, 'Gas Car Efficiency (MPG)', 5, 150)
        : parseStrict(gasEffInp, 'Gas Car Fuel Use (L / 100 km)', 1, 50),
    ];

    const firstError = checks.find((c) => c.error);
    if (firstError) {
      clearOutputs(firstError.error);
      return;
    }

    const [dist, bat, evEff, lossPct, elecRate, gasPrice, gasEff] = checks.map((c) => c.value);
    const efficiencyFactor = 1 - lossPct / 100;

    const fullChargeKwhFromWall = bat / efficiencyFactor;
    const fullChargeCost = fullChargeKwhFromWall * elecRate;

    const monthlyKwhBattery = isUs ? dist / evEff : (dist / 100) * evEff;
    const monthlyKwhWall = monthlyKwhBattery / efficiencyFactor;
    const monthlyEvCost = monthlyKwhWall * elecRate;

    const monthlyFuel = isUs ? dist / gasEff : (dist / 100) * gasEff;
    const monthlyGasCost = monthlyFuel * gasPrice;

    const monthlySavings = monthlyGasCost - monthlyEvCost;
    const annualSavings = monthlySavings * 12;
    const fiveYearSavings = annualSavings * 5;

    errorBanner.style.display = 'none';
    errorBanner.textContent = '';
    copyBtn.disabled = false;
    copyBtn.style.opacity = '1';
    copyBtn.style.cursor = 'pointer';

    fullChargeStat.valEl.textContent = fmt(fullChargeCost, cur.symbol);
    monthlyEvStat.valEl.textContent = fmt(monthlyEvCost, cur.symbol);
    monthlyGasStat.valEl.textContent = fmt(monthlyGasCost, cur.symbol);
    monthlySaveStat.valEl.textContent = fmt(monthlySavings, cur.symbol);
    annualSaveStat.valEl.textContent = fmtRounded(annualSavings, cur.symbol);
    fiveYearSaveStat.valEl.textContent = fmtRounded(fiveYearSavings, cur.symbol);

    const distUnit = isUs ? 'mi' : 'km';
    lastSummary = [
      `EV Home Charging Savings (${cur.code})`,
      `Monthly Distance: ${dist} ${distUnit}`,
      `Charging Loss: ${lossPct}%`,
      `Full Charge Cost (${bat} kWh battery, ${fullChargeKwhFromWall.toFixed(1)} kWh wall): ${fmt(fullChargeCost, cur.symbol)}`,
      `Monthly EV Cost: ${fmt(monthlyEvCost, cur.symbol)}`,
      `Monthly Gas Cost: ${fmt(monthlyGasCost, cur.symbol)}`,
      `Monthly Savings: ${fmt(monthlySavings, cur.symbol)}`,
      `Annual Savings: ${fmtRounded(annualSavings, cur.symbol)}`,
      `5-Year Savings: ${fmtRounded(fiveYearSavings, cur.symbol)}`,
    ].join('\n');
  }

  unitSel.addEventListener('change', handleUnitChange);
  [currencySel, monthlyDistInp, batteryKwhInp, evEffInp, lossPctInp, elecRateInp, gasPriceInp, gasEffInp].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  copyBtn.addEventListener('click', async () => {
    if (!lastSummary) return;
    try {
      await navigator.clipboard.writeText(lastSummary);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  resetBtn.addEventListener('click', () => applyDefaults(activeUnit));

  calculate();
}
