export function mount(container) {
  const currencies = [
    { code: 'USD', symbol: '$', name: 'USD ($)' },
    { code: 'EUR', symbol: '€', name: 'EUR (€)' },
    { code: 'GBP', symbol: '£', name: 'GBP (£)' },
    { code: 'INR', symbol: '₹', name: 'INR (₹)' },
    { code: 'CAD', symbol: 'C$', name: 'CAD (C$)' },
    { code: 'AUD', symbol: 'A$', name: 'AUD (A$)' },
    { code: 'JPY', symbol: '¥', name: 'JPY (¥)' },
    { code: 'AED', symbol: 'AED ', name: 'AED (د.إ)' },
    { code: 'SGD', symbol: 'S$', name: 'SGD (S$)' },
    { code: 'CHF', symbol: 'CHF ', name: 'CHF (Fr)' },
    { code: 'CNY', symbol: '¥', name: 'CNY (¥)' },
    { code: 'SAR', symbol: 'SAR ', name: 'SAR (﷼)' },
    { code: 'BRL', symbol: 'R$', name: 'BRL (R$)' },
    { code: 'MXN', symbol: 'MX$', name: 'MXN (MX$)' },
    { code: 'ZAR', symbol: 'R', name: 'ZAR (R)' },
  ];

  const today = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const makeRow = (offsetDays, inT, outT, brk) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - offsetDays));
    return { date: iso(d), inTime: inT, outTime: outT, breakMin: brk };
  };

  let rows = [
    makeRow(0, '09:00', '17:00', '30'),
    makeRow(1, '09:00', '17:00', '30'),
    makeRow(2, '09:00', '17:00', '30'),
    makeRow(3, '09:00', '17:00', '30'),
    makeRow(4, '09:00', '17:00', '30'),
    { date: '', inTime: '', outTime: '', breakMin: '' },
    { date: '', inTime: '', outTime: '', breakMin: '' },
  ];

  container.innerHTML = `
    <div class="tm-whtc" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;">
      <style>
        .tm-whtc *{box-sizing:border-box}
        .tm-whtc .card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
        .tm-whtc h2{margin:0 0 6px;font-size:1.35rem;color:#0f172a}
        .tm-whtc p.sub{margin:0 0 14px;color:#475569;font-size:.95rem;line-height:1.5}
        .tm-whtc .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
        .tm-whtc label{display:block;font-size:.82rem;font-weight:600;color:#334155;margin-bottom:4px}
        .tm-whtc input,.tm-whtc select{width:100%;padding:10px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:.95rem;background:#fff;color:#0f172a}
        .tm-whtc input:focus,.tm-whtc select:focus{outline:2px solid #bfdbfe;border-color:#60a5fa}
        .tm-whtc .table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid #e2e8f0;border-radius:12px}
        .tm-whtc table{width:100%;border-collapse:collapse;min-width:760px}
        .tm-whtc th,.tm-whtc td{padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:.9rem;vertical-align:middle}
        .tm-whtc th{background:#f8fafc;color:#334155;font-size:.78rem;text-transform:uppercase;letter-spacing:.03em}
        .tm-whtc td input{min-width:0;padding:8px 8px}
        .tm-whtc .row-actions{display:flex;gap:6px}
        .tm-whtc .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:.9rem;cursor:pointer}
        .tm-whtc .btn:hover{background:#f8fafc}
        .tm-whtc .btn.primary{background:#2563eb;color:#fff;border-color:#2563eb}
        .tm-whtc .btn.primary:hover{background:#1d4ed8}
        .tm-whtc .btn.danger{color:#b91c1c;border-color:#fecaca;background:#fff}
        .tm-whtc .btn.small{padding:7px 10px;font-size:.8rem}
        .tm-whtc .btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
        .tm-whtc .summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:14px}
        .tm-whtc .stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px}
        .tm-whtc .stat .k{font-size:.75rem;color:#64748b;text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px}
        .tm-whtc .stat .v{font-size:1.35rem;font-weight:800;color:#0f172a}
        .tm-whtc .stat .v.good{color:#166534}
        .tm-whtc .stat .v.warn{color:#b45309}
        .tm-whtc .note{margin-top:10px;color:#64748b;font-size:.82rem;line-height:1.5}
        .tm-whtc .progress-wrap{margin-top:10px;display:none}
        .tm-whtc .progress-bar{width:100%;height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden}
        .tm-whtc .progress-fill{height:100%;width:0%;background:linear-gradient(90deg,#2563eb,#60a5fa);transition:width .15s}
        .tm-whtc .progress-text{font-size:.8rem;color:#334155;margin-top:4px;font-weight:600}
        .tm-whtc .error{color:#b91c1c;font-size:.85rem;margin-top:8px;min-height:1.2em}
        @media (max-width:900px){.tm-whtc .grid{grid-template-columns:repeat(2,minmax(0,1fr))}.tm-whtc .summary{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media (max-width:560px){.tm-whtc .grid{grid-template-columns:1fr}.tm-whtc .summary{grid-template-columns:1fr 1fr}.tm-whtc h2{font-size:1.15rem}}
      </style>
      <div class="card">
        <h2>Work Hours & Time Card Calculator</h2>
        <p class="sub">Track clock-in/out times, breaks, overtime, and gross pay for the week. Everything runs in your browser — no sign-up, no data upload.</p>
        <div class="grid">
          <div>
            <label for="whtc-currency">Currency</label>
            <select id="whtc-currency"></select>
          </div>
          <div>
            <label for="whtc-rate">Base Pay Rate (per hour)</label>
            <input id="whtc-rate" type="number" min="0" step="0.01" value="20" inputmode="decimal" />
          </div>
          <div>
            <label for="whtc-ot-rule">Overtime Rule</label>
            <select id="whtc-ot-rule">
              <option value="weekly">After 40 hours / week</option>
              <option value="daily">After 8 hours / day</option>
              <option value="none">No overtime (flat rate)</option>
            </select>
          </div>
          <div>
            <label for="whtc-ot-mult">Overtime Multiplier</label>
            <input id="whtc-ot-mult" type="number" min="1" step="0.1" value="1.5" inputmode="decimal" />
          </div>
          <div>
            <label for="whtc-round">Round Time</label>
            <select id="whtc-round">
              <option value="0">No rounding</option>
              <option value="5">Nearest 5 minutes</option>
              <option value="10">Nearest 10 minutes</option>
              <option value="15">Nearest 15 minutes</option>
              <option value="30">Nearest 30 minutes</option>
              <option value="60">Nearest 1 hour</option>
            </select>
          </div>
          <div>
            <label for="whtc-week-hours">Weekly OT Threshold (hours)</label>
            <input id="whtc-week-hours" type="number" min="0" step="0.5" value="40" inputmode="decimal" />
          </div>
          <div>
            <label for="whtc-day-hours">Daily OT Threshold (hours)</label>
            <input id="whtc-day-hours" type="number" min="0" step="0.5" value="8" inputmode="decimal" />
          </div>
          <div>
            <label for="whtc-tax">Estimated Tax/Deduction (%) <span style="font-weight:400;color:#64748b">(optional)</span></label>
            <input id="whtc-tax" type="number" min="0" max="100" step="0.1" value="0" inputmode="decimal" />
          </div>
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div style="font-weight:700;color:#0f172a;">Time Entries</div>
          <div style="font-size:.82rem;color:#64748b;">Use 24-hour (09:00) or AM/PM (9:00 AM) format</div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th style="min-width:130px;">Date</th>
                <th style="min-width:120px;">Clock In</th>
                <th style="min-width:120px;">Clock Out</th>
                <th style="min-width:110px;">Break (min)</th>
                <th style="min-width:100px;">Hours</th>
                <th style="min-width:110px;">Pay</th>
                <th style="min-width:70px;">Action</th>
              </tr>
            </thead>
            <tbody id="whtc-body"></tbody>
          </table>
        </div>
        <div class="btn-row">
          <button class="btn" id="whtc-add" type="button">+ Add Row</button>
          <button class="btn" id="whtc-copy-down" type="button">Copy First Row Down</button>
          <button class="btn danger" id="whtc-clear" type="button">Clear All</button>
          <button class="btn primary" id="whtc-csv" type="button">Download CSV</button>
          <button class="btn" id="whtc-copy" type="button">Copy Summary</button>
          <button class="btn" id="whtc-print" type="button">Print Report</button>
        </div>
        <div class="progress-wrap" id="whtc-progress-wrap" aria-live="polite">
          <div class="progress-bar"><div class="progress-fill" id="whtc-progress-fill"></div></div>
          <div class="progress-text" id="whtc-progress-text">0%</div>
        </div>
        <div class="error" id="whtc-error"></div>
      </div>

      <div class="card">
        <div style="font-weight:700;color:#0f172a;margin-bottom:10px;">Weekly Summary</div>
        <div class="summary">
          <div class="stat"><div class="k">Total Hours</div><div class="v" id="whtc-total-hours">0.00</div></div>
          <div class="stat"><div class="k">Regular Hours</div><div class="v good" id="whtc-reg-hours">0.00</div></div>
          <div class="stat"><div class="k">Overtime Hours</div><div class="v warn" id="whtc-ot-hours">0.00</div></div>
          <div class="stat"><div class="k">Gross Pay</div><div class="v" id="whtc-gross">\$0.00</div></div>
          <div class="stat"><div class="k">Regular Pay</div><div class="v" id="whtc-reg-pay">\$0.00</div></div>
          <div class="stat"><div class="k">Overtime Pay</div><div class="v" id="whtc-ot-pay">\$0.00</div></div>
          <div class="stat"><div class="k">Est. Deduction</div><div class="v" id="whtc-deduction">\$0.00</div></div>
          <div class="stat"><div class="k">Net (After Deduction)</div><div class="v good" id="whtc-net">\$0.00</div></div>
        </div>
        <div class="note" id="whtc-note">Tip: For overnight shifts, add the next day as clock-out time (e.g. 10:00 PM to 06:00 AM is entered as two separate entries or use 22:00 to 06:00 with date awareness — this calculator treats clock-out earlier than clock-in as next day).</div>
      </div>
    </div>
  `;
  const $ = (id) => container.querySelector('#' + id);
  const currencySel = $('whtc-currency');
  currencies.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.code;
    opt.textContent = c.name;
    currencySel.appendChild(opt);
  });
  currencySel.value = 'USD';

  const body = $('whtc-body');
  const errEl = $('whtc-error');
  const progressWrap = $('whtc-progress-wrap');
  const progressFill = $('whtc-progress-fill');
  const progressText = $('whtc-progress-text');

  function getCurrency() {
    return currencies.find((c) => c.code === currencySel.value) || currencies[0];
  }
  function fmtMoney(n) {
    const c = getCurrency();
    const v = Number.isFinite(n) ? n : 0;
    const abs = Math.abs(v);
    const digits = c.code === 'JPY' ? 0 : 2;
    const formatted = abs.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    return (v < 0 ? '-' : '') + c.symbol + formatted;
  }
  function fmtHours(n) {
    if (!Number.isFinite(n)) return '0.00';
    return n.toFixed(2);
  }

  function parseTime(str) {
    if (!str) return null;
    const s = String(str).trim().toLowerCase();
    if (!s) return null;
    // Handle HH:MM, HH:MM AM/PM, H:MMAM
    const m = s.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
    if (!m) return null;
    let h = parseInt(m[1], 10);
    const min = m[2] ? parseInt(m[2], 10) : 0;
    const ap = m[3] ? m[3].toLowerCase() : null;
    if (min < 0 || min > 59) return null;
    if (ap) {
      if (h < 1 || h > 12) return null;
      if (ap === 'am') { if (h === 12) h = 0; }
      else { if (h !== 12) h += 12; }
    } else {
      if (h < 0 || h > 23) return null;
    }
    return h * 60 + min;
  }

  function roundMinutes(totalMinutes, roundTo) {
    const r = Number(roundTo) || 0;
    if (!r) return totalMinutes;
    return Math.round(totalMinutes / r) * r;
  }

  function calcRowHours(row) {
    const inM = parseTime(row.inTime);
    const outM = parseTime(row.outTime);
    if (inM === null || outM === null) return { hours: 0, valid: false, empty: !row.inTime && !row.outTime };
    let diff = outM - inM;
    if (diff < 0) diff += 24 * 60; // overnight
    const brk = Math.max(0, Number(row.breakMin) || 0);
    diff -= brk;
    if (diff < 0) diff = 0;
    const roundTo = Number($('whtc-round').value) || 0;
    const rounded = roundMinutes(diff, roundTo);
    return { hours: rounded / 60, valid: true, empty: false, rawMinutes: diff };
  }

  function compute() {
    const rate = Math.max(0, Number($('whtc-rate').value) || 0);
    const otRule = $('whtc-ot-rule').value;
    const otMult = Math.max(1, Number($('whtc-ot-mult').value) || 1);
    const weekThreshold = Math.max(0, Number($('whtc-week-hours').value) || 0);
    const dayThreshold = Math.max(0, Number($('whtc-day-hours').value) || 0);
    const taxPct = Math.min(100, Math.max(0, Number($('whtc-tax').value) || 0));

    let totalHours = 0;
    let regularHours = 0;
    let overtimeHours = 0;
    let hasError = false;

    const rowCalcs = rows.map((row) => {
      const r = calcRowHours(row);
      if (!r.empty && !r.valid) hasError = true;
      return r;
    });

    if (otRule === 'daily') {
      rowCalcs.forEach((r) => {
        const h = r.hours || 0;
        totalHours += h;
        if (h > dayThreshold) {
          regularHours += dayThreshold;
          overtimeHours += (h - dayThreshold);
        } else {
          regularHours += h;
        }
      });
    } else if (otRule === 'weekly') {
      rowCalcs.forEach((r) => { totalHours += (r.hours || 0); });
      if (totalHours > weekThreshold) {
        regularHours = weekThreshold;
        overtimeHours = totalHours - weekThreshold;
      } else {
        regularHours = totalHours;
        overtimeHours = 0;
      }
    } else {
      rowCalcs.forEach((r) => { totalHours += (r.hours || 0); });
      regularHours = totalHours;
      overtimeHours = 0;
    }

    const regularPay = regularHours * rate;
    const overtimePay = overtimeHours * rate * otMult;
    const gross = regularPay + overtimePay;
    const deduction = gross * (taxPct / 100);
    const net = gross - deduction;

    errEl.textContent = hasError ? 'Some time entries could not be read. Use formats like 09:00, 17:30, or 9:00 AM.' : '';
    return { rowCalcs, totalHours, regularHours, overtimeHours, regularPay, overtimePay, gross, deduction, net, rate, otMult, otRule };
  }
  function render() {
    const calc = compute();
    body.textContent = '';

    rows.forEach((row, idx) => {
      const tr = document.createElement('tr');

      const tdDate = document.createElement('td');
      const inDate = document.createElement('input');
      inDate.type = 'date';
      inDate.value = row.date || '';
      inDate.dataset.idx = String(idx);
      inDate.dataset.field = 'date';
      tdDate.appendChild(inDate);

      const tdIn = document.createElement('td');
      const inIn = document.createElement('input');
      inIn.type = 'text';
      inIn.placeholder = '09:00';
      inIn.value = row.inTime || '';
      inIn.dataset.idx = String(idx);
      inIn.dataset.field = 'inTime';
      inIn.autocomplete = 'off';
      tdIn.appendChild(inIn);

      const tdOut = document.createElement('td');
      const inOut = document.createElement('input');
      inOut.type = 'text';
      inOut.placeholder = '17:00';
      inOut.value = row.outTime || '';
      inOut.dataset.idx = String(idx);
      inOut.dataset.field = 'outTime';
      inOut.autocomplete = 'off';
      tdOut.appendChild(inOut);

      const tdBrk = document.createElement('td');
      const inBrk = document.createElement('input');
      inBrk.type = 'number';
      inBrk.min = '0';
      inBrk.step = '5';
      inBrk.placeholder = '30';
      inBrk.value = row.breakMin;
      inBrk.dataset.idx = String(idx);
      inBrk.dataset.field = 'breakMin';
      inBrk.inputMode = 'numeric';
      tdBrk.appendChild(inBrk);

      const tdHours = document.createElement('td');
      const r = calc.rowCalcs[idx];
      tdHours.textContent = (r && r.valid) ? fmtHours(r.hours) : (r && r.empty ? '—' : '0.00');
      tdHours.style.fontWeight = '600';
      tdHours.style.color = (r && r.valid && r.hours > 0) ? '#0f172a' : '#64748b';

      const tdPay = document.createElement('td');
      // For display, per-row pay is simple (hours * rate) without weekly OT split complexity shown per row except daily rule.
      let rowPay = 0;
      if (r && r.valid) {
        if (calc.otRule === 'daily') {
          const dayThreshold = Math.max(0, Number($('whtc-day-hours').value) || 0);
          const reg = Math.min(r.hours, dayThreshold);
          const ot = Math.max(0, r.hours - dayThreshold);
          rowPay = reg * calc.rate + ot * calc.rate * calc.otMult;
        } else {
          // weekly/no-ot: show base pay per row; summary handles OT split
          rowPay = r.hours * calc.rate;
          if (calc.otRule === 'weekly') {
            // approximate not shown per-row; keep base
          }
        }
      }
      tdPay.textContent = (r && r.valid && r.hours > 0) ? fmtMoney(rowPay) : '—';
      tdPay.style.color = (r && r.valid && r.hours > 0) ? '#166534' : '#64748b';

      const tdAct = document.createElement('td');
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn danger small';
      del.textContent = '✕';
      del.title = 'Remove row';
      del.dataset.action = 'delete';
      del.dataset.idx = String(idx);
      tdAct.appendChild(del);

      tr.appendChild(tdDate);
      tr.appendChild(tdIn);
      tr.appendChild(tdOut);
      tr.appendChild(tdBrk);
      tr.appendChild(tdHours);
      tr.appendChild(tdPay);
      tr.appendChild(tdAct);
      body.appendChild(tr);
    });

    $('whtc-total-hours').textContent = fmtHours(calc.totalHours);
    $('whtc-reg-hours').textContent = fmtHours(calc.regularHours);
    $('whtc-ot-hours').textContent = fmtHours(calc.overtimeHours);
    $('whtc-gross').textContent = fmtMoney(calc.gross);
    $('whtc-reg-pay').textContent = fmtMoney(calc.regularPay);
    $('whtc-ot-pay').textContent = fmtMoney(calc.overtimePay);
    $('whtc-deduction').textContent = fmtMoney(calc.deduction);
    $('whtc-net').textContent = fmtMoney(calc.net);
  }

  function updateCalcOnly() {
    const calc = compute();
    const trs = body.querySelectorAll('tr');
    rows.forEach((row, idx) => {
      const tr = trs[idx];
      if (!tr) return;
      const r = calc.rowCalcs[idx];
      const tdHours = tr.children[4];
      const tdPay = tr.children[5];
      if (tdHours) {
        tdHours.textContent = (r && r.valid) ? fmtHours(r.hours) : (r && r.empty ? '—' : '0.00');
        tdHours.style.fontWeight = '600';
        tdHours.style.color = (r && r.valid && r.hours > 0) ? '#0f172a' : '#64748b';
      }
      if (tdPay) {
        let rowPay = 0;
        if (r && r.valid) {
          if (calc.otRule === 'daily') {
            const dayThreshold = Math.max(0, Number($('whtc-day-hours').value) || 0);
            const reg = Math.min(r.hours, dayThreshold);
            const ot = Math.max(0, r.hours - dayThreshold);
            rowPay = reg * calc.rate + ot * calc.rate * calc.otMult;
          } else {
            rowPay = r.hours * calc.rate;
          }
        }
        tdPay.textContent = (r && r.valid && r.hours > 0) ? fmtMoney(rowPay) : '—';
        tdPay.style.color = (r && r.valid && r.hours > 0) ? '#166534' : '#64748b';
      }
    });
    $('whtc-total-hours').textContent = fmtHours(calc.totalHours);
    $('whtc-reg-hours').textContent = fmtHours(calc.regularHours);
    $('whtc-ot-hours').textContent = fmtHours(calc.overtimeHours);
    $('whtc-gross').textContent = fmtMoney(calc.gross);
    $('whtc-reg-pay').textContent = fmtMoney(calc.regularPay);
    $('whtc-ot-pay').textContent = fmtMoney(calc.overtimePay);
    $('whtc-deduction').textContent = fmtMoney(calc.deduction);
    $('whtc-net').textContent = fmtMoney(calc.net);
  }

  function onInput(e) {
    const t = e.target;
    if (!t || !t.dataset) return;
    if (t.dataset.field && t.dataset.idx !== undefined) {
      const i = Number(t.dataset.idx);
      if (!rows[i]) return;
      rows[i][t.dataset.field] = t.value;
      updateCalcOnly();
      return;
    }
  }

  function onChange(e) {
    const t = e.target;
    if (t && t.id && t.id.startsWith('whtc-')) {
      // settings changed
      render();
    }
  }

  body.addEventListener('input', onInput);
  body.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action="delete"]');
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    rows.splice(idx, 1);
    if (rows.length === 0) rows.push({ date: '', inTime: '', outTime: '', breakMin: '' });
    render();
  });

  container.addEventListener('change', onChange);
  $('whtc-add').addEventListener('click', () => {
    rows.push({ date: '', inTime: '', outTime: '', breakMin: '' });
    render();
  });

  $('whtc-copy-down').addEventListener('click', () => {
    if (rows.length === 0) return;
    const first = { ...rows[0] };
    for (let i = 1; i < rows.length; i++) {
      rows[i].inTime = first.inTime;
      rows[i].outTime = first.outTime;
      rows[i].breakMin = first.breakMin;
      // keep dates as-is
    }
    render();
  });

  $('whtc-clear').addEventListener('click', () => {
    rows = [{ date: '', inTime: '', outTime: '', breakMin: '' }];
    render();
  });

  function showProgress(pct, label) {
    progressWrap.style.display = 'block';
    progressFill.style.width = Math.max(0, Math.min(100, pct)) + '%';
    progressText.textContent = label || (Math.round(pct) + '%');
  }
  function hideProgress() {
    progressWrap.style.display = 'none';
    progressFill.style.width = '0%';
    progressText.textContent = '0%';
  }

  async function downloadCSV() {
    const calc = compute();
    const lines = [];
    lines.push(['Date', 'Clock In', 'Clock Out', 'Break (min)', 'Hours', 'Row Pay'].join(','));
    const total = rows.length;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const r = calc.rowCalcs[i];
      let rowPay = 0;
      if (r && r.valid) {
        if (calc.otRule === 'daily') {
          const dayThreshold = Math.max(0, Number($('whtc-day-hours').value) || 0);
          const reg = Math.min(r.hours, dayThreshold);
          const ot = Math.max(0, r.hours - dayThreshold);
          rowPay = reg * calc.rate + ot * calc.rate * calc.otMult;
        } else {
          rowPay = r.hours * calc.rate;
        }
      }
      const vals = [
        row.date || '',
        row.inTime || '',
        row.outTime || '',
        row.breakMin === '' ? '' : String(row.breakMin),
        (r && r.valid) ? r.hours.toFixed(2) : '',
        (r && r.valid && r.hours > 0) ? rowPay.toFixed(2) : ''
      ].map((v) => `"${String(v).replace(/"/g, '""')}"`);
      lines.push(vals.join(','));
      const pct = Math.round(((i + 1) / Math.max(1, total)) * 80);
      showProgress(pct, `Preparing CSV... ${pct}%`);
      if (i % 10 === 0) await new Promise((res) => setTimeout(res, 0));
    }
    lines.push('');
    lines.push(`"Total Hours","${calc.totalHours.toFixed(2)}"`);
    lines.push(`"Regular Hours","${calc.regularHours.toFixed(2)}"`);
    lines.push(`"Overtime Hours","${calc.overtimeHours.toFixed(2)}"`);
    lines.push(`"Gross Pay","${calc.gross.toFixed(2)}"`);
    lines.push(`"Regular Pay","${calc.regularPay.toFixed(2)}"`);
    lines.push(`"Overtime Pay","${calc.overtimePay.toFixed(2)}"`);
    lines.push(`"Estimated Deduction","${calc.deduction.toFixed(2)}"`);
    lines.push(`"Net After Deduction","${calc.net.toFixed(2)}"`);
    showProgress(95, 'Generating file... 95%');
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'work-hours-time-card.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showProgress(100, 'Done! 100%');
    setTimeout(hideProgress, 1200);
  }

  $('whtc-csv').addEventListener('click', () => {
    downloadCSV().catch(() => { showProgress(100, 'Error — please try again.'); setTimeout(hideProgress, 1500); });
  });

  $('whtc-copy').addEventListener('click', async () => {
    const calc = compute();
    const c = getCurrency();
    const text = [
      'Work Hours & Time Card Summary',
      `Total Hours: ${calc.totalHours.toFixed(2)}`,
      `Regular Hours: ${calc.regularHours.toFixed(2)}`,
      `Overtime Hours: ${calc.overtimeHours.toFixed(2)}`,
      `Gross Pay: ${fmtMoney(calc.gross)}`,
      `Regular Pay: ${fmtMoney(calc.regularPay)}`,
      `Overtime Pay: ${fmtMoney(calc.overtimePay)}`,
      `Estimated Deduction: ${fmtMoney(calc.deduction)}`,
      `Net After Deduction: ${fmtMoney(calc.net)}`,
      `Currency: ${c.code}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      const btn = $('whtc-copy');
      const old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 1200);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch {}
      document.body.removeChild(ta);
    }
  });

  $('whtc-print').addEventListener('click', async () => {
    showProgress(10, 'Preparing report... 10%');
    await new Promise((res) => setTimeout(res, 60));
    showProgress(60, 'Formatting... 60%');
    await new Promise((res) => setTimeout(res, 60));
    const calc = compute();
    const c = getCurrency();
    const rowsHtml = rows.map((row, i) => {
      const r = calc.rowCalcs[i];
      const h = (r && r.valid) ? r.hours.toFixed(2) : '';
      return `<tr>
        <td style="padding:6px;border:1px solid #cbd5e1;">${escapeHtml(row.date || '')}</td>
        <td style="padding:6px;border:1px solid #cbd5e1;">${escapeHtml(row.inTime || '')}</td>
        <td style="padding:6px;border:1px solid #cbd5e1;">${escapeHtml(row.outTime || '')}</td>
        <td style="padding:6px;border:1px solid #cbd5e1;">${escapeHtml(String(row.breakMin ?? ''))}</td>
        <td style="padding:6px;border:1px solid #cbd5e1;">${h}</td>
      </tr>`;
    }).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Time Card Report</title>
      <style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px;color:#0f172a;}
      h1{font-size:20px;margin:0 0 8px;} p{color:#475569;margin:0 0 16px;}
      table{width:100%;border-collapse:collapse;margin-top:12px;}
      th{background:#f8fafc;padding:6px;border:1px solid #cbd5e1;text-align:left;font-size:12px;}
      .summary{margin-top:18px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:520px;}
      .box{border:1px solid #e2e8f0;border-radius:8px;padding:10px;} .k{font-size:11px;color:#64748b;text-transform:uppercase;} .v{font-size:18px;font-weight:700;}
      </style></head><body>
      <h1>Work Hours & Time Card Report</h1>
      <p>Generated locally by ToolsMaya.com. Currency: ${escapeHtml(c.code)}</p>
      <table><thead><tr><th>Date</th><th>Clock In</th><th>Clock Out</th><th>Break (min)</th><th>Hours</th></tr></thead><tbody>${rowsHtml}</tbody></table>
      <div class="summary">
        <div class="box"><div class="k">Total Hours</div><div class="v">${calc.totalHours.toFixed(2)}</div></div>
        <div class="box"><div class="k">Gross Pay</div><div class="v">${fmtMoney(calc.gross)}</div></div>
        <div class="box"><div class="k">Regular Hours</div><div class="v">${calc.regularHours.toFixed(2)}</div></div>
        <div class="box"><div class="k">Overtime Hours</div><div class="v">${calc.overtimeHours.toFixed(2)}</div></div>
        <div class="box"><div class="k">Regular Pay</div><div class="v">${fmtMoney(calc.regularPay)}</div></div>
        <div class="box"><div class="k">Overtime Pay</div><div class="v">${fmtMoney(calc.overtimePay)}</div></div>
        <div class="box"><div class="k">Estimated Deduction</div><div class="v">${fmtMoney(calc.deduction)}</div></div>
        <div class="box"><div class="k">Net After Deduction</div><div class="v">${fmtMoney(calc.net)}</div></div>
      </div>
      </body></html>`;
    showProgress(100, 'Opening print preview... 100%');
    const w = window.open('', '_blank');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
      w.focus();
      setTimeout(() => { try { w.print(); } catch {} }, 250);
    } else {
      // fallback: print current page area not ideal; show message
      errEl.textContent = 'Pop-up blocked. Please allow pop-ups to print the report.';
    }
    setTimeout(hideProgress, 1200);
  });

  function escapeHtml(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }

  // init
  render();
}
