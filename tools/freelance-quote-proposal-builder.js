/*
 * Freelance Quote & Proposal Builder — 100% client-side, private.
 *
 * Builds a clear project quote with line items, discount, tax and a deposit.
 * Totals update live; the quote can be printed/saved as PDF, copied as text,
 * or exported as CSV. Nothing leaves the browser.
 */

const CURRENCIES = ['USD','EUR','GBP','INR','CAD','AUD','AED','SGD','CHF','JPY','CNY','BRL','ZAR','NGN'];

const card = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const labelStyle = 'display:block;font-size:0.8rem;font-weight:700;margin-top:10px;';
const btn = 'padding:10px 16px;border-radius:10px;border:none;background:var(--primary,#4f46e5);color:#fff;font-size:0.86rem;font-weight:700;cursor:pointer;';
const ghost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.86rem;font-weight:700;cursor:pointer;';
const smallBtn = 'padding:6px 10px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.78rem;font-weight:700;cursor:pointer;';

function h(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (k === 'style') node.style.cssText = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'class') node.className = v;
    else if (k === 'htmlFor') node.htmlFor = v;
    else if (k === 'value') node.value = v;
    else node.setAttribute(k, v);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    node.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
  }
  return node;
}

function money(v, code) {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: code, maximumFractionDigits: 2 }).format(v);
  } catch (e) {
    return code + ' ' + Number(v || 0).toFixed(2);
  }
}

function n(v) {
  const x = parseFloat(v);
  return Number.isFinite(x) ? x : 0;
}

function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

