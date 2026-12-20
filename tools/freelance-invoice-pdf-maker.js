export function mount(container) {
  const CURRENCIES = [
    { code: 'USD', symbol: '$' },
    { code: 'EUR', symbol: '€' },
    { code: 'GBP', symbol: '£' },
    { code: 'INR', symbol: '₹' },
    { code: 'CAD', symbol: 'CA$' },
    { code: 'AUD', symbol: 'A$' },
    { code: 'JPY', symbol: '¥' },
    { code: 'AED', symbol: 'AED ' },
    { code: 'SGD', symbol: 'S$' },
    { code: 'CHF', symbol: 'CHF ' },
    { code: 'BRL', symbol: 'R$' },
    { code: 'MXN', symbol: 'MX$' },
  ];

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const currencySel = document.createElement('select');
  currencySel.style.cssText = inputStyle;
  CURRENCIES.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.code;
    opt.textContent = `${c.code} (${c.symbol.trim()})`;
    currencySel.appendChild(opt);
  });

  function makeInp(type, val) {
    const inp = document.createElement('input');
    inp.type = type;
    inp.value = String(val);
    inp.style.cssText = inputStyle;
    return inp;
  }

  const bizInp = makeInp('text', 'Maya Studio LLC');
  const clientInp = makeInp('text', 'Acme Corp');
  const invNoInp = makeInp('text', 'INV-2026-001');
  const itemInp = makeInp('text', 'Web Design & Development');
  const qtyInp = makeInp('number', 1);
  const priceInp = makeInp('number', 1200);
  const taxInp = makeInp('number', 10);

  inCard.appendChild(makeField('Currency', currencySel));
  inCard.appendChild(makeField('Your Business Name', bizInp));
  inCard.appendChild(makeField('Client Name', clientInp));
  inCard.appendChild(makeField('Invoice #', invNoInp));
  inCard.appendChild(makeField('Service / Item Description', itemInp));
  inCard.appendChild(makeField('Quantity / Hours', qtyInp));
  inCard.appendChild(makeField('Unit Price', priceInp));
  inCard.appendChild(makeField('Tax / GST / VAT (%)', taxInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:14px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;';

  function makeStat(title) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.2rem;font-weight:700;color:#86efac;';
    box.appendChild(t);
    box.appendChild(v);
    return { box, valEl: v };
  }

  const subStat = makeStat('Subtotal');
  const taxStat = makeStat('Tax / GST / VAT');
  const totStat = makeStat('Total Due');

  [subStat, taxStat, totStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';

  const printBtn = document.createElement('button');
  printBtn.type = 'button';
  printBtn.textContent = 'Print / Save PDF';
  printBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Invoice Summary';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';

  actions.appendChild(printBtn);
  actions.appendChild(copyBtn);

  outCard.appendChild(grid);
  outCard.appendChild(actions);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  let lastSummary = '';

  function calculate() {
    const cur = CURRENCIES.find((c) => c.code === currencySel.value) || CURRENCIES[0];
    const qty = Math.max(0, Number(qtyInp.value) || 0);
    const price = Math.max(0, Number(priceInp.value) || 0);
    const taxPct = Math.max(0, Number(taxInp.value) || 0);

    const sub = qty * price;
    const taxAmt = sub * (taxPct / 100);
    const total = sub + taxAmt;

    subStat.valEl.textContent = `${cur.symbol}${sub.toFixed(2)}`;
    taxStat.valEl.textContent = `${cur.symbol}${taxAmt.toFixed(2)}`;
    totStat.valEl.textContent = `${cur.symbol}${total.toFixed(2)}`;

    lastSummary = [
      `INVOICE ${invNoInp.value}`,
      `From: ${bizInp.value} | To: ${clientInp.value}`,
      `Item: ${itemInp.value} (${qty} × ${cur.symbol}${price})`,
      `Subtotal: ${cur.symbol}${sub.toFixed(2)} | Tax (${taxPct}%): ${cur.symbol}${taxAmt.toFixed(2)}`,
      `Total Due: ${cur.symbol}${total.toFixed(2)}`,
    ].join('\n');
  }

  [currencySel, bizInp, clientInp, invNoInp, itemInp, qtyInp, priceInp, taxInp].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  printBtn.addEventListener('click', () => window.print());
  copyBtn.addEventListener('click', () => navigator.clipboard.writeText(lastSummary).catch(() => {}));

  calculate();
}
