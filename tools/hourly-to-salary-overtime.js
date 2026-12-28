/*
 * US Hourly to Salary & Overtime Calculator — 100% client-side.
 * Convert hourly wage to annual salary (or reverse salary to hourly) with 1.5x/2x overtime,
 * 2026 IRS federal brackets (Single / MFJ / HoH), FICA (Social Security + Medicare),
 * state tax estimate, pre-tax 401(k), and pay-period paycheck breakdown.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const labelStyle = 'font-size:0.82rem;color:var(--muted);display:block;';
const cardStyle = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;';

const CURRENCIES = [
  ['USD', 'US Dollar'], ['EUR', 'Euro'], ['GBP', 'British Pound'], ['INR', 'Indian Rupee'],
  ['CAD', 'Canadian Dollar'], ['AUD', 'Australian Dollar'], ['JPY', 'Japanese Yen'],
  ['AED', 'UAE Dirham'], ['SGD', 'Singapore Dollar'], ['CHF', 'Swiss Franc'],
  ['CNY', 'Chinese Yuan'], ['SAR', 'Saudi Riyal'], ['BRL', 'Brazilian Real'],
  ['NGN', 'Nigerian Naira'], ['ZAR', 'South African Rand']
];

// 2026 IRS Federal Income Tax Brackets & Standard Deductions (Rev. Proc. 2025-32)
export const STD_DEDUCTION_2026 = {
  single: 16100,
  married: 32200,
  hoh: 24150
};

export const FED_BRACKETS_2026 = {
  single: [
    { max: 12400, rate: 0.10 },
    { max: 50400, rate: 0.12 },
    { max: 105700, rate: 0.22 },
    { max: 201775, rate: 0.24 },
    { max: 256225, rate: 0.32 },
    { max: 640600, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ],
  married: [
    { max: 24800, rate: 0.10 },
    { max: 100800, rate: 0.12 },
    { max: 211400, rate: 0.22 },
    { max: 403550, rate: 0.24 },
    { max: 512450, rate: 0.32 },
    { max: 768700, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ],
  hoh: [
    { max: 17700, rate: 0.10 },
    { max: 67450, rate: 0.12 },
    { max: 105700, rate: 0.22 },
    { max: 201750, rate: 0.24 },
    { max: 256200, rate: 0.32 },
    { max: 640600, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ]
};

export const SS_WAGE_BASE_2026 = 184500;
const SS_RATE = 0.062;
const MEDICARE_RATE = 0.0145;
const ADDL_MEDICARE_RATE = 0.009;

// Approximate effective flat state tax rates for quick estimation
const STATE_RATES = {
  '': { label: 'None (Federal only)', rate: 0 },
  TX: { label: 'Texas (0%)', rate: 0 },
  FL: { label: 'Florida (0%)', rate: 0 },
  WA: { label: 'Washington (0%)', rate: 0 },
  NV: { label: 'Nevada (0%)', rate: 0 },
  IL: { label: 'Illinois (4.95% flat)', rate: 0.0495 },
  PA: { label: 'Pennsylvania (3.07% flat)', rate: 0.0307 },
  MA: { label: 'Massachusetts (5.0% flat)', rate: 0.05 },
  CO: { label: 'Colorado (4.4% flat)', rate: 0.044 },
  GA: { label: 'Georgia (5.19% est.)', rate: 0.0519 },
  CA: { label: 'California (~6.0% est. eff.)', rate: 0.06 },
  NY: { label: 'New York (~5.5% est. eff.)', rate: 0.055 }
};

export function calcFederalTax(taxable, filing = 'single') {
  const brackets = FED_BRACKETS_2026[filing] || FED_BRACKETS_2026.single;
  let tax = 0;
  let prev = 0;
  for (const b of brackets) {
    if (taxable <= prev) break;
    const amt = Math.min(taxable, b.max) - prev;
    tax += amt * b.rate;
    prev = b.max;
  }
  return tax;
}

export function calcFicaTax(gross, filing = 'single') {
  const ssWages = Math.min(gross, SS_WAGE_BASE_2026);
  const ssTax = ssWages * SS_RATE;
  const addlThresh = filing === 'married' ? 250000 : 200000;
  const medTax = gross * MEDICARE_RATE + Math.max(0, gross - addlThresh) * ADDL_MEDICARE_RATE;
  return { ssTax, medTax, totalFica: ssTax + medTax };
}

function parseStrictNumber(raw, { label, min = 0, max = Infinity, allowEmpty = false, emptyDefault = 0 }) {
  const str = String(raw ?? '').trim();
  if (str === '') {
    if (allowEmpty) return { ok: true, value: emptyDefault };
    return { ok: false, error: `${label} cannot be empty.` };
  }
  const n = Number(str);
  if (!Number.isFinite(n)) return { ok: false, error: `${label} must be a valid number.` };
  if (n < min) return { ok: false, error: `${label} must be at least ${min}.` };
  if (n > max) return { ok: false, error: `${label} must be at most ${max}.` };
  return { ok: true, value: n };
}

function formatMoney(n, currency, decimals = 0) {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(Number(n) || 0);
  } catch {
    return `${currency} ${(Number(n) || 0).toFixed(decimals)}`;
  }
}

export function mount(container) {
  let currency = 'USD';
  let mode = 'hourly'; // 'hourly' | 'reverse'

  container.textContent = '';

  const root = document.createElement('div');
  root.style.cssText = 'display:grid;gap:16px;width:100%;min-width:0;';

  const topRow = document.createElement('div');
  topRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;';

  const modeWrap = document.createElement('div');
  modeWrap.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';
  const tabHourly = document.createElement('button');
  tabHourly.id = 'tab-hourly';
  tabHourly.type = 'button';
  tabHourly.className = 'btn-primary btn-sm';
  tabHourly.textContent = 'Hourly → Salary';
  const tabReverse = document.createElement('button');
  tabReverse.id = 'tab-reverse';
  tabReverse.type = 'button';
  tabReverse.className = 'btn-ghost btn-sm';
  tabReverse.textContent = 'Salary → Hourly';
  modeWrap.append(tabHourly, tabReverse);

  const curWrap = document.createElement('div');
  curWrap.style.cssText = 'display:flex;gap:8px;align-items:center;';
  const curLabel = document.createElement('label');
  curLabel.htmlFor = 'hr-currency';
  curLabel.style.cssText = 'font-size:0.82rem;color:var(--muted);white-space:nowrap;';
  curLabel.textContent = 'Currency';
  const curSel = document.createElement('select');
  curSel.id = 'hr-currency';
  curSel.style.cssText = inputStyle + 'width:auto;margin-top:0;';
  CURRENCIES.forEach(([code, name]) => {
    const o = document.createElement('option');
    o.value = code;
    o.textContent = `${code} — ${name}`;
    curSel.appendChild(o);
  });
  curWrap.append(curLabel, curSel);
  topRow.append(modeWrap, curWrap);

  const errorBanner = document.createElement('div');
  errorBanner.id = 'hr-error';
  errorBanner.setAttribute('role', 'alert');
  errorBanner.style.cssText = 'display:none;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:10px 14px;border-radius:10px;font-size:0.88rem;';

  // Helper to build labeled input fields
  function makeField(id, labelText, opts = {}) {
    const wrap = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.htmlFor = id;
    lbl.style.cssText = labelStyle;
    lbl.textContent = labelText;
    const el = document.createElement('input');
    el.id = id;
    el.type = 'number';
    el.style.cssText = inputStyle;
    if (opts.min !== undefined) el.min = String(opts.min);
    if (opts.max !== undefined) el.max = String(opts.max);
    if (opts.step !== undefined) el.step = String(opts.step);
    if (opts.value !== undefined) el.value = String(opts.value);
    wrap.append(lbl, el);
    return { wrap, el };
  }

  function makeSelect(id, labelText, options, defaultVal) {
    const wrap = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.htmlFor = id;
    lbl.style.cssText = labelStyle;
    lbl.textContent = labelText;
    const sel = document.createElement('select');
    sel.id = id;
    sel.style.cssText = inputStyle;
    options.forEach(([val, text]) => {
      const o = document.createElement('option');
      o.value = val;
      o.textContent = text;
      sel.appendChild(o);
    });
    if (defaultVal !== undefined) sel.value = defaultVal;
    wrap.append(lbl, sel);
    return { wrap, el: sel };
  }

  // Section 1: Wage & Schedule
  const secWage = document.createElement('section');
  secWage.id = 'section-inputs';
  secWage.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;';
  const hWage = document.createElement('h3');
  hWage.style.cssText = 'margin:0 0 14px;font-size:1.05rem;';
  hWage.textContent = 'Wage & Work Schedule';
  const gridWage = document.createElement('div');
  gridWage.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;';

  const fRate = makeField('hr-rate', 'Hourly Rate', { min: 0.01, step: 0.01, value: 25 });
  const fTargetSalary = makeField('hr-target-salary', 'Target Annual Salary', { min: 1, step: 100, value: 60000 });
  fTargetSalary.wrap.style.display = 'none';
  const fRegHours = makeField('hr-weeks', 'Regular Hours / Week', { min: 0, max: 168, step: 0.5, value: 40 });
  const fOtHours = makeField('hr-ot', 'Extra OT Hours / Week', { min: 0, max: 168, step: 0.5, value: 0 });
  const fWksYr = makeField('hr-wks-yr', 'Weeks / Year', { min: 1, max: 52, step: 1, value: 52 });
  const fPto = makeField('hr-pto', 'Unpaid Time Off (days/yr)', { min: 0, max: 260, step: 1, value: 0 });
  const fFreq = makeSelect('hr-freq', 'Pay Frequency', [
    ['weekly', 'Weekly (52)'],
    ['biweekly', 'Bi-weekly (26)'],
    ['semimonthly', 'Semi-monthly (24)'],
    ['monthly', 'Monthly (12)']
  ], 'biweekly');
  const fState = makeSelect('hr-state', 'State Tax Estimate', Object.entries(STATE_RATES).map(([k, v]) => [k, v.label]), '');

  gridWage.append(fRate.wrap, fTargetSalary.wrap, fRegHours.wrap, fOtHours.wrap, fWksYr.wrap, fPto.wrap, fFreq.wrap, fState.wrap);
  secWage.append(hWage, gridWage);

  // Section 2: Overtime & Tax Rules
  const secRules = document.createElement('section');
  secRules.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;';
  const hRules = document.createElement('h3');
  hRules.style.cssText = 'margin:0 0 14px;font-size:1.05rem;';
  hRules.textContent = 'Overtime & Tax Filing (2026 IRS)';
  const gridRules = document.createElement('div');
  gridRules.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;';

  const fOtMult = makeSelect('ot-mult', 'Overtime Multiplier', [
    ['1.5', '1.5x (Time and a half)'],
    ['2.0', '2.0x (Double time)'],
    ['1.0', '1.0x (No premium)']
  ], '1.5');
  const fOtThresh = makeField('ot-thresh', 'OT Threshold (hrs/week)', { min: 0, max: 168, step: 0.5, value: 40 });
  const fFiling = makeSelect('filing-status', 'Filing Status', [
    ['single', 'Single ($16,100 std ded.)'],
    ['married', 'Married Filing Jointly ($32,200)'],
    ['hoh', 'Head of Household ($24,150)']
  ], 'single');
  gridRules.append(fOtMult.wrap, fOtThresh.wrap, fFiling.wrap);
  secRules.append(hRules, gridRules);

  // Section 3: Bonus & Deductions
  const secDeduct = document.createElement('section');
  secDeduct.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;';
  const hDeduct = document.createElement('h3');
  hDeduct.style.cssText = 'margin:0 0 14px;font-size:1.05rem;';
  hDeduct.textContent = 'Bonus, Commission & Deductions';
  const gridDeduct = document.createElement('div');
  gridDeduct.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;';

  const fBonus = makeField('hr-bonus', 'Annual Bonus', { min: 0, step: 100, value: 0 });
  const fComm = makeField('hr-commission', 'Annual Commission', { min: 0, step: 100, value: 0 });
  const fK401 = makeField('hr-k401', 'Pre-tax 401(k) (%)', { min: 0, max: 100, step: 0.5, value: 0 });
  const fHealth = makeField('hr-health', 'Health Insurance ($/mo)', { min: 0, step: 10, value: 0 });
  gridDeduct.append(fBonus.wrap, fComm.wrap, fK401.wrap, fHealth.wrap);
  secDeduct.append(hDeduct, gridDeduct);

  // Section 4: Results
  const secRes = document.createElement('section');
  secRes.id = 'section-results';
  secRes.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;';
  const hRes = document.createElement('h3');
  hRes.style.cssText = 'margin:0 0 14px;font-size:1.05rem;';
  hRes.textContent = 'Annual Breakdown & Paycheck';

  const resGrid = document.createElement('div');
  resGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;margin-bottom:14px;';

  function makeCard(id, label, color) {
    const c = document.createElement('div');
    c.style.cssText = cardStyle;
    const l = document.createElement('div');
    l.style.cssText = 'font-size:0.8rem;color:var(--muted);';
    l.textContent = label;
    const v = document.createElement('div');
    v.id = id;
    v.style.cssText = `font-size:1.25rem;font-weight:700;${color ? `color:${color};` : ''}`;
    v.textContent = '—';
    c.append(l, v);
    return { c, v };
  }

  const cEqHourly = makeCard('res-hourly', 'Effective Hourly Rate', '#2563eb');
  const cRegular = makeCard('res-regular', 'Regular Pay (Annual)');
  const cOt = makeCard('res-ot', 'Overtime Pay (Annual)', '#10b981');
  const cGross = makeCard('res-gross', 'Gross Annual Pay');
  const cFed = makeCard('res-tax', 'Est. Federal Tax (2026)', '#ef4444');
  const cFica = makeCard('res-fica', 'FICA (SS + Medicare)', '#ef4444');
  const cState = makeCard('res-state-tax', 'Est. State Tax', '#ef4444');
  const cNet = makeCard('res-net-deduct', 'Net Take-Home (Annual)', '#059669');
  const cPaycheck = makeCard('res-paycheck', 'Paycheck / Period', '#059669');

  resGrid.append(cEqHourly.c, cRegular.c, cOt.c, cGross.c, cFed.c, cFica.c, cState.c, cNet.c, cPaycheck.c);

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const btnCopy = document.createElement('button');
  btnCopy.id = 'btn-copy';
  btnCopy.type = 'button';
  btnCopy.className = 'btn-ghost btn-sm';
  btnCopy.textContent = 'Copy Results';
  const btnReset = document.createElement('button');
  btnReset.id = 'btn-reset';
  btnReset.type = 'button';
  btnReset.className = 'btn-ghost btn-sm';
  btnReset.textContent = 'Reset Defaults';
  btnRow.append(btnCopy, btnReset);

  const status = document.createElement('p');
  status.id = 'inv-status';
  status.style.cssText = 'font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;';

  secRes.append(hRes, resGrid, btnRow, status);

  // Section 5: Weekly & Annual Table
  const secTable = document.createElement('section');
  secTable.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;';
  const hTable = document.createElement('h3');
  hTable.style.cssText = 'margin:0 0 12px;font-size:1.05rem;';
  hTable.textContent = 'Paystub Summary Table';
  const tableWrap = document.createElement('div');
  tableWrap.style.cssText = 'overflow-x:auto;min-width:0;';
  const table = document.createElement('table');
  table.style.cssText = 'width:100%;border-collapse:collapse;font-size:0.85rem;';
  const thead = document.createElement('thead');
  const htr = document.createElement('tr');
  htr.style.cssText = 'border-bottom:2px solid var(--border-outer);';
  [['Item', 'left'], ['Per Week', 'right'], ['Per Year', 'right']].forEach(([text, align]) => {
    const th = document.createElement('th');
    th.style.cssText = `text-align:${align};padding:8px 4px;color:var(--muted);`;
    th.textContent = text;
    htr.appendChild(th);
  });
  thead.appendChild(htr);
  const tbody = document.createElement('tbody');
  tbody.id = 'wk-table';
  table.append(thead, tbody);
  tableWrap.appendChild(table);
  secTable.append(hTable, tableWrap);

  root.append(topRow, errorBanner, secWage, secRules, secDeduct, secRes, secTable);
  container.appendChild(root);

  function addRow(label, wkVal, yrVal, { bold = false, color = '' } = {}) {
    const tr = document.createElement('tr');
    tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
    const td1 = document.createElement('td');
    td1.style.cssText = `padding:6px 4px;${bold ? 'font-weight:700;' : ''}${color ? `color:${color};` : 'color:var(--text);'}`;
    td1.textContent = label;
    const td2 = document.createElement('td');
    td2.style.cssText = `padding:6px 4px;text-align:right;${bold ? 'font-weight:700;' : ''}${color ? `color:${color};` : 'color:var(--muted);'}`;
    td2.textContent = wkVal;
    const td3 = document.createElement('td');
    td3.style.cssText = `padding:6px 4px;text-align:right;${bold ? 'font-weight:700;' : ''}${color ? `color:${color};` : 'color:var(--muted);'}`;
    td3.textContent = yrVal;
    tr.append(td1, td2, td3);
    tbody.appendChild(tr);
  }

  function clearOutputs(errMsg) {
    errorBanner.textContent = errMsg;
    errorBanner.style.display = 'block';
    [cEqHourly.v, cRegular.v, cOt.v, cGross.v, cFed.v, cFica.v, cState.v, cNet.v, cPaycheck.v].forEach(el => {
      el.textContent = '—';
    });
    tbody.textContent = '';
    btnCopy.disabled = true;
    status.textContent = '';
  }

  let lastCopyText = '';

  function runAll() {
    const vRate = mode === 'hourly'
      ? parseStrictNumber(fRate.el.value, { label: 'Hourly Rate', min: 0.01, max: 100000 })
      : { ok: true, value: 0 };
    const vTarget = mode === 'reverse'
      ? parseStrictNumber(fTargetSalary.el.value, { label: 'Target Annual Salary', min: 1, max: 50000000 })
      : { ok: true, value: 0 };
    const vReg = parseStrictNumber(fRegHours.el.value, { label: 'Regular Hours / Week', min: 0, max: 168 });
    const vOt = parseStrictNumber(fOtHours.el.value, { label: 'Extra OT Hours / Week', min: 0, max: 168 });
    const vWks = parseStrictNumber(fWksYr.el.value, { label: 'Weeks / Year', min: 1, max: 52 });
    const vPto = parseStrictNumber(fPto.el.value, { label: 'Unpaid Time Off (days/yr)', min: 0, max: 260, allowEmpty: true, emptyDefault: 0 });
    const vThresh = parseStrictNumber(fOtThresh.el.value, { label: 'OT Threshold', min: 0, max: 168 });
    const vBonus = parseStrictNumber(fBonus.el.value, { label: 'Annual Bonus', min: 0, allowEmpty: true, emptyDefault: 0 });
    const vComm = parseStrictNumber(fComm.el.value, { label: 'Annual Commission', min: 0, allowEmpty: true, emptyDefault: 0 });
    const vK401 = parseStrictNumber(fK401.el.value, { label: '401(k) Contribution (%)', min: 0, max: 100, allowEmpty: true, emptyDefault: 0 });
    const vHealth = parseStrictNumber(fHealth.el.value, { label: 'Health Insurance ($/mo)', min: 0, allowEmpty: true, emptyDefault: 0 });

    const firstErr = [vRate, vTarget, vReg, vOt, vWks, vPto, vThresh, vBonus, vComm, vK401, vHealth].find(x => !x.ok);
    if (firstErr) {
      clearOutputs(firstErr.error);
      return;
    }

    const paidWeeks = vWks.value - vPto.value / 5;
    if (paidWeeks <= 0) {
      clearOutputs('Paid weeks per year must be greater than 0 after unpaid time off.');
      return;
    }

    const regHoursEff = Math.min(vReg.value, vThresh.value);
    const otHoursEff = Math.max(0, vReg.value - vThresh.value) + vOt.value;
    const otMult = Number(fOtMult.el.value) || 1.5;
    const weeklyEquivHours = regHoursEff + otHoursEff * otMult;

    if (weeklyEquivHours <= 0) {
      clearOutputs('Total weekly working hours must be greater than 0.');
      return;
    }

    let rate = vRate.value;
    if (mode === 'reverse') {
      const targetBase = Math.max(0, vTarget.value - vBonus.value - vComm.value);
      rate = targetBase / (weeklyEquivHours * paidWeeks);
    }

    errorBanner.style.display = 'none';
    btnCopy.disabled = false;

    const filing = fFiling.el.value;
    const freqMap = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };
    const payPeriods = freqMap[fFreq.el.value] || 26;

    const regWeekly = regHoursEff * rate;
    const otWeekly = otHoursEff * rate * otMult;
    const weeklyGross = regWeekly + otWeekly;
    const regAnnual = regWeekly * paidWeeks;
    const otAnnual = otWeekly * paidWeeks;
    const annualGross = regAnnual + otAnnual + vBonus.value + vComm.value;

    const k401Amount = annualGross * (vK401.value / 100);
    const healthAnnual = vHealth.value * 12;
    const stdDed = STD_DEDUCTION_2026[filing] || STD_DEDUCTION_2026.single;
    // Pre-tax 401(k) reduces federal taxable income
    const taxable = Math.max(0, annualGross - k401Amount - stdDed);
    const fedTax = calcFederalTax(taxable, filing);
    const fica = calcFicaTax(annualGross, filing);
    const stateInfo = STATE_RATES[fState.el.value] || STATE_RATES[''];
    const stateTax = annualGross * stateInfo.rate;

    const totalTax = fedTax + fica.totalFica + stateTax;
    const totalDeductions = k401Amount + healthAnnual;
    const netAfterAll = annualGross - totalTax - totalDeductions;
    const paycheck = netAfterAll / payPeriods;

    cEqHourly.v.textContent = formatMoney(rate, currency, 2) + '/hr';
    cRegular.v.textContent = formatMoney(regAnnual, currency, 0);
    cOt.v.textContent = formatMoney(otAnnual, currency, 0);
    cGross.v.textContent = formatMoney(annualGross, currency, 0);
    cFed.v.textContent = formatMoney(fedTax, currency, 0);
    cFica.v.textContent = formatMoney(fica.totalFica, currency, 0);
    cState.v.textContent = formatMoney(stateTax, currency, 0);
    cNet.v.textContent = formatMoney(netAfterAll, currency, 0);
    cPaycheck.v.textContent = formatMoney(paycheck, currency, 0);

    tbody.textContent = '';
    addRow('Regular Pay', formatMoney(regWeekly, currency, 2), formatMoney(regAnnual, currency, 0));
    addRow(`Overtime Pay (${otMult}x)`, formatMoney(otWeekly, currency, 2), formatMoney(otAnnual, currency, 0));
    if (vBonus.value + vComm.value > 0) {
      addRow('Bonus & Commission', formatMoney((vBonus.value + vComm.value) / paidWeeks, currency, 2), formatMoney(vBonus.value + vComm.value, currency, 0));
    }
    addRow('Gross Pay', formatMoney(annualGross / 52, currency, 2), formatMoney(annualGross, currency, 0), { bold: true });
    addRow(`Pre-tax 401(k) (${vK401.value}%)`, `-${formatMoney(k401Amount / 52, currency, 2)}`, `-${formatMoney(k401Amount, currency, 0)}`);
    addRow(`Standard Deduction (${filing === 'married' ? 'MFJ' : filing === 'hoh' ? 'HoH' : 'Single'})`, '—', `-${formatMoney(stdDed, currency, 0)}`);
    addRow('Taxable Income', '—', formatMoney(taxable, currency, 0));
    addRow('Federal Income Tax (2026)', `-${formatMoney(fedTax / 52, currency, 2)}`, `-${formatMoney(fedTax, currency, 0)}`, { color: '#ef4444' });
    addRow('Social Security (6.2%)', `-${formatMoney(fica.ssTax / 52, currency, 2)}`, `-${formatMoney(fica.ssTax, currency, 0)}`, { color: '#ef4444' });
    addRow('Medicare (1.45% + addl.)', `-${formatMoney(fica.medTax / 52, currency, 2)}`, `-${formatMoney(fica.medTax, currency, 0)}`, { color: '#ef4444' });
    addRow(`State Tax (${stateInfo.label})`, `-${formatMoney(stateTax / 52, currency, 2)}`, `-${formatMoney(stateTax, currency, 0)}`, { color: '#ef4444' });
    addRow('Health Insurance (annual)', `-${formatMoney(healthAnnual / 52, currency, 2)}`, `-${formatMoney(healthAnnual, currency, 0)}`);
    addRow('Net Take-Home Pay', formatMoney(netAfterAll / 52, currency, 2), formatMoney(netAfterAll, currency, 0), { bold: true, color: '#059669' });

    const freqLabel = fFreq.el.value === 'weekly' ? 'weekly' : fFreq.el.value === 'biweekly' ? 'bi-weekly' : fFreq.el.value === 'semimonthly' ? 'semi-monthly' : 'monthly';
    lastCopyText = `Rate: ${cEqHourly.v.textContent} | Gross: ${cGross.v.textContent} | Federal Tax: ${cFed.v.textContent} | FICA: ${cFica.v.textContent} | State Tax: ${cState.v.textContent} | Net Take-Home: ${cNet.v.textContent} | ${freqLabel} paycheck: ${cPaycheck.v.textContent}`;
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = `Paid weeks: ${paidWeeks.toFixed(1)} · ${payPeriods} paychecks of ${formatMoney(paycheck, currency, 0)} (${freqLabel}).`;
  }

  function setMode(nextMode) {
    mode = nextMode;
    if (mode === 'hourly') {
      tabHourly.className = 'btn-primary btn-sm';
      tabReverse.className = 'btn-ghost btn-sm';
      fRate.wrap.style.display = '';
      fTargetSalary.wrap.style.display = 'none';
    } else {
      tabHourly.className = 'btn-ghost btn-sm';
      tabReverse.className = 'btn-primary btn-sm';
      fRate.wrap.style.display = 'none';
      fTargetSalary.wrap.style.display = '';
    }
    runAll();
  }

  tabHourly.addEventListener('click', () => setMode('hourly'));
  tabReverse.addEventListener('click', () => setMode('reverse'));
  curSel.addEventListener('change', () => { currency = curSel.value; runAll(); });

  root.querySelectorAll('input, select').forEach(el => {
    if (el === curSel) return;
    el.addEventListener('input', runAll);
    el.addEventListener('change', runAll);
  });

  btnCopy.addEventListener('click', () => {
    if (btnCopy.disabled || !lastCopyText) return;
    navigator.clipboard.writeText(lastCopyText).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Results copied to clipboard.';
    }).catch(() => {
      status.textContent = 'Clipboard unavailable. Copy manually from the table above.';
    });
  });

  btnReset.addEventListener('click', () => {
    fRate.el.value = '25';
    fTargetSalary.el.value = '60000';
    fRegHours.el.value = '40';
    fOtHours.el.value = '0';
    fWksYr.el.value = '52';
    fPto.el.value = '0';
    fFreq.el.value = 'biweekly';
    fState.el.value = '';
    fOtMult.el.value = '1.5';
    fOtThresh.el.value = '40';
    fFiling.el.value = 'single';
    fBonus.el.value = '0';
    fComm.el.value = '0';
    fK401.el.value = '0';
    fHealth.el.value = '0';
    currency = 'USD';
    curSel.value = 'USD';
    setMode('hourly');
  });

  runAll();
}
