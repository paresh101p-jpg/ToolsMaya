const STANDARD_DEDUCTION = {
  single: 15000,
  mfj: 30000,
  hoh: 22500
};

const BRACKETS = {
  single: [
    [11925, 0.10],
    [48475, 0.12],
    [103350, 0.22],
    [197300, 0.24],
    [250525, 0.32],
    [626350, 0.35],
    [Infinity, 0.37]
  ],
  mfj: [
    [23850, 0.10],
    [96950, 0.12],
    [206700, 0.22],
    [394600, 0.24],
    [501050, 0.32],
    [751600, 0.35],
    [Infinity, 0.37]
  ],
  hoh: [
    [17000, 0.10],
    [64850, 0.12],
    [103350, 0.22],
    [197300, 0.24],
    [250500, 0.32],
    [626350, 0.35],
    [Infinity, 0.37]
  ]
};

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

function computeFederalTax(taxableIncome, status) {
  const inc = Math.max(0, taxableIncome);
  const brackets = BRACKETS[status] || BRACKETS.single;
  let tax = 0;
  let prev = 0;
  let marginal = 0.10;
  for (const [limit, rate] of brackets) {
    if (inc > prev) {
      const slice = Math.min(inc, limit) - prev;
      tax += slice * rate;
      marginal = rate;
      prev = limit;
    } else {
      break;
    }
  }
  return { tax, marginal };
}

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(container) {
  const wrap = el('div', 'max-width:960px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  // Input Card
  const inCard = el('div', cardCss + 'display:grid;gap:14px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;');

  function makeField(labelText, control) {
    const f = el('div');
    f.appendChild(el('label', labelCss, labelText));
    f.appendChild(control);
    return f;
  }

  const currencySel = el('select', inputCss);
  CURRENCIES.forEach((c) => {
    const opt = el('option', '', c.label);
    opt.value = c.code;
    currencySel.appendChild(opt);
  });

  const statusSel = el('select', inputCss);
  [
    ['single', 'Single / Married Filing Separately'],
    ['mfj', 'Married Filing Jointly'],
    ['hoh', 'Head of Household']
  ].forEach(([val, txt]) => {
    const o = el('option', '', txt);
    o.value = val;
    statusSel.appendChild(o);
  });

  const freqSel = el('select', inputCss);
  [
    ['52', 'Weekly (52 paychecks/yr)'],
    ['26', 'Biweekly (26 paychecks/yr)'],
    ['24', 'Semi-Monthly (24 paychecks/yr)'],
    ['12', 'Monthly (12 paychecks/yr)']
  ].forEach(([val, txt]) => {
    const o = el('option', '', txt);
    o.value = val;
    if (val === '26') o.selected = true;
    freqSel.appendChild(o);
  });

  const salaryIn = el('input', inputCss);
  salaryIn.type = 'number'; salaryIn.min = '0'; salaryIn.step = '500'; salaryIn.value = '85000';

  const preTaxIn = el('input', inputCss);
  preTaxIn.type = 'number'; preTaxIn.min = '0'; preTaxIn.step = '25'; preTaxIn.value = '250';

  const childrenIn = el('input', inputCss);
  childrenIn.type = 'number'; childrenIn.min = '0'; childrenIn.step = '1'; childrenIn.value = '0';

  const otherDepIn = el('input', inputCss);
  otherDepIn.type = 'number'; otherDepIn.min = '0'; otherDepIn.step = '1'; otherDepIn.value = '0';

  const otherIncIn = el('input', inputCss);
  otherIncIn.type = 'number'; otherIncIn.min = '0'; otherIncIn.step = '100'; otherIncIn.value = '0';

  const extraDedIn = el('input', inputCss);
  extraDedIn.type = 'number'; extraDedIn.min = '0'; extraDedIn.step = '100'; extraDedIn.value = '0';

  const extraWhIn = el('input', inputCss);
  extraWhIn.type = 'number'; extraWhIn.min = '0'; extraWhIn.step = '10'; extraWhIn.value = '0';

  const ytdWhIn = el('input', inputCss);
  ytdWhIn.type = 'number'; ytdWhIn.min = '0'; ytdWhIn.step = '50'; ytdWhIn.value = '0';

  grid.appendChild(makeField('Currency', currencySel));
  grid.appendChild(makeField('Filing Status', statusSel));
  grid.appendChild(makeField('Pay Frequency', freqSel));
  grid.appendChild(makeField('Annual Gross Salary', salaryIn));
  grid.appendChild(makeField('Pre-Tax Deductions / Paycheck (401k, Health)', preTaxIn));
  grid.appendChild(makeField('Qualifying Children (Under 17)', childrenIn));
  grid.appendChild(makeField('Other Dependents', otherDepIn));
  grid.appendChild(makeField('W-4 Step 4(a): Other Income / yr', otherIncIn));
  grid.appendChild(makeField('W-4 Step 4(b): Extra Deductions / yr', extraDedIn));
  grid.appendChild(makeField('W-4 Step 4(c): Extra Withholding / Paycheck', extraWhIn));
  grid.appendChild(makeField('Federal Tax Already Withheld YTD (Optional)', ytdWhIn));

  const actionRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn = el('button', 'padding:10px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Calculate W-4 Withholding');
  calcBtn.type = 'button';
  const copyBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Copy W-4 Summary');
  copyBtn.type = 'button';
  const csvBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Download CSV Report');
  csvBtn.type = 'button';
  const resetBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text-muted,#9aa4b2);font-weight:600;cursor:pointer;', 'Reset');
  resetBtn.type = 'button';

  actionRow.append(calcBtn, copyBtn, csvBtn, resetBtn);

  // Live Progress Bar
  const progWrap = el('div', 'display:none;gap:6px;');
  const progLabel = el('div', 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);', 'Preparing report: 0%');
  const progTrack = el('div', 'height:6px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;');
  const progFill = el('div', 'height:100%;width:0%;background:var(--accent,#6366f1);transition:width 0.12s linear;');
  progTrack.appendChild(progFill);
  progWrap.append(progLabel, progTrack);

  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Form W-4 Withholding & Paycheck Estimator'), grid, actionRow, progWrap);

  // Results Card
  const outCard = el('div', cardCss + 'display:grid;gap:14px;');
  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;');

  function makeKpi(title) {
    const box = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const t = el('div', 'font-size:0.76rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', title);
    const v = el('div', 'font-size:1.15rem;font-weight:700;color:var(--text,#f3f4f6);', '-');
    box.append(t, v);
    return { box, val: v };
  }

  const kPerPay = makeKpi('Federal Tax / Paycheck');
  const kAnnual = makeKpi('Projected Annual Tax');
  const kEff = makeKpi('Effective Tax Rate');
  const kMarg = makeKpi('Marginal Bracket');
  const kNetPay = makeKpi('Est. Take-Home / Paycheck');
  kpiGrid.append(kPerPay.box, kAnnual.box, kEff.box, kMarg.box, kNetPay.box);

  const recBox = el('div', 'padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;line-height:1.5;');
  const tableWrap = el('div', 'overflow-x:auto;');
  const table = el('table', 'width:100%;border-collapse:collapse;font-size:0.88rem;min-width:460px;');
  tableWrap.appendChild(table);

  outCard.append(el('div', 'font-size:1rem;font-weight:700;', 'Estimated Tax & W-4 Breakdown'), kpiGrid, recBox, tableWrap);

  const note = el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side estimate using 2025/2026 IRS federal brackets. Does not include state/local tax or FICA unless shown separately.');

  wrap.append(inCard, outCard, note);
  container.replaceChildren(wrap);

  let lastSummary = '';
  let lastRows = [];

  function fmt(num) {
    const cur = CURRENCIES.find((c) => c.code === currencySel.value) || CURRENCIES[0];
    return `${cur.symbol}${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function calculate() {
    const status = statusSel.value;
    const freq = Math.max(1, Number(freqSel.value) || 26);
    const salary = Math.max(0, Number(salaryIn.value) || 0);
    const preTaxPerPay = Math.max(0, Number(preTaxIn.value) || 0);
    const annualPreTax = preTaxPerPay * freq;
    const children = Math.max(0, Math.floor(Number(childrenIn.value) || 0));
    const otherDep = Math.max(0, Math.floor(Number(otherDepIn.value) || 0));
    const otherInc = Math.max(0, Number(otherIncIn.value) || 0);
    const extraDed = Math.max(0, Number(extraDedIn.value) || 0);
    const extraWhPerPay = Math.max(0, Number(extraWhIn.value) || 0);
    const ytdWh = Math.max(0, Number(ytdWhIn.value) || 0);

    const stdDed = STANDARD_DEDUCTION[status] || 15000;
    const grossAdjusted = Math.max(0, salary - annualPreTax + otherInc);
    const taxable = Math.max(0, grossAdjusted - stdDed - extraDed);
    const { tax: rawTax, marginal } = computeFederalTax(taxable, status);
    const step3Credit = children * 2000 + otherDep * 500;
    const annualNetTax = Math.max(0, rawTax - step3Credit);
    const basePerPay = annualNetTax / freq;
    const totalPerPay = basePerPay + extraWhPerPay;
    const grossPerPay = salary / freq;
    const ficaPerPay = grossPerPay * 0.0765;
    const estTakeHome = Math.max(0, grossPerPay - preTaxPerPay - totalPerPay - ficaPerPay);
    const effRate = grossAdjusted > 0 ? (annualNetTax / grossAdjusted) * 100 : 0;
    const totalProjectedWithholding = totalPerPay * freq + ytdWh;
    const diff = totalProjectedWithholding - annualNetTax;

    kPerPay.val.textContent = fmt(totalPerPay);
    kAnnual.val.textContent = fmt(annualNetTax);
    kEff.val.textContent = `${effRate.toFixed(1)}%`;
    kMarg.val.textContent = `${Math.round(marginal * 100)}%`;
    kNetPay.val.textContent = fmt(estTakeHome);

    let recText = `W-4 Recommendation: Put ${fmt(step3Credit)} on Step 3 (Dependents), ${fmt(otherInc)} on Step 4(a) (Other Income), ${fmt(extraDed)} on Step 4(b) (Deductions), and ${fmt(extraWhPerPay)} on Step 4(c) (Extra Withholding per paycheck).`;
    if (ytdWh > 0) {
      recText += diff >= 0
        ? ` With ${fmt(ytdWh)} already withheld YTD, you are on track for an estimated overpayment/refund of ${fmt(diff)}.`
        : ` With ${fmt(ytdWh)} already withheld YTD, you may be short by ${fmt(Math.abs(diff))}. Consider adding extra withholding on Step 4(c).`;
    }
    recBox.textContent = recText;

    lastRows = [
      ['Annual Gross Salary', fmt(salary)],
      ['Annual Pre-Tax Deductions', `-${fmt(annualPreTax)}`],
      ['Other Income (Step 4a)', fmt(otherInc)],
      ['Standard Deduction', `-${fmt(stdDed)}`],
      ['Extra Deductions (Step 4b)', `-${fmt(extraDed)}`],
      ['Estimated Taxable Income', fmt(taxable)],
      ['Tax Before Credits', fmt(rawTax)],
      ['Dependent Credits (Step 3)', `-${fmt(step3Credit)}`],
      ['Projected Annual Federal Tax', fmt(annualNetTax)],
      ['Base Federal Withholding / Paycheck', fmt(basePerPay)],
      ['Extra Withholding (Step 4c) / Paycheck', fmt(extraWhPerPay)],
      ['Total Federal Withholding / Paycheck', fmt(totalPerPay)],
      ['Est. FICA (7.65%) / Paycheck', fmt(ficaPerPay)],
      ['Est. Net Take-Home / Paycheck', fmt(estTakeHome)]
    ];

    table.replaceChildren();
    const tbody = el('tbody');
    lastRows.forEach(([k, v], i) => {
      const tr = el('tr', i % 2 === 0 ? 'background:rgba(255,255,255,0.02);' : '');
      const td1 = el('td', 'padding:8px 10px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));color:var(--text-muted,#9aa4b2);', k);
      const td2 = el('td', 'padding:8px 10px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));text-align:right;font-weight:600;', v);
      tr.append(td1, td2);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);

    lastSummary = [
      'US W-4 Tax Withholding Summary (Tools Maya)',
      ...lastRows.map(([k, v]) => `${k}: ${v}`),
      '',
      recText
    ].join('\n');
  }

  function runWithProgress(label, doneFn) {
    progWrap.style.display = 'grid';
    let pct = 0;
    const timer = setInterval(() => {
      pct = Math.min(100, pct + 25);
      progFill.style.width = `${pct}%`;
      progLabel.textContent = `${label}: ${pct}%`;
      if (pct >= 100) {
        clearInterval(timer);
        doneFn();
        setTimeout(() => { progWrap.style.display = 'none'; progFill.style.width = '0%'; }, 900);
      }
    }, 50);
  }

  [currencySel, statusSel, freqSel, salaryIn, preTaxIn, childrenIn, otherDepIn, otherIncIn, extraDedIn, extraWhIn, ytdWhIn].forEach((node) => {
    node.addEventListener('input', calculate);
    node.addEventListener('change', calculate);
  });

  calcBtn.addEventListener('click', () => runWithProgress('Calculating W-4', calculate));
  copyBtn.addEventListener('click', () => {
    calculate();
    navigator.clipboard.writeText(lastSummary).then(() => {
      const orig = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = orig; }, 1400);
    }).catch(() => {});
  });
  csvBtn.addEventListener('click', () => {
    calculate();
    runWithProgress('Generating CSV', () => {
      const csv = ['Item,Amount', ...lastRows.map(([k, v]) => `"${k.replace(/"/g, '""')}","${v.replace(/"/g, '""')}"`)].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'us-w4-withholding-report.csv';
      a.click();
      URL.revokeObjectURL(url);
    });
  });
  resetBtn.addEventListener('click', () => {
    currencySel.value = 'USD';
    statusSel.value = 'single';
    freqSel.value = '26';
    salaryIn.value = '85000';
    preTaxIn.value = '250';
    childrenIn.value = '0';
    otherDepIn.value = '0';
    otherIncIn.value = '0';
    extraDedIn.value = '0';
    extraWhIn.value = '0';
    ytdWhIn.value = '0';
    calculate();
  });

  calculate();
}