function today() {
  const d = new Date();
  const pad = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function plusDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function escapeCsv(value) {
  return '"' + String(value ?? '').replace(/"/g, '""') + '"';
}

export function mount(container) {
  container.textContent = '';

  const style = h('style', { text: `
    .tm-quote-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;}
    .tm-quote-table{width:100%;border-collapse:collapse;min-width:620px;font-size:0.84rem;}
    .tm-quote-table th,.tm-quote-table td{padding:8px 6px;border-bottom:1px solid var(--border-outer);vertical-align:top;}
    .tm-quote-table th{text-align:left;font-size:0.76rem;color:var(--muted);}
    .tm-quote-row-input{width:100%;padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;font-family:inherit;}
    .tm-quote-total{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px dashed var(--border-outer);font-size:0.88rem;}
    .tm-quote-total strong{font-size:0.95rem;}
    .tm-quote-preview{background:#fff;color:#111827;border:1px solid #e5e7eb;border-radius:14px;padding:22px;}
    .tm-quote-preview h2,.tm-quote-preview h3,.tm-quote-preview p{color:#111827;}
    .tm-quote-preview .muted{color:#6b7280;}
    .tm-quote-preview table{width:100%;border-collapse:collapse;font-size:0.86rem;}
    .tm-quote-preview th,.tm-quote-preview td{padding:8px 6px;border-bottom:1px solid #e5e7eb;text-align:left;vertical-align:top;}
    .tm-quote-preview .right{text-align:right;}
    @media print{
      body *{visibility:hidden !important;}
      .tm-print-area,.tm-print-area *{visibility:visible !important;}
      .tm-print-area{position:absolute;left:0;top:0;width:100%;margin:0;padding:0;border:none !important;box-shadow:none !important;}
      .tm-no-print{display:none !important;}
    }
  ` });

  const currency = h('select', { id: 'q-currency', style: inputStyle },
    ...CURRENCIES.map(c => h('option', { value: c, text: c, selected: c === 'USD' ? 'selected' : null }))
  );
  const mode = h('select', { id: 'q-mode', style: inputStyle },
    h('option', { value: 'fixed', text: 'Fixed-price line items', selected: 'selected' }),
    h('option', { value: 'hourly', text: 'Hourly line items' })
  );

  function field(id, label, type, value, attrs = {}) {
    const input = h('input', { id, type, value, style: inputStyle, ...attrs });
    return { wrap: h('div', {}, h('label', { style: labelStyle, htmlFor: id, text: label }), input), input };
  }
  function area(id, label, value, rows = 4) {
    const input = h('textarea', { id, rows: String(rows), style: inputStyle + 'resize:vertical;' }, value);
    return { wrap: h('div', {}, h('label', { style: labelStyle, htmlFor: id, text: label }), input), input };
  }

  const fromName = field('q-from-name', 'Your name / business', 'text', 'Your Studio');
  const fromEmail = field('q-from-email', 'Your email (optional)', 'email', '');
  const clientName = field('q-client-name', 'Client name', 'text', 'Acme Co.');
  const clientEmail = field('q-client-email', 'Client email (optional)', 'email', '');
  const project = field('q-project', 'Project / service', 'text', 'Website redesign');
  const quoteNo = field('q-number', 'Quote number', 'text', 'Q-001');
  const issueDate = field('q-issue', 'Issue date', 'date', today());
  const validUntil = field('q-valid', 'Valid until', 'date', plusDays(14));
  const discount = field('q-discount', 'Discount (%)', 'number', '0', { min: '0', max: '100', step: 'any' });
  const tax = field('q-tax', 'Tax (%)', 'number', '0', { min: '0', step: 'any' });
  const deposit = field('q-deposit', 'Deposit requested (%)', 'number', '30', { min: '0', max: '100', step: 'any' });
  const notes = area('q-notes', 'Notes / terms', 'This quote covers the scope listed above. Work begins after written approval and the deposit is received. Additional requests can be quoted separately.', 4);

  const itemsBody = h('tbody');
  const totalsBox = h('div', { style: 'margin-top:12px;' });
  const preview = h('div', { class: 'tm-quote-preview tm-print-area', id: 'q-preview' });
  const progressBar = h('div', { id: 'q-progress', style: 'height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .12s linear;' });
  const progressLabel = h('span', { id: 'q-progress-label', style: 'font-size:0.82rem;color:var(--muted);font-weight:700;', text: 'Ready' });

  function setProgress(pct, label) {
    progressBar.style.width = clamp(pct, 0, 100) + '%';
    progressLabel.textContent = label;
  }

  function makeRow(desc = '', qty = '1', rate = '0') {
    const tr = h('tr');
    const descIn = h('input', { type: 'text', value: desc, class: 'tm-quote-row-input', placeholder: 'Design homepage' });
    const qtyIn = h('input', { type: 'number', min: '0', step: 'any', value: qty, class: 'tm-quote-row-input', style: 'width:100%;padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;max-width:110px;' });
    const rateIn = h('input', { type: 'number', min: '0', step: 'any', value: rate, class: 'tm-quote-row-input', style: 'width:100%;padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;max-width:130px;' });
    const amountCell = h('td', { style: 'text-align:right;font-weight:700;white-space:nowrap;', text: money(0, currency.value) });
    const remove = h('button', { type: 'button', style: smallBtn, text: 'Remove' });
    remove.addEventListener('click', () => { tr.remove(); if (!itemsBody.querySelector('tr')) addRow('', '1', '0'); update(); });
    [descIn, qtyIn, rateIn].forEach(el => {
      el.addEventListener('input', update);
      el.addEventListener('change', update);
    });
    tr._refs = { descIn, qtyIn, rateIn, amountCell };
    tr.append(
      h('td', {}, descIn),
      h('td', {}, qtyIn),
      h('td', {}, rateIn),
      amountCell,
      h('td', { class: 'tm-no-print' }, remove)
    );
    itemsBody.appendChild(tr);
    return tr;
  }

  function addRow(desc, qty, rate) {
    makeRow(desc, qty, rate);
    update();
  }

  function getItems() {
    return Array.from(itemsBody.querySelectorAll('tr')).map(tr => {
      const { descIn, qtyIn, rateIn } = tr._refs;
      const qty = Math.max(0, n(qtyIn.value));
      const rate = Math.max(0, n(rateIn.value));
      return { description: descIn.value.trim() || 'Line item', qty, rate, amount: qty * rate };
    });
  }

  function calc() {
    const items = getItems();
    const subtotal = items.reduce((s, it) => s + it.amount, 0);
    const discountPct = clamp(n(discount.input.value), 0, 100);
    const taxPct = Math.max(0, n(tax.input.value));
    const depositPct = clamp(n(deposit.input.value), 0, 100);
    const discountAmt = subtotal * (discountPct / 100);
    const afterDiscount = subtotal - discountAmt;
    const taxAmt = afterDiscount * (taxPct / 100);
    const total = afterDiscount + taxAmt;
    const depositAmt = total * (depositPct / 100);
    const balance = total - depositAmt;
    return { items, subtotal, discountPct, discountAmt, taxPct, taxAmt, total, depositPct, depositAmt, balance, currency: currency.value, mode: mode.value };
  }

  function totalRow(label, value, strong = false) {
    const row = h('div', { class: 'tm-quote-total' },
      h('span', { text: label }),
      strong ? h('strong', { text: value }) : h('span', { text: value })
    );
    if (strong) row.style.borderBottom = 'none';
    return row;
  }

  function renderTotals(t) {
    totalsBox.textContent = '';
    totalsBox.append(
      totalRow('Subtotal', money(t.subtotal, t.currency)),
      totalRow(`Discount (${t.discountPct.toFixed(2).replace(/\.00$/, '')}%)`, '- ' + money(t.discountAmt, t.currency)),
      totalRow(`Tax (${t.taxPct.toFixed(2).replace(/\.00$/, '')}%)`, money(t.taxAmt, t.currency)),
      totalRow('Total', money(t.total, t.currency), true),
      totalRow(`Deposit (${t.depositPct.toFixed(2).replace(/\.00$/, '')}%)`, money(t.depositAmt, t.currency)),
      totalRow('Balance due', money(t.balance, t.currency))
    );
  }

  function renderPreview(t) {
    preview.textContent = '';
    const meta = h('div', { style: 'display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:18px;' },
      h('div', {},
        h('div', { style: 'font-size:0.75rem;font-weight:800;letter-spacing:.08em;color:#6b7280;text-transform:uppercase;', text: 'Quote' }),
        h('h2', { style: 'margin:4px 0 6px;font-size:1.5rem;', text: project.input.value.trim() || 'Project quote' }),
        h('div', { class: 'muted', style: 'font-size:0.84rem;', text: `Quote ${quoteNo.input.value.trim() || '—'} · Issued ${issueDate.input.value || '—'} · Valid until ${validUntil.input.value || '—'}` })
      ),
      h('div', { style: 'text-align:right;' },
        h('div', { style: 'font-weight:800;font-size:1rem;', text: fromName.input.value.trim() || 'Your business' }),
        h('div', { class: 'muted', style: 'font-size:0.84rem;', text: fromEmail.input.value.trim() })
      )
    );

    const parties = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin-bottom:18px;' },
      h('div', {}, h('div', { class: 'muted', style: 'font-size:0.74rem;font-weight:700;text-transform:uppercase;', text: 'Prepared for' }),
        h('div', { style: 'font-weight:700;margin-top:4px;', text: clientName.input.value.trim() || 'Client' }),
        h('div', { class: 'muted', style: 'font-size:0.84rem;', text: clientEmail.input.value.trim() })
      ),
      h('div', {}, h('div', { class: 'muted', style: 'font-size:0.74rem;font-weight:700;text-transform:uppercase;', text: 'Pricing mode' }),
        h('div', { style: 'font-weight:700;margin-top:4px;', text: t.mode === 'hourly' ? 'Hourly' : 'Fixed price' }),
        h('div', { class: 'muted', style: 'font-size:0.84rem;', text: t.currency })
      )
    );

    const table = h('table', {},
      h('thead', {}, h('tr', {},
        h('th', { text: 'Description' }),
        h('th', { class: 'right', text: t.mode === 'hourly' ? 'Hours' : 'Qty' }),
        h('th', { class: 'right', text: 'Rate' }),
        h('th', { class: 'right', text: 'Amount' })
      )),
      h('tbody', {}, ...t.items.map(it => h('tr', {},
        h('td', { text: it.description }),
        h('td', { class: 'right', text: String(it.qty) }),
        h('td', { class: 'right', text: money(it.rate, t.currency) }),
        h('td', { class: 'right', text: money(it.amount, t.currency) })
      )))
    );

    const sums = h('div', { style: 'max-width:320px;margin-left:auto;margin-top:14px;' },
      ...[
        ['Subtotal', money(t.subtotal, t.currency)],
        [`Discount (${t.discountPct}%)`, '- ' + money(t.discountAmt, t.currency)],
        [`Tax (${t.taxPct}%)`, money(t.taxAmt, t.currency)]
      ].map(([k, v]) => h('div', { style: 'display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid #e5e7eb;font-size:0.86rem;' }, h('span', { text: k }), h('span', { text: v }))),
      h('div', { style: 'display:flex;justify-content:space-between;gap:10px;padding:10px 0 6px;font-size:1rem;font-weight:800;' }, h('span', { text: 'Total' }), h('span', { text: money(t.total, t.currency) })),
      h('div', { style: 'display:flex;justify-content:space-between;gap:10px;padding:4px 0;font-size:0.86rem;color:#374151;' }, h('span', { text: `Deposit (${t.depositPct}%)` }), h('span', { text: money(t.depositAmt, t.currency) })),
      h('div', { style: 'display:flex;justify-content:space-between;gap:10px;padding:4px 0;font-size:0.86rem;color:#374151;' }, h('span', { text: 'Balance due' }), h('span', { text: money(t.balance, t.currency) }))
    );

    const terms = h('div', { style: 'margin-top:20px;padding-top:14px;border-top:1px solid #e5e7eb;' },
      h('div', { style: 'font-size:0.74rem;font-weight:700;text-transform:uppercase;color:#6b7280;', text: 'Notes / terms' }),
      h('p', { style: 'margin:8px 0 0;font-size:0.84rem;white-space:pre-wrap;line-height:1.55;', text: notes.input.value.trim() || '—' })
    );

    preview.append(meta, parties, table, sums, terms);
  }

  function update() {
    const t = calc();
    Array.from(itemsBody.querySelectorAll('tr')).forEach((tr, i) => {
      const item = t.items[i];
      if (item) tr._refs.amountCell.textContent = money(item.amount, t.currency);
    });
    renderTotals(t);
    renderPreview(t);
    return t;
  }

  function quoteText(t) {
    const lines = [
      `QUOTE — ${project.input.value.trim() || 'Project'}`,
      `Quote #: ${quoteNo.input.value.trim() || '—'}`,
      `From: ${fromName.input.value.trim() || '—'}${fromEmail.input.value.trim() ? ' <' + fromEmail.input.value.trim() + '>' : ''}`,
      `For: ${clientName.input.value.trim() || '—'}${clientEmail.input.value.trim() ? ' <' + clientEmail.input.value.trim() + '>' : ''}`,
      `Issued: ${issueDate.input.value || '—'} | Valid until: ${validUntil.input.value || '—'}`,
      `Mode: ${t.mode === 'hourly' ? 'Hourly' : 'Fixed price'} | Currency: ${t.currency}`,
      '',
      'Line items:'
    ];
    t.items.forEach((it, i) => {
      lines.push(`${i + 1}. ${it.description} — ${it.qty} x ${money(it.rate, t.currency)} = ${money(it.amount, t.currency)}`);
    });
    lines.push(
      '',
      `Subtotal: ${money(t.subtotal, t.currency)}`,
      `Discount (${t.discountPct}%): -${money(t.discountAmt, t.currency)}`,
      `Tax (${t.taxPct}%): ${money(t.taxAmt, t.currency)}`,
      `Total: ${money(t.total, t.currency)}`,
      `Deposit (${t.depositPct}%): ${money(t.depositAmt, t.currency)}`,
      `Balance due: ${money(t.balance, t.currency)}`,
      '',
      'Notes / terms:',
      notes.input.value.trim() || '—'
    );
    return lines.join('\n');
  }

  function downloadCsv(t) {
    const rows = [['Description', t.mode === 'hourly' ? 'Hours' : 'Qty', 'Rate', 'Amount']];
    t.items.forEach(it => rows.push([it.description, it.qty, it.rate.toFixed(2), it.amount.toFixed(2)]));
    rows.push([]);
    rows.push(['Subtotal', '', '', t.subtotal.toFixed(2)]);
    rows.push(['Discount', '', '', (-t.discountAmt).toFixed(2)]);
    rows.push(['Tax', '', '', t.taxAmt.toFixed(2)]);
    rows.push(['Total', '', '', t.total.toFixed(2)]);
    rows.push(['Deposit', '', '', t.depositAmt.toFixed(2)]);
    rows.push(['Balance due', '', '', t.balance.toFixed(2)]);
    const csv = rows.map(r => r.map(escapeCsv).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = `quote-${(quoteNo.input.value.trim() || 'draft').replace(/[^a-z0-9_-]+/gi, '-')}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function animateProgress(doneLabel, fn) {
    let p = 0;
    setProgress(0, '0%');
    const timer = setInterval(() => {
      p += 20;
      setProgress(p, p + '%');
      if (p >= 100) {
        clearInterval(timer);
        fn();
        setProgress(100, doneLabel);
      }
    }, 45);
    return timer;
  }

  // Buttons
  const addBtn = h('button', { type: 'button', style: ghost, text: 'Add line item' });
  const calcBtn = h('button', { type: 'button', style: btn, id: 'q-calc', text: 'Update quote' });
  const copyBtn = h('button', { type: 'button', style: ghost, id: 'q-copy', text: 'Copy quote' });
  const csvBtn = h('button', { type: 'button', style: ghost, id: 'q-csv', text: 'Download CSV' });
  const printBtn = h('button', { type: 'button', style: ghost, id: 'q-print', text: 'Print / save PDF' });
  const resetBtn = h('button', { type: 'button', style: ghost, text: 'Reset' });

  addBtn.addEventListener('click', () => addRow('', '1', '0'));
  calcBtn.addEventListener('click', () => animateProgress('100% — updated', () => update()));
  copyBtn.addEventListener('click', async () => {
    const t = update();
    try {
      await navigator.clipboard.writeText(quoteText(t));
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy quote'; }, 1500);
    } catch (e) {
      copyBtn.textContent = 'Select + copy';
    }
  });
  csvBtn.addEventListener('click', () => animateProgress('CSV ready', () => downloadCsv(update())));
  printBtn.addEventListener('click', () => { update(); window.print(); });
  resetBtn.addEventListener('click', () => {
    itemsBody.textContent = '';
    fromName.input.value = 'Your Studio'; fromEmail.input.value = '';
    clientName.input.value = 'Acme Co.'; clientEmail.input.value = '';
    project.input.value = 'Website redesign'; quoteNo.input.value = 'Q-001';
    issueDate.input.value = today(); validUntil.input.value = plusDays(14);
    discount.input.value = '0'; tax.input.value = '0'; deposit.input.value = '30';
    currency.value = 'USD'; mode.value = 'fixed';
    notes.input.value = 'This quote covers the scope listed above. Work begins after written approval and the deposit is received. Additional requests can be quoted separately.';
    addRow('Discovery and strategy', '1', '500');
    addRow('Design and build', '1', '1800');
    addRow('QA and handoff', '1', '400');
    setProgress(0, 'Ready');
    update();
  });

  [currency, mode, discount.input, tax.input, deposit.input, fromName.input, fromEmail.input, clientName.input, clientEmail.input, project.input, quoteNo.input, issueDate.input, validUntil.input, notes.input]
    .forEach(el => { el.addEventListener('input', update); el.addEventListener('change', update); });

  const table = h('div', { style: 'overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:8px;' },
    h('table', { class: 'tm-quote-table' },
      h('thead', {}, h('tr', {},
        h('th', { text: 'Description' }),
        h('th', { text: 'Qty / hours' }),
        h('th', { text: 'Rate' }),
        h('th', { style: 'text-align:right;', text: 'Amount' }),
        h('th', { class: 'tm-no-print', text: '' })
      )),
      itemsBody
    )
  );

  const shell = h('div', { style: 'display:grid;gap:14px;width:100%;min-width:0;' },
    style,
    h('section', { style: card, class: 'tm-no-print' },
      h('h3', { style: 'margin:0 0 8px;font-size:1.05rem;', text: 'Freelance Quote & Proposal Builder' }),
      h('p', { style: 'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;', text: 'Build a clear client quote with line items, discount, tax and a deposit. Everything stays in your browser — copy it, download CSV, or print/save as PDF.' }),
      h('div', { class: 'tm-quote-grid', style: 'margin-top:10px;' },
        fromName.wrap, fromEmail.wrap, clientName.wrap, clientEmail.wrap,
        project.wrap, quoteNo.wrap, issueDate.wrap, validUntil.wrap,
        h('div', {}, h('label', { style: labelStyle, htmlFor: 'q-currency', text: 'Currency' }), currency),
        h('div', {}, h('label', { style: labelStyle, htmlFor: 'q-mode', text: 'Pricing mode' }), mode),
        discount.wrap, tax.wrap, deposit.wrap
      )
    ),
    h('section', { style: card, class: 'tm-no-print' },
      h('div', { style: 'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;' },
        h('h3', { style: 'margin:0;font-size:1rem;', text: 'Line items' }),
        addBtn
      ),
      table,
      totalsBox,
      h('div', { style: 'margin-top:14px;' }, notes.wrap),
      h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;' },
        calcBtn, copyBtn, csvBtn, printBtn, resetBtn, progressLabel
      ),
      h('div', { style: 'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;margin-top:10px;' }, progressBar)
    ),
    h('section', { style: card },
      h('div', { class: 'tm-no-print', style: 'display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:10px;flex-wrap:wrap;' },
        h('h3', { style: 'margin:0;font-size:1rem;', text: 'Quote preview' }),
        h('span', { style: 'font-size:0.78rem;color:var(--muted);', text: 'This is the print/PDF area' })
      ),
      preview
    )
  );

  container.appendChild(shell);

  addRow('Discovery and strategy', '1', '500');
  addRow('Design and build', '1', '1800');
  addRow('QA and handoff', '1', '400');
  update();
}
