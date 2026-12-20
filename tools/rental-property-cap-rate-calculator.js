const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($) - United States' },
  { code: 'EUR', symbol: '€', label: 'EUR (€) - Eurozone' },
  { code: 'GBP', symbol: '£', label: 'GBP (£) - United Kingdom' },
  { code: 'INR', symbol: '₹', label: 'INR (₹) - India' },
  { code: 'CAD', symbol: 'C$', label: 'CAD (C$) - Canada' },
  { code: 'AUD', symbol: 'A$', label: 'AUD (A$) - Australia' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥) - Japan' },
  { code: 'AED', symbol: 'AED ', label: 'AED - UAE' },
  { code: 'SGD', symbol: 'S$', label: 'SGD (S$) - Singapore' },
  { code: 'CHF', symbol: 'CHF ', label: 'CHF - Switzerland' },
  { code: 'CNY', symbol: '¥', label: 'CNY (¥) - China' },
  { code: 'SAR', symbol: 'SAR ', label: 'SAR - Saudi Arabia' }
];

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(container) {
  const wrap = el('div', 'max-width:920px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:12px;');
  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const curSel = el('select', inputCss);
  CURRENCIES.forEach((c) => {
    const o = el('option', '', c.label); o.value = c.code; curSel.appendChild(o);
  });
  const priceIn = el('input', inputCss); priceIn.type = 'number'; priceIn.min = '0'; priceIn.step = '5000'; priceIn.value = '320000';
  const downPctIn = el('input', inputCss); downPctIn.type = 'number'; downPctIn.min = '0'; downPctIn.max = '100'; downPctIn.value = '20';
  const rateIn = el('input', inputCss); rateIn.type = 'number'; rateIn.min = '0'; rateIn.step = '0.1'; rateIn.value = '6.5';
  const termIn = el('input', inputCss); termIn.type = 'number'; termIn.min = '1'; termIn.max = '40'; termIn.value = '30';
  const rentIn = el('input', inputCss); rentIn.type = 'number'; rentIn.min = '0'; rentIn.step = '50'; rentIn.value = '2500';
  const vacPctIn = el('input', inputCss); vacPctIn.type = 'number'; vacPctIn.min = '0'; vacPctIn.max = '50'; vacPctIn.value = '5';
  const expMoIn = el('input', inputCss); expMoIn.type = 'number'; expMoIn.min = '0'; expMoIn.step = '50'; expMoIn.value = '550';

  grid.append(
    field('Currency', curSel),
    field('Property Purchase Price', priceIn),
    field('Down Payment (%)', downPctIn),
    field('Mortgage Interest Rate (%)', rateIn),
    field('Loan Term (Years)', termIn),
    field('Monthly Gross Rent', rentIn),
    field('Vacancy Rate (%)', vacPctIn),
    field('Monthly Operating Expenses (Tax/Ins/Maint)', expMoIn)
  );

  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Rental Property Cap Rate & Cash Flow Calculator'), grid);

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;');
  function kpi(lbl) {
    const b = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const t = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', lbl);
    const v = el('div', 'font-size:1.2rem;font-weight:800;', '-');
    b.append(t, v);
    return { b, v };
  }
  const kNoi = kpi('Annual NOI');
  const kCap = kpi('Cap Rate %');
  const kCf = kpi('Monthly Cash Flow');
  const kCoc = kpi('Cash-on-Cash Return');
  const kMort = kpi('Monthly Mortgage (P&I)');
  kpiGrid.append(kNoi.b, kCap.b, kCf.b, kCoc.b, kMort.b);

  const noteBox = el('div', 'padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;line-height:1.5;');
  outCard.append(el('div', 'font-size:1rem;font-weight:700;', 'Investment Return Summary'), kpiGrid, noteBox);

  wrap.append(inCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side real estate deal analyzer. 12 global currencies supported.'));
  container.replaceChildren(wrap);

  function fmt(num) {
    const c = CURRENCIES.find((x) => x.code === curSel.value) || CURRENCIES[0];
    return `${c.symbol}${Math.round(num).toLocaleString('en-US')}`;
  }

  function calc() {
    const price = Math.max(0, Number(priceIn.value) || 0);
    const downPct = Math.max(0, Math.min(100, Number(downPctIn.value) || 0)) / 100;
    const downAmt = price * downPct;
    const loan = Math.max(0, price - downAmt);
    const r = Math.max(0, Number(rateIn.value) || 0) / 100 / 12;
    const n = Math.max(1, Number(termIn.value) || 30) * 12;
    const mortMo = r > 0 ? (loan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : loan / n;

    const grossRentMo = Math.max(0, Number(rentIn.value) || 0);
    const vac = Math.max(0, Math.min(50, Number(vacPctIn.value) || 0)) / 100;
    const effRentMo = grossRentMo * (1 - vac);
    const expMo = Math.max(0, Number(expMoIn.value) || 0);

    const noiAnnual = (effRentMo - expMo) * 12;
    const capRate = price > 0 ? (noiAnnual / price) * 100 : 0;
    const cfMo = effRentMo - expMo - mortMo;
    const cfAnnual = cfMo * 12;
    const coc = downAmt > 0 ? (cfAnnual / downAmt) * 100 : 0;

    kNoi.v.textContent = fmt(noiAnnual);
    kCap.v.textContent = `${capRate.toFixed(2)}%`;
    kCf.v.textContent = fmt(cfMo);
    kCf.v.style.color = cfMo >= 0 ? '#22c55e' : '#ef4444';
    kCoc.v.textContent = `${coc.toFixed(2)}%`;
    kMort.v.textContent = fmt(mortMo);

    noteBox.textContent = `With ${fmt(downAmt)} down (${Math.round(downPct * 100)}%), your property generates ${fmt(noiAnnual)}/yr NOI (${capRate.toFixed(2)}% Cap Rate) and ${fmt(cfMo)}/mo cash flow (${fmt(cfAnnual)}/yr, ${coc.toFixed(2)}% Cash-on-Cash return).`;
  }

  [curSel, priceIn, downPctIn, rateIn, termIn, rentIn, vacPctIn, expMoIn].forEach((n) => {
    n.addEventListener('input', calc);
    n.addEventListener('change', calc);
  });

  calc();
}
