/*
 * Hotel Revenue & OTA Commission Calculator — 100% client-side.
 * Estimates hotel room revenue, RevPAR and net earnings after OTA commissions
 * (Booking.com, Expedia, Airbnb). Compares direct booking vs OTA payout per
 * room night. Nothing is uploaded; figures never leave the browser.
 */

const card =
  'background:var(--surface);border:1px solid var(--border-outer);border-radius:14px;padding:14px;min-width:0;';
const inputStyle =
  'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const labelStyle = 'font-size:0.85rem;min-width:0;display:block;';
const hintStyle = 'display:block;font-size:0.72rem;color:var(--muted);margin-top:3px;line-height:1.4;';

const clamp0 = (v) => (Number.isFinite(v) && v > 0 ? v : 0);
const pct = (v) => `${Number.isFinite(v) ? v : 0}%`;
const CURRENCIES = [
  { code: 'USD', symbol: '$', locale: 'en-US' },
  { code: 'EUR', symbol: '€', locale: 'en-EU' },
  { code: 'GBP', symbol: '£', locale: 'en-GB' },
  { code: 'INR', symbol: '₹', locale: 'en-IN' },
  { code: 'CAD', symbol: 'C$', locale: 'en-CA' },
  { code: 'AUD', symbol: 'A$', locale: 'en-AU' }
];
const money = (v, code) => {
  const c = CURRENCIES.find((x) => x.code === code) || CURRENCIES[0];
  try {
    return new Intl.NumberFormat(c.locale, {
      style: 'currency', currency: c.code,
      minimumFractionDigits: 0, maximumFractionDigits: 0
    }).format(Number.isFinite(v) ? v : 0);
  } catch {
    return `${c.symbol}${Math.max(0, v || 0).toFixed(0)}`;
  }
};

