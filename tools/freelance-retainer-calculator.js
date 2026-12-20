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
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:12px;');
  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const curSel = el('select', inputCss);
  CURRENCIES.forEach((c) => {
    const o = el('option', '', c.label); o.value = c.code; curSel.appendChild(o);
  });
  const rateIn = el('input', inputCss); rateIn.type = 'number'; rateIn.min = '1'; rateIn.value = '95';
  const hrsMonthIn = el('input', inputCss); hrsMonthIn.type = 'number'; hrsMonthIn.min = '1'; hrsMonthIn.value = '40';
  const discIn = el('input', inputCss); discIn.type = 'number'; discIn.min = '0'; discIn.max = '40'; discIn.value = '10';
  const clientsIn = el('input', inputCss); clientsIn.type = 'number'; clientsIn.min = '1'; clientsIn.max = '20'; clientsIn.value = '3';
  const capHrsIn = el('input', inputCss); capHrsIn.type = 'number'; capHrsIn.min = '10'; capHrsIn.max = '300'; capHrsIn.value = '140';

  grid.append(
    field('Currency', curSel),
    field('Standard Hourly Rate', rateIn),
    field('Hours / Month per Client', hrsMonthIn),
    field('Retainer Discount (%)', discIn),
    field('Number of Retainer Clients', clientsIn),
    field('Your Monthly Billable Capacity (hrs)', capHrsIn)
  );

  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Freelance Retainer & Capacity Calculator'), grid);

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;');
  function kpi(lbl) {
    const b = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const t = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', lbl);
    const v = el('div', 'font-size:1.2rem;font-weight:800;', '-');
    b.append(t, v);
    return { b, v };
  }
  const kRetainer = kpi('Retainer / Client (mo)');
  const kMrr = kpi('Total Monthly Revenue');
  const kArr = kpi('Projected Annual');
  const kEff = kpi('Effective Hourly Rate');
  const kUtil = kpi('Capacity Utilization');
  kpiGrid.append(kRetainer.b, kMrr.b, kArr.b, kEff.b, kUtil.b);

  const noteBox = el('div', 'padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;');
  const copyBtn = el('button', 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:start;', 'Copy Retainer Proposal Numbers');
  copyBtn.type = 'button';

  outCard.append(el('div', 'font-size:1rem;font-weight:700;', 'Retainer Revenue & Workload'), kpiGrid, noteBox, copyBtn);
  wrap.append(inCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side agency & freelancer planner. 12 global currencies supported.'));
  container.replaceChildren(wrap);

  let lastText = '';

  function fmt(num) {
    const c = CURRENCIES.find((x) => x.code === curSel.value) || CURRENCIES[0];
    return `${c.symbol}${Math.round(num).toLocaleString('en-US')}`;
  }

  function calc() {
    const rate = Math.max(0, Number(rateIn.value) || 0);
    const hrs = Math.max(0, Number(hrsMonthIn.value) || 0);
    const disc = Math.max(0, Math.min(40, Number(discIn.value) || 0)) / 100;
    const clients = Math.max(1, Number(clientsIn.value) || 1);
    const cap = Math.max(1, Number(capHrsIn.value) || 140);

    const effRate = rate * (1 - disc);
    const perClient = effRate * hrs;
    const mrr = perClient * clients;
    const annual = mrr * 12;
    const usedHrs = hrs * clients;
    const util = (usedHrs / cap) * 100;
    const spare = cap - usedHrs;

    kRetainer.v.textContent = fmt(perClient);
    kMrr.v.textContent = fmt(mrr);
    kArr.v.textContent = fmt(annual);
    kEff.v.textContent = fmt(effRate) + '/hr';
    kUtil.v.textContent = `${util.toFixed(0)}%`;
    kUtil.v.style.color = util > 100 ? '#ef4444' : util >= 75 ? '#22c55e' : '#f59e0b';

    noteBox.textContent = spare >= 0
      ? `You have ${spare.toFixed(0)} billable hours/month remaining after ${clients} retainer client(s) (${usedHrs}/${cap} hrs booked).`
      : `Overbooked by ${Math.abs(spare).toFixed(0)} hours/month! Reduce scope or raise your retainer rate.`;

    lastText = `Freelance Retainer Summary (Tools Maya)\nPer Client: ${fmt(perClient)}/mo (${hrs} hrs @ ${fmt(effRate)}/hr)\nTotal MRR (${clients} clients): ${fmt(mrr)}/mo\nProjected Annual: ${fmt(annual)}/yr\nCapacity: ${usedHrs}/${cap} hrs (${util.toFixed(0)}%)`;
  }

  [curSel, rateIn, hrsMonthIn, discIn, clientsIn, capHrsIn].forEach((n) => {
    n.addEventListener('input', calc);
    n.addEventListener('change', calc);
  });
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(lastText).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Retainer Proposal Numbers'; }, 1200);
    }).catch(() => {});
  });

  calc();
}
