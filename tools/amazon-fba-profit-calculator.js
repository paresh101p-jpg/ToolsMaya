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
  const wrap = el('div', 'max-width:900px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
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
  const priceIn = el('input', inputCss); priceIn.type = 'number'; priceIn.min = '0'; priceIn.step = '0.5'; priceIn.value = '39.99';
  const cogsIn = el('input', inputCss); cogsIn.type = 'number'; cogsIn.min = '0'; cogsIn.step = '0.5'; cogsIn.value = '9.50';
  const shipIn = el('input', inputCss); shipIn.type = 'number'; shipIn.min = '0'; shipIn.step = '0.25'; shipIn.value = '2.50';
  const refPctIn = el('input', inputCss); refPctIn.type = 'number'; refPctIn.min = '0'; refPctIn.max = '45'; refPctIn.step = '0.5'; refPctIn.value = '15';
  const fbaFeeIn = el('input', inputCss); fbaFeeIn.type = 'number'; fbaFeeIn.min = '0'; fbaFeeIn.step = '0.25'; fbaFeeIn.value = '5.40';
  const storageIn = el('input', inputCss); storageIn.type = 'number'; storageIn.min = '0'; storageIn.step = '0.1'; storageIn.value = '0.45';
  const ppcPctIn = el('input', inputCss); ppcPctIn.type = 'number'; ppcPctIn.min = '0'; ppcPctIn.max = '80'; ppcPctIn.step = '1'; ppcPctIn.value = '12';

  grid.append(
    field('Currency', curSel),
    field('Amazon Sale Price', priceIn),
    field('Product Cost (COGS)', cogsIn),
    field('Inbound Shipping / Unit', shipIn),
    field('Referral Fee (%)', refPctIn),
    field('FBA Fulfillment Fee', fbaFeeIn),
    field('Monthly Storage / Unit', storageIn),
    field('PPC Ad Spend (% of Price / TACoS)', ppcPctIn)
  );

  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Amazon FBA Profit & Fee Calculator'), grid);

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;');
  function kpi(lbl) {
    const b = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const t = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', lbl);
    const v = el('div', 'font-size:1.25rem;font-weight:800;', '-');
    b.append(t, v);
    return { b, v };
  }
  const kProfit = kpi('Net Profit / Unit');
  const kMargin = kpi('Net Margin %');
  const kRoi = kpi('ROI %');
  const kBreak = kpi('Break-Even Price');
  const kFees = kpi('Total Amazon Fees');
  kpiGrid.append(kProfit.b, kMargin.b, kRoi.b, kBreak.b, kFees.b);

  const noteBox = el('div', 'padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;line-height:1.5;');
  const copyBtn = el('button', 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:start;', 'Copy FBA Summary');
  copyBtn.type = 'button';

  outCard.append(el('div', 'font-size:1rem;font-weight:700;', 'Profitability Breakdown'), kpiGrid, noteBox, copyBtn);
  wrap.append(inCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side FBA fee estimator. Verify exact size-tier fees in Seller Central.'));
  container.replaceChildren(wrap);

  let lastSummary = '';

  function fmt(num) {
    const c = CURRENCIES.find((x) => x.code === curSel.value) || CURRENCIES[0];
    return `${c.symbol}${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function calc() {
    const price = Math.max(0, Number(priceIn.value) || 0);
    const cogs = Math.max(0, Number(cogsIn.value) || 0);
    const ship = Math.max(0, Number(shipIn.value) || 0);
    const refPct = Math.max(0, Math.min(45, Number(refPctIn.value) || 0)) / 100;
    const fba = Math.max(0, Number(fbaFeeIn.value) || 0);
    const storage = Math.max(0, Number(storageIn.value) || 0);
    const ppcPct = Math.max(0, Math.min(80, Number(ppcPctIn.value) || 0)) / 100;

    const refFee = price * refPct;
    const ppcAmt = price * ppcPct;
    const totalFees = refFee + fba + storage;
    const totalCost = cogs + ship + totalFees + ppcAmt;
    const netProfit = price - totalCost;
    const margin = price > 0 ? (netProfit / price) * 100 : 0;
    const invested = cogs + ship;
    const roi = invested > 0 ? (netProfit / invested) * 100 : 0;
    const breakEven = (cogs + ship + fba + storage) / Math.max(0.05, 1 - refPct - ppcPct);

    kProfit.v.textContent = fmt(netProfit);
    kProfit.v.style.color = netProfit >= 0 ? '#22c55e' : '#ef4444';
    kMargin.v.textContent = `${margin.toFixed(1)}%`;
    kRoi.v.textContent = `${roi.toFixed(1)}%`;
    kBreak.v.textContent = fmt(breakEven);
    kFees.v.textContent = fmt(totalFees);

    noteBox.textContent = `At ${fmt(price)}, Amazon fees total ${fmt(totalFees)} (Referral ${fmt(refFee)} + FBA ${fmt(fba)} + Storage ${fmt(storage)}) and PPC is ${fmt(ppcAmt)}. You net ${fmt(netProfit)}/unit (${margin.toFixed(1)}% margin, ${roi.toFixed(1)}% ROI).`;
    lastSummary = `Amazon FBA Summary (Tools Maya)\nSale Price: ${fmt(price)}\nCOGS + Inbound: ${fmt(invested)}\nAmazon Fees: ${fmt(totalFees)}\nPPC Ad Spend: ${fmt(ppcAmt)}\nNet Profit: ${fmt(netProfit)} (${margin.toFixed(1)}% margin, ${roi.toFixed(1)}% ROI)\nBreak-Even Price: ${fmt(breakEven)}`;
  }

  [curSel, priceIn, cogsIn, shipIn, refPctIn, fbaFeeIn, storageIn, ppcPctIn].forEach((n) => {
    n.addEventListener('input', calc);
    n.addEventListener('change', calc);
  });
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(lastSummary).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy FBA Summary'; }, 1200);
    }).catch(() => {});
  });

  calc();
}
