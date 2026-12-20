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

  const dailyViewsInp = makeNumberInput(15000, 0, 100000000, 500);
  const rpmInp = makeNumberInput(4.5, 0.1, 200, 0.1);
  const shortsViewsInp = makeNumberInput(25000, 0, 100000000, 500);
  const shortsRpmInp = makeNumberInput(0.06, 0.01, 10, 0.01);

  inputCard.appendChild(makeField('Currency', currencySel));
  inputCard.appendChild(makeField('Long-Form Daily Views', dailyViewsInp));
  inputCard.appendChild(makeField('Long-Form RPM (/1K views)', rpmInp));
  inputCard.appendChild(makeField('Shorts Daily Views', shortsViewsInp));
  inputCard.appendChild(makeField('Shorts RPM (/1K views)', shortsRpmInp));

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

  const dailyStat = makeStat('Daily Ad Revenue');
  const monthlyStat = makeStat('Monthly Revenue (30d)');
  const annualStat = makeStat('Annual Revenue (365d)');
  const viewsStat = makeStat('Monthly Total Views');

  [dailyStat, monthlyStat, annualStat, viewsStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Revenue Estimate';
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
    return `${sym}${Math.round(val).toLocaleString('en-US')}`;
  }

  function calculate() {
    const cur = CURRENCIES.find((c) => c.code === currencySel.value) || CURRENCIES[0];
    const lv = Math.max(0, Number(dailyViewsInp.value) || 0);
    const lrpm = Math.max(0, Number(rpmInp.value) || 0);
    const sv = Math.max(0, Number(shortsViewsInp.value) || 0);
    const srpm = Math.max(0, Number(shortsRpmInp.value) || 0);

    const dailyRev = (lv / 1000) * lrpm + (sv / 1000) * srpm;
    const monthlyRev = dailyRev * 30;
    const annualRev = dailyRev * 365;
    const monthlyViews = (lv + sv) * 30;

    dailyStat.valEl.textContent = `${cur.symbol}${dailyRev.toFixed(2)}`;
    monthlyStat.valEl.textContent = fmt(monthlyRev, cur.symbol);
    annualStat.valEl.textContent = fmt(annualRev, cur.symbol);
    viewsStat.valEl.textContent = `${(monthlyViews / 1e6).toFixed(2)}M`;

    lastSummary = [
      `YouTube AdSense Revenue Estimate (${cur.code})`,
      `Long-Form: ${lv.toLocaleString('en-US')} views/day @ ${cur.symbol}${lrpm} RPM`,
      `Shorts: ${sv.toLocaleString('en-US')} views/day @ ${cur.symbol}${srpm} RPM`,
      `Daily: ${cur.symbol}${dailyRev.toFixed(2)} | Monthly: ${fmt(monthlyRev, cur.symbol)} | Annual: ${fmt(annualRev, cur.symbol)}`,
    ].join('\n');
  }

  [currencySel, dailyViewsInp, rpmInp, shortsViewsInp, shortsRpmInp].forEach((el) => {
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
