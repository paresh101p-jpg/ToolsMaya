/*
 * Refinance Calculator — 100% client-side.
 * Compare a current mortgage with a refinance offer: new rate and term,
 * cash-out amount, closing costs, break-even point, interest savings,
 * monthly tax-deduction impact, bi-weekly payment savings and a
 * side-by-side year-by-year amortization schedule. No uploads, no sign-up.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const labelStyle = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;';

const CURRENCIES = [
  ['USD', 'US Dollar'], ['EUR', 'Euro'], ['GBP', 'British Pound'], ['INR', 'Indian Rupee'],
  ['CAD', 'Canadian Dollar'], ['AUD', 'Australian Dollar'], ['JPY', 'Japanese Yen'],
  ['AED', 'UAE Dirham'], ['SGD', 'Singapore Dollar'], ['CHF', 'Swiss Franc'],
  ['CNY', 'Chinese Yuan'], ['SAR', 'Saudi Riyal'], ['BRL', 'Brazilian Real'],
  ['NGN', 'Nigerian Naira'], ['ZAR', 'South African Rand']
];

let CUR = 'USD';

function money(n) {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: CUR, maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0));
  } catch { return CUR + ' ' + Math.round(Number(n) || 0).toFixed(0); }
}
function money2(n) {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: CUR, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(n) || 0);
  } catch { return CUR + ' ' + (Number(n) || 0).toFixed(2); }
}
const cellStyle = 'padding:7px 8px;border-bottom:1px solid var(--border);text-align:right;';
const headStyle = 'padding:7px 8px;border-bottom:2px solid var(--border);text-align:right;font-size:0.8rem;color:var(--muted);';

function fmtRate(n) {
  return Number(n || 0).toFixed(2) + '%';
}

function val(id) {
  const el = document.getElementById(id);
  if (!el) return 0;
  const v = parseFloat(el.value);
  return Number.isFinite(v) ? v : 0;
}

function monthlyPayment(principal, annualRatePct, months) {
  if (months <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  if (r === 0) return principal / months;
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

function buildSchedule(principal, annualRatePct, months) {
  const r = annualRatePct / 100 / 12;
  const pay = monthlyPayment(principal, annualRatePct, months);
  let balance = principal;
  let totalInterest = 0;
  const rows = [];
  for (let m = 1; m <= months && balance > 0.005; m++) {
    const interest = balance * r;
    let principalPart = pay - interest;
    if (principalPart > balance) principalPart = balance;
    balance -= principalPart;
    totalInterest += interest;
    rows.push({ month: m, interest, principal: principalPart, balance });
  }
  return { pay, rows, totalInterest };
}

function biweeklyResult(principal, annualRatePct, monthlyPay) {
  const r = annualRatePct / 100 / 26;
  const pay = monthlyPay / 2;
  let balance = principal;
  let periods = 0;
  let totalInterest = 0;
  while (balance > 0.005 && periods < 2600) {
    const interest = balance * r;
    let principalPart = pay - interest;
    if (principalPart <= 0) break;
    if (principalPart > balance) principalPart = balance;
    balance -= principalPart;
    totalInterest += interest;
    periods++;
  }
  return { months: (periods * 12) / 26, totalInterest, periods };
}

function yearTable(rows) {
  const years = [];
  for (const row of rows) {
    const y = Math.ceil(row.month / 12);
    if (!years[y - 1]) years[y - 1] = { year: y, interest: 0, principal: 0, balance: 0 };
    years[y - 1].interest += row.interest;
    years[y - 1].principal += row.principal;
    years[y - 1].balance = row.balance;
  }
  return years;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <!-- Currency -->
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;">
        <label style="font-size:0.82rem;color:var(--muted);white-space:nowrap;">Currency</label>
        <select id="rf-currency" style="${selectStyle}"></select>
      </div>
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h2 style="margin:0 0 6px;font-size:1.2rem;">Refinance Calculator</h2>
        <p style="margin:0;color:var(--muted);font-size:0.88rem;">
          Compare your current mortgage with a refinance offer — new rate &amp; term, cash-out,
          closing costs, break-even, lifetime interest savings, tax-deduction impact and bi-weekly payoffs.
          100% in your browser, nothing uploaded.
        </p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.02rem;">Current Mortgage</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="${labelStyle}" for="rf-balance">Remaining Balance</label>
            <input id="rf-balance" type="number" min="0" step="1000" value="280000" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="rf-rate">Current Rate (%)</label>
            <input id="rf-rate" type="number" min="0" max="25" step="0.05" value="6.5" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="rf-term">Remaining Term (years)</label>
            <input id="rf-term" type="number" min="1" max="40" step="1" value="24" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="rf-home">Home Value</label>
            <input id="rf-home" type="number" min="0" step="5000" value="400000" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="rf-bracket">Tax Bracket (%)</label>
            <input id="rf-bracket" type="number" min="0" max="50" step="1" value="22" style="${inputStyle}" />
          </div>
        </div>

        <h3 style="margin:18px 0 14px;font-size:1.02rem;">Refinance Offer</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="${labelStyle}" for="rf-newrate">New Rate (%)</label>
            <input id="rf-newrate" type="number" min="0" max="25" step="0.05" value="5.5" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="rf-newterm">New Term (years)</label>
            <input id="rf-newterm" type="number" min="1" max="40" step="1" value="30" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="rf-costs">Closing Costs</label>
            <input id="rf-costs" type="number" min="0" step="100" value="5000" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="rf-cashout">Cash-Out Amount</label>
            <input id="rf-cashout" type="number" min="0" step="1000" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="rf-roll">Roll Costs Into Loan</label>
            <select id="rf-roll" style="${inputStyle}">
              <option value="no">No — pay at closing</option>
              <option value="yes">Yes — add to new loan</option>
            </select>
          </div>
        </div>

        <label style="display:flex;align-items:center;gap:8px;margin-top:14px;font-size:0.9rem;cursor:pointer;">
          <input id="rf-biweekly" type="checkbox" />
          <span>Compare with bi-weekly payments on the new loan (13 payments/year)</span>
        </label>
      </section>

      <section id="rf-results" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;"></section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.02rem;">Year-by-Year Amortization — Current vs New</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table id="rf-table" style="width:100%;border-collapse:collapse;font-size:0.85rem;min-width:640px;"></table>
        </div>
        <p id="rf-note" style="margin:10px 0 0;color:var(--muted);font-size:0.78rem;"></p>
      </section>

      <section style="display:flex;flex-wrap:wrap;gap:8px;">
        <button id="rf-copy" style="padding:9px 14px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text);cursor:pointer;font-size:0.9rem;">Copy summary</button>
        <button id="rf-csv" style="padding:9px 14px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text);cursor:pointer;font-size:0.9rem;">Download CSV</button>
        <button id="rf-reset" style="padding:9px 14px;border:1px solid var(--border);border-radius:8px;background:transparent;color:var(--muted);cursor:pointer;font-size:0.9rem;">Reset</button>
      </section>

      <div id="rf-status" style="font-size:0.85rem;color:var(--muted);min-height:1.4em;"></div>
    </div>
  `;

  const ids = ['rf-balance', 'rf-rate', 'rf-term', 'rf-home', 'rf-bracket', 'rf-newrate', 'rf-newterm', 'rf-costs', 'rf-cashout', 'rf-roll', 'rf-biweekly'];

  // Populate currency selector
  const curSel = document.getElementById('rf-currency');
  CURRENCIES.forEach(([code, name]) => {
    const o = document.createElement('option');
    o.value = code;
    o.textContent = `${code} — ${name}`;
    curSel.appendChild(o);
  });
  curSel.value = CUR;
  curSel.addEventListener('change', () => { CUR = curSel.value; compute(); });
  const results = document.getElementById('rf-results');
  const table = document.getElementById('rf-table');
  const status = document.getElementById('rf-status');
  let summaryText = '';
  let yearRows = [];

  function setStatus(msg) {
    status.textContent = msg || '';
  }

  function cell(tag, text, style, bold) {
    const el = document.createElement(tag);
    el.textContent = text;
    el.style.cssText = (style || cellStyle) + (bold ? 'font-weight:600;' : '');
    return el;
  }

  function compute() {
    const balance = Math.max(0, val('rf-balance'));
    const oldRate = Math.max(0, val('rf-rate'));
    const oldMonths = Math.max(1, Math.round(val('rf-term') * 12));
    const homeValue = Math.max(0, val('rf-home'));
    const bracket = Math.max(0, val('rf-bracket'));
    const newRate = Math.max(0, val('rf-newrate'));
    const newMonths = Math.max(1, Math.round(val('rf-newterm') * 12));
    const closingCosts = Math.max(0, val('rf-costs'));
    const cashOut = Math.max(0, val('rf-cashout'));
    const roll = document.getElementById('rf-roll').value === 'yes';
    const biweekly = document.getElementById('rf-biweekly').checked;

    if (balance <= 0) {
      results.innerHTML = '<p style="margin:0;color:var(--muted);">Enter your remaining mortgage balance to see the comparison.</p>';
      table.innerHTML = '';
      summaryText = '';
      return;
    }

    const old = buildSchedule(balance, oldRate, oldMonths);
    const newLoan = balance + cashOut + (roll ? closingCosts : 0);
    const newPlan = buildSchedule(newLoan, newRate, newMonths);

    let newPay = newPlan.pay;
    let newTotalInterest = newPlan.totalInterest;
    let newPayoffMonths = newPlan.rows.length;
    let bw = null;

    if (biweekly) {
      bw = biweeklyResult(newLoan, newRate, newPlan.pay);
      newPay = newPlan.pay / 2; // per bi-weekly payment
      newTotalInterest = bw.totalInterest;
      newPayoffMonths = Math.round(bw.months);
    }

    const oldPay = old.pay;
    const monthlyOld = oldPay;
    const monthlyNew = newPlan.pay; // monthly-equivalent for apples-to-apples savings
    const monthlySavings = monthlyOld - monthlyNew;
    const upfrontCash = closingCosts - (roll ? closingCosts : 0);
    const breakEvenMonths = monthlySavings > 0 && upfrontCash > 0 ? Math.ceil(upfrontCash / monthlySavings) : 0;

    const interestSavings = old.totalInterest - newTotalInterest;
    const totalCostOld = old.totalInterest;
    const totalCostNew = newTotalInterest + upfrontCash;
    const netLifetime = totalCostOld - totalCostNew;

    // First-year interest for tax-deduction comparison.
    const oldFirstYear = old.rows.slice(0, 12).reduce((s, r) => s + r.interest, 0);
    const newFirstYear = newPlan.rows.slice(0, 12).reduce((s, r) => s + r.interest, 0);
    const oldTaxSaving = oldFirstYear * (bracket / 100);
    const newTaxSaving = newFirstYear * (bracket / 100);
    const taxSavingChange = newTaxSaving - oldTaxSaving;

    const ltv = homeValue > 0 ? (newLoan / homeValue) * 100 : 0;

    // ---- Results cards ----
    results.innerHTML = '';

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;';

    function stat(label, value, sub, color) {
      const box = document.createElement('div');
      box.style.cssText = 'background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:12px;min-width:0;';
      const l = document.createElement('div');
      l.style.cssText = 'font-size:0.78rem;color:var(--muted);';
      l.textContent = label;
      const v = document.createElement('div');
      v.style.cssText = 'font-size:1.15rem;font-weight:700;margin-top:2px;' + (color ? `color:${color};` : '');
      v.textContent = value;
      box.appendChild(l);
      box.appendChild(v);
      if (sub) {
        const s = document.createElement('div');
        s.style.cssText = 'font-size:0.76rem;color:var(--muted);margin-top:2px;';
        s.textContent = sub;
        box.appendChild(s);
      }
      grid.appendChild(box);
    }

    stat('Current Monthly P&I', money2(monthlyOld), `${fmtRate(oldRate)} · ${Math.round(oldMonths / 12)} yrs left`);
    stat('New Monthly P&I', money2(monthlyNew), `${fmtRate(newRate)} · ${Math.round(newMonths / 12)} yrs` + (roll ? ' · costs rolled in' : ''));
    stat(
      'Monthly Savings',
      (monthlySavings >= 0 ? '' : '−') + money2(Math.abs(monthlySavings)),
      monthlySavings >= 0 ? 'Lower payment' : 'Higher payment',
      monthlySavings >= 0 ? 'var(--success, #16a34a)' : 'var(--danger, #dc2626)'
    );
    stat(
      'Break-Even',
      breakEvenMonths > 0 ? `${breakEvenMonths} mo` : (upfrontCash <= 0 ? 'No upfront cost' : 'Never'),
      breakEvenMonths > 0 ? `≈ ${(breakEvenMonths / 12).toFixed(1)} years` : 'Not recovered by savings',
      breakEvenMonths > 0 && breakEvenMonths <= 36 ? 'var(--success, #16a34a)' : ''
    );
    stat('Lifetime Interest Saved', (interestSavings >= 0 ? '' : '−') + money(Math.abs(interestSavings)), 'New vs current loan', interestSavings >= 0 ? 'var(--success, #16a34a)' : 'var(--danger, #dc2626)');
    stat('Cash-Out Received', money(cashOut), cashOut > 0 ? `New loan ${money(newLoan)}` : 'No cash taken out');
    stat('New LTV', homeValue > 0 ? ltv.toFixed(1) + '%' : '—', homeValue > 0 && ltv > 80 ? 'Above 80% — PMI may apply' : 'No PMI expected', homeValue > 0 && ltv > 80 ? 'var(--warning, #d97706)' : '');
    stat('Tax Deduction Change (yr 1)', (taxSavingChange >= 0 ? '+' : '−') + money2(Math.abs(taxSavingChange)), `Interest deducted at ${bracket}%`);
    if (bw) {
      stat('Bi-Weekly Payment', money2(newPay), `Paid off in ${(bw.months / 12).toFixed(1)} yrs`);
      stat('Bi-Weekly Interest Saved', money(newPlan.totalInterest - bw.totalInterest), 'vs monthly new loan', 'var(--success, #16a34a)');
    }
    stat('Upfront Cash Needed', money(upfrontCash), roll ? 'Closing costs rolled into loan' : 'Closing costs at signing');

    results.appendChild(grid);

    const warn = document.createElement('p');
    warn.style.cssText = 'margin:12px 0 0;font-size:0.8rem;color:var(--muted);';
    if (ltv > 80) {
      warn.textContent = `Heads up: the new loan is ${ltv.toFixed(1)}% of the home value. Most lenders require private mortgage insurance (PMI) above 80% LTV, which adds cost not shown here.`;
    } else if (monthlySavings <= 0 && interestSavings < 0) {
      warn.textContent = 'This refinance raises both your payment and lifetime interest — review the term and rate before proceeding.';
    } else {
      warn.textContent = 'Estimates use principal & interest only. Property taxes, insurance, HOA and PMI are not included.';
    }
    results.appendChild(warn);

    // ---- Side-by-side amortization table ----
    table.innerHTML = '';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    ['Year', 'Current Balance', 'Current Interest', 'New Balance', 'New Interest', 'Interest Saved'].forEach((h, i) => {
      const th = document.createElement('th');
      th.textContent = h;
      th.style.cssText = headStyle + (i === 0 ? 'text-align:left;' : '');
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);

    const oldYears = yearTable(old.rows);
    const newYears = yearTable(newPlan.rows);
    const tbody = document.createElement('tbody');
    const maxYears = Math.max(oldYears.length, newYears.length);

    function getYear(years, y) {
      return years[y - 1] || { year: y, interest: 0, principal: 0, balance: 0 };
    }

    for (let y = 1; y <= maxYears; y++) {
      const o = getYear(oldYears, y);
      const n = getYear(newYears, y);
      const tr = document.createElement('tr');
      tr.appendChild(cell('td', String(y), cellStyle + 'text-align:left;'));
      tr.appendChild(cell('td', o.balance > 0 ? money(o.balance) : '—'));
      tr.appendChild(cell('td', o.interest > 0 ? money(o.interest) : '—'));
      tr.appendChild(cell('td', n.balance > 0 ? money(n.balance) : '—'));
      tr.appendChild(cell('td', n.interest > 0 ? money(n.interest) : '—'));
      const saved = o.interest - n.interest;
      tr.appendChild(cell('td', o.interest > 0 || n.interest > 0 ? (saved >= 0 ? '' : '−') + money(Math.abs(saved)) : '—'));
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);

    const note = document.getElementById('rf-note');
    note.textContent = `Totals — current interest ${money(old.totalInterest)} over ${Math.round(oldMonths / 12)} yrs; new interest ${money(newTotalInterest)} over ${(newPayoffMonths / 12).toFixed(1)} yrs${roll ? ' with closing costs financed' : ''}.`;

    yearRows = [];
    for (let y = 1; y <= maxYears; y++) {
      const o = getYear(oldYears, y);
      const n = getYear(newYears, y);
      yearRows.push({
        year: y,
        oldBalance: Math.round(o.balance),
        oldInterest: Math.round(o.interest),
        newBalance: Math.round(n.balance),
        newInterest: Math.round(n.interest)
      });
    }

    summaryText = [
      'Refinance Calculator — Tools Maya',
      '',
      `Current: ${money(balance)} at ${fmtRate(oldRate)} for ${Math.round(oldMonths / 12)} yrs — ${money2(monthlyOld)}/mo`,
      `New: ${money(newLoan)} at ${fmtRate(newRate)} for ${Math.round(newMonths / 12)} yrs — ${money2(monthlyNew)}/mo`,
      cashOut > 0 ? `Cash-out: ${money(cashOut)}` : '',
      `Closing costs: ${money(closingCosts)}${roll ? ' (rolled into loan)' : ''}`,
      `Monthly savings: ${money2(monthlySavings)}`,
      breakEvenMonths > 0 ? `Break-even: ${breakEvenMonths} months` : 'Break-even: n/a',
      `Lifetime interest saved: ${money(interestSavings)}`,
      `Tax deduction change (year 1): ${money2(taxSavingChange)} at ${bracket}% bracket`,
      bw ? `Bi-weekly payment: ${money2(newPay)} — paid off in ${(bw.months / 12).toFixed(1)} yrs` : '',
      '',
      'Estimates exclude taxes, insurance, HOA and PMI. 100% client-side.'
    ].filter(Boolean).join('\n');

    setStatus('');
  }

  for (const id of ids) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.addEventListener('input', compute);
    el.addEventListener('change', compute);
  }

  document.getElementById('rf-copy').addEventListener('click', () => {
    if (!summaryText) { setStatus('Nothing to copy yet.'); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summaryText)
        .then(() => setStatus('Summary copied to your clipboard.'))
        .catch(() => setStatus('Copy blocked — select the numbers manually.'));
    } else {
      setStatus('Copy blocked — select the numbers manually.');
    }
  });

  document.getElementById('rf-csv').addEventListener('click', () => {
    if (!yearRows.length) { setStatus('Nothing to download yet.'); return; }
    setStatus('Preparing CSV…');
    const lines = ['Year,Current Balance,Current Interest,New Balance,New Interest'];
    for (const r of yearRows) {
      lines.push(`${r.year},${r.oldBalance},${r.oldInterest},${r.newBalance},${r.newInterest}`);
    }
    try {
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'refinance-comparison.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatus('CSV downloaded.');
    } catch (err) {
      setStatus('Download failed — copy the summary instead.');
    }
  });

  document.getElementById('rf-reset').addEventListener('click', () => {
    const defaults = {
      'rf-balance': 280000, 'rf-rate': 6.5, 'rf-term': 24, 'rf-home': 400000,
      'rf-bracket': 22, 'rf-newrate': 5.5, 'rf-newterm': 30, 'rf-costs': 5000, 'rf-cashout': 0
    };
    for (const [id, v] of Object.entries(defaults)) {
      const el = document.getElementById(id);
      if (el) el.value = v;
    }
    document.getElementById('rf-roll').value = 'no';
    document.getElementById('rf-biweekly').checked = false;
    setStatus('');
    compute();
  });

  compute();
}
