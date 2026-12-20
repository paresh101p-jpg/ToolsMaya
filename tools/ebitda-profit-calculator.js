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
  const revIn = el('input', inputCss); revIn.type = 'number'; revIn.min = '0'; revIn.step = '1000'; revIn.value = '500000';
  const cogsIn = el('input', inputCss); cogsIn.type = 'number'; cogsIn.min = '0'; cogsIn.step = '1000'; cogsIn.value = '200000';
  const opexIn = el('input', inputCss); opexIn.type = 'number'; opexIn.min = '0'; opexIn.step = '1000'; opexIn.value = '140000';
  const daIn = el('input', inputCss); daIn.type = 'number'; daIn.min = '0'; daIn.step = '500'; daIn.value = '25000';
  const intIn = el('input', inputCss); intIn.type = 'number'; intIn.min = '0'; intIn.step = '500'; intIn.value = '10000';
  const taxIn = el('input', inputCss); taxIn.type = 'number'; taxIn.min = '0'; taxIn.step = '500'; taxIn.value = '26250';

  grid.append(
    field('Currency', curSel),
    field('Total Revenue', revIn),
    field('Cost of Goods Sold (COGS)', cogsIn),
    field('Operating Expenses (OpEx)', opexIn),
    field('Depreciation & Amortization (D&A)', daIn),
    field('Interest Expense', intIn),
    field('Income Taxes', taxIn)
  );

  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'EBITDA & Net Profit Margin Calculator'), grid);

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;');
  function kpi(lbl) {
    const b = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const t = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', lbl);
    const v = el('div', 'font-size:1.2rem;font-weight:800;', '-');
    b.append(t, v);
    return { b, v };
  }
  const kGross = kpi('Gross Margin');
  const kEbitda = kpi('EBITDA');
  const kEbitdaM = kpi('EBITDA Margin');
  const kNet = kpi('Net Income');
  const kNetM = kpi('Net Profit Margin');
  kpiGrid.append(kGross.b, kEbitda.b, kEbitdaM.b, kNet.b, kNetM.b);

  const tableWrap = el('div', 'overflow-x:auto;');
  const table = el('table', 'width:100%;border-collapse:collapse;font-size:0.88rem;min-width:440px;');
  tableWrap.appendChild(table);

  const btnRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const copyBtn = el('button', 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Copy P&L Summary');
  copyBtn.type = 'button';
  const csvBtn = el('button', 'padding:9px 14px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Download CSV');
  csvBtn.type = 'button';
  btnRow.append(csvBtn, copyBtn);

  outCard.append(el('div', 'font-size:1rem;font-weight:700;', 'Profit & Loss Waterfall'), kpiGrid, tableWrap, btnRow);
  wrap.append(inCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side financial modeling. 12 global currencies supported.'));
  container.replaceChildren(wrap);

  let lastRows = [];

  function fmt(num) {
    const c = CURRENCIES.find((x) => x.code === curSel.value) || CURRENCIES[0];
    return `${c.symbol}${Math.round(num).toLocaleString('en-US')}`;
  }

  function pct(num, rev) {
    return rev > 0 ? `${((num / rev) * 100).toFixed(1)}%` : '0.0%';
  }

  function calc() {
    const rev = Math.max(0, Number(revIn.value) || 0);
    const cogs = Math.max(0, Number(cogsIn.value) || 0);
    const opex = Math.max(0, Number(opexIn.value) || 0);
    const da = Math.max(0, Number(daIn.value) || 0);
    const intr = Math.max(0, Number(intIn.value) || 0);
    const tax = Math.max(0, Number(taxIn.value) || 0);

    const gross = rev - cogs;
    const ebitda = gross - opex;
    const ebit = ebitda - da;
    const ebt = ebit - intr;
    const net = ebt - tax;

    kGross.v.textContent = pct(gross, rev);
    kEbitda.v.textContent = fmt(ebitda);
    kEbitdaM.v.textContent = pct(ebitda, rev);
    kNet.v.textContent = fmt(net);
    kNet.v.style.color = net >= 0 ? '#22c55e' : '#ef4444';
    kNetM.v.textContent = pct(net, rev);

    lastRows = [
      ['Total Revenue', fmt(rev), '100.0%'],
      ['Less: COGS', `-${fmt(cogs)}`, pct(cogs, rev)],
      ['Gross Profit', fmt(gross), pct(gross, rev)],
      ['Less: OpEx (excl. D&A)', `-${fmt(opex)}`, pct(opex, rev)],
      ['EBITDA', fmt(ebitda), pct(ebitda, rev)],
      ['Less: D&A', `-${fmt(da)}`, pct(da, rev)],
      ['EBIT (Operating Income)', fmt(ebit), pct(ebit, rev)],
      ['Less: Interest', `-${fmt(intr)}`, pct(intr, rev)],
      ['Less: Taxes', `-${fmt(tax)}`, pct(tax, rev)],
      ['Net Income', fmt(net), pct(net, rev)]
    ];

    const thead = el('thead');
    const htr = el('tr');
    ['Line Item', 'Amount', '% of Revenue'].forEach((h, i) => {
      htr.appendChild(el('th', `padding:8px 10px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${i === 0 ? 'left' : 'right'};color:var(--text-muted,#9aa4b2);font-size:0.8rem;`, h));
    });
    thead.appendChild(htr);
    const tbody = el('tbody');
    lastRows.forEach(([k, v, p], idx) => {
      const bold = k === 'Gross Profit' || k === 'EBITDA' || k === 'Net Income';
      const tr = el('tr', idx % 2 === 0 ? 'background:rgba(255,255,255,0.02);' : '');
      [k, v, p].forEach((cell, i) => {
        tr.appendChild(el('td', `padding:8px 10px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));text-align:${i === 0 ? 'left' : 'right'};font-weight:${bold ? '700' : '400'};`, cell));
      });
      tbody.appendChild(tr);
    });
    table.replaceChildren(thead, tbody);
  }

  [curSel, revIn, cogsIn, opexIn, daIn, intIn, taxIn].forEach((n) => {
    n.addEventListener('input', calc);
    n.addEventListener('change', calc);
  });
  copyBtn.addEventListener('click', () => {
    const txt = ['EBITDA & P&L Summary (Tools Maya)', ...lastRows.map(([k, v, p]) => `${k}: ${v} (${p})`)].join('\n');
    navigator.clipboard.writeText(txt).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy P&L Summary'; }, 1200);
    }).catch(() => {});
  });
  csvBtn.addEventListener('click', () => {
    const csv = ['Line Item,Amount,% of Revenue', ...lastRows.map(([k, v, p]) => `"${k}","${v}","${p}"`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ebitda-pnl-summary.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  calc();
}