export function mount(container) {
  container.textContent = '';
  container.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';

  const root = document.createElement('div');
  root.style.cssText = 'display:grid;gap:12px;width:100%;min-width:0;';

  // --- Inputs ---
  const inGrid = document.createElement('div');
  inGrid.style.cssText = 'display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));min-width:0;';

  const addField = (labelText, input, hint) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = labelStyle;
    const lab = document.createElement('span');
    lab.textContent = labelText;
    lab.style.cssText = 'display:block;margin-bottom:2px;';
    input.style.cssText = inputStyle;
    wrap.append(lab, input);
    if (hint) {
      const h = document.createElement('span');
      h.textContent = hint;
      h.style.cssText = hintStyle;
      wrap.appendChild(h);
    }
    inGrid.appendChild(wrap);
    return input;
  };

  const adrInput = addField('Average daily rate (ADR) per room', document.createElement('input'), 'What you charge for one room for one night.');
  adrInput.type = 'number'; adrInput.min = '0'; adrInput.step = '10'; adrInput.value = '120'; adrInput.inputmode = 'decimal';

  const roomsInput = addField('Number of rooms', document.createElement('input'), 'Total rooms available to sell.');
  roomsInput.type = 'number'; roomsInput.min = '0'; roomsInput.step = '1'; roomsInput.value = '20';

  const occInput = addField('Occupancy rate (%)', document.createElement('input'), 'Share of rooms sold on an average night.');
  occInput.type = 'number'; occInput.min = '0'; occInput.max = '100'; occInput.step = '1'; occInput.value = '65'; occInput.inputmode = 'decimal';

  const daysInput = addField('Days per month', document.createElement('input'), 'Days in the month you are modelling.');
  daysInput.type = 'number'; daysInput.min = '1'; daysInput.max = '31'; daysInput.step = '1'; daysInput.value = '30';

  const currencySelect = document.createElement('select');
  CURRENCIES.forEach((c) => {
    const o = document.createElement('option'); o.value = c.code; o.textContent = `${c.code} (${c.symbol})`;
    if (c.code === 'USD') o.selected = true;
    currencySelect.appendChild(o);
  });
  currencySelect.style.cssText = inputStyle;
  const curWrap = document.createElement('label');
  curWrap.style.cssText = labelStyle;
  const curLab = document.createElement('span'); curLab.textContent = 'Currency'; curLab.style.cssText = 'display:block;margin-bottom:2px;';
  curWrap.append(curLab, currencySelect);
  inGrid.appendChild(curWrap);

  const otaInput = addField('OTA commission (%)', document.createElement('input'), 'Booking.com / Expedia / Airbnb typically charge 12–20%.');
  otaInput.type = 'number'; otaInput.min = '0'; otaInput.max = '50'; otaInput.step = '0.1'; otaInput.value = '15'; otaInput.inputmode = 'decimal';

  const directInput = addField('Direct booking fee (%)', document.createElement('input'), 'Payment processing / channel manager fee for direct bookings.');
  directInput.type = 'number'; directInput.min = '0'; directInput.max = '20'; directInput.step = '0.1'; directInput.value = '2.5'; directInput.inputmode = 'decimal';

  const taxInput = addField('Tax on room revenue (%)', document.createElement('input'), 'Optional occupancy / sales tax applied to gross room revenue.');
  taxInput.type = 'number'; taxInput.min = '0'; taxInput.max = '30'; taxInput.step = '0.1'; taxInput.value = '0'; taxInput.inputmode = 'decimal';

  root.appendChild(inGrid);

  // --- Calculate ---
  const calc = () => {
    const adr = clamp0(Number(adrInput.value));
    const rooms = clamp0(Number(roomsInput.value));
    const occ = clamp0(Number(occInput.value)) / 100;
    const days = clamp0(Number(daysInput.value));
    const code = currencySelect.value;
    const otaRate = clamp0(Number(otaInput.value)) / 100;
    const directRate = clamp0(Number(directInput.value)) / 100;
    const taxRate = clamp0(Number(taxInput.value)) / 100;

    const roomNights = rooms * occ * days;
    const revpar = adr * occ;
    const gross = roomNights * adr;
    const otaCommission = gross * otaRate;
    const netOta = gross - otaCommission;
    const directFee = gross * directRate;
    const netDirect = gross - directFee;
    const tax = gross * taxRate;
    const netOtaAfterTax = netOta - tax;
    const netDirectAfterTax = netDirect - tax;
    const advantage = netDirectAfterTax - netOtaAfterTax;

    // Render results
    render('hr-revpar', money(revpar, code) + ' per available room');
    render('hr-roomnights', roomNights.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 }));
    render('hr-gross', money(gross, code));
    render('hr-revpar-month', money(revpar * days, code) + ' RevPAR / month');
    render('hr-ota-commission', money(otaCommission, code));
    render('hr-net-ota', money(netOta, code));
    render('hr-net-direct', money(netDirect, code));
    render('hr-tax', money(tax, code));
    render('hr-net-ota-tax', money(netOtaAfterTax, code));
    render('hr-net-direct-tax', money(netDirectAfterTax, code));
    render('hr-advantage', (advantage >= 0 ? '+' : '') + money(advantage, code) + ' direct vs OTA');

    const body = q('#hr-breakdown');
    body.innerHTML = '';
    const rows = [
      { label: 'Gross room revenue', amount: gross, kind: 'gross' },
      { label: `OTA commission (${pct(otaRate * 100)})`, amount: -otaCommission, kind: 'tax' },
      { label: `Direct booking fee (${pct(directRate * 100)})`, amount: -directFee, kind: 'tax' },
      { label: `Tax (${pct(taxRate * 100)})`, amount: -tax, kind: 'tax' },
      { label: 'Net via OTA', amount: netOta, kind: 'net' },
      { label: 'Net via direct booking', amount: netDirect, kind: 'net' }
    ];
    rows.forEach((row) => {
      const tr = document.createElement('tr');
      const l = document.createElement('td'); l.textContent = row.label;
      l.style.cssText = 'padding:6px 8px;border-bottom:1px solid var(--border-outer);';
      const a = document.createElement('td'); a.textContent = money(Math.abs(row.amount), code);
      a.style.cssText = `padding:6px 8px;border-bottom:1px solid var(--border-outer);text-align:right;white-space:nowrap;${row.amount < 0 ? 'color:#ef4444;' : 'color:#10b981;'}`;
      const s = document.createElement('td'); s.textContent = gross ? `${Math.abs((row.amount / gross) * 100).toFixed(1)}%` : '—';
      s.style.cssText = 'padding:6px 8px;border-bottom:1px solid var(--border-outer);text-align:right;white-space:nowrap;';
      tr.append(l, a, s); body.appendChild(tr);
    });
  };

  const render = (id, text) => {
    const el = q(id);
    if (el) el.textContent = text;
  };
  const q = (sel) => root.querySelector(sel);

  // --- Result cards ---
  const results = document.createElement('div');
  results.style.cssText = 'display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));min-width:0;';
  const stat = (id, value, label, color) => {
    const c = document.createElement('div');
    c.style.cssText = `${card}text-align:center;`;
    const v = document.createElement('div'); v.id = id; v.textContent = value;
    v.style.cssText = 'font-size:1.5rem;font-weight:900;' + (color ? `color:${color};` : '');
    const l = document.createElement('div'); l.textContent = label;
    l.style.cssText = 'font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;margin-top:4px;';
    c.append(v, l);
    return c;
  };
  results.appendChild(stat('hr-revpar', '—', 'RevPAR (per night)', '#3b82f6'));
  results.appendChild(stat('hr-roomnights', '—', 'Room nights / month', '#06b6d4'));
  results.appendChild(stat('hr-gross', '—', 'Gross room revenue', '#10b981'));
  results.appendChild(stat('hr-net-ota', '—', 'Net via OTA', '#f59e0b'));
  results.appendChild(stat('hr-net-direct', '—', 'Net direct booking', '#22c55e'));
  root.appendChild(results);

  // --- Breakdown table ---
  const tableWrap = document.createElement('div');
  tableWrap.style.cssText = `${card}overflow-x:auto;min-width:0;`;
  const tHead = document.createElement('table');
  tHead.style.cssText = 'width:100%;border-collapse:collapse;font-size:0.85rem;min-width:340px;';
  tHead.innerHTML = `
    <thead>
      <tr>
        <th scope="col" style="text-align:left;padding:7px 8px;border-bottom:1px solid var(--border-outer);">Line</th>
        <th scope="col" style="text-align:right;padding:7px 8px;border-bottom:1px solid var(--border-outer);">Amount</th>
        <th scope="col" style="text-align:right;padding:7px 8px;border-bottom:1px solid var(--border-outer);">% of gross</th>
      </tr>
    </thead>
    <tbody id="hr-breakdown"></tbody>
  `;
  tableWrap.appendChild(tHead);
  root.appendChild(tableWrap);

  // --- Comparison note ---
  const note = document.createElement('div');
  note.style.cssText = `${card}padding:10px;font-size:0.85rem;color:var(--muted);line-height:1.6;min-width:0;`;
  const strong = document.createElement('strong');
  strong.textContent = 'How to read this: ';
  note.appendChild(strong);
  note.appendChild(document.createTextNode('RevPAR (Revenue Per Available Room) = ADR × occupancy. OTA channels bring volume but charge commission; direct booking keeps more per night but may need marketing. Switch the currency and commission % to match your property.'));
  root.appendChild(note);

  container.appendChild(root);

  const inputs = [adrInput, roomsInput, occInput, daysInput, currencySelect, otaInput, directInput, taxInput];
  inputs.forEach((el) => el.addEventListener('input', calc));
  calc();
}
