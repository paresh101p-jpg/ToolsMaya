/*
 * Tax Saver Calculator — Income Tax Deductions & Savings Planner
 * 100% client-side, privacy-first. Supports India (80C, 80D, NPS, 24b, HRA, Old vs New),
 * US IRS (Standard vs Itemized, 401k, HSA, SALT, Mortgage, Charity), and Global currencies.
 */

const COUNTRIES = {
  IN: {
    code: 'IN',
    label: 'India (INR ₹)',
    currency: 'INR',
    locale: 'en-IN',
    defaultIncome: 1500000,
    filingOptions: [
      { value: 'below60', label: 'Individual (Below 60)' },
      { value: 'senior', label: 'Senior Citizen (60–80)' },
      { value: 'super', label: 'Super Senior (80+)' },
    ],
    deductions: [
      { id: 'c80', label: 'Section 80C (PPF, ELSS, EPF, LIC, Home Principal)', max: 150000, def: 100000 },
      { id: 'nps', label: 'Section 80CCD(1B) — Additional NPS', max: 50000, def: 25000 },
      { id: 'd80', label: 'Section 80D — Health Insurance (Self + Parents)', max: 75000, def: 25000 },
      { id: 'hl24', label: 'Section 24(b) — Home Loan Interest', max: 200000, def: 0 },
      { id: 'hra', label: 'HRA / Other Eligible Exemptions (80E, 80G)', max: 300000, def: 60000 },
    ],
  },
  US: {
    code: 'US',
    label: 'United States (USD $)',
    currency: 'USD',
    locale: 'en-US',
    defaultIncome: 110000,
    filingOptions: [
      { value: 'single', label: 'Single' },
      { value: 'mfj', label: 'Married Filing Jointly' },
      { value: 'hoh', label: 'Head of Household' },
    ],
    deductions: [
      { id: 'k401', label: '401(k) / Traditional IRA Pre-Tax', max: 23500, def: 12000 },
      { id: 'hsa', label: 'HSA (Health Savings Account)', max: 4300, def: 2500 },
      { id: 'salt', label: 'SALT (State & Local Taxes, capped $10k)', max: 10000, def: 7500 },
      { id: 'mort', label: 'Mortgage Interest (Itemized)', max: 35000, def: 0 },
      { id: 'char', label: 'Charitable Donations (Itemized)', max: 25000, def: 2000 },
    ],
  },
  UK: {
    code: 'UK',
    label: 'United Kingdom (GBP £)',
    currency: 'GBP',
    locale: 'en-GB',
    defaultIncome: 65000,
    filingOptions: [{ value: 'std', label: 'Standard Personal Allowance (£12,570)' }],
    deductions: [
      { id: 'pension', label: 'Workplace / SIPP Pension Contribution', max: 60000, def: 6000 },
      { id: 'isa', label: 'Gift Aid / Charitable Donations', max: 20000, def: 1000 },
      { id: 'work', label: 'Allowable Work / Professional Expenses', max: 10000, def: 500 },
    ],
  },
  CA: {
    code: 'CA',
    label: 'Canada (CAD $)',
    currency: 'CAD',
    locale: 'en-CA',
    defaultIncome: 95000,
    filingOptions: [{ value: 'std', label: 'Federal Individual' }],
    deductions: [
      { id: 'rrsp', label: 'RRSP Contribution', max: 31560, def: 10000 },
      { id: 'fhsa', label: 'FHSA (First Home Savings Account)', max: 8000, def: 4000 },
      { id: 'med', label: 'Charitable & Medical Credits', max: 15000, def: 1500 },
    ],
  },
  AU: {
    code: 'AU',
    label: 'Australia (AUD $)',
    currency: 'AUD',
    locale: 'en-AU',
    defaultIncome: 105000,
    filingOptions: [{ value: 'std', label: 'Resident Individual' }],
    deductions: [
      { id: 'super', label: 'Concessional Superannuation', max: 30000, def: 8000 },
      { id: 'wfh', label: 'Work-From-Home & Equipment Deductions', max: 10000, def: 1800 },
      { id: 'don', label: 'DGR Charitable Donations', max: 15000, def: 500 },
    ],
  },
  EU: {
    code: 'EU',
    label: 'Eurozone (EUR €)',
    currency: 'EUR',
    locale: 'en-IE',
    defaultIncome: 70000,
    filingOptions: [{ value: 'std', label: 'Standard Individual' }],
    deductions: [
      { id: 'ret', label: 'Private Pension / Retirement Savings', max: 25000, def: 5000 },
      { id: 'hlth', label: 'Health & Insurance Deductions', max: 10000, def: 1500 },
      { id: 'other', label: 'Work, Education & Charity Deductions', max: 12000, def: 1200 },
    ],
  },
  AE: {
    code: 'AE',
    label: 'UAE (AED)',
    currency: 'AED',
    locale: 'en-AE',
    defaultIncome: 240000,
    filingOptions: [{ value: 'std', label: 'Personal / Freelance Planner' }],
    deductions: [
      { id: 'ret', label: 'End-of-Service / Pension Savings', max: 60000, def: 18000 },
      { id: 'hlth', label: 'Health & Life Protection', max: 25000, def: 6000 },
      { id: 'biz', label: 'Allowable Business / Home Office Expenses', max: 50000, def: 10000 },
    ],
  },
  SG: {
    code: 'SG',
    label: 'Singapore (SGD $)',
    currency: 'SGD',
    locale: 'en-SG',
    defaultIncome: 90000,
    filingOptions: [{ value: 'std', label: 'Resident Individual' }],
    deductions: [
      { id: 'cpf', label: 'CPF Cash Top-Up & SRS Relief', max: 23300, def: 8000 },
      { id: 'parent', label: 'Parent / Spouse / Earned Income Relief', max: 15000, def: 3000 },
      { id: 'don', label: 'Approved IPC Donations (2.5x)', max: 20000, def: 1000 },
    ],
  },
  JP: {
    code: 'JP',
    label: 'Japan (JPY ¥)',
    currency: 'JPY',
    locale: 'ja-JP',
    defaultIncome: 6500000,
    filingOptions: [{ value: 'std', label: 'Resident Individual' }],
    deductions: [
      { id: 'ideco', label: 'iDeCo / Pension Contribution', max: 816000, def: 276000 },
      { id: 'furusato', label: 'Furusato Nozei & Donations', max: 300000, def: 60000 },
      { id: 'ins', label: 'Life & Medical Insurance Deduction', max: 120000, def: 50000 },
    ],
  },
  CH: {
    code: 'CH',
    label: 'Switzerland (CHF)',
    currency: 'CHF',
    locale: 'de-CH',
    defaultIncome: 110000,
    filingOptions: [{ value: 'std', label: 'Standard Individual' }],
    deductions: [
      { id: 'p3a', label: 'Pillar 3a Retirement Contribution', max: 7258, def: 7258 },
      { id: 'hlth', label: 'Health Insurance & Medical Deduction', max: 12000, def: 3500 },
      { id: 'comm', label: 'Commuting, Meals & Professional Expenses', max: 10000, def: 2500 },
    ],
  },
};

