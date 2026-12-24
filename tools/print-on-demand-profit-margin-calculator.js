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
  { code: 'SAR', symbol: '﷼ ', label: 'SAR (﷼) - Saudi Arabia' },
  { code: 'BRL', symbol: 'R$', label: 'BRL (R$) - Brazil' },
  { code: 'MXN', symbol: 'MX$', label: 'MXN (MX$) - Mexico' },
  { code: 'ZAR', symbol: 'R ', label: 'ZAR (R) - South Africa' }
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

export function mount(container) {
  container.innerHTML = '';

  const root = el('div', 'max-width:980px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const card = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';
  const btnCss = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.16));background:var(--surface-2,#1b2230);color:var(--text,#f3f4f6);font-size:0.88rem;font-weight:700;cursor:pointer;';
  const primaryBtnCss = 'padding:10px 16px;border-radius:10px;border:1px solid rgba(99,102,241,0.5);background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-size:0.9rem;font-weight:800;cursor:pointer;';

  // Header
  const header = el('div', card);
  header.append(
    el('div', 'font-size:1.1rem;font-weight:800;margin-bottom:6px;', 'Print-on-Demand Profit & Margin Calculator'),
    el('p', 'margin:0;color:var(--text-muted,#9aa4b2);font-size:0.88rem;line-height:1.6;', 'Figure out your real POD profit per sale after product base cost, shipping, platform fees, payment fees, ads, and discounts. Works for t-shirts, mugs, hoodies, and merch across global currencies. Everything runs in your browser.')
  );

  // Progress bar
  const progressCard = el('div', card + 'display:grid;gap:8px;');
  const progressTop = el('div', 'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;');
  progressTop.append(
    el('div', 'font-size:0.86rem;font-weight:700;', 'Calculation Progress'),
    el('div', 'font-size:0.76rem;color:var(--text-muted,#9aa4b2);', 'Live profit analysis')
  );
  const progressTrack = el('div', 'width:100%;height:12px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:999px;overflow:hidden;');
  const progressFill = el('div', 'height:100%;width:0%;background:linear-gradient(90deg,#22c55e,#6366f1);border-radius:999px;transition:width .25s ease;');
  progressTrack.appendChild(progressFill);
  const progressText = el('div', 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);', '0% — Enter your numbers and click Calculate Profit.');
  progressCard.append(progressTop, progressTrack, progressText);

  // Inputs
  const formCard = el('div', card + 'display:grid;gap:14px;');
  formCard.appendChild(el('div', 'font-size:0.96rem;font-weight:700;', 'Your POD numbers'));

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

  const curSel = el('select', inputCss);
  CURRENCIES.forEach((c) => {
    const o = el('option', '', c.label);
    o.value = c.code;
    curSel.appendChild(o);
  });
  curSel.value = 'USD';

  const sellingPrice = mkInput('number', 29.99, 0, 999999, '0.01');
  const baseCost = mkInput('number', 12.50, 0, 999999, '0.01');
  const shipYouPay = mkInput('number', 4.50, 0, 999999, '0.01');
  const shipCustomerPays = mkInput('number', 0, 0, 999999, '0.01');
  const platformFeePct = mkInput('number', 5, 0, 100, '0.1');
  const platformFlat = mkInput('number', 0.30, 0, 999999, '0.01');
  const paymentFeePct = mkInput('number', 2.9, 0, 100, '0.1');
  const paymentFlat = mkInput('number', 0.30, 0, 999999, '0.01');
  const adCost = mkInput('number', 3.00, 0, 999999, '0.01');
  const discountPct = mkInput('number', 0, 0, 99, '0.1');
  const extraCost = mkInput('number', 0, 0, 999999, '0.01');
  const quantity = mkInput('number', 50, 1, 1000000, '1');

  grid.append(
    mkField('Currency', curSel, 'Choose the currency you sell in.'),
    mkField('Selling price (per item)', sellingPrice, 'Your list price before discount.'),
    mkField('Product base cost (per item)', baseCost, 'What your POD provider charges you.'),
    mkField('Shipping cost you pay', shipYouPay, 'Shipping/fulfillment cost paid by you.'),
    mkField('Shipping charged to customer', shipCustomerPays, 'Extra shipping collected from buyer (if any).'),
    mkField('Discount offered (%)', discountPct, 'Coupon or sale discount on selling price.'),
    mkField('Marketplace/platform fee (%)', platformFeePct, 'Etsy, Shopify app, marketplace cut etc.'),
    mkField('Marketplace/platform flat fee', platformFlat, 'Flat fee per order/sale.'),
    mkField('Payment processing fee (%)', paymentFeePct, 'Stripe/PayPal/card processing %.'),
    mkField('Payment processing flat fee', paymentFlat, 'Flat processing fee per transaction.'),
    mkField('Ad/marketing cost per sale', adCost, 'Average ad spend to get one sale.'),
    mkField('Extra cost per item (packaging/branding)', extraCost, 'Optional inserts, labels, etc.'),
    mkField('Quantity for projection', quantity, 'Used for total profit projection table.')
  );
  formCard.appendChild(grid);

  const actions = el('div', 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn = el('button', primaryBtnCss, 'Calculate Profit');
  calcBtn.type = 'button';
  const resetBtn = el('button', btnCss, 'Reset');
  resetBtn.type = 'button';
  const copyBtn = el('button', btnCss, 'Copy Summary');
  copyBtn.type = 'button';
  const csvBtn = el('button', btnCss, 'Download CSV');
  csvBtn.type = 'button';
  const statusMsg = el('div', 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;flex:1 1 220px;', '');
  actions.append(calcBtn, resetBtn, copyBtn, csvBtn, statusMsg);
  formCard.appendChild(actions);

  // KPI results
  const resultsCard = el('div', card + 'display:grid;gap:12px;');
  resultsCard.appendChild(el('div', 'font-size:0.96rem;font-weight:700;', 'Profit results (per item)'));
  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;');
  function mkKpi(label) {
    const box = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));min-width:0;');
    const t = el('div', 'font-size:0.74rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;line-height:1.35;', label);
    const v = el('div', 'font-size:1.2rem;font-weight:800;word-break:break-word;', '—');
    box.append(t, v);
    return { box, v };
  }
  const kRevenue = mkKpi('Customer pays (after discount)');
  const kTotalCost = mkKpi('Total cost per sale');
  const kFees = mkKpi('Total fees per sale');
  const kProfit = mkKpi('Net profit per item');
  const kMargin = mkKpi('Profit margin');
  const kRoi = mkKpi('ROI on cost');
  const kBreakEven = mkKpi('Break-even selling price');
  const kTotalProfit = mkKpi('Total profit (quantity)');
  kpiGrid.append(kRevenue.box, kTotalCost.box, kFees.box, kProfit.box, kMargin.box, kRoi.box, kBreakEven.box, kTotalProfit.box);
  resultsCard.appendChild(kpiGrid);

  const verdict = el('div', 'padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;line-height:1.6;', 'Enter your numbers to see whether this POD product is actually profitable.');
  resultsCard.appendChild(verdict);

  // Projection table
  const tableCard = el('div', card + 'display:grid;gap:10px;');
  tableCard.appendChild(el('div', 'font-size:0.96rem;font-weight:700;', 'Quantity profit projection'));
  const tableWrap = el('div', 'width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;');
  const table = el('table', 'width:100%;min-width:520px;border-collapse:collapse;font-size:0.86rem;');
  const thead = el('thead');
  const headRow = el('tr');
  ['Quantity', 'Revenue', 'Total cost', 'Total fees', 'Net profit', 'Avg margin'].forEach((h) => {
    const th = el('th', 'text-align:left;padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.14));color:var(--text-muted,#9aa4b2);font-weight:700;white-space:nowrap;', h);
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  const tbody = el('tbody');
  table.append(thead, tbody);
  tableWrap.appendChild(table);
  tableCard.append(tableWrap, el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);', 'Tip: Scroll sideways on mobile to see all columns.'));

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
    const start = 0;
    const duration = 500;
    const t0 = performance.now();
    function step(now) {
      const t = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = start + (target - start) * eased;
      setProgress(val, msg);
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        setProgress(target, doneMsg || msg);
        if (cb) cb();
      }
    }
    requestAnimationFrame(step);
  }

  function readValues() {
    return {
      sellingPrice: clampNum(sellingPrice.value, 0, 99999999),
      baseCost: clampNum(baseCost.value, 0, 99999999),
      shipYouPay: clampNum(shipYouPay.value, 0, 99999999),
      shipCustomerPays: clampNum(shipCustomerPays.value, 0, 99999999),
      platformFeePct: clampNum(platformFeePct.value, 0, 100),
      platformFlat: clampNum(platformFlat.value, 0, 99999999),
      paymentFeePct: clampNum(paymentFeePct.value, 0, 100),
      paymentFlat: clampNum(paymentFlat.value, 0, 99999999),
      adCost: clampNum(adCost.value, 0, 99999999),
      discountPct: clampNum(discountPct.value, 0, 99),
      extraCost: clampNum(extraCost.value, 0, 99999999),
      quantity: Math.max(1, Math.round(clampNum(quantity.value, 1, 10000000)))
    };
  }

  function compute(v) {
    const discountedPrice = v.sellingPrice * (1 - v.discountPct / 100);
    const revenue = discountedPrice + v.shipCustomerPays;
    const platformFee = revenue * (v.platformFeePct / 100) + v.platformFlat;
    const paymentFee = revenue * (v.paymentFeePct / 100) + v.paymentFlat;
    const totalFees = platformFee + paymentFee;
    const totalCost = v.baseCost + v.shipYouPay + v.adCost + v.extraCost + totalFees;
    const profit = revenue - totalCost;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
    const costBase = (v.baseCost + v.shipYouPay + v.adCost + v.extraCost);
    const roi = costBase > 0 ? (profit / costBase) * 100 : 0;

    // Break-even selling price (solve for price): 
    // revenue = p*(1-d) + shipCustomerPays
    // totalCost = base+ship+ad+extra + revenue*(platform%+payment%) + platformFlat + paymentFlat
    // profit = revenue - totalCost = 0
    // revenue * (1 - feeRate) = base+ship+ad+extra + platformFlat + paymentFlat
    const feeRate = (v.platformFeePct + v.paymentFeePct) / 100;
    const fixed = v.baseCost + v.shipYouPay + v.adCost + v.extraCost + v.platformFlat + v.paymentFlat;
    const denom = (1 - v.discountPct / 100) * (1 - feeRate);
    let breakEven = 0;
    if (denom > 0) {
      breakEven = (fixed / (1 - feeRate) - v.shipCustomerPays) / (1 - v.discountPct / 100);
      if (!Number.isFinite(breakEven) || breakEven < 0) breakEven = 0;
    } else {
      breakEven = Infinity;
    }

    return { discountedPrice, revenue, platformFee, paymentFee, totalFees, totalCost, profit, margin, roi, breakEven, fixed, feeRate, costBase };
  }

  function renderTable(v, per) {
    tbody.textContent = '';
    const qtys = [];
    const baseQty = v.quantity;
    [1, 10, 50, 100, 500, baseQty].forEach((q) => {
      const n = Math.max(1, Math.round(q));
      if (!qtys.includes(n)) qtys.push(n);
    });
    qtys.sort((a, b) => a - b);
    qtys.forEach((q) => {
      const tr = el('tr');
      const revenue = per.revenue * q;
      const cost = per.totalCost * q;
      const fees = per.totalFees * q;
      const profit = per.profit * q;
      const margin = per.margin;
      const cells = [
        q.toLocaleString('en-US'),
        money(revenue),
        money(cost),
        money(fees),
        money(profit),
        margin.toFixed(2) + '%'
      ];
      cells.forEach((txt, idx) => {
        const td = el('td', 'padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));white-space:nowrap;' + (idx === 4 ? (profit >= 0 ? 'color:#22c55e;font-weight:700;' : 'color:#ef4444;font-weight:700;') : ''));
        td.textContent = txt;
        tr.appendChild(td);
      });
      if (q === baseQty) {
        tr.style.background = 'rgba(99,102,241,0.08)';
      }
      tbody.appendChild(tr);
    });
  }
  function setKpiTone(node, good) {
    node.style.color = good ? '#22c55e' : '#ef4444';
  }

  function render() {
    const v = readValues();
    const per = compute(v);

    kRevenue.v.textContent = money(per.revenue);
    kRevenue.v.style.color = 'var(--text,#f3f4f6)';

    kTotalCost.v.textContent = money(per.totalCost);
    kTotalCost.v.style.color = 'var(--text,#f3f4f6)';

    kFees.v.textContent = money(per.totalFees);
    kFees.v.style.color = '#f59e0b';

    kProfit.v.textContent = money(per.profit);
    setKpiTone(kProfit.v, per.profit >= 0);

    kMargin.v.textContent = (Number.isFinite(per.margin) ? per.margin.toFixed(2) : '0.00') + '%';
    setKpiTone(kMargin.v, per.margin >= 0);

    kRoi.v.textContent = (Number.isFinite(per.roi) ? per.roi.toFixed(2) : '0.00') + '%';
    setKpiTone(kRoi.v, per.roi >= 0);

    kBreakEven.v.textContent = Number.isFinite(per.breakEven) ? money(per.breakEven) : 'Not possible';
    kBreakEven.v.style.color = Number.isFinite(per.breakEven) ? '#60a5fa' : '#ef4444';

    const totalProfit = per.profit * v.quantity;
    kTotalProfit.v.textContent = money(totalProfit);
    setKpiTone(kTotalProfit.v, totalProfit >= 0);

    // Verdict
    verdict.textContent = '';
    const parts = [];
    if (per.profit > 0) {
      parts.push('✅ This POD product is profitable. You make ' + money(per.profit) + ' per sale (' + per.margin.toFixed(2) + '% margin).');
    } else if (per.profit === 0) {
      parts.push('⚖️ This product is exactly at break-even. You are not losing money, but there is no profit buffer.');
    } else {
      parts.push('⚠️ This product is losing money. You lose ' + money(Math.abs(per.profit)) + ' per sale.');
    }
    if (Number.isFinite(per.breakEven)) {
      parts.push('Break-even selling price is about ' + money(per.breakEven) + ' (before customer shipping is added on top).');
    } else {
      parts.push('Break-even is not reachable with current fee/discount settings (fees + discount are too high).');
    }
    parts.push('For ' + v.quantity.toLocaleString('en-US') + ' sale(s), estimated net profit is ' + money(totalProfit) + '.');
    verdict.textContent = parts.join(' ');
    verdict.style.background = per.profit >= 0 ? 'rgba(34,197,94,0.10)' : 'rgba(239,68,68,0.10)';
    verdict.style.border = per.profit >= 0 ? '1px solid rgba(34,197,94,0.35)' : '1px solid rgba(239,68,68,0.35)';

    renderTable(v, per);
    return { v, per, totalProfit };
  }

  function buildSummary(result) {
    const { v, per, totalProfit } = result;
    const cur = (CURRENCIES.find((c) => c.code === curSel.value) || CURRENCIES[0]).code;
    const lines = [
      'Print-on-Demand Profit & Margin Calculator — ToolsMaya',
      'Currency: ' + cur,
      'Selling price: ' + money(v.sellingPrice),
      'Discount: ' + v.discountPct.toFixed(2) + '%',
      'Product base cost: ' + money(v.baseCost),
      'Shipping you pay: ' + money(v.shipYouPay),
      'Shipping charged to customer: ' + money(v.shipCustomerPays),
      'Platform fee: ' + v.platformFeePct.toFixed(2) + '% + ' + money(v.platformFlat),
      'Payment fee: ' + v.paymentFeePct.toFixed(2) + '% + ' + money(v.paymentFlat),
      'Ad cost per sale: ' + money(v.adCost),
      'Extra cost per item: ' + money(v.extraCost),
      '--- Results (per item) ---',
      'Customer pays (after discount): ' + money(per.revenue),
      'Total fees: ' + money(per.totalFees),
      'Total cost: ' + money(per.totalCost),
      'Net profit: ' + money(per.profit),
      'Profit margin: ' + per.margin.toFixed(2) + '%',
      'ROI on cost: ' + per.roi.toFixed(2) + '%',
      'Break-even selling price: ' + (Number.isFinite(per.breakEven) ? money(per.breakEven) : 'Not possible'),
      'Projected total profit (' + v.quantity + ' sales): ' + money(totalProfit),
      'https://toolsmaya.com/?tool=print-on-demand-profit-margin-calculator'
    ];
    return lines.join('\n');
  }

  function downloadCsv(result) {
    const { v, per, totalProfit } = result;
    const cur = (CURRENCIES.find((c) => c.code === curSel.value) || CURRENCIES[0]).code;
    const rows = [
      ['Metric', 'Value'],
      ['Currency', cur],
      ['Selling price', v.sellingPrice],
      ['Discount %', v.discountPct],
      ['Product base cost', v.baseCost],
      ['Shipping you pay', v.shipYouPay],
      ['Shipping charged to customer', v.shipCustomerPays],
      ['Platform fee %', v.platformFeePct],
      ['Platform flat fee', v.platformFlat],
      ['Payment fee %', v.paymentFeePct],
      ['Payment flat fee', v.paymentFlat],
      ['Ad cost per sale', v.adCost],
      ['Extra cost per item', v.extraCost],
      ['Quantity', v.quantity],
      ['Customer pays after discount', per.revenue.toFixed(2)],
      ['Total fees per item', per.totalFees.toFixed(2)],
      ['Total cost per item', per.totalCost.toFixed(2)],
      ['Net profit per item', per.profit.toFixed(2)],
      ['Profit margin %', per.margin.toFixed(2)],
      ['ROI %', per.roi.toFixed(2)],
      ['Break-even selling price', Number.isFinite(per.breakEven) ? per.breakEven.toFixed(2) : 'N/A'],
      ['Total projected profit', totalProfit.toFixed(2)]
    ];
    const csv = rows.map((r) => r.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pod-profit-margin-calculator.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  let lastResult = null;

  function doCalculate(withAnimation) {
    const run = () => {
      lastResult = render();
      setProgress(100, 'Calculation complete. Your POD profit breakdown is ready.');
      statusMsg.textContent = 'Calculated successfully.';
      statusMsg.style.color = '#22c55e';
    };
    if (withAnimation) {
      statusMsg.textContent = 'Calculating...';
      statusMsg.style.color = 'var(--text-muted,#9aa4b2)';
      animateProgressTo(100, 'Calculating profit, fees, margin, and break-even...', 'Calculation complete. Your POD profit breakdown is ready.', run);
    } else {
      run();
    }
  }

  calcBtn.addEventListener('click', () => doCalculate(true));

  resetBtn.addEventListener('click', () => {
    curSel.value = 'USD';
    sellingPrice.value = '29.99';
    baseCost.value = '12.50';
    shipYouPay.value = '4.50';
    shipCustomerPays.value = '0';
    platformFeePct.value = '5';
    platformFlat.value = '0.30';
    paymentFeePct.value = '2.9';
    paymentFlat.value = '0.30';
    adCost.value = '3.00';
    discountPct.value = '0';
    extraCost.value = '0';
    quantity.value = '50';
    statusMsg.textContent = 'Inputs reset to defaults.';
    statusMsg.style.color = 'var(--text-muted,#9aa4b2)';
    doCalculate(true);
  });

  copyBtn.addEventListener('click', async () => {
    if (!lastResult) lastResult = render();
    const text = buildSummary(lastResult);
    try {
      await navigator.clipboard.writeText(text);
      statusMsg.textContent = 'Summary copied to clipboard.';
      statusMsg.style.color = '#22c55e';
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      statusMsg.textContent = 'Summary copied to clipboard.';
      statusMsg.style.color = '#22c55e';
    }
  });

  csvBtn.addEventListener('click', () => {
    if (!lastResult) lastResult = render();
    statusMsg.textContent = 'Preparing CSV...';
    statusMsg.style.color = 'var(--text-muted,#9aa4b2)';
    animateProgressTo(100, 'Generating CSV export...', 'CSV ready. Download started.', () => {
      downloadCsv(lastResult);
      statusMsg.textContent = 'CSV downloaded.';
      statusMsg.style.color = '#22c55e';
    });
  });

  // Live recalc on input (lightweight, no animation spam)
  const inputs = [curSel, sellingPrice, baseCost, shipYouPay, shipCustomerPays, platformFeePct, platformFlat, paymentFeePct, paymentFlat, adCost, discountPct, extraCost, quantity];
  inputs.forEach((inp) => {
    inp.addEventListener('input', () => {
      // update progress based on filled key fields
      const filled = [sellingPrice, baseCost, shipYouPay, platformFeePct, paymentFeePct].filter((x) => String(x.value).trim() !== '').length;
      const pct = Math.min(99, Math.round((filled / 5) * 100));
      setProgress(pct, pct >= 99 ? 'Ready to calculate. Click Calculate Profit for full breakdown.' : 'Filling inputs (' + pct + '% ready).');
      lastResult = render();
      statusMsg.textContent = 'Live preview updated.';
      statusMsg.style.color = 'var(--text-muted,#9aa4b2)';
    });
    inp.addEventListener('change', () => {
      lastResult = render();
    });
  });

  // Initial render
  setProgress(10, 'Loading default POD example...');
  lastResult = render();
  setProgress(100, 'Ready. Default example loaded — adjust numbers and calculate.');
  statusMsg.textContent = 'Default example loaded.';
  statusMsg.style.color = 'var(--text-muted,#9aa4b2)';
}
