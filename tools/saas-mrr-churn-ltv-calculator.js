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
  const custF = makeField('Active Paying Customers', 'number', 240, { min: 1, step: 1 });
  const arpuF = makeField('ARPU (Monthly Price / User)', 'number', 39, { min: 1, step: 1 });
  const churnF = makeField('Monthly Logo Churn (%)', 'number', 3.5, { min: 0.1, step: 0.1 });
  const gmF = makeField('Gross Margin (%)', 'number', 82, { min: 1, step: 1 });
  const cacF = makeField('Customer Acquisition Cost (CAC)', 'number', 180, { min: 0, step: 5 });

  grid.append(currF.wrap, custF.wrap, arpuF.wrap, churnF.wrap, gmF.wrap, cacF.wrap);

  const cards = document.createElement('div');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:12px;';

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

  const cMrr = makeCard('Monthly Recurring Revenue (MRR)');
  const cArr = makeCard('Annual Run Rate (ARR)');
  const cLtv = makeCard('Customer Lifetime Value (LTV)');
  const cRatio = makeCard('LTV : CAC Ratio');
  const cPayback = makeCard('CAC Payback Period');
  cards.append(cMrr.c, cArr.c, cLtv.c, cRatio.c, cPayback.c);

  const healthBox = document.createElement('div');
  healthBox.style.cssText = 'padding:12px 14px;border-radius:10px;font-size:13px;font-weight:600;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy SaaS Metrics Summary';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(grid, cards, healthBox, copyBtn);
  container.appendChild(root);

  let lastSummary = '';

  const update = () => {
    const code = currF.el.value;
    const sym = (currencies.find(x => x[0] === code) || ['USD', '$'])[1];
    const fmt = (n) => `${sym}${n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

    const cust = Math.max(1, Number(custF.el.value) || 1);
    const arpu = Math.max(0, Number(arpuF.el.value) || 0);
    const churn = Math.max(0.05, Math.min(99, Number(churnF.el.value) || 0.05));
    const gm = Math.max(1, Math.min(100, Number(gmF.el.value) || 1));
    const cac = Math.max(0, Number(cacF.el.value) || 0);

    const mrr = cust * arpu;
    const arr = mrr * 12;
    const ltv = (arpu * (gm / 100)) / (churn / 100);
    const ratio = cac > 0 ? ltv / cac : Infinity;
    const monthlyGm = arpu * (gm / 100);
    const payback = monthlyGm > 0 ? cac / monthlyGm : Infinity;

    cMrr.v.textContent = fmt(mrr);
    cArr.v.textContent = fmt(arr);
    cLtv.v.textContent = fmt(ltv);
    cRatio.v.textContent = Number.isFinite(ratio) ? `${ratio.toFixed(1)}x` : '∞';
    cPayback.v.textContent = Number.isFinite(payback) ? `${payback.toFixed(1)} mo` : 'N/A';

    if (ratio >= 3) {
      healthBox.style.background = 'rgba(16,185,129,.14)';
      healthBox.style.color = '#047857';
      healthBox.textContent = `Healthy SaaS unit economics: LTV:CAC is ${ratio.toFixed(1)}x (target >= 3.0x) with ${payback.toFixed(1)} months CAC payback.`;
    } else {
      healthBox.style.background = 'rgba(245,158,11,.14)';
      healthBox.style.color = '#b45309';
      healthBox.textContent = `Needs optimization: LTV:CAC is ${ratio.toFixed(1)}x (below 3.0x). Reduce ${churn}% churn or lower CAC.`;
    }

    lastSummary = [
      `SaaS Metrics Summary (${code})`,
      `Customers: ${cust} | ARPU: ${fmt(arpu)}/mo | Churn: ${churn}%/mo | Gross Margin: ${gm}%`,
      `MRR: ${fmt(mrr)} | ARR: ${fmt(arr)}`,
      `LTV: ${fmt(ltv)} | CAC: ${fmt(cac)} | LTV:CAC: ${Number.isFinite(ratio) ? ratio.toFixed(1) + 'x' : '∞'} | Payback: ${payback.toFixed(1)} months`
    ].join('\n');
  };

  for (const f of [currF, custF, arpuF, churnF, gmF, cacF]) {
    f.el.addEventListener('input', update);
    f.el.addEventListener('change', update);
  }

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy SaaS Metrics Summary'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
