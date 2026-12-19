/*
 * Hotel Points vs Cash Redemption Value Calculator — 100% client-side.
 * Computes cents-per-point (CPP) value for hotel loyalty redemptions across
 * Marriott Bonvoy, Hilton Honors, World of Hyatt, IHG One Rewards and more,
 * then recommends whether to book with points or cash. Runs fully client-side
 * with explicit math — nothing is uploaded, no sign-up, no ads, no dynamic
 * code execution, no innerHTML with untrusted input.
 */

const CURRENCIES = {
  USD: { symbol: '$', decimals: 2, label: 'USD ($) — United States' },
  EUR: { symbol: '€', decimals: 2, label: 'EUR (€) — Eurozone' },
  GBP: { symbol: '£', decimals: 2, label: 'GBP (£) — United Kingdom' },
  INR: { symbol: '₹', decimals: 0, label: 'INR (₹) — India' },
  CAD: { symbol: 'C$', decimals: 2, label: 'CAD (C$) — Canada' },
  AUD: { symbol: 'A$', decimals: 2, label: 'AUD (A$) — Australia' },
  JPY: { symbol: '¥', decimals: 0, label: 'JPY (¥) — Japan' },
  AED: { symbol: 'AED ', decimals: 2, label: 'AED — UAE' },
  SGD: { symbol: 'S$', decimals: 2, label: 'SGD (S$) — Singapore' },
  CHF: { symbol: 'CHF ', decimals: 2, label: 'CHF — Switzerland' },
  CNY: { symbol: '¥', decimals: 2, label: 'CNY (¥) — China' },
  SAR: { symbol: 'SAR ', decimals: 2, label: 'SAR — Saudi Arabia' },
  THB: { symbol: '฿', decimals: 0, label: 'THB (฿) — Thailand' },
  VND: { symbol: '₫', decimals: 0, label: 'VND (₫) — Vietnam' },
  BRL: { symbol: 'R$', decimals: 2, label: 'R$ — Brazil' },
  TRY: { symbol: '₺', decimals: 2, label: '₺ — Turkey' }
};

const PROGRAMS = [
  { key: 'marriott', name: 'Marriott Bonvoy', note: 'Peak/off-peak award charts, Category 1–8' },
  { key: 'hilton', name: 'Hilton Honors', note: 'No award charts; fixed points per night' },
  { key: 'hyatt', name: 'World of Hyatt', note: 'Award categories 1–8, high-value redemptions' },
  { key: 'ihg', name: 'IHG One Rewards', note: 'Reward nights from 10,000 points' },
  { key: 'other', name: 'Custom / Other program', note: 'Enter your own values' }
];

function h(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (k === 'style') node.style.cssText = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'class') node.className = v;
    else if (k === 'htmlFor') node.htmlFor = v;
    else if (k === 'checked') node.checked = !!v;
    else if (k === 'value') node.value = v;
    else if (k === 'type') node.type = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    node.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
  }
  return node;
}
function n(v) { const x = parseFloat(v); return Number.isFinite(x) ? x : 0; }
function fmtMoney(amount, code) {
  const cfg = CURRENCIES[code] || CURRENCIES.USD;
  const val = Number.isFinite(amount) ? amount : 0;
  return cfg.symbol + val.toLocaleString('en-US', {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals
  });
}
function formatCpp(cents) {
  const v = Number.isFinite(cents) ? cents : 0;
  return v.toFixed(1) + '¢';
}

// Redemption value: CPP = ((cash price - fees) / points) * 100
function calcCpp(cashPrice, fees, points) {
  if (!points || points <= 0) return 0;
  const redeemableValue = Math.max(0, cashPrice - fees);
  return (redeemableValue / points) * 100; // cents per point
}

