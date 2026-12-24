const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($) - United States' },
  { code: 'EUR', symbol: '€', label: 'EUR (€) - Eurozone' },
  { code: 'GBP', symbol: '£', label: 'GBP (£) - United Kingdom' },
  { code: 'INR', symbol: '₹', label: 'INR (₹) - India' },
  { code: 'CAD', symbol: 'C$', label: 'CAD (C$) - Canada' },
  { code: 'AUD', symbol: 'A$', label: 'AUD (A$) - Australia' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥) - Japan' },
  { code: 'AED', symbol: 'د.إ ', label: 'AED (د.إ) - UAE' },
  { code: 'SGD', symbol: 'S$', label: 'SGD (S$) - Singapore' },
  { code: 'CHF', symbol: 'CHF ', label: 'CHF - Switzerland' },
  { code: 'CNY', symbol: '¥', label: 'CNY (¥) - China' },
  { code: 'SAR', symbol: '﷼ ', label: 'SAR (﷼) - Saudi Arabia' }
];

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}
function clampNum(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}
function fmtDate(d) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
function addDays(date, days) {
  const d = new Date(date.getTime());
  d.setDate(d.getDate() + Math.round(days));
  return d;
}

export function mount(container) {
  container.innerHTML = '';
  const root = el('div', 'max-width:980px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const card = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';
  const btnCss = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.16));background:var(--surface-2,#1b2230);color:var(--text,#f3f4f6);font-size:0.88rem;font-weight:700;cursor:pointer;';
  const primaryBtnCss = 'padding:10px 16px;border-radius:10px;border:1px solid rgba(99,102,241,0.5);background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-size:0.9rem;font-weight:800;cursor:pointer;';

  const header = el('div', card);
  header.append(
    el('div', 'font-size:1.1rem;font-weight:800;margin-bottom:6px;', 'Amazon FBA Restock & Reorder Point Planner'),
    el('p', 'margin:0;color:var(--text-muted,#9aa4b2);font-size:0.88rem;line-height:1.6;', 'Know exactly when to reorder before you stock out. Enter your daily sales, lead time, safety stock, and current inventory to get reorder point, stockout date, and a smart restock quantity. Runs 100% in your browser.')
  );

  // Progress
  const progressCard = el('div', card + 'display:grid;gap:8px;');
  const progressTop = el('div', 'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;');
  progressTop.append(el('div', 'font-size:0.86rem;font-weight:700;', 'Planning Progress'), el('div', 'font-size:0.76rem;color:var(--text-muted,#9aa4b2);', 'Live restock analysis'));
  const progressTrack = el('div', 'width:100%;height:12px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:999px;overflow:hidden;');
  const progressFill = el('div', 'height:100%;width:0%;background:linear-gradient(90deg,#22c55e,#6366f1);border-radius:999px;transition:width .25s ease;');
  progressTrack.appendChild(progressFill);
  const progressText = el('div', 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);', '0% — Enter your numbers and click Calculate Plan.');
  progressCard.append(progressTop, progressTrack, progressText);

  // Inputs
  const formCard = el('div', card + 'display:grid;gap:14px;');
  formCard.appendChild(el('div', 'font-size:0.96rem;font-weight:700;', 'Inventory & sales inputs'));
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;');
  function mkField(lbl, control, hint) {
    const wrap = el('div');
    wrap.appendChild(el('label', labelCss, lbl));
    wrap.appendChild(control);
    if (hint) wrap.appendChild(el('div', 'margin-top:4px;font-size:0.72rem;color:var(--text-muted,#9aa4b2);line-height:1.4;', hint));
    return wrap;
  }
  function mkInput(type, value, min, max, step) {
    const i = el('input', inputCss);
    i.type = type;
    if (value !== undefined) i.value = String(value);
    if (min !== undefined) i.min = String(min);
    if (max !== undefined) i.max = String(max);
    if (step !== undefined) i.step = String(step);
    return i;
  }
  const dailySales = mkInput('number', 12, 0, 1000000, '0.1');
  const leadTime = mkInput('number', 25, 0, 3650, '1');
  const safetyDays = mkInput('number', 7, 0, 3650, '1');
  const prepDays = mkInput('number', 3, 0, 3650, '1');
  const currentStock = mkInput('number', 180, 0, 100000000, '1');
  const inbound = mkInput('number', 100, 0, 100000000, '1');
  const targetCover = mkInput('number', 45, 1, 3650, '1');
  const moq = mkInput('number', 0, 0, 100000000, '1');
  const casePack = mkInput('number', 1, 1, 100000000, '1');
  const costPerUnit = mkInput('number', 8, 0, 100000000, '0.01');
  const curSel = el('select', inputCss);
  CURRENCIES.forEach((c) => { const o = el('option', '', c.label); o.value = c.code; curSel.appendChild(o); });
  curSel.value = 'USD';

  grid.append(
    mkField('Average daily sales (units/day)', dailySales, 'Average units sold per day.'),
    mkField('Supplier lead time (days)', leadTime, 'Days from order to inventory ready.'),
    mkField('Safety stock (days)', safetyDays, 'Buffer for delays or demand spikes.'),
    mkField('Prep/processing time (days)', prepDays, 'Labeling, packing, check-in time.'),
    mkField('Current available inventory (units)', currentStock, 'Units available now (sellable).'),
    mkField('Inbound / in-transit units', inbound, 'Units already ordered and on the way.'),
    mkField('Target days of cover', targetCover, 'How many days of stock you want after restock.'),
    mkField('MOQ (minimum order quantity)', moq, 'Optional. 0 means no MOQ.'),
    mkField('Case pack size (rounding)', casePack, 'Round reorder qty up to full case packs.'),
    mkField('Cost per unit (optional)', costPerUnit, 'Used to estimate reorder cost.'),
    mkField('Currency', curSel, 'For reorder cost estimate.')
  );
  formCard.appendChild(grid);

  const actions = el('div', 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn = el('button', primaryBtnCss, 'Calculate Plan'); calcBtn.type = 'button';
  const resetBtn = el('button', btnCss, 'Reset'); resetBtn.type = 'button';
  const copyBtn = el('button', btnCss, 'Copy Summary'); copyBtn.type = 'button';
  const csvBtn = el('button', btnCss, 'Download CSV'); csvBtn.type = 'button';
  const statusMsg = el('div', 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;flex:1 1 220px;', '');
  actions.append(calcBtn, resetBtn, copyBtn, csvBtn, statusMsg);
  formCard.appendChild(actions);

  // Results
  const resultsCard = el('div', card + 'display:grid;gap:12px;');
  resultsCard.appendChild(el('div', 'font-size:0.96rem;font-weight:700;', 'Restock plan'));
  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;');
  function mkKpi(label) {
    const box = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));min-width:0;');
    const t = el('div', 'font-size:0.74rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;line-height:1.35;', label);
    const v = el('div', 'font-size:1.2rem;font-weight:800;word-break:break-word;', '—');
    box.append(t, v); return { box, v };
  }
  const kDaysLeft = mkKpi('Days of stock left');
  const kStockout = mkKpi('Estimated stockout date');
  const kReorderPoint = mkKpi('Reorder point (units)');
  const kReorderQty = mkKpi('Recommended reorder qty');
  const kWhen = mkKpi('Reorder now?');
  const kOrderDate = mkKpi('Suggested order date');
  const kCost = mkKpi('Estimated reorder cost');
  const kCoverAfter = mkKpi('Days of cover after restock');
  kpiGrid.append(kDaysLeft.box, kStockout.box, kReorderPoint.box, kReorderQty.box, kWhen.box, kOrderDate.box, kCost.box, kCoverAfter.box);
  resultsCard.appendChild(kpiGrid);

  const verdict = el('div', 'padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;line-height:1.6;', 'Enter your numbers to see your reorder plan.');
  resultsCard.appendChild(verdict);

  // Table
  const tableCard = el('div', card + 'display:grid;gap:10px;');
  tableCard.appendChild(el('div', 'font-size:0.96rem;font-weight:700;', '30/60/90-day inventory outlook'));
  const tableWrap = el('div', 'width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;');
  const table = el('table', 'width:100%;min-width:520px;border-collapse:collapse;font-size:0.86rem;');
  const thead = el('thead'); const headRow = el('tr');
  ['Checkpoint', 'Days from today', 'Expected units sold', 'Projected available stock', 'Status'].forEach((h) => {
    headRow.appendChild(el('th', 'text-align:left;padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.14));color:var(--text-muted,#9aa4b2);font-weight:700;white-space:nowrap;', h));
  });
  thead.appendChild(headRow); const tbody = el('tbody');
  table.append(thead, tbody); tableWrap.appendChild(table);
  tableCard.append(tableWrap, el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);', 'Projection assumes your average daily sales stays steady and inbound units arrive after lead time + prep time.'));

  root.append(header, progressCard, formCard, resultsCard, tableCard);
  container.appendChild(root);

  function money(n) {
    const cur = CURRENCIES.find((c) => c.code === curSel.value) || CURRENCIES[0];
    const abs = Math.abs(Number(n) || 0);
    const digits = cur.code === 'JPY' ? 0 : 2;
    const formatted = abs.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    const sign = (Number(n) || 0) < 0 ? '-' : '';
    return sign + cur.symbol + formatted;
  }
  function setProgress(pct, msg) {
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    progressFill.style.width = p + '%';
    progressText.textContent = p + '% — ' + msg;
  }
  function animateProgressTo(target, msg, doneMsg, cb) {
    const t0 = performance.now();
    function step(now) {
      const t = Math.min(1, (now - t0) / 500);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(target * eased, msg);
      if (t < 1) requestAnimationFrame(step);
      else { setProgress(target, doneMsg || msg); if (cb) cb(); }
    }
    requestAnimationFrame(step);
  }

  function readValues() {
    return {
      dailySales: clampNum(dailySales.value, 0, 1000000),
      leadTime: clampNum(leadTime.value, 0, 3650),
      safetyDays: clampNum(safetyDays.value, 0, 3650),
      prepDays: clampNum(prepDays.value, 0, 3650),
      currentStock: Math.max(0, Math.round(clampNum(currentStock.value, 0, 100000000))),
      inbound: Math.max(0, Math.round(clampNum(inbound.value, 0, 100000000))),
      targetCover: clampNum(targetCover.value, 1, 3650),
      moq: Math.max(0, Math.round(clampNum(moq.value, 0, 100000000))),
      casePack: Math.max(1, Math.round(clampNum(casePack.value, 1, 100000000))),
      costPerUnit: clampNum(costPerUnit.value, 0, 100000000)
    };
  }

  function compute(v) {
    const today = new Date();
    const leadTotal = v.leadTime + v.prepDays;
    const demandDuringLead = v.dailySales * leadTotal;
    const safetyStockUnits = v.dailySales * v.safetyDays;
    const reorderPoint = Math.ceil(demandDuringLead + safetyStockUnits);
    const totalAvailableNow = v.currentStock + v.inbound; // simplified
    const daysLeft = v.dailySales > 0 ? (v.currentStock / v.dailySales) : Infinity;
    const daysLeftWithInbound = v.dailySales > 0 ? (totalAvailableNow / v.dailySales) : Infinity;
    const stockoutDate = Number.isFinite(daysLeft) ? addDays(today, daysLeft) : null;
    const stockoutDateWithInbound = Number.isFinite(daysLeftWithInbound) ? addDays(today, daysLeftWithInbound) : null;

    const targetUnits = Math.ceil(v.dailySales * v.targetCover);
    let reorderQty = Math.max(0, targetUnits + reorderPoint - totalAvailableNow);
    // if already below reorder point, ensure we at least cover lead+safety gap
    const minNeeded = Math.max(0, reorderPoint - totalAvailableNow);
    if (reorderQty < minNeeded) reorderQty = minNeeded;
    if (reorderQty > 0 && v.moq > 0 && reorderQty < v.moq) reorderQty = v.moq;
    if (reorderQty > 0 && v.casePack > 1) reorderQty = Math.ceil(reorderQty / v.casePack) * v.casePack;

    const reorderNow = v.currentStock <= reorderPoint;
    const daysUntilReorder = v.dailySales > 0 ? ((v.currentStock - reorderPoint) / v.dailySales) : Infinity;
    const suggestedOrderDate = reorderNow ? today : (Number.isFinite(daysUntilReorder) ? addDays(today, Math.floor(daysUntilReorder)) : null);
    const reorderCost = reorderQty * v.costPerUnit;
    const coverAfter = v.dailySales > 0 ? ((totalAvailableNow + reorderQty) / v.dailySales) : Infinity;

    return { today, leadTotal, demandDuringLead, safetyStockUnits, reorderPoint, totalAvailableNow, daysLeft, daysLeftWithInbound, stockoutDate, stockoutDateWithInbound, reorderQty, reorderNow, daysUntilReorder, suggestedOrderDate, reorderCost, coverAfter, targetUnits };
  }
  function render() {
    const v = readValues();
    const r = compute(v);

    kDaysLeft.v.textContent = Number.isFinite(r.daysLeft) ? r.daysLeft.toFixed(1) + ' days' : 'No sales';
    kDaysLeft.v.style.color = !Number.isFinite(r.daysLeft) ? 'var(--text,#f3f4f6)' : (r.daysLeft <= (v.leadTime + v.prepDays + v.safetyDays) ? '#ef4444' : '#22c55e');

    kStockout.v.textContent = r.stockoutDate ? fmtDate(r.stockoutDate) : 'No stockout (no sales)';
    kStockout.v.style.color = r.stockoutDate && r.daysLeft <= (v.leadTime + v.prepDays) ? '#ef4444' : 'var(--text,#f3f4f6)';

    kReorderPoint.v.textContent = r.reorderPoint.toLocaleString('en-US') + ' units';
    kReorderPoint.v.style.color = '#60a5fa';

    kReorderQty.v.textContent = r.reorderQty.toLocaleString('en-US') + ' units';
    kReorderQty.v.style.color = r.reorderQty > 0 ? '#f59e0b' : '#22c55e';

    kWhen.v.textContent = r.reorderNow ? 'YES — reorder now' : (Number.isFinite(r.daysUntilReorder) ? 'Not yet' : 'No sales data');
    kWhen.v.style.color = r.reorderNow ? '#ef4444' : '#22c55e';

    kOrderDate.v.textContent = r.suggestedOrderDate ? fmtDate(r.suggestedOrderDate) : '—';
    kOrderDate.v.style.color = 'var(--text,#f3f4f6)';

    kCost.v.textContent = money(r.reorderCost);
    kCost.v.style.color = 'var(--text,#f3f4f6)';

    kCoverAfter.v.textContent = Number.isFinite(r.coverAfter) ? r.coverAfter.toFixed(1) + ' days' : 'No sales';
    kCoverAfter.v.style.color = '#22c55e';

    const parts = [];
    if (v.dailySales <= 0) {
      parts.push('Enter an average daily sales value greater than 0 to calculate stockout and reorder timing.');
    } else if (r.reorderNow) {
      parts.push('⚠️ Reorder now. Your current stock (' + v.currentStock.toLocaleString('en-US') + ' units) is at or below the reorder point (' + r.reorderPoint.toLocaleString('en-US') + ' units).');
    } else {
      parts.push('✅ You are above the reorder point. Based on current pace, plan to reorder around ' + fmtDate(r.suggestedOrderDate) + '.');
    }
    if (v.dailySales > 0) {
      parts.push('Lead time + prep is ' + r.leadTotal.toFixed(0) + ' days, so you need about ' + Math.ceil(r.demandDuringLead).toLocaleString('en-US') + ' units to cover that period plus ' + Math.ceil(r.safetyStockUnits).toLocaleString('en-US') + ' safety units.');
      parts.push('Recommended reorder quantity is ' + r.reorderQty.toLocaleString('en-US') + ' units' + (r.reorderQty > 0 ? ' (estimated cost ' + money(r.reorderCost) + ').' : '.'));
      if (r.stockoutDate) parts.push('Current stock alone may run out around ' + fmtDate(r.stockoutDate) + '.');
    }
    verdict.textContent = parts.join(' ');
    verdict.style.background = r.reorderNow ? 'rgba(239,68,68,0.10)' : 'rgba(34,197,94,0.10)';
    verdict.style.border = r.reorderNow ? '1px solid rgba(239,68,68,0.35)' : '1px solid rgba(34,197,94,0.35)';

    // table
    tbody.textContent = '';
    const checkpoints = [0, 7, 14, 30, 60, 90];
    checkpoints.forEach((days) => {
      const sold = v.dailySales * days;
      let projected = v.currentStock - sold;
      // add inbound if it arrives by then
      if (days >= r.leadTotal && v.inbound > 0) projected += v.inbound;
      const status = projected <= 0 ? 'Stockout risk' : (projected <= r.reorderPoint ? 'Below reorder point' : 'Healthy');
      const tr = el('tr');
      const cells = [days === 0 ? 'Today' : 'Day ' + days, String(days), Math.round(sold).toLocaleString('en-US'), Math.round(projected).toLocaleString('en-US'), status];
      cells.forEach((txt, idx) => {
        const td = el('td', 'padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));white-space:nowrap;' + (idx === 4 ? (status === 'Healthy' ? 'color:#22c55e;font-weight:700;' : 'color:#ef4444;font-weight:700;') : ''));
        td.textContent = txt; tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    return { v, r };
  }

  function buildSummary(result) {
    const { v, r } = result;
    const cur = (CURRENCIES.find((c) => c.code === curSel.value) || CURRENCIES[0]).code;
    return [
      'Amazon FBA Restock & Reorder Point Planner — ToolsMaya',
      'Currency: ' + cur,
      'Average daily sales: ' + v.dailySales,
      'Lead time (days): ' + v.leadTime,
      'Prep time (days): ' + v.prepDays,
      'Safety stock (days): ' + v.safetyDays,
      'Current stock: ' + v.currentStock,
      'Inbound units: ' + v.inbound,
      'Target days of cover: ' + v.targetCover,
      'MOQ: ' + v.moq,
      'Case pack: ' + v.casePack,
      'Cost per unit: ' + money(v.costPerUnit),
      '--- Plan ---',
      'Days of stock left: ' + (Number.isFinite(r.daysLeft) ? r.daysLeft.toFixed(1) : 'N/A'),
      'Estimated stockout date: ' + (r.stockoutDate ? fmtDate(r.stockoutDate) : 'N/A'),
      'Reorder point: ' + r.reorderPoint + ' units',
      'Recommended reorder qty: ' + r.reorderQty + ' units',
      'Reorder now: ' + (r.reorderNow ? 'YES' : 'NO'),
      'Suggested order date: ' + (r.suggestedOrderDate ? fmtDate(r.suggestedOrderDate) : 'N/A'),
      'Estimated reorder cost: ' + money(r.reorderCost),
      'Days of cover after restock: ' + (Number.isFinite(r.coverAfter) ? r.coverAfter.toFixed(1) : 'N/A'),
      'https://toolsmaya.com/?tool=amazon-fba-restock-reorder-planner'
    ].join('\n');
  }

  function downloadCsv(result) {
    const { v, r } = result;
    const cur = (CURRENCIES.find((c) => c.code === curSel.value) || CURRENCIES[0]).code;
    const rows = [
      ['Metric','Value'],
      ['Currency',cur],
      ['Average daily sales',v.dailySales],
      ['Lead time days',v.leadTime],
      ['Prep time days',v.prepDays],
      ['Safety stock days',v.safetyDays],
      ['Current stock',v.currentStock],
      ['Inbound units',v.inbound],
      ['Target days of cover',v.targetCover],
      ['MOQ',v.moq],
      ['Case pack',v.casePack],
      ['Cost per unit',v.costPerUnit],
      ['Reorder point units',r.reorderPoint],
      ['Recommended reorder qty',r.reorderQty],
      ['Reorder now',r.reorderNow ? 'YES' : 'NO'],
      ['Days of stock left',Number.isFinite(r.daysLeft)?r.daysLeft.toFixed(2):'N/A'],
      ['Stockout date',r.stockoutDate?fmtDate(r.stockoutDate):'N/A'],
      ['Suggested order date',r.suggestedOrderDate?fmtDate(r.suggestedOrderDate):'N/A'],
      ['Estimated reorder cost',r.reorderCost.toFixed(2)],
      ['Days of cover after restock',Number.isFinite(r.coverAfter)?r.coverAfter.toFixed(2):'N/A']
    ];
    const csv = rows.map((row) => row.map((cell) => '"' + String(cell).replace(/"/g,'""') + '"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'amazon-fba-restock-reorder-planner.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  let lastResult = null;
  function doCalculate(withAnimation) {
    const run = () => {
      lastResult = render();
      setProgress(100, 'Plan ready. Your reorder point and restock quantity are calculated.');
      statusMsg.textContent = 'Plan calculated successfully.';
      statusMsg.style.color = '#22c55e';
    };
    if (withAnimation) {
      statusMsg.textContent = 'Calculating plan...';
      statusMsg.style.color = 'var(--text-muted,#9aa4b2)';
      animateProgressTo(100, 'Calculating reorder point, stockout date, and restock quantity...', 'Plan ready. Your reorder point and restock quantity are calculated.', run);
    } else {
      run();
    }
  }

  calcBtn.addEventListener('click', () => doCalculate(true));
  resetBtn.addEventListener('click', () => {
    dailySales.value = '12'; leadTime.value = '25'; safetyDays.value = '7'; prepDays.value = '3';
    currentStock.value = '180'; inbound.value = '100'; targetCover.value = '45'; moq.value = '0'; casePack.value = '1';
    costPerUnit.value = '8'; curSel.value = 'USD';
    statusMsg.textContent = 'Inputs reset to defaults.'; statusMsg.style.color = 'var(--text-muted,#9aa4b2)';
    doCalculate(true);
  });
  copyBtn.addEventListener('click', async () => {
    if (!lastResult) lastResult = render();
    const text = buildSummary(lastResult);
    try { await navigator.clipboard.writeText(text); statusMsg.textContent = 'Summary copied to clipboard.'; statusMsg.style.color = '#22c55e'; }
    catch (e) { const ta = document.createElement('textarea'); ta.value = text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); statusMsg.textContent = 'Summary copied to clipboard.'; statusMsg.style.color = '#22c55e'; }
  });
  csvBtn.addEventListener('click', () => {
    if (!lastResult) lastResult = render();
    statusMsg.textContent = 'Preparing CSV...'; statusMsg.style.color = 'var(--text-muted,#9aa4b2)';
    animateProgressTo(100, 'Generating CSV export...', 'CSV ready. Download started.', () => { downloadCsv(lastResult); statusMsg.textContent = 'CSV downloaded.'; statusMsg.style.color = '#22c55e'; });
  });

  const inputs = [dailySales, leadTime, safetyDays, prepDays, currentStock, inbound, targetCover, moq, casePack, costPerUnit, curSel];
  inputs.forEach((inp) => {
    inp.addEventListener('input', () => {
      const filled = [dailySales, leadTime, currentStock].filter((x) => String(x.value).trim() !== '').length;
      const pct = Math.min(99, Math.round((filled / 3) * 100));
      setProgress(pct, pct >= 99 ? 'Ready to calculate. Click Calculate Plan for full breakdown.' : 'Filling inputs (' + pct + '% ready).');
      lastResult = render();
      statusMsg.textContent = 'Live preview updated.'; statusMsg.style.color = 'var(--text-muted,#9aa4b2)';
    });
    inp.addEventListener('change', () => { lastResult = render(); });
  });

  setProgress(10, 'Loading default FBA example...');
  lastResult = render();
  setProgress(100, 'Ready. Default example loaded — adjust numbers and calculate.');
  statusMsg.textContent = 'Default example loaded.'; statusMsg.style.color = 'var(--text-muted,#9aa4b2)';
}
