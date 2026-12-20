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
  const priceF = makeField('Selling Price', 'number', 49.99, { min: 0, step: 0.5 });
  const cogsF = makeField('Product Cost (COGS)', 'number', 14.00, { min: 0, step: 0.5 });
  const shipF = makeField('Shipping & Packaging', 'number', 5.50, { min: 0, step: 0.5 });
  const feePctF = makeField('Payment Gateway Fee (%)', 'number', 2.9, { min: 0, step: 0.1 });
  const adCpaF = makeField('Ad Cost per Order (CPA)', 'number', 15.00, { min: 0, step: 0.5 });
  const retPctF = makeField('Return / Refund Rate (%)', 'number', 5, { min: 0, step: 0.5 });
  const ordersF = makeField('Monthly Orders', 'number', 300, { min: 1, step: 10 });

  grid.append(currF.wrap, priceF.wrap, cogsF.wrap, shipF.wrap, feePctF.wrap, adCpaF.wrap, retPctF.wrap, ordersF.wrap);

  const cards = document.createElement('div');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;';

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

  const cNetOrder = makeCard('Net Profit / Order');
  const cMargin = makeCard('Net Profit Margin');
  const cBeRoas = makeCard('Break-Even ROAS');
  const cCurrRoas = makeCard('Current ROAS');
  const cMonthProfit = makeCard('Est. Monthly Net Profit');
  cards.append(cNetOrder.c, cMargin.c, cBeRoas.c, cCurrRoas.c, cMonthProfit.c);

  const statusBox = document.createElement('div');
  statusBox.style.cssText = 'padding:12px 14px;border-radius:10px;font-size:13px;font-weight:600;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy Unit Economics Summary';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(grid, cards, statusBox, copyBtn);
  container.appendChild(root);

  let lastSummary = '';

  const update = () => {
    const code = currF.el.value;
    const sym = (currencies.find(x => x[0] === code) || ['USD', '$'])[1];
    const fmt = (n) => `${sym}${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const price = Math.max(0.01, Number(priceF.el.value) || 0.01);
    const cogs = Math.max(0, Number(cogsF.el.value) || 0);
    const ship = Math.max(0, Number(shipF.el.value) || 0);
    const feePct = Math.max(0, Number(feePctF.el.value) || 0);
    const adCpa = Math.max(0, Number(adCpaF.el.value) || 0);
    const retPct = Math.max(0, Math.min(80, Number(retPctF.el.value) || 0));
    const orders = Math.max(1, Number(ordersF.el.value) || 1);

    const gatewayFee = price * (feePct / 100);
    const refundLoss = price * (retPct / 100);
    const preAdProfit = price - cogs - ship - gatewayFee - refundLoss;
    const netProfit = preAdProfit - adCpa;
    const marginPct = (netProfit / price) * 100;
    const beRoas = preAdProfit > 0 ? price / preAdProfit : Infinity;
    const currRoas = adCpa > 0 ? price / adCpa : Infinity;
    const monthlyProfit = netProfit * orders;

    cNetOrder.v.textContent = fmt(netProfit);
    cMargin.v.textContent = `${marginPct.toFixed(1)}%`;
    cBeRoas.v.textContent = Number.isFinite(beRoas) ? `${beRoas.toFixed(2)}x` : 'N/A';
    cCurrRoas.v.textContent = Number.isFinite(currRoas) ? `${currRoas.toFixed(2)}x` : '∞';
    cMonthProfit.v.textContent = fmt(monthlyProfit);

    if (netProfit > 0) {
      statusBox.style.background = 'rgba(16,185,129,.14)';
      statusBox.style.color = '#047857';
      statusBox.textContent = `Profitable: you keep ${fmt(netProfit)} per order (${marginPct.toFixed(1)}% margin). Keep ROAS above ${Number.isFinite(beRoas) ? beRoas.toFixed(2) : 'N/A'}x to stay profitable.`;
    } else {
      statusBox.style.background = 'rgba(239,68,68,.14)';
      statusBox.style.color = '#b91c1c';
      statusBox.textContent = `Losing ${fmt(Math.abs(netProfit))} per order. Lower CPA below ${fmt(Math.max(0, preAdProfit))} or raise selling price.`;
    }

    lastSummary = [
      `E-Commerce Unit Economics (${code})`,
      `Selling Price: ${fmt(price)} | COGS: ${fmt(cogs)} | Shipping: ${fmt(ship)}`,
      `Gateway (${feePct}%): ${fmt(gatewayFee)} | Returns (${retPct}%): ${fmt(refundLoss)}`,
      `Ad CPA: ${fmt(adCpa)} | Net Profit/Order: ${fmt(netProfit)} (${marginPct.toFixed(1)}%)`,
      `Break-Even ROAS: ${Number.isFinite(beRoas) ? beRoas.toFixed(2) + 'x' : 'N/A'} | Est. Monthly Profit (${orders} orders): ${fmt(monthlyProfit)}`
    ].join('\n');
  };

  for (const f of [currF, priceF, cogsF, shipF, feePctF, adCpaF, retPctF, ordersF]) {
    f.el.addEventListener('input', update);
    f.el.addEventListener('change', update);
  }

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Unit Economics Summary'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
