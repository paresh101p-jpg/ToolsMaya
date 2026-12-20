export function mount(container) {
  const CURRENCIES = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
    { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'AED', symbol: 'AED ', name: 'UAE Dirham' },
    { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
    { code: 'CHF', symbol: 'CHF ', name: 'Swiss Franc' },
    { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
    { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso' },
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
    opt.textContent = `${c.code} (${c.symbol.trim()}) — ${c.name}`;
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

  const targetIncomeInp = makeNumberInput(75000, 0, 10000000, 500);
  const annualExpensesInp = makeNumberInput(6000, 0, 5000000, 100);
  const taxRateInp = makeNumberInput(25, 0, 70, 1);
  const billableHoursInp = makeNumberInput(28, 1, 80, 1);
  const weeksOffInp = makeNumberInput(4, 0, 40, 1);

  inputCard.appendChild(makeField('Currency', currencySel));
  inputCard.appendChild(makeField('Target Annual Take-Home', targetIncomeInp));
  inputCard.appendChild(makeField('Annual Business Expenses', annualExpensesInp));
  inputCard.appendChild(makeField('Estimated Tax Rate (%)', taxRateInp));
  inputCard.appendChild(makeField('Billable Hours / Week', billableHoursInp));
  inputCard.appendChild(makeField('Vacation & Unpaid Weeks / Year', weeksOffInp));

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

  const hourlyStat = makeStat('Recommended Hourly Rate');
  const dayStat = makeStat('Day Rate (8 hrs)');
  const grossStat = makeStat('Gross Revenue Needed');
  const taxStat = makeStat('Estimated Annual Taxes');
  const netStat = makeStat('Net Take-Home Profit');
  const hoursStat = makeStat('Billable Hours / Year');

  [hourlyStat, dayStat, grossStat, taxStat, netStat, hoursStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Rate Summary';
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

  function fmtMoney(amount, sym) {
    return sym + Math.round(amount).toLocaleString('en-US');
  }

  function calculate() {
    const cur = CURRENCIES.find((c) => c.code === currencySel.value) || CURRENCIES[0];
    const targetNet = Math.max(0, Number(targetIncomeInp.value) || 0);
    const expenses = Math.max(0, Number(annualExpensesInp.value) || 0);
    const taxPct = Math.min(90, Math.max(0, Number(taxRateInp.value) || 0));
    const hrsPerWeek = Math.max(1, Number(billableHoursInp.value) || 1);
    const weeksOff = Math.min(51, Math.max(0, Number(weeksOffInp.value) || 0));

    const workingWeeks = 52 - weeksOff;
    const totalBillableHours = workingWeeks * hrsPerWeek;

    const taxFactor = 1 - taxPct / 100;
    const grossNeeded = taxFactor > 0 ? (targetNet + expenses) / taxFactor : targetNet + expenses;
    const estimatedTaxes = grossNeeded * (taxPct / 100);
    const hourlyRate = totalBillableHours > 0 ? grossNeeded / totalBillableHours : 0;
    const dayRate = hourlyRate * 8;

    hourlyStat.valEl.textContent = `${cur.symbol}${hourlyRate.toFixed(2)}/hr`;
    dayStat.valEl.textContent = fmtMoney(dayRate, cur.symbol);
    grossStat.valEl.textContent = fmtMoney(grossNeeded, cur.symbol);
    taxStat.valEl.textContent = fmtMoney(estimatedTaxes, cur.symbol);
    netStat.valEl.textContent = fmtMoney(targetNet, cur.symbol);
    hoursStat.valEl.textContent = `${totalBillableHours.toLocaleString('en-US')} hrs`;

    lastSummary = [
      `Freelance Rate Summary (${cur.code})`,
      `Recommended Hourly Rate: ${cur.symbol}${hourlyRate.toFixed(2)}/hr`,
      `Day Rate (8h): ${fmtMoney(dayRate, cur.symbol)}`,
      `Gross Annual Revenue Needed: ${fmtMoney(grossNeeded, cur.symbol)}`,
      `Estimated Taxes (${taxPct}%): ${fmtMoney(estimatedTaxes, cur.symbol)}`,
      `Annual Expenses: ${fmtMoney(expenses, cur.symbol)}`,
      `Target Net Take-Home: ${fmtMoney(targetNet, cur.symbol)}`,
      `Billable Hours/Year: ${totalBillableHours} (${workingWeeks} wks × ${hrsPerWeek} hrs)`,
    ].join('\n');
  }

  [currencySel, targetIncomeInp, annualExpensesInp, taxRateInp, billableHoursInp, weeksOffInp].forEach((el) => {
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