export function mount(container) {
  container.textContent = '';

  let state = {
    currency: 'USD',
    program: 'custom',
    cashPrice: 250,
    points: 30000,
    fees: 45,
    nights: 1
  };

  const card = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
  const selectStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
  const labelStyle = 'display:block;font-size:0.8rem;font-weight:700;margin-top:10px;color:var(--text);';
  const mutedStyle = 'font-size:0.8rem;color:var(--muted);margin-top:4px;';
  const btn = 'padding:10px 16px;border-radius:10px;border:none;background:var(--primary,#4f46e5);color:#fff;font-size:0.86rem;font-weight:700;cursor:pointer;';
  const ghost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.86rem;font-weight:700;cursor:pointer;';
  const smallBtn = 'padding:8px 10px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.78rem;font-weight:700;cursor:pointer;';
  const resultStyle = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px;margin-top:10px;min-width:0;';
  const statRow = 'display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border-outer);font-size:0.88rem;';
  const statRowLast = 'display:flex;justify-content:space-between;padding:8px 0;font-size:0.88rem;';
  const tableWrap = 'overflow-x:auto;margin-top:10px;';
  const tableStyle = 'width:100%;border-collapse:collapse;font-size:0.85rem;';
  const thStyle = 'text-align:left;padding:8px 10px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-size:0.78rem;font-weight:700;text-transform:uppercase;';
  const tdStyle = 'padding:8px 10px;border-bottom:1px solid var(--border-outer);';
  const highlightStyle = 'background:var(--primary);color:#fff;';
  const goodStyle = 'color:var(--success,#15803d);font-weight:700;';
  const badStyle = 'color:var(--danger,#b91c1c);font-weight:700;';

  const wrap = h('div', { style: 'display:grid;gap:16px;width:100%;min-width:0;' });

  // ---------- Header ----------
  wrap.appendChild(h('section', { style: card },
    h('h3', { style: 'margin:0 0 6px;font-size:1.05rem;', text: 'Hotel Points vs Cash Redemption Value Calculator' }),
    h('p', { style: 'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;', text: 'Compare booking a hotel stay with cash vs loyalty points. Get cents-per-point (CPP) value, cost-per-night, and a points-or-cash recommendation. Everything runs in your browser — nothing uploaded.' })
  ));

  // ---------- Loyalty program ----------
  const programSelect = h('select', { style: selectStyle },
    ...PROGRAMS.map(p => h('option', { value: p.key, text: p.name + ' — ' + p.note }))
  );
  const programNote = h('div', { style: mutedStyle, text: PROGRAMS[0].note });

  function updateProgram() {
    const p = PROGRAMS.find(x => x.key === programSelect.value) || PROGRAMS[PROGRAMS.length - 1];
    programNote.textContent = p.note;
    updateAll();
  }
  programSelect.addEventListener('change', updateProgram);

  wrap.appendChild(h('section', { style: card },
    h('h4', { style: 'margin:0 0 10px;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);', text: 'Loyalty program' }),
    h('div', {}, h('label', { style: labelStyle, htmlFor: 'hp-program', text: 'Hotel loyalty program' }), programSelect),
    programNote
  ));

  // ---------- Main inputs ----------
  const cashInput = h('input', { type: 'number', step: '0.01', min: '0', max: '100000', value: String(state.cashPrice), style: inputStyle });
  const pointsInput = h('input', { type: 'number', step: '100', min: '0', max: '1000000', value: String(state.points), style: inputStyle });
  const feesInput = h('input', { type: 'number', step: '0.01', min: '0', max: '100000', value: String(state.fees), style: inputStyle });
  const nightsInput = h('input', { type: 'number', step: '1', min: '1', max: '365', value: String(state.nights), style: inputStyle });
  const currencySelect = h('select', { style: selectStyle },
    ...Object.entries(CURRENCIES).map(([code, cfg]) => h('option', { value: code, text: cfg.label }))
  );
  currencySelect.value = state.currency;

  const cppDisplay = h('div', { style: 'font-size:2.1rem;font-weight:800;letter-spacing:-0.5px;', text: '0.0¢' });
  const cppLabel = h('div', { style: 'font-size:0.8rem;color:var(--muted);margin-top:2px;', text: 'Cents per point (CPP)' });

  const verdictBox = h('div', { style: 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;margin-top:10px;text-align:center;' },
    h('div', { style: 'font-size:1.15rem;font-weight:800;', text: '—' }),
    h('div', { style: 'font-size:0.8rem;color:var(--muted);margin-top:4px;', text: 'Recommendation' })
  );

  function renderProgress(pct) {
    const bar = h('div', { style: 'background:var(--border-outer);border-radius:6px;height:8px;width:100%;overflow:hidden;margin-top:8px;' }),
      fill = h('div', { style: 'background:var(--primary);height:100%;width:' + Math.min(100, Math.max(0, pct)) + '%;transition:width 0.4s ease;' });
    bar.appendChild(fill);
    return bar;
  }
  const progressWrap = h('div', { style: 'margin-top:10px;' });

  function updateAll() {
    const cash = n(cashInput.value);
    const points = n(pointsInput.value);
    const fees = n(feesInput.value);
    const nights = Math.max(1, n(nightsInput.value));
    const currency = currencySelect.value;
    const cpp = calcCpp(cash, fees, points);
    const cppStr = formatCpp(cpp);
    cppDisplay.textContent = cppStr;
    cppDisplay.style.color = cpp >= 1.0 ? 'var(--success,#15803d)' : 'var(--muted)';

    const redeemable = Math.max(0, cash - fees);
    const cppPerNight = nights > 1 ? (redeemable / points) * 100 : cpp;
    const costPerNight = cash / nights;
    const pointsPerNight = points / nights;

    // Verdict: points are worth it if CPP >= 1.0¢ (threshold tweakable)
    const pointsWorthIt = cpp >= 1.0;
    const verdict = pointsWorthIt
      ? 'Book with points — strong value (' + cppStr + ' per point)'
      : 'Book with cash — points value is low (' + cppStr + ' per point)';
    verdictBox.children[0].textContent = verdict;
    verdictBox.children[0].style.color = pointsWorthIt ? 'var(--success,#15803d)' : 'var(--danger,#b91c1c)';

    // Progress bar: how close CPP is to a strong 2¢ threshold (visual only)
    const progress = Math.min(100, (cpp / 2.0) * 100);
    progressWrap.textContent = '';
    progressWrap.appendChild(renderProgress(progress));
    const progLabel = h('div', { style: 'font-size:0.75rem;color:var(--muted);margin-top:4px;text-align:right;', text: 'Value strength: ' + progress.toFixed(0) + '%' });
    progressWrap.appendChild(progLabel);

    // Per-night row
    const perNight = h('div', { style: statRow },
      h('span', { text: 'Cash per night' }),
      h('span', { text: fmtMoney(costPerNight, currency) })
    );
    const perNightPts = h('div', { style: statRowLast },
      h('span', { text: 'Points per night' }),
      h('span', { text: pointsPerNight.toLocaleString('en-US') + ' pts' })
    );

    // Rebuild the breakdown section each time
    buildBreakdown(cash, points, fees, nights, currency, cpp, redeemable, costPerNight, pointsPerNight);

    const statChildren = [
      h('div', { style: statRow }, h('span', { text: 'Redeemable value after fees' }), h('span', { text: fmtMoney(redeemable, currency) })),
      h('div', { style: statRow }, h('span', { text: 'Total cost per night (cash)' }), h('span', { text: fmtMoney(costPerNight, currency) })),
      perNight,
      perNightPts,
      h('div', { style: statRowLast }, h('span', { text: 'Effective CPP' }), h('span', { style: highlightStyle, text: cppStr }))
    ];
    const statsEl = document.getElementById('hp-stats');
    if (statsEl) statsEl.replaceChildren(...statChildren);
  }

  // ---------- Breakdown table (rebuilt on each update) ----------
  const breakdownWrap = h('div', { style: tableWrap });
  const breakdownTable = h('table', { style: tableStyle },
    h('thead',
      h('tr',
        h('th', { style: thStyle, text: 'Item' }),
        h('th', { style: thStyle, text: 'Cash booking' }),
        h('th', { style: thStyle, text: 'Points booking' })
      )
    ),
    h('tbody', { id: 'hp-breakdown-body' })
  );
  breakdownWrap.appendChild(breakdownTable);

  function buildBreakdown(cash, points, fees, nights, currency, cpp, redeemable, costPerNight, pointsPerNight) {
    const body = breakdownTable.querySelector('tbody');
    body.textContent = '';
    const rows = [
      { label: 'Sticker price', cash: fmtMoney(cash, currency), pts: '—', highlight: false },
      { label: 'Taxes & fees not covered by points', cash: fmtMoney(fees, currency), pts: fmtMoney(fees, currency), highlight: false },
      { label: 'Value you actually redeem', cash: fmtMoney(redeemable, currency), pts: fmtMoney(redeemable, currency), highlight: false },
      { label: 'Loyalty points required', cash: '—', pts: points.toLocaleString('en-US') + ' pts', highlight: false },
      { label: 'Effective value per point', cash: '—', pts: formatCpp(cpp), highlight: true },
      { label: 'Cost per night', cash: fmtMoney(costPerNight, currency), pts: fmtMoney(redeemable / nights, currency) + ' (' + pointsPerNight.toLocaleString('en-US') + ' pts/night)', highlight: false },
      { label: 'Verdict', cash: '—', pts: (cpp >= 1.0 ? 'Book with points' : 'Book with cash'), highlight: false }
    ];
    rows.forEach(r => {
      const tr = h('tr', { style: r.highlight ? highlightStyle : '' },
        h('td', { style: tdStyle, text: r.label }),
        h('td', { style: tdStyle, text: r.cash }),
        h('td', { style: tdStyle, text: r.pts })
      );
      body.appendChild(tr);
    });
  }

  const inputsRow = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:10px;' },
    h('div', {}, h('label', { style: labelStyle, htmlFor: 'hp-cash', text: 'Cash price per stay' }), cashInput),
    h('div', {}, h('label', { style: labelStyle, htmlFor: 'hp-points', text: 'Points required' }), pointsInput),
    h('div', {}, h('label', { style: labelStyle, htmlFor: 'hp-fees', text: 'Taxes & fees (not covered)' }), feesInput),
    h('div', {}, h('label', { style: labelStyle, htmlFor: 'hp-nights', text: 'Number of nights' }), nightsInput),
    h('div', {}, h('label', { style: labelStyle, htmlFor: 'hp-currency', text: 'Currency' }), currencySelect)
  );
  const cppBox = h('div', { style: 'background:var(--primary);color:#fff;border-radius:10px;padding:18px;text-align:center;margin-top:10px;' },
    cppDisplay, cppLabel
  );

  wrap.appendChild(h('section', { style: card },
    h('h4', { style: 'margin:0 0 10px;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);', text: 'Redemption inputs' }),
    inputsRow,
    cppBox,
    progressWrap,
    verdictBox
  ));

  // ---------- Stats ----------
  const statsWrap = h('div', { style: resultStyle, id: 'hp-stats' });
  wrap.appendChild(h('section', { style: card },
    h('h4', { style: 'margin:0 0 10px;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);', text: 'Quick stats' }),
    statsWrap
  ));

  // ---------- Breakdown ----------
  wrap.appendChild(h('section', { style: card },
    h('h4', { style: 'margin:0 0 10px;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);', text: 'Cash vs points breakdown' }),
    h('p', { style: 'margin:0 0 8px;font-size:0.8rem;color:var(--muted);', text: 'CPP = (redeemable value ÷ points) × 100. A rule of thumb: ≥1.0¢ per point is decent value; ≥2.0¢ is strong.' }),
    breakdownWrap
  ));

  // ---------- Action buttons ----------
  const copyBtn = h('button', { type: 'button', style: ghost, id: 'hp-copy', text: 'Copy results' });
  const resetBtn = h('button', { type: 'button', style: smallBtn, id: 'hp-reset', text: 'Reset' });

  copyBtn.addEventListener('click', () => {
    const cash = n(cashInput.value);
    const points = n(pointsInput.value);
    const fees = n(feesInput.value);
    const nights = Math.max(1, n(nightsInput.value));
    const currency = currencySelect.value;
    const cpp = calcCpp(cash, fees, points);
    const text = 'Hotel Points vs Cash Calculator\n' +
      'Program: ' + (PROGRAMS.find(p => p.key === programSelect.value) || PROGRAMS[PROGRAMS.length - 1]).name + '\n' +
      'Cash price: ' + fmtMoney(cash, currency) + '\n' +
      'Points required: ' + points.toLocaleString('en-US') + '\n' +
      'Taxes & fees: ' + fmtMoney(fees, currency) + '\n' +
      'Nights: ' + nights + '\n' +
      'Effective CPP: ' + formatCpp(cpp) + '\n' +
      'Recommendation: ' + (cpp >= 1.0 ? 'Book with points' : 'Book with cash') + '\n' +
      'Generated with Tools Maya — https://toolsmaya.com';
    navigator.clipboard.writeText(text).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy results'; }, 1500);
    });
  });
  resetBtn.addEventListener('click', () => {
    cashInput.value = '250';
    pointsInput.value = '30000';
    feesInput.value = '45';
    nightsInput.value = '1';
    currencySelect.value = 'USD';
    programSelect.value = 'custom';
    updateProgram();
    updateAll();
  });

  wrap.appendChild(h('div', { style: 'display:flex;gap:10px;margin-top:14px;' },
    copyBtn, resetBtn
  ));

  // Initialize
  updateProgram();
  updateAll();

  container.appendChild(wrap);
}
