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

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;';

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

  function makeNum(val, min, max, step) {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.value = String(val);
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.style.cssText = inputStyle;
    return inp;
  }

  const rateInp = makeNum(28, 0, 10000, 0.5);
  const regHrsInp = makeNum(40, 0, 100, 1);
  const otHrsInp = makeNum(5, 0, 80, 1);
  const wksInp = makeNum(52, 1, 52, 1);

  inCard.appendChild(makeField('Currency', currencySel));
  inCard.appendChild(makeField('Hourly Wage', rateInp));
  inCard.appendChild(makeField('Regular Hours / Week', regHrsInp));
  inCard.appendChild(makeField('Overtime Hours / Week (1.5x)', otHrsInp));
  inCard.appendChild(makeField('Paid Weeks / Year', wksInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;';

  function makeStat(title) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.2rem;font-weight:700;color:#86efac;';
    box.appendChild(t);
    box.appendChild(v);
    return { box, valEl: v };
  }

  const annStat = makeStat('Annual Gross Salary');
  const monStat = makeStat('Monthly Gross');
  const biStat = makeStat('Bi-Weekly Pay');
  const otStat = makeStat('Annual Overtime Pay');

  [annStat, monStat, biStat, otStat].forEach((s) => outCard.appendChild(s.box));

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function calculate() {
    const cur = CURRENCIES.find((c) => c.code === currencySel.value) || CURRENCIES[0];
    const r = Math.max(0, Number(rateInp.value) || 0);
    const reg = Math.max(0, Number(regHrsInp.value) || 0);
    const ot = Math.max(0, Number(otHrsInp.value) || 0);
    const wks = Math.min(52, Math.max(1, Number(wksInp.value) || 52));

    const annualReg = r * reg * wks;
    const annualOt = r * 1.5 * ot * wks;
    const annualTotal = annualReg + annualOt;

    annStat.valEl.textContent = `${cur.symbol}${Math.round(annualTotal).toLocaleString('en-US')}`;
    monStat.valEl.textContent = `${cur.symbol}${Math.round(annualTotal / 12).toLocaleString('en-US')}`;
    biStat.valEl.textContent = `${cur.symbol}${Math.round(annualTotal / 26).toLocaleString('en-US')}`;
    otStat.valEl.textContent = `${cur.symbol}${Math.round(annualOt).toLocaleString('en-US')}`;
  }

  [currencySel, rateInp, regHrsInp, otHrsInp, wksInp].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  calculate();
}