function fmtMoney(n, currency, locale) {
  const safe = Number.isFinite(n) ? Math.max(0, n) : 0;
  return new Intl.NumberFormat(locale || 'en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 0,
  }).format(safe);
}

function calcProgressiveTax(taxable, slabs) {
  let tax = 0;
  let prev = 0;
  for (const s of slabs) {
    if (taxable <= prev) break;
    const upper = s.limit === null ? taxable : Math.min(taxable, s.limit);
    tax += Math.max(0, upper - prev) * s.rate;
    prev = s.limit === null ? taxable : s.limit;
  }
  return tax;
}

function computeCountryTax(countryCode, filing, gross, dedMap) {
  const cfg = COUNTRIES[countryCode];
  let totalClaimed = 0;
  let maxPossible = 0;
  const breakdown = [];

  for (const d of cfg.deductions) {
    const raw = Math.max(0, Number(dedMap[d.id]) || 0);
    const capped = Math.min(raw, d.max);
    totalClaimed += capped;
    maxPossible += d.max;
    breakdown.push({
      id: d.id,
      label: d.label,
      claimed: capped,
      max: d.max,
      remaining: Math.max(0, d.max - capped),
      pct: d.max > 0 ? Math.round((capped / d.max) * 100) : 0,
    });
  }

  if (countryCode === 'IN') {
    const oldExemption = filing === 'super' ? 500000 : filing === 'senior' ? 300000 : 250000;
    const oldSlabs = [
      { limit: oldExemption, rate: 0 },
      { limit: 500000, rate: 0.05 },
      { limit: 1000000, rate: 0.2 },
      { limit: null, rate: 0.3 },
    ];
    const newSlabs = [
      { limit: 400000, rate: 0 },
      { limit: 800000, rate: 0.05 },
      { limit: 1200000, rate: 0.1 },
      { limit: 1600000, rate: 0.15 },
      { limit: 2000000, rate: 0.2 },
      { limit: 2400000, rate: 0.25 },
      { limit: null, rate: 0.3 },
    ];

    const oldStd = 50000;
    const newStd = 75000;
    const baseOldTaxable = Math.max(0, gross - oldStd);
    const optOldTaxable = Math.max(0, gross - oldStd - totalClaimed);
    const newTaxable = Math.max(0, gross - newStd);

    const calcInTax = (t, slabs, rebateLimit) => {
      let tax = calcProgressiveTax(t, slabs);
      if (t <= rebateLimit) tax = 0;
      return tax * 1.04; // 4% Health & Education Cess
    };

    const baseOldTax = calcInTax(baseOldTaxable, oldSlabs, 500000);
    const optOldTax = calcInTax(optOldTaxable, oldSlabs, 500000);
    const newTax = calcInTax(newTaxable, newSlabs, 1200000);

    const bestTax = Math.min(optOldTax, newTax);
    const bestRegime = optOldTax <= newTax ? 'Old Regime (with Deductions)' : 'New Regime';
    const taxSaved = Math.max(0, baseOldTax - optOldTax);

    // Potential extra savings if remaining deductions are maxed
    const maxOldTaxable = Math.max(0, gross - oldStd - maxPossible);
    const maxOldTax = calcInTax(maxOldTaxable, oldSlabs, 500000);
    const extraPotential = Math.max(0, optOldTax - maxOldTax);

    return {
      baselineTax: baseOldTax,
      optimizedTax: bestTax,
      taxSaved,
      extraPotential,
      taxableIncome: optOldTax <= newTax ? optOldTaxable : newTaxable,
      effectiveRate: gross > 0 ? (bestTax / gross) * 100 : 0,
      totalClaimed,
      maxPossible,
      recommendedNote: `Best option: ${bestRegime}. Old Regime tax: ${fmtMoney(optOldTax, 'INR', 'en-IN')} vs New Regime tax: ${fmtMoney(newTax, 'INR', 'en-IN')}.`,
      breakdown,
    };
  }

  if (countryCode === 'US') {
    const stdDed = filing === 'mfj' ? 31500 : filing === 'hoh' ? 23625 : 15750;
    const slabs =
      filing === 'mfj'
        ? [
            { limit: 23850, rate: 0.1 },
            { limit: 96950, rate: 0.12 },
            { limit: 206700, rate: 0.22 },
            { limit: 394600, rate: 0.24 },
            { limit: 501050, rate: 0.32 },
            { limit: 751600, rate: 0.35 },
            { limit: null, rate: 0.37 },
          ]
        : [
            { limit: 11925, rate: 0.1 },
            { limit: 48475, rate: 0.12 },
            { limit: 103350, rate: 0.22 },
            { limit: 197300, rate: 0.24 },
            { limit: 250525, rate: 0.32 },
            { limit: 626350, rate: 0.35 },
            { limit: null, rate: 0.37 },
          ];

    const preTax = (Math.min(Number(dedMap.k401) || 0, 23500)) + (Math.min(Number(dedMap.hsa) || 0, 4300));
    const itemized =
      Math.min(Number(dedMap.salt) || 0, 10000) +
      Math.min(Number(dedMap.mort) || 0, 35000) +
      Math.min(Number(dedMap.char) || 0, 25000);

    const chosenDed = Math.max(stdDed, itemized);
    const dedMethod = itemized > stdDed ? 'Itemized Deductions' : 'Standard Deduction';

    const baseTaxable = Math.max(0, gross - stdDed);
    const optTaxable = Math.max(0, gross - preTax - chosenDed);
    const maxTaxable = Math.max(0, gross - maxPossible);

    const baselineTax = calcProgressiveTax(baseTaxable, slabs);
    const optimizedTax = calcProgressiveTax(optTaxable, slabs);
    const maxOptTax = calcProgressiveTax(maxTaxable, slabs);

    return {
      baselineTax,
      optimizedTax,
      taxSaved: Math.max(0, baselineTax - optimizedTax),
      extraPotential: Math.max(0, optimizedTax - maxOptTax),
      taxableIncome: optTaxable,
      effectiveRate: gross > 0 ? (optimizedTax / gross) * 100 : 0,
      totalClaimed,
      maxPossible,
      recommendedNote: `Using ${dedMethod} (${fmtMoney(chosenDed, 'USD', 'en-US')}) + Pre-Tax 401(k)/HSA (${fmtMoney(preTax, 'USD', 'en-US')}).`,
      breakdown,
    };
  }

  // Generic progressive model for UK, CA, AU, EU, AE, SG, JP, CH
  const rateTable = {
    UK: [{ limit: 12570, rate: 0 }, { limit: 50270, rate: 0.2 }, { limit: 125140, rate: 0.4 }, { limit: null, rate: 0.45 }],
    CA: [{ limit: 15705, rate: 0 }, { limit: 57375, rate: 0.15 }, { limit: 114750, rate: 0.205 }, { limit: 177882, rate: 0.26 }, { limit: null, rate: 0.29 }],
    AU: [{ limit: 18200, rate: 0 }, { limit: 45000, rate: 0.16 }, { limit: 135000, rate: 0.3 }, { limit: 190000, rate: 0.37 }, { limit: null, rate: 0.45 }],
    EU: [{ limit: 12000, rate: 0 }, { limit: 35000, rate: 0.2 }, { limit: 75000, rate: 0.32 }, { limit: null, rate: 0.42 }],
    AE: [{ limit: null, rate: 0 }],
    SG: [{ limit: 20000, rate: 0 }, { limit: 40000, rate: 0.035 }, { limit: 80000, rate: 0.07 }, { limit: 120000, rate: 0.115 }, { limit: null, rate: 0.18 }],
    JP: [{ limit: 1950000, rate: 0.05 }, { limit: 3300000, rate: 0.1 }, { limit: 6950000, rate: 0.2 }, { limit: 9000000, rate: 0.23 }, { limit: null, rate: 0.33 }],
    CH: [{ limit: 18000, rate: 0 }, { limit: 50000, rate: 0.08 }, { limit: 100000, rate: 0.15 }, { limit: null, rate: 0.22 }],
  };
  const slabs = rateTable[countryCode] || rateTable.EU;
  const baselineTax = calcProgressiveTax(gross, slabs);
  const optTaxable = Math.max(0, gross - totalClaimed);
  const optimizedTax = calcProgressiveTax(optTaxable, slabs);
  const maxOptTax = calcProgressiveTax(Math.max(0, gross - maxPossible), slabs);

  return {
    baselineTax,
    optimizedTax,
    taxSaved: Math.max(0, baselineTax - optimizedTax),
    extraPotential: Math.max(0, optimizedTax - maxOptTax),
    taxableIncome: optTaxable,
    effectiveRate: gross > 0 ? (optimizedTax / gross) * 100 : 0,
    totalClaimed,
    maxPossible,
    recommendedNote: countryCode === 'AE'
      ? 'UAE has 0% personal income tax; deductions track your tax-free retirement & business savings.'
      : `Deductions reduced your taxable income by ${fmtMoney(totalClaimed, cfg.currency, cfg.locale)}.`,
    breakdown,
  };
}

