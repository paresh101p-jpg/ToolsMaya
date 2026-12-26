// US RSU Vesting Tax & Sell-to-Cover Calculator — 100% client-side, zero innerHTML.
const SS_WAGE_BASE_2026 = 184500;
const SS_RATE = 0.062;
const MEDICARE_BASE_RATE = 0.0145;
const ADDL_MEDICARE_RATE = 0.009;
const SUPP_THRESHOLD = 1000000;

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of children) {
    if (child == null || child === false) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function fmtMoney(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
}

function fmtNum(n, maxFrac = 2) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: maxFrac }).format(n);
}

function parseStrictNumber(raw) {
  const s = String(raw ?? '').trim().replaceAll(',', '');
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

export function computeRsuTaxes(input) {
  const {
    shares,
    price,
    filing = 'single',
    federalMethod = 'supplemental-22',
    customFedRate = 24,
    stateRate = 5,
    localRate = 0,
    ytdWages = 0,
    marginalFedRate = 24,
  } = input;

  const gross = shares * price;

  let federalWithholding = 0;
  if (federalMethod === 'supplemental-37') {
    federalWithholding = gross * 0.37;
  } else if (federalMethod === 'custom') {
    federalWithholding = gross * (customFedRate / 100);
  } else {
    // IRS supplemental wage withholding: 22% up to $1M, 37% above $1M
    const under = Math.min(gross, SUPP_THRESHOLD);
    const over = Math.max(0, gross - SUPP_THRESHOLD);
    federalWithholding = under * 0.22 + over * 0.37;
  }

  // Social Security 6.2% up to 2026 wage base ($184,500)
  const ssRemainingRoom = Math.max(0, SS_WAGE_BASE_2026 - ytdWages);
  const ssTaxable = Math.min(gross, ssRemainingRoom);
  const ssTax = ssTaxable * SS_RATE;

  // Medicare 1.45% on all wages + 0.9% Additional Medicare over threshold
  const addlThreshold = filing === 'mfj' ? 250000 : 200000;
  const medicareBase = gross * MEDICARE_BASE_RATE;
  const wagesBeforeOver = Math.max(0, ytdWages - addlThreshold);
  const wagesAfterOver = Math.max(0, ytdWages + gross - addlThreshold);
  const addlMedicareTaxable = Math.max(0, wagesAfterOver - wagesBeforeOver);
  const addlMedicareTax = addlMedicareTaxable * ADDL_MEDICARE_RATE;
  const medicareTax = medicareBase + addlMedicareTax;

  const stateTax = gross * (stateRate / 100);
  const localTax = gross * (localRate / 100);
  const totalTax = federalWithholding + ssTax + medicareTax + stateTax + localTax;
  const netValue = gross - totalTax;
  const effectiveRate = gross > 0 ? (totalTax / gross) * 100 : 0;

  // Sell-to-cover: whole shares sold to cover total withholding
  const sharesSold = Math.min(shares, Math.ceil(totalTax / price));
  const sharesKept = Math.max(0, shares - sharesSold);
  const sellToCoverProceeds = sharesSold * price;
  const residualCash = Math.max(0, sellToCoverProceeds - totalTax);

  // Under-withholding gap vs user's marginal federal bracket
  const expectedFedAtMarginal = gross * (marginalFedRate / 100);
  const fedGap = expectedFedAtMarginal - federalWithholding;

  return {
    gross,
    federalWithholding,
    ssTax,
    ssTaxable,
    medicareBase,
    addlMedicareTax,
    medicareTax,
    stateTax,
    localTax,
    totalTax,
    netValue,
    effectiveRate,
    sharesSold,
    sharesKept,
    residualCash,
    expectedFedAtMarginal,
    fedGap,
  };
}

export function mountRsuTaxCalculator(container) {
  container.textContent = '';

  const style = el('style', {
    text: `
      .rsu-wrap { max-width: 920px; margin: 0 auto; font-family: system-ui, -apple-system, sans-serif; color: var(--text, #111827); }
      .rsu-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
      .rsu-card { background: var(--surface, #ffffff); border: 1px solid var(--border, #e5e7eb); border-radius: 14px; padding: 18px; }
      .rsu-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
      .rsu-field label { font-size: 0.9rem; font-weight: 600; }
      .rsu-field input, .rsu-field select { padding: 10px 12px; border-radius: 10px; border: 1px solid var(--border, #cbd5e1); font-size: 1rem; background: var(--input-bg, #fff); color: inherit; }
      .rsu-field input:focus, .rsu-field select:focus { outline: 2px solid #2563eb; outline-offset: 1px; }
      .rsu-hint { font-size: 0.78rem; color: var(--muted, #64748b); }
      .rsu-presets { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
      .rsu-chip { padding: 4px 10px; border-radius: 999px; border: 1px solid var(--border, #cbd5e1); background: transparent; cursor: pointer; font-size: 0.8rem; color: inherit; }
      .rsu-chip:hover { border-color: #2563eb; color: #2563eb; }
      .rsu-error { display: none; background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; padding: 10px 14px; border-radius: 10px; margin-bottom: 14px; font-size: 0.9rem; font-weight: 500; }
      .rsu-error.show { display: block; }
      .rsu-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin-bottom: 16px; }
      .rsu-kpi { background: var(--surface-alt, #f8fafc); border: 1px solid var(--border, #e5e7eb); border-radius: 12px; padding: 12px 14px; }
      .rsu-kpi-label { font-size: 0.78rem; color: var(--muted, #64748b); margin-bottom: 4px; }
      .rsu-kpi-val { font-size: 1.25rem; font-weight: 700; }
      .rsu-kpi.accent .rsu-kpi-val { color: #059669; }
      .rsu-table { width: 100%; border-collapse: collapse; font-size: 0.92rem; }
      .rsu-table th, .rsu-table td { padding: 9px 8px; border-bottom: 1px solid var(--border, #e5e7eb); text-align: left; }
      .rsu-table td:last-child, .rsu-table th:last-child { text-align: right; font-variant-numeric: tabular-nums; }
      .rsu-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
      .rsu-btn { padding: 9px 14px; border-radius: 10px; border: 1px solid var(--border, #cbd5e1); background: #2563eb; color: #fff; font-weight: 600; cursor: pointer; font-size: 0.9rem; }
      .rsu-btn.secondary { background: transparent; color: inherit; }
      .rsu-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .rsu-gap { margin-top: 12px; padding: 10px 12px; border-radius: 10px; background: #fffbeb; border: 1px solid #fde68a; color: #92400e; font-size: 0.88rem; display: none; }
      .rsu-gap.show { display: block; }
    `,
  });

  const sharesInput = el('input', { id: 'rsu-shares', type: 'number', min: '0.01', step: 'any', value: '100', placeholder: 'e.g. 100' });
  const priceInput = el('input', { id: 'rsu-price', type: 'number', min: '0.01', step: 'any', value: '150', placeholder: 'e.g. 150.00' });
  const filingSelect = el('select', { id: 'rsu-filing' }, [
    el('option', { value: 'single', text: 'Single' }),
    el('option', { value: 'mfj', text: 'Married Filing Jointly' }),
    el('option', { value: 'hoh', text: 'Head of Household' }),
  ]);
  const fedMethodSelect = el('select', { id: 'rsu-federal-method' }, [
    el('option', { value: 'supplemental-22', text: 'IRS Supplemental (22% up to $1M, 37% above)' }),
    el('option', { value: 'supplemental-37', text: 'Flat 37% Supplemental' }),
    el('option', { value: 'custom', text: 'Custom Federal Rate (%)' }),
  ]);
  const customFedInput = el('input', { id: 'rsu-custom-fed', type: 'number', min: '0', max: '60', step: '0.1', value: '24' });
  const customFedWrap = el('div', { class: 'rsu-field', id: 'rsu-custom-fed-wrap', style: 'display:none;' }, [
    el('label', { for: 'rsu-custom-fed', text: 'Custom Federal Rate (%)' }),
    customFedInput,
  ]);
  const stateRateInput = el('input', { id: 'rsu-state-rate', type: 'number', min: '0', max: '20', step: '0.1', value: '5' });
  const localRateInput = el('input', { id: 'rsu-local-rate', type: 'number', min: '0', max: '15', step: '0.1', value: '0' });
  const ytdWagesInput = el('input', { id: 'rsu-ytd-wages', type: 'number', min: '0', step: 'any', value: '120000', placeholder: 'e.g. 120000' });
  const marginalFedInput = el('input', { id: 'rsu-marginal-fed', type: 'number', min: '0', max: '60', step: '0.1', value: '32' });

  const errorBox = el('div', { class: 'rsu-error', id: 'rsu-error', role: 'alert' });
  const grossOut = el('div', { class: 'rsu-kpi-val', id: 'rsu-gross', text: '—' });
  const totalTaxOut = el('div', { class: 'rsu-kpi-val', id: 'rsu-total-tax', text: '—' });
  const netValueOut = el('div', { class: 'rsu-kpi-val', id: 'rsu-net-value', text: '—' });
  const effRateOut = el('div', { class: 'rsu-kpi-val', id: 'rsu-effective-rate', text: '—' });
  const sharesSoldOut = el('div', { class: 'rsu-kpi-val', id: 'rsu-shares-sold', text: '—' });
  const sharesKeptOut = el('div', { class: 'rsu-kpi-val', id: 'rsu-shares-kept', text: '—' });
  const gapBox = el('div', { class: 'rsu-gap', id: 'rsu-gap-box' });
  const tbody = el('tbody', { id: 'rsu-breakdown-body' });

  let lastResult = null;
  let lastInputs = null;

  const copyBtn = el('button', { class: 'rsu-btn', id: 'rsu-copy-btn', type: 'button', text: 'Copy Summary' });
  const csvBtn = el('button', { class: 'rsu-btn secondary', id: 'rsu-csv-btn', type: 'button', text: 'Download CSV' });
  const resetBtn = el('button', { class: 'rsu-btn secondary', id: 'rsu-reset-btn', type: 'button', text: 'Reset' });

  function clearOutputs(msg) {
    lastResult = null;
    lastInputs = null;
    errorBox.textContent = msg;
    errorBox.classList.add('show');
    for (const n of [grossOut, totalTaxOut, netValueOut, effRateOut, sharesSoldOut, sharesKeptOut]) n.textContent = '—';
    tbody.textContent = '';
    gapBox.classList.remove('show');
    gapBox.textContent = '';
    copyBtn.disabled = true;
    csvBtn.disabled = true;
  }

  function renderTable(res) {
    tbody.textContent = '';
    const rows = [
      ['Gross Vest Value', fmtMoney(res.gross)],
      ['Federal Income Tax Withholding', fmtMoney(res.federalWithholding)],
      ['Social Security (6.2% up to $184,500)', fmtMoney(res.ssTax)],
      ['Medicare Base (1.45%)', fmtMoney(res.medicareBase)],
      ['Additional Medicare (0.9%)', fmtMoney(res.addlMedicareTax)],
      ['State Tax Withholding', fmtMoney(res.stateTax)],
      ['Local Tax Withholding', fmtMoney(res.localTax)],
      ['Total Estimated Withholding', fmtMoney(res.totalTax)],
      ['Net Value After Tax', fmtMoney(res.netValue)],
      ['Residual Cash From Sell-to-Cover', fmtMoney(res.residualCash)],
    ];
    for (const [label, val] of rows) {
      tbody.appendChild(el('tr', {}, [el('td', { text: label }), el('td', { text: val })]));
    }
  }

  function update() {
    customFedWrap.style.display = fedMethodSelect.value === 'custom' ? 'flex' : 'none';

    const shares = parseStrictNumber(sharesInput.value);
    const price = parseStrictNumber(priceInput.value);
    const customFedRate = parseStrictNumber(customFedInput.value);
    const stateRate = parseStrictNumber(stateRateInput.value);
    const localRate = parseStrictNumber(localRateInput.value);
    const ytdWages = parseStrictNumber(ytdWagesInput.value);
    const marginalFedRate = parseStrictNumber(marginalFedInput.value);

    if (shares === null || Number.isNaN(shares) || shares <= 0) {
      return clearOutputs('Enter a valid positive number of vesting shares.');
    }
    if (price === null || Number.isNaN(price) || price <= 0) {
      return clearOutputs('Enter a valid positive share price (FMV) at vesting.');
    }
    if (fedMethodSelect.value === 'custom' && (customFedRate === null || Number.isNaN(customFedRate) || customFedRate < 0 || customFedRate > 60)) {
      return clearOutputs('Custom federal rate must be between 0% and 60%.');
    }
    if (stateRate === null || Number.isNaN(stateRate) || stateRate < 0 || stateRate > 20) {
      return clearOutputs('State tax rate must be between 0% and 20%.');
    }
    if (localRate === null || Number.isNaN(localRate) || localRate < 0 || localRate > 15) {
      return clearOutputs('Local tax rate must be between 0% and 15%.');
    }
    if (ytdWages === null || Number.isNaN(ytdWages) || ytdWages < 0) {
      return clearOutputs('Year-to-date wages cannot be empty or negative.');
    }
    if (marginalFedRate === null || Number.isNaN(marginalFedRate) || marginalFedRate < 0 || marginalFedRate > 60) {
      return clearOutputs('Marginal federal tax rate must be between 0% and 60%.');
    }

    errorBox.classList.remove('show');
    errorBox.textContent = '';

    const inputs = {
      shares,
      price,
      filing: filingSelect.value,
      federalMethod: fedMethodSelect.value,
      customFedRate,
      stateRate,
      localRate,
      ytdWages,
      marginalFedRate,
    };
    const res = computeRsuTaxes(inputs);
    lastResult = res;
    lastInputs = inputs;

    grossOut.textContent = fmtMoney(res.gross);
    totalTaxOut.textContent = fmtMoney(res.totalTax);
    netValueOut.textContent = fmtMoney(res.netValue);
    effRateOut.textContent = `${res.effectiveRate.toFixed(1)}%`;
    sharesSoldOut.textContent = `${fmtNum(res.sharesSold, 0)} sh`;
    sharesKeptOut.textContent = `${fmtNum(res.sharesKept, 2)} sh`;
    renderTable(res);

    if (res.fedGap > 1) {
      gapBox.textContent = `Under-withholding alert: At a ${marginalFedRate}% marginal federal rate, actual federal tax on this vest is ${fmtMoney(res.expectedFedAtMarginal)} — about ${fmtMoney(res.fedGap)} more than withheld.`;
      gapBox.classList.add('show');
    } else if (res.fedGap < -1) {
      gapBox.textContent = `Over-withholding note: At a ${marginalFedRate}% marginal federal rate, withholding exceeds estimated federal tax by about ${fmtMoney(Math.abs(res.fedGap))}.`;
      gapBox.classList.add('show');
    } else {
      gapBox.classList.remove('show');
      gapBox.textContent = '';
    }

    copyBtn.disabled = false;
    csvBtn.disabled = false;
  }

  copyBtn.addEventListener('click', async () => {
    if (!lastResult || !lastInputs) return;
    const text = [
      `RSU Vesting Tax Summary (${lastInputs.shares} shares @ ${fmtMoney(lastInputs.price)})`,
      `Gross Vest Value: ${fmtMoney(lastResult.gross)}`,
      `Total Tax Withheld: ${fmtMoney(lastResult.totalTax)} (${lastResult.effectiveRate.toFixed(1)}%)`,
      `Net Value After Tax: ${fmtMoney(lastResult.netValue)}`,
      `Sell-to-Cover: ${lastResult.sharesSold} sold, ${lastResult.sharesKept} kept (Residual Cash: ${fmtMoney(lastResult.residualCash)})`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Summary'; }, 1400);
    } catch {
      copyBtn.textContent = 'Copy unavailable';
      setTimeout(() => { copyBtn.textContent = 'Copy Summary'; }, 1400);
    }
  });

  csvBtn.addEventListener('click', () => {
    if (!lastResult) return;
    const rows = [
      ['Line Item', 'Amount (USD)'],
      ['Gross Vest Value', lastResult.gross.toFixed(2)],
      ['Federal Withholding', lastResult.federalWithholding.toFixed(2)],
      ['Social Security (6.2%)', lastResult.ssTax.toFixed(2)],
      ['Medicare Base (1.45%)', lastResult.medicareBase.toFixed(2)],
      ['Additional Medicare (0.9%)', lastResult.addlMedicareTax.toFixed(2)],
      ['State Tax', lastResult.stateTax.toFixed(2)],
      ['Local Tax', lastResult.localTax.toFixed(2)],
      ['Total Withheld', lastResult.totalTax.toFixed(2)],
      ['Net Value After Tax', lastResult.netValue.toFixed(2)],
      ['Shares Sold to Cover', String(lastResult.sharesSold)],
      ['Net Shares Kept', String(lastResult.sharesKept)],
      ['Residual Cash', lastResult.residualCash.toFixed(2)],
    ];
    const csv = rows.map(r => r.map(v => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: 'rsu-tax-estimate.csv' });
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  resetBtn.addEventListener('click', () => {
    sharesInput.value = '100';
    priceInput.value = '150';
    filingSelect.value = 'single';
    fedMethodSelect.value = 'supplemental-22';
    customFedInput.value = '24';
    stateRateInput.value = '5';
    localRateInput.value = '0';
    ytdWagesInput.value = '120000';
    marginalFedInput.value = '32';
    update();
  });

  const statePresets = el('div', { class: 'rsu-presets' }, [
    ['0% (TX/WA/FL)', '0'],
    ['5% (IL/MA)', '5'],
    ['9.3% (CA)', '9.3'],
    ['10.9% (NY)', '10.9'],
  ].map(([label, val]) => el('button', {
    class: 'rsu-chip',
    type: 'button',
    text: label,
    onclick: () => { stateRateInput.value = val; update(); },
  })));

  const formCard = el('div', { class: 'rsu-card', id: 'rsu-input-card' }, [
    el('h2', { text: 'RSU Vest Details', style: 'margin:0 0 14px;font-size:1.1rem;' }),
    el('div', { class: 'rsu-field' }, [el('label', { for: 'rsu-shares', text: 'Vesting Shares' }), sharesInput]),
    el('div', { class: 'rsu-field' }, [el('label', { for: 'rsu-price', text: 'Share Price / FMV at Vest ($)' }), priceInput]),
    el('div', { class: 'rsu-field' }, [el('label', { for: 'rsu-filing', text: 'Filing Status' }), filingSelect]),
    el('div', { class: 'rsu-field' }, [el('label', { for: 'rsu-federal-method', text: 'Federal Withholding Method' }), fedMethodSelect]),
    customFedWrap,
    el('div', { class: 'rsu-field' }, [el('label', { for: 'rsu-state-rate', text: 'State Tax Withholding Rate (%)' }), stateRateInput, statePresets]),
    el('div', { class: 'rsu-field' }, [el('label', { for: 'rsu-local-rate', text: 'Local / City Tax Rate (%)' }), localRateInput]),
    el('div', { class: 'rsu-field' }, [
      el('label', { for: 'rsu-ytd-wages', text: 'YTD W-2 Wages Before Vest ($)' }),
      ytdWagesInput,
      el('span', { class: 'rsu-hint', text: 'Used for 2026 Social Security cap ($184,500) and Additional Medicare (0.9%).' }),
    ]),
    el('div', { class: 'rsu-field' }, [
      el('label', { for: 'rsu-marginal-fed', text: 'Your Marginal Federal Bracket (%)' }),
      marginalFedInput,
      el('span', { class: 'rsu-hint', text: 'Highlights any under-withholding gap vs. employer withholding.' }),
    ]),
  ]);

  const resultCard = el('div', { class: 'rsu-card', id: 'rsu-result-card' }, [
    el('h2', { text: 'Estimated Taxes & Sell-to-Cover', style: 'margin:0 0 14px;font-size:1.1rem;' }),
    errorBox,
    el('div', { class: 'rsu-kpis' }, [
      el('div', { class: 'rsu-kpi' }, [el('div', { class: 'rsu-kpi-label', text: 'Gross Vest Value' }), grossOut]),
      el('div', { class: 'rsu-kpi' }, [el('div', { class: 'rsu-kpi-label', text: 'Total Tax Withheld' }), totalTaxOut]),
      el('div', { class: 'rsu-kpi accent' }, [el('div', { class: 'rsu-kpi-label', text: 'Net Value After Tax' }), netValueOut]),
      el('div', { class: 'rsu-kpi' }, [el('div', { class: 'rsu-kpi-label', text: 'Effective Rate' }), effRateOut]),
      el('div', { class: 'rsu-kpi' }, [el('div', { class: 'rsu-kpi-label', text: 'Shares Sold to Cover' }), sharesSoldOut]),
      el('div', { class: 'rsu-kpi' }, [el('div', { class: 'rsu-kpi-label', text: 'Net Shares Kept' }), sharesKeptOut]),
    ]),
    el('table', { class: 'rsu-table', 'aria-label': 'RSU tax breakdown' }, [
      el('thead', {}, [el('tr', {}, [el('th', { text: 'Component' }), el('th', { text: 'Amount' })])]),
      tbody,
    ]),
    gapBox,
    el('div', { class: 'rsu-actions' }, [copyBtn, csvBtn, resetBtn]),
  ]);

  container.appendChild(style);
  container.appendChild(el('div', { class: 'rsu-wrap' }, [
    el('div', { class: 'rsu-grid' }, [formCard, resultCard]),
  ]));

  for (const input of [sharesInput, priceInput, filingSelect, fedMethodSelect, customFedInput, stateRateInput, localRateInput, ytdWagesInput, marginalFedInput]) {
    input.addEventListener('input', update);
    input.addEventListener('change', update);
  }
  update();
}

export default mountRsuTaxCalculator;
