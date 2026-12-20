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
  const wrap = el('div', 'max-width:880px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;');
  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const curSel = el('select', inputCss);
  CURRENCIES.forEach((c) => {
    const o = el('option', '', c.label); o.value = c.code;
    curSel.appendChild(o);
  });
  const costIn = el('input', inputCss); costIn.type = 'number'; costIn.min = '0'; costIn.step = '0.5'; costIn.value = '40';
  const priceIn = el('input', inputCss); priceIn.type = 'number'; priceIn.min = '0'; priceIn.step = '0.5'; priceIn.value = '100';
  const discIn = el('input', inputCss); discIn.type = 'number'; discIn.min = '0'; discIn.max = '99'; discIn.step = '1'; discIn.value = '15';
  const feeIn = el('input', inputCss); feeIn.type = 'number'; feeIn.min = '0'; feeIn.max = '50'; feeIn.step = '0.1'; feeIn.value = '2.9';

  grid.append(
    field('Currency', curSel),
    field('Unit Cost (COGS)', costIn),
    field('Selling Price', priceIn),
    field('Discount (%)', discIn),
    field('Payment / Marketplace Fee (%)', feeIn)
  );

  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;');
  function kpi(lbl) {
    const b = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const t = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', lbl);
    const v = el('div', 'font-size:1.25rem;font-weight:800;', '-');
    b.append(t, v);
    return { b, v };
  }
  const kNetPrice = kpi('Final Sale Price');
  const kProfit = kpi('Net Profit / Unit');
  const kMargin = kpi('Gross Margin %');
  const kMarkup = kpi('Markup %');
  kpiGrid.append(kNetPrice.b, kProfit.b, kMargin.b, kMarkup.b);

  const noteBox = el('div', 'padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;line-height:1.5;');
  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Profit Margin, Markup & Discount Calculator'), grid, kpiGrid, noteBox);

  // Target margin solver
  const solveCard = el('div', cardCss + 'display:grid;gap:10px;');
  const targetMarginIn = el('input', inputCss); targetMarginIn.type = 'number'; targetMarginIn.min = '1'; targetMarginIn.max = '95'; targetMarginIn.value = '50';
  const solveOut = el('div', 'font-size:1rem;font-weight:700;padding:10px 12px;border-radius:10px;background:var(--bg,#0d1117);');
  solveCard.append(el('div', 'font-size:0.95rem;font-weight:700;', 'Target Margin → Recommended Price'), field('Desired Gross Margin (%)', targetMarginIn), solveOut);

  wrap.append(inCard, solveCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side e-commerce pricing calculator. 12 global currencies supported.'));
  container.replaceChildren(wrap);

  function fmt(num) {
    const c = CURRENCIES.find((x) => x.code === curSel.value) || CURRENCIES[0];
    return `${c.symbol}${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function calc() {
    const cost = Math.max(0, Number(costIn.value) || 0);
    const price = Math.max(0, Number(priceIn.value) || 0);
    const disc = Math.max(0, Math.min(99, Number(discIn.value) || 0)) / 100;
    const feePct = Math.max(0, Math.min(50, Number(feeIn.value) || 0)) / 100;

    const salePrice = price * (1 - disc);
    const feeAmt = salePrice * feePct;
    const netProfit = salePrice - cost - feeAmt;
    const margin = salePrice > 0 ? (netProfit / salePrice) * 100 : 0;
    const markup = cost > 0 ? (netProfit / cost) * 100 : 0;

    kNetPrice.v.textContent = fmt(salePrice);
    kProfit.v.textContent = fmt(netProfit);
    kProfit.v.style.color = netProfit >= 0 ? '#22c55e' : '#ef4444';
    kMargin.v.textContent = `${margin.toFixed(1)}%`;
    kMarkup.v.textContent = `${markup.toFixed(1)}%`;

    noteBox.textContent = `After ${Math.round(disc * 100)}% discount (${fmt(salePrice)}) and ${fmt(feeAmt)} fees, you keep ${fmt(netProfit)} per unit (${margin.toFixed(1)}% margin, ${markup.toFixed(1)}% markup).`;

    const tm = Math.max(1, Math.min(95, Number(targetMarginIn.value) || 50)) / 100;
    const recPrice = cost / Math.max(0.01, 1 - tm - feePct);
    solveOut.textContent = `To earn a ${(tm * 100).toFixed(0)}% net margin (after ${(feePct * 100).toFixed(1)}% fees), price at ${fmt(recPrice)}.`;
  }

  [curSel, costIn, priceIn, discIn, feeIn, targetMarginIn].forEach((n) => {
    n.addEventListener('input', calc);
    n.addEventListener('change', calc);
  });

  calc();
}