export function mount(container) {
  container.textContent = '';

  const styleEl = document.createElement('style');
  styleEl.textContent = `
    .ts-wrap { max-width: 980px; margin: 0 auto; display: flex; flex-direction: column; gap: 18px; }
    .ts-card { background: var(--surface); border: 1px solid var(--border-outer); border-radius: 14px; padding: 18px; }
    .ts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
    .ts-label { display: block; font-size: 0.84rem; font-weight: 600; color: var(--text); margin-bottom: 6px; }
    .ts-input, .ts-select { width: 100%; padding: 10px 12px; border: 1px solid var(--border-outer); border-radius: 8px; background: var(--bg); color: var(--text); font-size: 0.92rem; box-sizing: border-box; }
    .ts-btn { padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border-outer); background: var(--surface); color: var(--text); font-weight: 600; font-size: 0.88rem; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
    .ts-btn-primary { background: var(--accent, #2563eb); color: #fff; border-color: transparent; }
    .ts-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
    .ts-stat { background: var(--bg); border: 1px solid var(--border-outer); border-radius: 10px; padding: 14px; }
    .ts-stat-k { font-size: 0.78rem; color: var(--muted); margin-bottom: 4px; }
    .ts-stat-v { font-size: 1.25rem; font-weight: 700; color: var(--text); }
    .ts-bar-bg { width: 100%; height: 8px; background: var(--border-outer); border-radius: 999px; overflow: hidden; margin-top: 6px; }
    .ts-bar-fill { height: 100%; background: var(--accent, #2563eb); border-radius: 999px; transition: width 0.25s ease; }
    .ts-table-wrap { overflow-x: auto; }
    .ts-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
    .ts-table th, .ts-table td { padding: 10px 8px; border-bottom: 1px solid var(--border-outer); text-align: left; }
    .ts-badge { display: inline-block; padding: 3px 8px; border-radius: 999px; font-size: 0.75rem; font-weight: 600; background: rgba(37,99,235,0.12); color: var(--accent, #2563eb); }
  `;
  container.appendChild(styleEl);

  const wrap = document.createElement('div');
  wrap.className = 'ts-wrap';
  container.appendChild(wrap);

  // Top Controls Card
  const topCard = document.createElement('div');
  topCard.className = 'ts-card';
  wrap.appendChild(topCard);

  const topGrid = document.createElement('div');
  topGrid.className = 'ts-grid';
  topCard.appendChild(topGrid);

  // Country Select
  const cWrap = document.createElement('div');
  const cLbl = document.createElement('label');
  cLbl.className = 'ts-label';
  cLbl.textContent = 'Country & Currency';
  const cSel = document.createElement('select');
  cSel.className = 'ts-select';
  Object.values(COUNTRIES).forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.code;
    opt.textContent = c.label;
    cSel.appendChild(opt);
  });
  cWrap.append(cLbl, cSel);
  topGrid.appendChild(cWrap);

  // Filing Status
  const fWrap = document.createElement('div');
  const fLbl = document.createElement('label');
  fLbl.className = 'ts-label';
  fLbl.textContent = 'Filing Status / Age Group';
  const fSel = document.createElement('select');
  fSel.className = 'ts-select';
  fWrap.append(fLbl, fSel);
  topGrid.appendChild(fWrap);

  // Annual Gross Income
  const iWrap = document.createElement('div');
  const iLbl = document.createElement('label');
  iLbl.className = 'ts-label';
  iLbl.textContent = 'Annual Gross Income';
  const iInp = document.createElement('input');
  iInp.type = 'number';
  iInp.min = '0';
  iInp.step = '1000';
  iInp.className = 'ts-input';
  iWrap.append(iLbl, iInp);
  topGrid.appendChild(iWrap);

  // Deductions Card
  const dedCard = document.createElement('div');
  dedCard.className = 'ts-card';
  const dedTitle = document.createElement('div');
  dedTitle.style.cssText = 'font-weight:700;font-size:1rem;margin-bottom:12px;';
  dedTitle.textContent = 'Eligible Tax Deductions & Investments';
  const dedGrid = document.createElement('div');
  dedGrid.className = 'ts-grid';
  dedCard.append(dedTitle, dedGrid);
  wrap.appendChild(dedCard);

  // Action Bar + Live Progress
  const actCard = document.createElement('div');
  actCard.className = 'ts-card';
  const actRow = document.createElement('div');
  actRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;';
  const btnGroup = document.createElement('div');
  btnGroup.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;';

  const calcBtn = document.createElement('button');
  calcBtn.className = 'ts-btn ts-btn-primary';
  calcBtn.textContent = 'Calculate Tax Savings';

  const maxBtn = document.createElement('button');
  maxBtn.className = 'ts-btn';
  maxBtn.textContent = 'Max Out All Deductions';

  const copyBtn = document.createElement('button');
  copyBtn.className = 'ts-btn';
  copyBtn.textContent = 'Copy Summary';

  const csvBtn = document.createElement('button');
  csvBtn.className = 'ts-btn';
  csvBtn.textContent = 'Export CSV';

  btnGroup.append(calcBtn, maxBtn, copyBtn, csvBtn);

  const progText = document.createElement('span');
  progText.className = 'ts-badge';
  progText.textContent = 'Ready (100%)';

  actRow.append(btnGroup, progText);
  const progBg = document.createElement('div');
  progBg.className = 'ts-bar-bg';
  const progFill = document.createElement('div');
  progFill.className = 'ts-bar-fill';
  progFill.style.width = '100%';
  progBg.appendChild(progFill);
  actCard.append(actRow, progBg);
  wrap.appendChild(actCard);

  // Results Card
  const resCard = document.createElement('div');
  resCard.className = 'ts-card';
  const statsGrid = document.createElement('div');
  statsGrid.className = 'ts-stats';
  const noteBox = document.createElement('div');
  noteBox.style.cssText = 'margin-top:14px;padding:12px;border-radius:8px;background:var(--bg);border:1px solid var(--border-outer);font-size:0.88rem;line-height:1.5;';
  const tableWrap = document.createElement('div');
  tableWrap.className = 'ts-table-wrap';
  tableWrap.style.marginTop = '14px';
  resCard.append(statsGrid, noteBox, tableWrap);
  wrap.appendChild(resCard);

  let dedInputs = {};
  let lastResult = null;

  function renderCountryFields() {
    const cfg = COUNTRIES[cSel.value];
    fSel.textContent = '';
    cfg.filingOptions.forEach((o) => {
      const opt = document.createElement('option');
      opt.value = o.value;
      opt.textContent = o.label;
      fSel.appendChild(opt);
    });
    iInp.value = String(cfg.defaultIncome);

    dedGrid.textContent = '';
    dedInputs = {};
    cfg.deductions.forEach((d) => {
      const box = document.createElement('div');
      const lbl = document.createElement('label');
      lbl.className = 'ts-label';
      lbl.textContent = `${d.label} (Max: ${fmtMoney(d.max, cfg.currency, cfg.locale)})`;
      const inp = document.createElement('input');
      inp.type = 'number';
      inp.min = '0';
      inp.max = String(d.max);
      inp.value = String(d.def);
      inp.className = 'ts-input';
      inp.addEventListener('input', () => runCalculation(false));
      dedInputs[d.id] = inp;
      box.append(lbl, inp);
      dedGrid.appendChild(box);
    });
  }

  function runCalculation(animate = false) {
    const cfg = COUNTRIES[cSel.value];
    const gross = Math.max(0, Number(iInp.value) || 0);
    const dedMap = {};
    Object.keys(dedInputs).forEach((k) => {
      dedMap[k] = Math.max(0, Number(dedInputs[k].value) || 0);
    });

    const finalize = () => {
      const res = computeCountryTax(cfg.code, fSel.value, gross, dedMap);
      lastResult = { cfg, gross, res };

      statsGrid.textContent = '';
      const cards = [
        { k: 'Total Tax Saved', v: fmtMoney(res.taxSaved, cfg.currency, cfg.locale), accent: true },
        { k: 'Optimized Tax Payable', v: fmtMoney(res.optimizedTax, cfg.currency, cfg.locale) },
        { k: 'Baseline Tax (No Deductions)', v: fmtMoney(res.baselineTax, cfg.currency, cfg.locale) },
        { k: 'Extra Savings Potential', v: fmtMoney(res.extraPotential, cfg.currency, cfg.locale) },
        { k: 'Effective Tax Rate', v: `${res.effectiveRate.toFixed(1)}%` },
      ];
      cards.forEach((c) => {
        const s = document.createElement('div');
        s.className = 'ts-stat';
        const sk = document.createElement('div');
        sk.className = 'ts-stat-k';
        sk.textContent = c.k;
        const sv = document.createElement('div');
        sv.className = 'ts-stat-v';
        sv.textContent = c.v;
        if (c.accent) sv.style.color = 'var(--accent, #2563eb)';
        s.append(sk, sv);
        statsGrid.appendChild(s);
      });

      noteBox.textContent = res.recommendedNote;

      tableWrap.textContent = '';
      const tbl = document.createElement('table');
      tbl.className = 'ts-table';
      const thead = document.createElement('thead');
      const hr = document.createElement('tr');
      ['Deduction Section', 'Claimed', 'Max Limit', 'Remaining Gap', 'Utilization'].forEach((h) => {
        const th = document.createElement('th');
        th.textContent = h;
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      tbl.appendChild(thead);

      const tbody = document.createElement('tbody');
      res.breakdown.forEach((b) => {
        const tr = document.createElement('tr');
        const td1 = document.createElement('td');
        td1.textContent = b.label;
        const td2 = document.createElement('td');
        td2.textContent = fmtMoney(b.claimed, cfg.currency, cfg.locale);
        const td3 = document.createElement('td');
        td3.textContent = fmtMoney(b.max, cfg.currency, cfg.locale);
        const td4 = document.createElement('td');
        td4.textContent = fmtMoney(b.remaining, cfg.currency, cfg.locale);
        const td5 = document.createElement('td');
        td5.textContent = `${b.pct}%`;
        tr.append(td1, td2, td3, td4, td5);
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      tableWrap.appendChild(tbl);
    };

    if (!animate) {
      progFill.style.width = '100%';
      progText.textContent = 'Calculated (100%)';
      finalize();
      return;
    }

    let pct = 0;
    progFill.style.width = '0%';
    progText.textContent = 'Optimizing 0%';
    const timer = setInterval(() => {
      pct += 25;
      progFill.style.width = `${pct}%`;
      progText.textContent = pct < 100 ? `Optimizing ${pct}%` : 'Complete (100%)';
      if (pct >= 100) {
        clearInterval(timer);
        finalize();
      }
    }, 45);
  }

  cSel.addEventListener('change', () => {
    renderCountryFields();
    runCalculation(true);
  });
  fSel.addEventListener('change', () => runCalculation(false));
  iInp.addEventListener('input', () => runCalculation(false));
  calcBtn.addEventListener('click', () => runCalculation(true));

  maxBtn.addEventListener('click', () => {
    const cfg = COUNTRIES[cSel.value];
    cfg.deductions.forEach((d) => {
      if (dedInputs[d.id]) dedInputs[d.id].value = String(d.max);
    });
    runCalculation(true);
  });

  copyBtn.addEventListener('click', async () => {
    if (!lastResult) return;
    const { cfg, gross, res } = lastResult;
    const lines = [
      `Tax Saver Summary (${cfg.label})`,
      `Gross Income: ${fmtMoney(gross, cfg.currency, cfg.locale)}`,
      `Total Tax Saved: ${fmtMoney(res.taxSaved, cfg.currency, cfg.locale)}`,
      `Optimized Tax Payable: ${fmtMoney(res.optimizedTax, cfg.currency, cfg.locale)}`,
      `Extra Savings Potential: ${fmtMoney(res.extraPotential, cfg.currency, cfg.locale)}`,
      res.recommendedNote,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Summary'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy failed';
    }
  });

  csvBtn.addEventListener('click', () => {
    if (!lastResult) return;
    const { cfg, res } = lastResult;
    const rows = [['Section', 'Claimed', 'Max Limit', 'Remaining Gap', 'Utilization %']];
    res.breakdown.forEach((b) => {
      rows.push([`"${b.label}"`, b.claimed, b.max, b.remaining, b.pct]);
    });
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tax-saver-${cfg.code.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  renderCountryFields();
  runCalculation(false);
}
