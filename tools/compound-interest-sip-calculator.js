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
  inputCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;';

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

  const initInp = makeNum(5000, 0, 100000000, 100);
  const monthlyInp = makeNum(500, 0, 10000000, 50);
  const rateInp = makeNum(10, 0, 50, 0.25);
  const yearsInp = makeNum(15, 1, 60, 1);

  inputCard.appendChild(makeField('Currency', currencySel));
  inputCard.appendChild(makeField('Initial Investment', initInp));
  inputCard.appendChild(makeField('Monthly Contribution (SIP)', monthlyInp));
  inputCard.appendChild(makeField('Expected Annual Return (%)', rateInp));
  inputCard.appendChild(makeField('Time Horizon (Years)', yearsInp));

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

  const fvStat = makeStat('Future Value');
  const invStat = makeStat('Total Invested');
  const gainStat = makeStat('Total Interest Earned');

  [fvStat, invStat, gainStat].forEach((s) => outCard.appendChild(s.box));

  wrap.appendChild(inputCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function calculate() {
    const cur = CURRENCIES.find((c) => c.code === currencySel.value) || CURRENCIES[0];
    const p = Math.max(0, Number(initInp.value) || 0);
    const pmt = Math.max(0, Number(monthlyInp.value) || 0);
    const r = Math.max(0, Number(rateInp.value) || 0) / 100 / 12;
    const n = Math.max(1, Math.floor(Number(yearsInp.value) || 1)) * 12;

    const fv = r === 0
      ? p + pmt * n
      : p * Math.pow(1 + r, n) + pmt * ((Math.pow(1 + r, n) - 1) / r);
    const invested = p + pmt * n;
    const gain = fv - invested;

    fvStat.valEl.textContent = `${cur.symbol}${Math.round(fv).toLocaleString('en-US')}`;
    invStat.valEl.textContent = `${cur.symbol}${Math.round(invested).toLocaleString('en-US')}`;
    gainStat.valEl.textContent = `${cur.symbol}${Math.round(gain).toLocaleString('en-US')}`;
  }

  [currencySel, initInp, monthlyInp, rateInp, yearsInp].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  calculate();
}
