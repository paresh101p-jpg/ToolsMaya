/*
 * Motorcycle Loan EMI Calculator — 100% client-side.
 * Calculates monthly EMI, total interest, total payable, down payment,
 * insurance and road tax, on-road price and amortization schedule for a bike loan.
 * Supports prepayment, side-by-side loan comparison, multi-currency (15 countries),
 * CSV export and shareable result link. Nothing is uploaded.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const labelStyle = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;';
const btnStyle =
  'padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;';

const CURRENCIES = {
  inr: { symbol: '\u20b9', locale: 'en-IN', fractionalDigits: 0, grouping: 'indian', label: 'Indian Rupee (\u20b9) — Lakhs/Crores' },
  usd: { symbol: '$', locale: 'en-US', fractionalDigits: 2, grouping: 'international', label: 'US Dollar ($)' },
  eur: { symbol: '\u20ac', locale: 'en-EU', fractionalDigits: 2, grouping: 'international', label: 'Euro (\u20ac)' },
  gbp: { symbol: '\u00a3', locale: 'en-GB', fractionalDigits: 2, grouping: 'international', label: 'British Pound (\u00a3)' },
  aud: { symbol: 'A$', locale: 'en-AU', fractionalDigits: 2, grouping: 'international', label: 'Australian Dollar (A$)' },
  cad: { symbol: 'C$', locale: 'en-CA', fractionalDigits: 2, grouping: 'international', label: 'Canadian Dollar (C$)' },
  sgd: { symbol: 'S$', locale: 'en-SG', fractionalDigits: 2, grouping: 'international', label: 'Singapore Dollar (S$)' },
  aed: { symbol: 'AED', locale: 'en-AE', fractionalDigits: 2, grouping: 'international', label: 'UAE Dirham (AED)' },
  sar: { symbol: 'SAR', locale: 'ar-SA', fractionalDigits: 2, grouping: 'international', label: 'Saudi Riyal (SAR)' },
  qar: { symbol: 'QAR', locale: 'en-QA', fractionalDigits: 2, grouping: 'international', label: 'Qatari Riyal (QAR)' },
  kwd: { symbol: 'KWD', locale: 'en-KW', fractionalDigits: 3, grouping: 'international', label: 'Kuwaiti Dinar (KWD)' },
  bhd: { symbol: 'BHD', locale: 'en-BH', fractionalDigits: 3, grouping: 'international', label: 'Bahraini Dinar (BHD)' },
  omr: { symbol: 'OMR', locale: 'en-OM', fractionalDigits: 3, grouping: 'international', label: 'Omani Rial (OMR)' },
  jod: { symbol: 'JOD', locale: 'en-JO', fractionalDigits: 3, grouping: 'international', label: 'Jordanian Dinar (JOD)' },
  pkr: { symbol: 'PKR', locale: 'en-PK', fractionalDigits: 0, grouping: 'international', label: 'Pakistani Rupee (PKR)' },
  bdt: { symbol: 'BDT', locale: 'en-BD', fractionalDigits: 2, grouping: 'international', label: 'Bangladeshi Taka (BDT)' }
};

function formatNumber(n, cfg) {
  n = Number(n) || 0;
  const intl = new Intl.NumberFormat(cfg.locale, {
    minimumFractionDigits: cfg.fractionalDigits,
    maximumFractionDigits: cfg.fractionalDigits,
    useGrouping: true
  });
  return intl.format(n);
}

function money(n, cfg) {
  return cfg.symbol + ' ' + formatNumber(n, cfg);
}

function moneyShort(n, cfg) {
  n = Number(n) || 0;
  if (cfg.grouping === 'indian') {
    const abs = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    if (abs >= 10000000) {
      return sign + cfg.symbol + ' ' + (abs / 10000000).toFixed(2) + ' Cr';
    }
    if (abs >= 100000) {
      return sign + cfg.symbol + ' ' + (abs / 100000).toFixed(2) + ' Lakh';
    }
  }
  return money(n, cfg);
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;">
          Motorcycle loan EMI calculator · Monthly installment, down payment, insurance & road tax, on-road price · Amortization, prepayment, loan comparison · 15 currencies · 100% local, no uploads.
        </p>
      </section>

      <!-- Currency & Bike Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          Bike &amp; Loan Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="${labelStyle}">Currency</label>
            <select id="mle-currency" style="${selectStyle()}">
              ${Object.entries(CURRENCIES).map(([k, c]) => `<option value="${k}">${c.label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="${labelStyle}">Ex-Showroom Price</label>
            <input id="mle-price" type="number" min="1000" step="1000" value="150000" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}">Down Payment (%)</label>
            <input id="mle-down-pct" type="number" min="0" max="100" step="1" value="15" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}">Annual Interest Rate (%)</label>
            <input id="mle-rate" type="number" min="0" max="100" step="0.01" value="9.5" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}">Loan Tenure (Years)</label>
            <input id="mle-years" type="number" min="1" max="10" step="1" value="3" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}">Insurance (% of price)</label>
            <input id="mle-ins-pct" type="number" min="0" max="30" step="0.1" value="4" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}">Road Tax (% of price)</label>
            <input id="mle-tax-pct" type="number" min="0" max="30" step="0.1" value="8" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          Cost Breakdown
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Down Payment</div>
            <div style="font-size:1.4rem;font-weight:700;color:#10b981;" id="res-down">\u20b90</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Insurance + Road Tax</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-extras">\u20b90</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Loan Amount</div>
            <div style="font-size:1.4rem;font-weight:700;" id="res-loan">\u20b90</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Monthly EMI</div>
            <div style="font-size:1.6rem;font-weight:700;color:#10b981;" id="res-emi">\u20b90</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Interest</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="res-interest">\u20b90</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Payable</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-total">\u20b90</div>
          </div>
        </div>
        <p id="mle-status" style="font-size:0.8rem;color:var(--muted);margin-top:8px;min-height:1.2em;"></p>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" style="${btnStyle}">Copy</button>
          <button id="btn-export" style="${btnStyle}">Export CSV</button>
          <button id="btn-share" style="${btnStyle}">Share Link</button>
          <button id="btn-print" style="${btnStyle}">Print</button>
          <button id="btn-reset" style="${btnStyle}">Clear</button>
        </div>
      </section>

      <!-- Amortization table -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Month-by-Month Breakdown</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:6px 4px;color:var(--muted);">Month</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">EMI</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Interest</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Principal</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Prepayment</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Balance</th>
              </tr>
            </thead>
            <tbody id="mle-amort-table"></tbody>
          </table>
        </div>
      </section>

      <!-- Prepayment -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 11H5m14 0a2 2 0 012 2v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 012-2m14 0V9a2 2 0 00-2-2H5a2 2 0 00-2 2v2a2 2 0 002 2zM6 8h2M16 8h2M6 16h2M16 16h2"/></svg>
          Prepayment / Extra Payment
        </h3>
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          <input id="mle-prepay-enabled" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
          <label style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">Make extra / prepayment during the loan</label>
        </div>
        <div id="mle-prepay-options" style="display:none;margin-top:10px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="${labelStyle}">One-time Prepayment Amount</label>
            <input id="mle-prepay-amount" type="number" min="0" step="1000" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}">Month to Apply Prepayment</label>
            <input id="mle-prepay-month" type="number" min="1" step="1" value="12" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}">Extra Monthly Payment</label>
            <input id="mle-extra-monthly" type="number" min="0" step="500" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}">Extra Payments Start Month</label>
            <input id="mle-extra-start" type="number" min="1" step="1" value="1" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Loan Comparison -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;">
          <h3 style="margin:0;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
            Compare Two Bike Loan Offers
          </h3>
          <button id="btn-toggle-compare" style="${btnStyle}">Add scenario to compare</button>
        </div>
        <div id="mle-compare-panel" style="display:none;flex-direction:column;gap:10px;min-width:0;">
          <p style="margin:0;font-size:0.8rem;color:var(--muted);">Scenario B starts from your current entries — change any field to see the difference.</p>
          <div id="mle-compare-inputs" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;">
            <div>
              <label style="${labelStyle}">Ex-Showroom Price</label>
              <input id="mle-price-b" type="number" min="1000" step="1000" value="150000" style="${inputStyle}" />
            </div>
            <div>
              <label style="${labelStyle}">Down Payment (%)</label>
              <input id="mle-down-pct-b" type="number" min="0" max="100" step="1" value="15" style="${inputStyle}" />
            </div>
            <div>
              <label style="${labelStyle}">Annual Interest Rate (%)</label>
              <input id="mle-rate-b" type="number" min="0" max="100" step="0.01" value="9.5" style="${inputStyle}" />
            </div>
            <div>
              <label style="${labelStyle}">Loan Tenure (Years)</label>
              <input id="mle-years-b" type="number" min="1" max="10" step="1" value="3" style="${inputStyle}" />
            </div>
            <div>
              <label style="${labelStyle}">Insurance (%)</label>
              <input id="mle-ins-pct-b" type="number" min="0" max="30" step="0.1" value="4" style="${inputStyle}" />
            </div>
            <div>
              <label style="${labelStyle}">Road Tax (%)</label>
              <input id="mle-tax-pct-b" type="number" min="0" max="30" step="0.1" value="8" style="${inputStyle}" />
            </div>
          </div>
          <div style="display:flex;gap:8px;min-width:0;">
            <button id="mle-compare-copy" style="${btnStyle}">Copy A → B</button>
            <button id="mle-compare-swap" style="${btnStyle}">Swap A ↔ B</button>
            <button id="mle-compare-clear" style="${btnStyle}">Clear</button>
          </div>
          <div id="mle-compare-table-wrap" style="overflow-x:auto;min-width:0;">
            <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
              <thead>
                <tr style="border-bottom:2px solid var(--border-outer);">
                  <th style="text-align:left;padding:8px 4px;color:var(--muted);">Item</th>
                  <th style="text-align:right;padding:8px 4px;color:var(--muted);">Loan A</th>
                  <th style="text-align:right;padding:8px 4px;color:var(--muted);">Loan B</th>
                  <th style="text-align:right;padding:8px 4px;color:var(--muted);">Difference</th>
                </tr>
              </thead>
              <tbody id="mle-compare-table"></tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#mle-status');
  const prepayBox = q('#mle-prepay-options');

  function selectStyle() {
    return 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
  }

  q('#mle-prepay-enabled').addEventListener('change', () => {
    prepayBox.style.display = q('#mle-prepay-enabled').checked ? 'grid' : 'none';
    runAll();
  });

  function getCurrency() {
    return CURRENCIES[q('#mle-currency').value] || CURRENCIES.inr;
  }

  function computeBase(principal, annualRate, years) {
    const monthlyRate = annualRate / 100 / 12;
    const months = years * 12;
    let emi;
    if (monthlyRate === 0) {
      emi = principal / months;
    } else {
      const onePlusRn = Math.pow(1 + monthlyRate, months);
      emi = principal * monthlyRate * onePlusRn / (onePlusRn - 1);
    }
    let remaining = principal;
    let totalInterest = 0;
    let totalPaid = 0;
    const monthsUsed = [];
    for (let m = 1; m <= months; m++) {
      const interest = remaining * monthlyRate;
      const principalPart = emi - interest;
      const endBalance = Math.max(remaining - principalPart, 0);
      totalInterest += interest;
      totalPaid += emi;
      monthsUsed.push(m);
      remaining = endBalance;
      if (remaining <= 0) break;
    }
    return { emi, totalInterest, totalPaid, months: monthsUsed.length };
  }

  function compute(p) {
    const exShowroom = Number(p.exShowroom) || 0;
    const downPct = Number(p.downPct) || 0;
    const annualRate = Number(p.annualRate) || 0;
    const years = Number(p.years) || 0;
    const insPct = Number(p.insPct) || 0;
    const taxPct = Number(p.taxPct) || 0;
    const currency = p.cfg;

    if (exShowroom <= 0) {
      return { valid: false, message: 'Please enter an ex-showroom price greater than 0.' };
    }
    if (years <= 0) {
      return { valid: false, message: 'Please enter a tenure greater than 0.' };
    }

    const downPayment = exShowroom * (downPct / 100);
    const insurance = exShowroom * (insPct / 100);
    const roadTax = exShowroom * (taxPct / 100);
    const onRoadPrice = exShowroom + insurance + roadTax;
    const loanAmount = onRoadPrice - downPayment;
    const monthlyRate = annualRate / 100 / 12;
    const totalMonths = years * 12;
    const prepayEnabled = p.prepayEnabled;
    const prepayAmount = p.prepayAmount || 0;
    const prepayMonth = Math.max(1, Math.min(totalMonths, p.prepayMonth || 12));
    const extraMonthly = p.extraMonthly || 0;
    const extraStart = Math.max(1, Math.min(totalMonths, p.extraStart || 1));

    const base = computeBase(loanAmount, annualRate, years);

    let remaining = loanAmount;
    let totalInterest = 0;
    let totalPaid = 0;
    let month = 0;
    const schedule = [];

    let baseEmi;
    if (monthlyRate === 0) {
      baseEmi = loanAmount / totalMonths;
    } else {
      const onePlusRn = Math.pow(1 + monthlyRate, totalMonths);
      baseEmi = loanAmount * monthlyRate * onePlusRn / (onePlusRn - 1);
    }

    while (remaining > 0 && month < totalMonths * 2) {
      month++;
      const interestThisMonth = remaining * monthlyRate;
      const payoffAmount = remaining + interestThisMonth;
      let emi = baseEmi;
      if (emi > payoffAmount) emi = payoffAmount;

      let extraPayment = 0;
      if (month >= extraStart) extraPayment = extraMonthly;

      let prepaymentThisMonth = 0;
      if (prepayEnabled && month === prepayMonth) {
        prepaymentThisMonth = Math.min(prepayAmount, remaining);
      }

      remaining -= prepaymentThisMonth;
      const interest = remaining * monthlyRate;
      const principalFromEmi = emi - interest;
      const totalPrincipalPayment = principalFromEmi + extraPayment;
      const endBalance = Math.max(remaining - totalPrincipalPayment, 0);

      totalInterest += interest;
      totalPaid += emi + extraPayment + prepaymentThisMonth;

      schedule.push({
        month,
        emi,
        interest,
        principal: principalFromEmi,
        prepayment: prepaymentThisMonth + extraPayment,
        balance: endBalance
      });

      remaining = endBalance;
      if (remaining <= 0) break;
    }

    const actualMonths = schedule.length;
    const actualTotalPaid = schedule.reduce((s, r) => s + r.emi + r.prepayment, 0);
    const actualTotalInterest = schedule.reduce((s, r) => s + r.interest, 0);

    const interestSaved = Math.max(0, base.totalInterest - actualTotalInterest);
    const tenureReduced = Math.max(0, base.months - actualMonths);

    return {
      valid: true,
      downPayment,
      insurance,
      roadTax,
      onRoadPrice,
      loanAmount,
      emi: baseEmi,
      interest: actualTotalInterest,
      total: actualTotalPaid,
      months: actualMonths,
      schedule,
      message: '',
      baseTotalInterest: base.totalInterest,
      baseMonths: base.months,
      interestSaved,
      tenureReduced,
      currency,
      cfg: currency
    };
  }

  function render(r) {
    const cfg = r.cfg || getCurrency();
    if (!r.valid) {
      q('#res-down').textContent = cfg.symbol + '--';
      q('#res-extras').textContent = cfg.symbol + '--';
      q('#res-loan').textContent = cfg.symbol + '--';
      q('#res-emi').textContent = cfg.symbol + '--';
      q('#res-interest').textContent = cfg.symbol + '--';
      q('#res-total').textContent = cfg.symbol + '--';
      status.style.color = '#ef4444';
      status.textContent = r.message;
      q('#mle-amort-table').innerHTML = '';
      return;
    }

    q('#res-down').textContent = moneyShort(r.downPayment, cfg);
    q('#res-extras').textContent = moneyShort(r.insurance + r.roadTax, cfg);
    q('#res-loan').textContent = moneyShort(r.loanAmount, cfg);
    q('#res-emi').textContent = moneyShort(r.emi, cfg);
    q('#res-interest').textContent = moneyShort(r.interest, cfg);
    q('#res-total').textContent = moneyShort(r.total, cfg);

    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent =
      'Ex-showroom: ' + moneyShort(r.onRoadPrice - r.insurance - r.roadTax, cfg) +
      ' · On-road price: ' + moneyShort(r.onRoadPrice, cfg) +
      ' · Loan: ' + moneyShort(r.loanAmount, cfg) +
      ' · EMI: ' + moneyShort(r.emi, cfg);

    const tbody = q('#mle-amort-table');
    tbody.innerHTML = '';
    const showRows = Math.min(r.schedule.length, 120);
    for (let i = 0; i < showRows; i++) {
      const row = r.schedule[i];
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      tr.innerHTML =
        '<td style="padding:6px 4px;color:var(--text);">' + row.month + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + moneyShort(row.emi, cfg) + '</td>' +
        '<td style="padding:6px 4px;color:var(--muted);text-align:right;">' + moneyShort(row.interest, cfg) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + moneyShort(row.principal, cfg) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + moneyShort(row.prepayment, cfg) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;font-weight:600;">' + moneyShort(row.balance, cfg) + '</td>';
      tbody.appendChild(tr);
    }
    if (r.schedule.length > showRows) {
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      tr.innerHTML = '<td colspan="6" style="padding:8px;color:var(--muted);text-align:center;">… and ' + (r.schedule.length - showRows) + ' more month' + (r.schedule.length - showRows === 1 ? '' : 's') + '</td>';
      tbody.appendChild(tr);
    }
  }

  function runAll() {
    const cfg = getCurrency();
    const p = {
      exShowroom: Number(q('#mle-price').value) || 0,
      downPct: Number(q('#mle-down-pct').value) || 0,
      annualRate: Number(q('#mle-rate').value) || 0,
      years: Number(q('#mle-years').value) || 0,
      insPct: Number(q('#mle-ins-pct').value) || 0,
      taxPct: Number(q('#mle-tax-pct').value) || 0,
      prepayEnabled: q('#mle-prepay-enabled').checked,
      prepayAmount: Number(q('#mle-prepay-amount').value) || 0,
      prepayMonth: Number(q('#mle-prepay-month').value) || 12,
      extraMonthly: Number(q('#mle-extra-monthly').value) || 0,
      extraStart: Number(q('#mle-extra-start').value) || 1,
      cfg
    };
    render(compute(p));
    const panel = q('#mle-compare-panel');
    if (panel && panel.style.display !== 'none') renderComparison(compute(p), computeB());
  }

  function computeB() {
    const cfg = getCurrency();
    return compute({
      exShowroom: Number(q('#mle-price-b').value) || 0,
      downPct: Number(q('#mle-down-pct-b').value) || 0,
      annualRate: Number(q('#mle-rate-b').value) || 0,
      years: Number(q('#mle-years-b').value) || 0,
      insPct: Number(q('#mle-ins-pct-b').value) || 0,
      taxPct: Number(q('#mle-tax-pct-b').value) || 0,
      prepayEnabled: false,
      prepayAmount: 0,
      prepayMonth: 12,
      extraMonthly: 0,
      extraStart: 1,
      cfg
    });
  }

  function renderComparison(a, b) {
    const cfg = a.cfg || getCurrency();
    const rows = [
      { key: 'downPayment', label: 'Down Payment', fmt: (v) => moneyShort(v, cfg) },
      { key: 'loanAmount', label: 'Loan Amount', fmt: (v) => moneyShort(v, cfg) },
      { key: 'emi', label: 'Monthly EMI', fmt: (v) => moneyShort(v, cfg) },
      { key: 'interest', label: 'Total Interest', fmt: (v) => moneyShort(v, cfg) },
      { key: 'total', label: 'Total Payable', fmt: (v) => moneyShort(v, cfg) },
      { key: 'months', label: 'Tenure (Months)', fmt: (v) => v },
      { key: 'interestSaved', label: 'Interest Saved', fmt: (v) => moneyShort(v, cfg) },
      { key: 'tenureReduced', label: 'Tenure Reduced (Months)', fmt: (v) => v }
    ];
    const num = (o, key) => o[key] || 0;
    const tbody = q('#mle-compare-table');
    tbody.innerHTML = rows.map((r) => {
      const diff = num(b, r.key) - num(a, r.key);
      const fmtV = (o) => r.fmt(o[r.key]);
      return `<tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:6px 4px;color:var(--text);">${r.label}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${fmtV(a)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${fmtV(b)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;font-weight:700;">${diff >= 0 ? '+' : '−'}${r.fmt(Math.abs(diff))}</td>
      </tr>`;
    }).join('');
  }

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-toggle-compare').addEventListener('click', () => {
    const panel = q('#mle-compare-panel');
    const showing = panel.style.display !== 'none';
    panel.style.display = showing ? 'none' : 'flex';
    q('#btn-toggle-compare').textContent = showing ? 'Add scenario to compare' : 'Hide comparison';
    if (!showing) runAll();
  });

  q('#mle-compare-copy').addEventListener('click', () => {
    const pairs = [['price', 'price-b'], ['down-pct', 'down-pct-b'], ['rate', 'rate-b'],
                   ['years', 'years-b'], ['ins-pct', 'ins-pct-b'], ['tax-pct', 'tax-pct-b']];
    pairs.forEach(([a, b]) => { q('#mle-' + b).value = q('#mle-' + a).value; });
    runAll();
  });

  q('#mle-compare-swap').addEventListener('click', () => {
    const fields = ['price', 'down-pct', 'rate', 'years', 'ins-pct', 'tax-pct'];
    fields.forEach((f) => {
      const ea = q('#mle-' + f), eb = q('#mle-' + f + '-b');
      const t = ea.value; ea.value = eb.value; eb.value = t;
    });
    runAll();
  });

  q('#mle-compare-clear').addEventListener('click', () => {
    q('#mle-price-b').value = '150000';
    q('#mle-down-pct-b').value = '15';
    q('#mle-rate-b').value = '9.5';
    q('#mle-years-b').value = '3';
    q('#mle-ins-pct-b').value = '4';
    q('#mle-tax-pct-b').value = '8';
    runAll();
  });

  q('#btn-export').addEventListener('click', () => {
    const cfg = getCurrency();
    const p = {
      exShowroom: Number(q('#mle-price').value) || 0,
      downPct: Number(q('#mle-down-pct').value) || 0,
      annualRate: Number(q('#mle-rate').value) || 0,
      years: Number(q('#mle-years').value) || 0,
      insPct: Number(q('#mle-ins-pct').value) || 0,
      taxPct: Number(q('#mle-tax-pct').value) || 0,
      prepayEnabled: q('#mle-prepay-enabled').checked,
      prepayAmount: Number(q('#mle-prepay-amount').value) || 0,
      prepayMonth: Number(q('#mle-prepay-month').value) || 12,
      extraMonthly: Number(q('#mle-extra-monthly').value) || 0,
      extraStart: Number(q('#mle-extra-start').value) || 1,
      cfg
    };
    const r = compute(p);
    if (!r.valid) return;
    let csv = 'Month,EMI,Interest,Principal,Prepayment,Balance\n';
    for (const row of r.schedule) {
      csv += row.month + ',' +
        Number(row.emi.toFixed(2)) + ',' +
        Number(row.interest.toFixed(2)) + ',' +
        Number(row.principal.toFixed(2)) + ',' +
        Number(row.prepayment.toFixed(2)) + ',' +
        Number(row.balance.toFixed(2)) + '\n';
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'motorcycle-loan-amortization-schedule.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = 'Amortization schedule exported to CSV.';
  });

  q('#btn-share').addEventListener('click', () => {
    const p = {
      price: Number(q('#mle-price').value) || 0,
      downPct: Number(q('#mle-down-pct').value) || 0,
      rate: Number(q('#mle-rate').value) || 0,
      years: Number(q('#mle-years').value) || 0,
      insPct: Number(q('#mle-ins-pct').value) || 0,
      taxPct: Number(q('#mle-tax-pct').value) || 0,
      currency: q('#mle-currency').value,
      prepay: q('#mle-prepay-enabled').checked ? 1 : 0,
      prepayAmt: Number(q('#mle-prepay-amount').value) || 0,
      prepayMonth: Number(q('#mle-prepay-month').value) || 12,
      extra: Number(q('#mle-extra-monthly').value) || 0,
      extraStart: Number(q('#mle-extra-start').value) || 1
    };
    const hash = '#mle=' + btoa(JSON.stringify(p));
    const shareUrl = location.origin + location.pathname + hash;
    navigator.clipboard.writeText(shareUrl).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Shareable result link copied to clipboard.';
    });
  });

  try {
    const m = location.hash.match(/#mle=([^#]*)/);
    if (m) {
      const p = JSON.parse(atob(m[1]));
      q('#mle-price').value = p.price || '';
      q('#mle-down-pct').value = p.downPct || '';
      q('#mle-rate').value = p.rate || '';
      q('#mle-years').value = p.years || '';
      q('#mle-ins-pct').value = p.insPct || '';
      q('#mle-tax-pct').value = p.taxPct || '';
      if (p.currency) q('#mle-currency').value = p.currency;
      q('#mle-prepay-enabled').checked = p.prepay === 1;
      prepayBox.style.display = p.prepay === 1 ? 'grid' : 'none';
      q('#mle-prepay-amount').value = p.prepayAmt || '';
      q('#mle-prepay-month').value = p.prepayMonth || '';
      q('#mle-extra-monthly').value = p.extra || '';
      q('#mle-extra-start').value = p.extraStart || '';
    }
  } catch (e) {
    // ignore bad hash
  }

  q('#btn-copy').addEventListener('click', () => {
    const cfg = getCurrency();
    const p = {
      exShowroom: Number(q('#mle-price').value) || 0,
      downPct: Number(q('#mle-down-pct').value) || 0,
      annualRate: Number(q('#mle-rate').value) || 0,
      years: Number(q('#mle-years').value) || 0,
      insPct: Number(q('#mle-ins-pct').value) || 0,
      taxPct: Number(q('#mle-tax-pct').value) || 0,
      prepayEnabled: q('#mle-prepay-enabled').checked,
      prepayAmount: Number(q('#mle-prepay-amount').value) || 0,
      prepayMonth: Number(q('#mle-prepay-month').value) || 12,
      extraMonthly: Number(q('#mle-extra-monthly').value) || 0,
      extraStart: Number(q('#mle-extra-start').value) || 1,
      cfg
    };
    const r = compute(p);
    if (!r.valid) return;
    const txt = `Motorcycle Loan EMI: ${moneyShort(r.emi, cfg)} | Loan Amount: ${moneyShort(r.loanAmount, cfg)} | Down Payment: ${moneyShort(r.downPayment, cfg)} | Insurance + Tax: ${moneyShort(r.insurance + r.roadTax, cfg)} | Total Interest: ${moneyShort(r.interest, cfg)} | Total Payable: ${moneyShort(r.total, cfg)} | Months: ${r.months} | Interest Saved: ${moneyShort(r.interestSaved, cfg)} | Tenure Reduced: ${r.tenureReduced} months`;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#mle-currency').value = 'inr';
    q('#mle-price').value = '150000';
    q('#mle-down-pct').value = '15';
    q('#mle-rate').value = '9.5';
    q('#mle-years').value = '3';
    q('#mle-ins-pct').value = '4';
    q('#mle-tax-pct').value = '8';
    q('#mle-prepay-enabled').checked = false;
    prepayBox.style.display = 'none';
    q('#mle-prepay-amount').value = '0';
    q('#mle-prepay-month').value = '12';
    q('#mle-extra-monthly').value = '0';
    q('#mle-extra-start').value = '1';
    runAll();
    status.textContent = '';
  });

  runAll();
}
