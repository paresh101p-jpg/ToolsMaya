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

  const spoolPriceInp = makeNumberInput(22, 1, 5000, 0.5);
  const spoolGramsInp = makeNumberInput(1000, 100, 10000, 50);
  const partGramsInp = makeNumberInput(85, 1, 50000, 1);
  const printHoursInp = makeNumberInput(4.5, 0.1, 500, 0.1);
  const wattsInp = makeNumberInput(150, 10, 3000, 10);
  const kwhRateInp = makeNumberInput(0.15, 0.01, 5, 0.01);
  const markupPctInp = makeNumberInput(30, 0, 500, 5);

  inputCard.appendChild(makeField('Currency', currencySel));
  inputCard.appendChild(makeField('Filament Spool Price', spoolPriceInp));
  inputCard.appendChild(makeField('Spool Weight (grams)', spoolGramsInp));
  inputCard.appendChild(makeField('Part Filament Used (grams)', partGramsInp));
  inputCard.appendChild(makeField('Print Time (hours)', printHoursInp));
  inputCard.appendChild(makeField('Printer Power (Watts)', wattsInp));
  inputCard.appendChild(makeField('Electricity Rate (/kWh)', kwhRateInp));
  inputCard.appendChild(makeField('Profit Markup (%)', markupPctInp));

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

  const filStat = makeStat('Filament Cost');
  const elecStat = makeStat('Electricity Cost');
  const totalStat = makeStat('Total Production Cost');
  const sellStat = makeStat('Suggested Selling Price');

  [filStat, elecStat, totalStat, sellStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Print Quote';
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
    return `${sym}${val.toFixed(2)}`;
  }

  function calculate() {
    const cur = CURRENCIES.find((c) => c.code === currencySel.value) || CURRENCIES[0];
    const spoolPrice = Math.max(0, Number(spoolPriceInp.value) || 0);
    const spoolGrams = Math.max(1, Number(spoolGramsInp.value) || 1000);
    const partGrams = Math.max(0, Number(partGramsInp.value) || 0);
    const hrs = Math.max(0, Number(printHoursInp.value) || 0);
    const watts = Math.max(0, Number(wattsInp.value) || 0);
    const kwhRate = Math.max(0, Number(kwhRateInp.value) || 0);
    const markup = Math.max(0, Number(markupPctInp.value) || 0);

    const filCost = (partGrams / spoolGrams) * spoolPrice;
    const elecCost = ((watts * hrs) / 1000) * kwhRate;
    const totalCost = filCost + elecCost;
    const sellPrice = totalCost * (1 + markup / 100);

    filStat.valEl.textContent = fmt(filCost, cur.symbol);
    elecStat.valEl.textContent = fmt(elecCost, cur.symbol);
    totalStat.valEl.textContent = fmt(totalCost, cur.symbol);
    sellStat.valEl.textContent = fmt(sellPrice, cur.symbol);

    lastSummary = [
      `3D Print Cost Quote (${cur.code})`,
      `Filament: ${partGrams}g (${fmt(filCost, cur.symbol)})`,
      `Print Time: ${hrs} hrs @ ${watts}W (${fmt(elecCost, cur.symbol)})`,
      `Total Cost: ${fmt(totalCost, cur.symbol)}`,
      `Selling Price (+${markup}%): ${fmt(sellPrice, cur.symbol)}`,
    ].join('\n');
  }

  [currencySel, spoolPriceInp, spoolGramsInp, partGramsInp, printHoursInp, wattsInp, kwhRateInp, markupPctInp].forEach((el) => {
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
