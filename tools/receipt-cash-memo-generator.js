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
  const inputCss = 'width:100%;box-sizing:border-box;padding:9px 11px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;');
  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const curSel = el('select', inputCss);
  CURRENCIES.forEach((c) => {
    const o = el('option', '', c.label); o.value = c.code; curSel.appendChild(o);
  });
  const bizIn = el('input', inputCss); bizIn.type = 'text'; bizIn.value = 'Maya Studio Store';
  const custIn = el('input', inputCss); custIn.type = 'text'; custIn.value = 'Walk-in Customer';
  const rcptNoIn = el('input', inputCss); rcptNoIn.type = 'text'; rcptNoIn.value = 'RCPT-1024';
  const dateIn = el('input', inputCss); dateIn.type = 'date'; dateIn.value = new Date().toISOString().slice(0, 10);
  const methodSel = el('select', inputCss);
  ['Cash', 'Card / Visa / Mastercard', 'UPI / Bank Transfer', 'PayPal / Stripe'].forEach((m) => {
    const o = el('option', '', m); o.value = m; methodSel.appendChild(o);
  });
  const taxPctIn = el('input', inputCss); taxPctIn.type = 'number'; taxPctIn.min = '0'; taxPctIn.max = '40'; taxPctIn.value = '0';

  grid.append(
    field('Currency', curSel),
    field('Business Name', bizIn),
    field('Received From', custIn),
    field('Receipt #', rcptNoIn),
    field('Date', dateIn),
    field('Payment Method', methodSel),
    field('Tax (%)', taxPctIn)
  );

  const itemsWrap = el('div', 'display:grid;gap:8px;');
  const addBtn = el('button', 'padding:8px 14px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:start;', '+ Add Line Item');
  addBtn.type = 'button';

  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Receipt & Cash Memo Generator'), grid, el('div', 'font-size:0.85rem;font-weight:700;', 'Items'), itemsWrap, addBtn);

  // Preview card
  const prevCard = el('div', cardCss + 'display:grid;gap:12px;');
  const sheet = el('div', 'background:#ffffff;color:#111827;border-radius:10px;padding:22px;display:grid;gap:12px;font-family:monospace;border:1px solid #e5e7eb;');
  const btnRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const printBtn = el('button', 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Print / Save PDF Receipt');
  printBtn.type = 'button';
  const copyBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Copy Receipt Text');
  copyBtn.type = 'button';
  btnRow.append(printBtn, copyBtn);

  prevCard.append(el('div', 'font-size:0.95rem;font-weight:700;', 'Printable Receipt Preview'), sheet, btnRow);
  wrap.append(inCard, prevCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side receipt maker. Zero sign-up, zero watermark.'));
  container.replaceChildren(wrap);

  const items = [
    { desc: 'Design Consultation', qty: 2, price: 75 },
    { desc: 'Logo File Package', qty: 1, price: 120 }
  ];
  let lastText = '';

  function fmt(num) {
    const c = CURRENCIES.find((x) => x.code === curSel.value) || CURRENCIES[0];
    return `${c.symbol}${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function renderPreview() {
    let sub = 0;
    const lines = items.map((it) => {
      const amt = (Number(it.qty) || 0) * (Number(it.price) || 0);
      sub += amt;
      return { desc: it.desc || 'Item', qty: Number(it.qty) || 0, amt };
    });
    const taxPct = Math.max(0, Number(taxPctIn.value) || 0) / 100;
    const tax = sub * taxPct;
    const total = sub + tax;

    sheet.replaceChildren(
      el('div', 'text-align:center;font-size:1.2rem;font-weight:800;', bizIn.value || 'Business Name'),
      el('div', 'text-align:center;font-size:0.8rem;color:#4b5563;', `PAYMENT RECEIPT • #${rcptNoIn.value || '001'}`),
      el('div', 'border-top:1px dashed #9ca3af;padding-top:8px;display:flex;justify-content:space-between;font-size:0.84rem;flex-wrap:wrap;gap:6px;', `Date: ${dateIn.value} | From: ${custIn.value || 'Customer'} | Paid via: ${methodSel.value}`)
    );

    const tbl = el('div', 'display:grid;gap:4px;border-top:1px dashed #9ca3af;border-bottom:1px dashed #9ca3af;padding:8px 0;font-size:0.86rem;');
    lines.forEach((l) => {
      const r = el('div', 'display:flex;justify-content:space-between;gap:8px;');
      r.append(el('span', '', `${l.qty}× ${l.desc}`), el('span', 'font-weight:700;', fmt(l.amt)));
      tbl.appendChild(r);
    });
    sheet.appendChild(tbl);

    const totals = el('div', 'display:grid;gap:4px;font-size:0.9rem;');
    const rSub = el('div', 'display:flex;justify-content:space-between;');
    rSub.append(el('span', '', 'Subtotal'), el('span', '', fmt(sub)));
    totals.appendChild(rSub);
    if (tax > 0) {
      const rTax = el('div', 'display:flex;justify-content:space-between;');
      rTax.append(el('span', '', `Tax (${(taxPct * 100).toFixed(1)}%)`), el('span', '', fmt(tax)));
      totals.appendChild(rTax);
    }
    const rTot = el('div', 'display:flex;justify-content:space-between;font-size:1.1rem;font-weight:800;padding-top:4px;');
    rTot.append(el('span', '', 'TOTAL PAID'), el('span', '', fmt(total)));
    totals.appendChild(rTot);
    sheet.appendChild(totals);
    sheet.appendChild(el('div', 'text-align:center;font-size:0.78rem;color:#6b7280;padding-top:6px;', 'Thank you for your business!'));

    lastText = [
      bizIn.value || 'Business Name',
      `Receipt #${rcptNoIn.value} | Date: ${dateIn.value}`,
      `Received From: ${custIn.value} | Payment: ${methodSel.value}`,
      '---',
      ...lines.map((l) => `${l.qty}x ${l.desc}: ${fmt(l.amt)}`),
      '---',
      `Subtotal: ${fmt(sub)}`,
      tax > 0 ? `Tax: ${fmt(tax)}` : '',
      `TOTAL PAID: ${fmt(total)}`
    ].filter(Boolean).join('\n');
  }

  function renderItems() {
    itemsWrap.replaceChildren();
    items.forEach((it, idx) => {
      const row = el('div', 'display:grid;grid-template-columns:2fr 0.7fr 1fr auto;gap:8px;align-items:center;');
      const dIn = el('input', inputCss); dIn.type = 'text'; dIn.value = it.desc;
      const qIn = el('input', inputCss); qIn.type = 'number'; qIn.min = '1'; qIn.value = String(it.qty);
      const pIn = el('input', inputCss); pIn.type = 'number'; pIn.min = '0'; pIn.step = '0.5'; pIn.value = String(it.price);
      const del = el('button', 'padding:7px 10px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text-muted,#9aa4b2);cursor:pointer;', '✕');
      del.type = 'button';

      dIn.addEventListener('input', () => { it.desc = dIn.value; renderPreview(); });
      qIn.addEventListener('input', () => { it.qty = Number(qIn.value); renderPreview(); });
      pIn.addEventListener('input', () => { it.price = Number(pIn.value); renderPreview(); });
      del.addEventListener('click', () => {
        if (items.length > 1) { items.splice(idx, 1); renderItems(); }
      });
      row.append(dIn, qIn, pIn, del);
      itemsWrap.appendChild(row);
    });
    renderPreview();
  }

  [curSel, bizIn, custIn, rcptNoIn, dateIn, methodSel, taxPctIn].forEach((n) => {
    n.addEventListener('input', renderPreview);
    n.addEventListener('change', renderPreview);
  });
  addBtn.addEventListener('click', () => {
    items.push({ desc: 'New Item', qty: 1, price: 25 });
    renderItems();
  });
  printBtn.addEventListener('click', () => window.print());
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(lastText).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Receipt Text'; }, 1200);
    }).catch(() => {});
  });

  renderItems();
}
