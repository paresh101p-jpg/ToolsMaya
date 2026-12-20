export function mount(container) {
  const currencies = [
    ['USD', '$'], ['EUR', '€'], ['GBP', '£'], ['INR', '₹'],
    ['CAD', 'C$'], ['AUD', 'A$'], ['JPY', '¥'], ['AED', 'AED '],
    ['SGD', 'S$'], ['CHF', 'CHF '], ['CNY', '¥'], ['SAR', 'SAR ']
  ];

  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:12px;';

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
  const priceF = makeField('Home Purchase Price', 'number', 420000, { min: 1000, step: 5000 });
  const downF = makeField('Down Payment (%)', 'number', 20, { min: 0, step: 1 });
  const rateF = makeField('Mortgage Rate (%)', 'number', 6.5, { min: 0.1, step: 0.1 });
  const yearsF = makeField('Stay Horizon (Years)', 'number', 7, { min: 1, step: 1 });
  const rentF = makeField('Monthly Rent Alternative', 'number', 2300, { min: 100, step: 50 });
  const appF = makeField('Home Appreciation (%/yr)', 'number', 3.5, { min: 0, step: 0.5 });
  const invF = makeField('Investment Return (%/yr)', 'number', 7.0, { min: 0, step: 0.5 });

  grid.append(currF.wrap, priceF.wrap, downF.wrap, rateF.wrap, yearsF.wrap, rentF.wrap, appF.wrap, invF.wrap);

  const cards = document.createElement('div');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:12px;';

  const makeCard = (title) => {
    const c = document.createElement('div');
    c.style.cssText = 'padding:14px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));';
    const t = document.createElement('div');
    t.style.cssText = 'font-size:12px;opacity:.75;font-weight:600;';
    t.textContent = title;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:20px;font-weight:700;margin-top:4px;';
    c.append(t, v);
    return { c, v };
  };

  const cPmt = makeCard('Monthly Mortgage (P&I)');
  const cBuyNet = makeCard('Buying Net Wealth');
  const cRentNet = makeCard('Renting + Investing Wealth');
  const cDiff = makeCard('Net Advantage');
  cards.append(cPmt.c, cBuyNet.c, cRentNet.c, cDiff.c);

  const verdictBox = document.createElement('div');
  verdictBox.style.cssText = 'padding:12px 14px;border-radius:10px;font-size:13px;font-weight:600;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy Rent vs Buy Summary';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(grid, cards, verdictBox, copyBtn);
  container.appendChild(root);

  let lastSummary = '';

  const update = () => {
    const code = currF.el.value;
    const sym = (currencies.find(x => x[0] === code) || ['USD', '$'])[1];
    const fmt = (n) => `${sym}${Math.round(n).toLocaleString()}`;

    const price = Math.max(1000, Number(priceF.el.value) || 1000);
    const downPct = Math.max(0, Math.min(95, Number(downF.el.value) || 0));
    const rate = Math.max(0.01, Number(rateF.el.value) || 0.01) / 100 / 12;
    const years = Math.max(1, Math.min(30, Number(yearsF.el.value) || 1));
    const rent = Math.max(0, Number(rentF.el.value) || 0);
    const app = (Number(appF.el.value) || 0) / 100;
    const inv = (Number(invF.el.value) || 0) / 100;

    const downAmt = price * (downPct / 100);
    const loan = price - downAmt;
    const n30 = 360;
    const pmt = loan > 0 ? (loan * rate * Math.pow(1 + rate, n30)) / (Math.pow(1 + rate, n30) - 1) : 0;

    const months = years * 12;
    let bal = loan;
    for (let m = 0; m < months; m++) {
      const interest = bal * rate;
      const principal = Math.max(0, pmt - interest);
      bal = Math.max(0, bal - principal);
    }

    const futureHomeVal = price * Math.pow(1 + app, years);
    const sellingCost = futureHomeVal * 0.06;
    const buyNetWealth = futureHomeVal - bal - sellingCost;

    const monthlyInvRate = inv / 12;
    let rentWealth = downAmt * Math.pow(1 + monthlyInvRate, months);
    const monthlyOwnerExtra = pmt + (price * 0.018) / 12 - rent;
    for (let m = 0; m < months; m++) {
      rentWealth = rentWealth * (1 + monthlyInvRate) + Math.max(0, monthlyOwnerExtra);
    }

    const diff = buyNetWealth - rentWealth;
    cPmt.v.textContent = `${fmt(pmt)}/mo`;
    cBuyNet.v.textContent = fmt(buyNetWealth);
    cRentNet.v.textContent = fmt(rentWealth);
    cDiff.v.textContent = `${diff >= 0 ? '+' : '-'}${fmt(Math.abs(diff))}`;

    if (diff >= 0) {
      verdictBox.style.background = 'rgba(16,185,129,.14)';
      verdictBox.style.color = '#047857';
      verdictBox.textContent = `Buying wins over ${years} years by ${fmt(diff)} in projected net wealth.`;
    } else {
      verdictBox.style.background = 'rgba(59,130,246,.14)';
      verdictBox.style.color = '#1d4ed8';
      verdictBox.textContent = `Renting + investing wins over ${years} years by ${fmt(Math.abs(diff))} in projected net wealth.`;
    }

    lastSummary = [
      `Rent vs Buy Summary (${code}, ${years}-Year Horizon)`,
      `Home Price: ${fmt(price)} (${downPct}% down) | Mortgage: ${fmt(pmt)}/mo`,
      `Buying Net Wealth: ${fmt(buyNetWealth)} | Renting + Investing: ${fmt(rentWealth)}`,
      `Verdict: ${diff >= 0 ? 'Buying ahead by ' + fmt(diff) : 'Renting ahead by ' + fmt(Math.abs(diff))}`
    ].join('\n');
  };

  for (const f of [currF, priceF, downF, rateF, yearsF, rentF, appF, invF]) {
    f.el.addEventListener('input', update);
    f.el.addEventListener('change', update);
  }

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Rent vs Buy Summary'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
