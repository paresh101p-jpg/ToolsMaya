/*
 * Auto Loan Calculator — 100% client-side.
 * Monthly car payment with down payment, trade-in, sales tax, fees,
 * APR, loan term and optional extra payment. Full amortization schedule
 * plus interest saved by paying extra. No uploads, no sign-up — everything
 * runs locally in your browser.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const selectStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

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
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: CUR, maximumFractionDigits: 0 }).format(Number(n) || 0);
  } catch { return CUR + ' ' + (Number(n) || 0).toFixed(0); }
}

function fmtRate(n) {
  return Number(n || 0).toFixed(2) + '%';
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <!-- Currency -->
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;">
        <label style="font-size:0.82rem;color:var(--muted);white-space:nowrap;">Currency</label>
        <select id="alt-currency" style="${selectStyle}"></select>
      </div>

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.88rem;">
          Auto loan calculator · monthly payment, down payment & trade-in credit, sales tax & fees, APR & term, extra-payment savings, amortization schedule · 100% local, no uploads.
        </p>
      </section>

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="1" width="18" height="18" rx="2" ry="2"/><circle cx="5.5" cy="5.5" r="1.5"/><path d="M19 10l-2 1 2 1"/><path d="M14 3h4l2 5"/></svg>
          Car & Loan Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Car Price (\$)</label>
            <input id="alt-price" type="number" min="1000" step="1000" value="30000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Down Payment (\$)</label>
            <input id="alt-down" type="number" min="0" step="1000" value="6000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Trade-In Value (\$)</label>
            <input id="alt-trade" type="number" min="0" step="1000" value="4000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Sales Tax (%)</label>
            <input id="alt-tax" type="number" min="0" max="20" step="0.1" value="7" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Fees & Docs (\$)</label>
            <input id="alt-fees" type="number" min="0" step="100" value="400" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">APR (%)</label>
            <input id="alt-apr" type="number" min="0" max="30" step="0.1" value="6.5" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Loan Term (Months)</label>
            <input id="alt-term" type="number" min="6" max="96" step="6" value="60" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Extra /mo (\$)</label>
            <input id="alt-extra" type="number" min="0" step="50" value="0" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          Monthly Payment
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Monthly Payment</div>
            <div style="font-size:1.7rem;font-weight:800;color:#10b981;" id="res-payment">\$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Loan Amount</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-loan">\$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Interest</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="res-interest">\$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Payable</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-total">\$0</div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Interest Saved (extra)</div>
            <div style="font-size:1.3rem;font-weight:700;color:#0ea5e9;" id="res-saved">\$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Months Saved</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-months-saved">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Payoff Date</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-payoff">—</div>
          </div>
        </div>
        <p id="alt-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy Result</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Reset</button>
        </div>
      </section>

      <!-- Amortization table -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Month-by-Month Breakdown</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.82rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:6px 4px;color:var(--muted);">Month</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Payment</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Interest</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Principal</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Extra</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Balance</th>
              </tr>
            </thead>
            <tbody id="amort-table"></tbody>
          </table>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#alt-status');

  // Populate currency selector
  const curSel = q('#alt-currency');
  CURRENCIES.forEach(([code, name]) => {
    const o = document.createElement('option');
    o.value = code; o.textContent = `${code} — ${name}`;
    curSel.appendChild(o);
  });
  curSel.value = CUR;
  curSel.addEventListener('change', () => { CUR = curSel.value; runAll(); });

  function compute() {
    const price = Number(q('#alt-price').value) || 0;
    const down = Number(q('#alt-down').value) || 0;
    const trade = Number(q('#alt-trade').value) || 0;
    const taxPct = Number(q('#alt-tax').value) || 0;
    const fees = Number(q('#alt-fees').value) || 0;
    const apr = Number(q('#alt-apr').value) || 0;
    const term = Number(q('#alt-term').value) || 0;
    const extra = Number(q('#alt-extra').value) || 0;

    if (price <= 0) {
      return { valid: false, message: 'Please enter a car price greater than 0.' };
    }
    if (term <= 0) {
      return { valid: false, message: 'Please enter a loan term greater than 0.' };
    }

    // Taxable amount = price - trade-in (trade-in credit reduces taxable base in most US states)
    const taxableBase = Math.max(price - trade, 0);
    const tax = taxableBase * (taxPct / 100);

    // Amount financed = price - down - trade + tax + fees
    const loanAmount = price - down - trade + tax + fees;
    if (loanAmount <= 0) {
      return { valid: false, message: 'Loan amount after down payment / trade-in must be greater than 0.' };
    }

    const monthlyRate = apr / 100 / 12;
    const months = term;
    let basePayment;
    if (monthlyRate === 0) {
      basePayment = loanAmount / months;
    } else {
      const onePlusRn = Math.pow(1 + monthlyRate, months);
      basePayment = loanAmount * monthlyRate * onePlusRn / (onePlusRn - 1);
    }

    // Amortization with optional extra payment
    let remaining = loanAmount;
    let totalInterest = 0;
    let totalPaid = 0;
    let totalExtra = 0;
    let payoffMonth = months;
    const schedule = [];
    const startDate = new Date();
    startDate.setDate(1);
    for (let m = 1; m <= months; m++) {
      if (remaining <= 0) break;
      const interest = remaining * monthlyRate;
      const principalPart = basePayment - interest;
      const endBalance = Math.max(remaining - principalPart, 0);
      let extraThisMonth = 0;
      if (extra > 0 && endBalance > 0) {
        extraThisMonth = Math.min(extra, endBalance);
      }
      const finalBalance = Math.max(endBalance - extraThisMonth, 0);
      totalInterest += interest;
      totalPaid += basePayment + extraThisMonth;
      totalExtra += extraThisMonth;
      schedule.push({
        month: m,
        payment: basePayment,
        interest,
        principal: principalPart,
        extra: extraThisMonth,
        balance: finalBalance,
        date: new Date(startDate.getFullYear(), startDate.getMonth() + m, 1)
      });
      remaining = finalBalance;
      if (remaining <= 0) {
        payoffMonth = m;
        break;
      }
    }

    const actualMonths = schedule.length;
    const actualTotalPaid = schedule.reduce((s, r) => s + r.payment + r.extra, 0);
    const actualTotalInterest = schedule.reduce((s, r) => s + r.interest, 0);

    // Baseline (no extra) for comparison
    let baseRemaining = loanAmount;
    let baseTotalInterest = 0;
    let baseMonths = months;
    if (monthlyRate === 0) {
      baseTotalInterest = 0;
      baseMonths = months;
    } else {
      const onePlusRn = Math.pow(1 + monthlyRate, months);
      basePayment = loanAmount * monthlyRate * onePlusRn / (onePlusRn - 1);
      for (let m = 1; m <= months; m++) {
        if (baseRemaining <= 0) break;
        const interest = baseRemaining * monthlyRate;
        const principalPart = basePayment - interest;
        const endBalance = Math.max(baseRemaining - principalPart, 0);
        baseTotalInterest += interest;
        baseRemaining = endBalance;
        if (endBalance <= 0) {
          baseMonths = m;
          break;
        }
      }
    }

    const interestSaved = baseTotalInterest - actualTotalInterest;
    const monthsSaved = baseMonths - actualMonths;

    const payoffDate = actualMonths > 0 ? schedule[actualMonths - 1].date : null;

    return {
      valid: true,
      payment: basePayment,
      loan: loanAmount,
      interest: actualTotalInterest,
      total: actualTotalPaid,
      months: actualMonths,
      saved: interestSaved > 0 ? interestSaved : 0,
      monthsSaved: monthsSaved > 0 ? monthsSaved : 0,
      payoff: payoffDate,
      tax,
      loanAfterTrade: price - down - trade,
      schedule,
      message: ''
    };
  }

  function fmtDate(d) {
    if (!d) return '—';
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
  }

  function render(r) {
    if (!r.valid) {
      q('#res-payment').textContent = '$--';
      q('#res-loan').textContent = '$--';
      q('#res-interest').textContent = '$--';
      q('#res-total').textContent = '$--';
      q('#res-saved').textContent = '$--';
      q('#res-months-saved').textContent = '--';
      q('#res-payoff').textContent = '--';
      status.style.color = '#ef4444';
      status.textContent = r.message;
      q('#amort-table').innerHTML = '';
      return;
    }

    q('#res-payment').textContent = money(r.payment);
    q('#res-loan').textContent = money(r.loan);
    q('#res-interest').textContent = money(r.interest);
    q('#res-total').textContent = money(r.total);
    q('#res-saved').textContent = money(r.saved);
    q('#res-months-saved').textContent = r.monthsSaved;
    q('#res-payoff').textContent = fmtDate(r.payoff);

    const taxLine = r.tax > 0 ? ' + sales tax ' + money(r.tax) : '';
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent =
      'Loan ' + money(r.loanAfterTrade) + taxLine + ' · ' + money(r.payment) + '/mo · total interest ' +
      money(r.interest) + ' · payoff ' + fmtDate(r.payoff) + '.';

    const tbody = q('#amort-table');
    tbody.innerHTML = '';
    for (const row of r.schedule.slice(0, 120)) {
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      tr.innerHTML =
        '<td style="padding:6px 4px;color:var(--text);">' + row.month + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + money(row.payment) + '</td>' +
        '<td style="padding:6px 4px;color:var(--muted);text-align:right;">' + money(row.interest) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + money(row.principal) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + money(row.extra) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;font-weight:600;">' + money(row.balance) + '</td>';
      tbody.appendChild(tr);
    }
  }

  function runAll() {
    render(compute());
  }

  const inputs = container.querySelectorAll('input');
  inputs.forEach(inp => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const txt =
      'Auto Loan · Payment: ' + q('#res-payment').textContent +
      ' | Loan: ' + q('#res-loan').textContent +
      ' | Total Interest: ' + q('#res-interest').textContent +
      ' | Total Payable: ' + q('#res-total').textContent;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#alt-price').value = '30000';
    q('#alt-down').value = '6000';
    q('#alt-trade').value = '4000';
    q('#alt-tax').value = '7';
    q('#alt-fees').value = '400';
    q('#alt-apr').value = '6.5';
    q('#alt-term').value = '60';
    q('#alt-extra').value = '0';
    runAll();
    status.textContent = '';
  });

  runAll();

  // --- Pro Auto Loan Planner Suite (5-in-1) ---
  const proSec = document.createElement('section');
  proSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;display:grid;gap:14px;';
  const proTitle = document.createElement('h3');
  proTitle.style.cssText = 'margin:0;font-size:1.05rem;';
  proTitle.textContent = 'Pro Auto Loan Planner (Compare, Cash-Back vs APR, Affordability, EV Savings & State Tax)';

  const tabBar = document.createElement('div');
  tabBar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;';
  const proBody = document.createElement('div');
  proBody.style.cssText = 'display:grid;gap:12px;';

  const pmtCalc = (principal, apr, months) => {
    const r = (apr / 100) / 12;
    if (r === 0) return principal / months;
    return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  };

  const tabs = [
    { id: 'cmp', label: '3-Loan Comparison' },
    { id: 'cash', label: 'Cash-Back vs Low APR' },
    { id: 'aff', label: 'Affordability Calculator' },
    { id: 'ev', label: 'EV vs Gas Savings' },
    { id: 'tax', label: 'State Sales Tax' },
  ];

  const tabBtns = {};
  const renderTab = (id) => {
    Object.keys(tabBtns).forEach((k) => {
      tabBtns[k].style.background = k === id ? 'var(--accent, #2563eb)' : 'var(--bg)';
      tabBtns[k].style.color = k === id ? '#fff' : 'var(--text)';
    });
    proBody.textContent = '';

    const baseLoan = Math.max(1000, (Number(q('#alt-price').value) || 30000) - (Number(q('#alt-down').value) || 0) - (Number(q('#alt-trade').value) || 0));

    if (id === 'cmp') {
      const tblWrap = document.createElement('div');
      tblWrap.style.overflowX = 'auto';
      const tbl = document.createElement('table');
      tbl.style.cssText = 'width:100%;border-collapse:collapse;font-size:0.86rem;';
      const scenarios = [
        { name: 'Option A (48 mo @ 5.5%)', term: 48, apr: 5.5 },
        { name: 'Option B (60 mo @ 6.5%)', term: 60, apr: 6.5 },
        { name: 'Option C (72 mo @ 7.5%)', term: 72, apr: 7.5 },
      ];
      const hr = document.createElement('tr');
      ['Scenario', 'Loan Amount', 'Monthly Payment', 'Total Interest', 'Total Cost'].forEach((h) => {
        const th = document.createElement('th');
        th.style.cssText = 'text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);';
        th.textContent = h;
        hr.appendChild(th);
      });
      tbl.appendChild(hr);
      scenarios.forEach((s) => {
        const pmt = pmtCalc(baseLoan, s.apr, s.term);
        const tot = pmt * s.term;
        const tr = document.createElement('tr');
        [s.name, money(baseLoan), money(pmt), money(tot - baseLoan), money(tot)].forEach((v) => {
          const td = document.createElement('td');
          td.style.cssText = 'padding:8px;border-bottom:1px solid var(--border-outer);';
          td.textContent = v;
          tr.appendChild(td);
        });
        tbl.appendChild(tr);
      });
      tblWrap.appendChild(tbl);
      proBody.appendChild(tblWrap);
    } else if (id === 'cash') {
      const grid = document.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';
      const mkIn = (lbl, val) => {
        const d = document.createElement('div');
        const l = document.createElement('label');
        l.style.cssText = 'font-size:0.8rem;color:var(--muted);display:block;';
        l.textContent = lbl;
        const i = document.createElement('input');
        i.type = 'number';
        i.value = String(val);
        i.style.cssText = inputStyle;
        d.append(l, i);
        grid.appendChild(d);
        return i;
      };
      const cbInp = mkIn('Cash-Back Rebate', 2500);
      const hiApr = mkIn('Standard APR (%)', 6.9);
      const loApr = mkIn('Promo Low APR (%)', 1.9);
      const termInp = mkIn('Term (months)', 60);
      const out = document.createElement('div');
      out.style.cssText = 'padding:12px;border-radius:8px;background:var(--bg);border:1px solid var(--border-outer);font-size:0.88rem;';
      const calcCash = () => {
        const cb = Number(cbInp.value) || 0;
        const t = Math.max(12, Number(termInp.value) || 60);
        const p1 = pmtCalc(Math.max(0, baseLoan - cb), Number(hiApr.value) || 0, t) * t;
        const p2 = pmtCalc(baseLoan, Number(loApr.value) || 0, t) * t;
        const winner = p1 < p2 ? 'Cash-Back Rebate' : 'Promo Low APR';
        out.textContent = `Cash-Back Total: ${money(p1)} vs Low APR Total: ${money(p2)} — Winner: ${winner} (saves ${money(Math.abs(p1 - p2))}).`;
      };
      [cbInp, hiApr, loApr, termInp].forEach((el) => el.addEventListener('input', calcCash));
      calcCash();
      proBody.append(grid, out);
    } else if (id === 'aff') {
      const grid = document.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';
      const mkIn = (lbl, val) => {
        const d = document.createElement('div');
        const l = document.createElement('label');
        l.style.cssText = 'font-size:0.8rem;color:var(--muted);display:block;';
        l.textContent = lbl;
        const i = document.createElement('input');
        i.type = 'number';
        i.value = String(val);
        i.style.cssText = inputStyle;
        d.append(l, i);
        grid.appendChild(d);
        return i;
      };
      const budgetInp = mkIn('Target Monthly Payment', 500);
      const aprInp = mkIn('APR (%)', 6.5);
      const termInp = mkIn('Term (months)', 60);
      const downInp = mkIn('Down + Trade-In', 8000);
      const out = document.createElement('div');
      out.style.cssText = 'padding:12px;border-radius:8px;background:var(--bg);border:1px solid var(--border-outer);font-size:0.88rem;';
      const calcAff = () => {
        const pmt = Number(budgetInp.value) || 0;
        const r = (Number(aprInp.value) || 0) / 100 / 12;
        const n = Math.max(12, Number(termInp.value) || 60);
        const maxLoan = r === 0 ? pmt * n : pmt * ((Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n)));
        const maxPrice = maxLoan + (Number(downInp.value) || 0);
        out.textContent = `Max Loan: ${money(maxLoan)} | Max Vehicle Price (with down/trade-in): ${money(maxPrice)}.`;
      };
      [budgetInp, aprInp, termInp, downInp].forEach((el) => el.addEventListener('input', calcAff));
      calcAff();
      proBody.append(grid, out);
    } else if (id === 'ev') {
      const grid = document.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;';
      const mkIn = (lbl, val) => {
        const d = document.createElement('div');
        const l = document.createElement('label');
        l.style.cssText = 'font-size:0.8rem;color:var(--muted);display:block;';
        l.textContent = lbl;
        const i = document.createElement('input');
        i.type = 'number';
        i.value = String(val);
        i.style.cssText = inputStyle;
        d.append(l, i);
        grid.appendChild(d);
        return i;
      };
      const milesInp = mkIn('Annual Miles', 12000);
      const mpgInp = mkIn('Gas Car MPG', 28);
      const gasInp = mkIn('Gas Price ($/gal)', 3.5);
      const kwhInp = mkIn('Electricity ($/kWh)', 0.16);
      const out = document.createElement('div');
      out.style.cssText = 'padding:12px;border-radius:8px;background:var(--bg);border:1px solid var(--border-outer);font-size:0.88rem;';
      const calcEv = () => {
        const m = Number(milesInp.value) || 0;
        const gasCost = (m / Math.max(1, Number(mpgInp.value) || 28)) * (Number(gasInp.value) || 0);
        const evCost = (m / 3.5) * (Number(kwhInp.value) || 0);
        out.textContent = `Annual Gas Cost: ${money(gasCost)} vs EV Charging Cost: ${money(evCost)} — Estimated Annual Fuel Savings: ${money(Math.max(0, gasCost - evCost))}/yr.`;
      };
      [milesInp, mpgInp, gasInp, kwhInp].forEach((el) => el.addEventListener('input', calcEv));
      calcEv();
      proBody.append(grid, out);
    } else if (id === 'tax') {
      const sel = document.createElement('select');
      sel.style.cssText = selectStyle;
      const states = [
        ['Select US State Sales Tax...', ''],
        ['California (7.25%)', '7.25'],
        ['Texas (6.25%)', '6.25'],
        ['Florida (6.0%)', '6.0'],
        ['New York (4.0%)', '4.0'],
        ['Illinois (6.25%)', '6.25'],
        ['Washington (6.5%)', '6.5'],
        ['Oregon / Montana / Delaware (0%)', '0'],
      ];
      states.forEach(([lbl, v]) => {
        const o = document.createElement('option');
        o.value = v;
        o.textContent = lbl;
        sel.appendChild(o);
      });
      sel.addEventListener('change', () => {
        if (sel.value !== '') {
          q('#alt-tax').value = sel.value;
          runAll();
        }
      });
      proBody.appendChild(sel);
    }
  };

  tabs.forEach((t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t.label;
    b.style.cssText = 'padding:7px 12px;border-radius:8px;border:1px solid var(--border-outer);font-size:0.82rem;font-weight:600;cursor:pointer;';
    b.addEventListener('click', () => renderTab(t.id));
    tabBtns[t.id] = b;
    tabBar.appendChild(b);
  });

  proSec.append(proTitle, tabBar, proBody);
  container.firstElementChild.appendChild(proSec);
  renderTab('cmp');
}
