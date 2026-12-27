/*
 * US Sales Tax Calculator — 100% client-side.
 * Accurate 50-state + DC base sales tax rates, exclusive & reverse (tax-inclusive)
 * modes, multi-item cart with per-item exemptions, origin/destination sourcing toggle,
 * local county/city rates, CSV export, and searchable state rate reference table.
 * No data ever leaves your browser.
 */

export const STATE_TAX = {
  AL: 4.0, AK: 0.0, AZ: 5.6, AR: 6.5, CA: 7.25, CO: 2.9, CT: 6.35, DE: 0.0,
  FL: 6.0, GA: 4.0, HI: 4.0, ID: 6.0, IL: 6.25, IN: 7.0, IA: 6.0, KS: 6.5,
  KY: 6.0, LA: 5.0, ME: 5.5, MD: 6.0, MA: 6.25, MI: 6.0, MN: 6.875, MS: 7.0,
  MO: 4.225, MT: 0.0, NE: 5.5, NV: 6.85, NH: 0.0, NJ: 6.625, NM: 5.125, NY: 4.0,
  NC: 4.75, ND: 5.0, OH: 5.75, OK: 4.5, OR: 0.0, PA: 6.0, RI: 7.0, SC: 6.0,
  SD: 4.2, TN: 7.0, TX: 6.25, UT: 6.1, VT: 6.0, VA: 5.3, WA: 6.5, WV: 6.0,
  WI: 5.0, WY: 4.0, DC: 6.0
};

export const STATE_NAMES = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
  CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas',
  KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts',
  MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana',
  NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico',
  NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma',
  OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota',
  TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia',
  WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming', DC: 'District of Columbia'
};

// States that generally use origin-based sourcing for intrastate sales.
export const ORIGIN_STATES = new Set([
  'AZ', 'CA', 'IL', 'MS', 'MO', 'OH', 'PA', 'TN', 'TX', 'UT', 'VA'
]);

const CURRENCIES = [
  ['USD', 'US Dollar'], ['EUR', 'Euro'], ['GBP', 'British Pound'], ['INR', 'Indian Rupee'],
  ['CAD', 'Canadian Dollar'], ['AUD', 'Australian Dollar'], ['JPY', 'Japanese Yen'],
  ['AED', 'UAE Dirham'], ['SGD', 'Singapore Dollar'], ['CHF', 'Swiss Franc']
];

const inputStyle =
  'width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;';

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'style') node.style.cssText = v;
    else if (k === 'className') node.className = v;
    else if (k === 'textContent') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child === null || child === undefined || child === false) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function parseNonNegative(raw, label) {
  const trimmed = String(raw ?? '').trim();
  if (trimmed === '') return { ok: false, error: `Enter a value for ${label}.` };
  const num = Number(trimmed);
  if (!Number.isFinite(num)) return { ok: false, error: `${label} must be a valid number.` };
  if (num < 0) return { ok: false, error: `${label} cannot be negative.` };
  return { ok: true, value: num };
}

function parseRate(raw, label) {
  const parsed = parseNonNegative(raw, label);
  if (!parsed.ok) return parsed;
  if (parsed.value > 50) return { ok: false, error: `${label} must be 50% or less.` };
  return parsed;
}

export function calculateTax(amount, combinedRatePct, mode) {
  if (mode === 'inclusive') {
    const gross = amount;
    const net = amount / (1 + combinedRatePct / 100);
    const tax = gross - net;
    return { net, tax, gross };
  }
  const net = amount;
  const tax = amount * (combinedRatePct / 100);
  const gross = net + tax;
  return { net, tax, gross };
}

function fmtMoney(n, currency) {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(n);
  } catch {
    return `${currency} ${n.toFixed(2)}`;
  }
}

function csvCell(v) {
  return `"${String(v ?? '').replace(/"/g, '""')}"`;
}

export function mount(container) {
  container.replaceChildren();

  let cur = 'USD';
  let viewMode = 'single'; // 'single' | 'cart'
  let lastValid = null;
  let cartItems = [
    { id: 1, name: 'Laptop Stand', qty: '1', price: '100', exempt: false },
    { id: 2, name: 'Groceries (example)', qty: '1', price: '25', exempt: true }
  ];
  let nextItemId = 3;

  const root = el('div', { style: 'display:grid;gap:16px;width:100%;min-width:0;' });

  // Top bar: Currency + View mode toggle
  const curSelect = el('select', { id: 'st-currency', style: `${inputStyle}margin-top:0;width:auto;min-width:160px;` });
  CURRENCIES.forEach(([code, name]) => {
    curSelect.appendChild(el('option', { value: code, textContent: `${code} — ${name}` }));
  });
  curSelect.value = cur;

  const tabSingle = el('button', { type: 'button', id: 'tab-single', className: 'btn-sm', textContent: 'Single Item' });
  const tabCart = el('button', { type: 'button', id: 'tab-cart', className: 'btn-ghost btn-sm', textContent: 'Multi-Item Cart' });

  root.appendChild(
    el('div', { style: 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;' }, [
      el('div', { style: 'display:flex;gap:8px;align-items:center;' }, [tabSingle, tabCart]),
      el('div', { style: 'display:flex;gap:8px;align-items:center;' }, [
        el('label', { for: 'st-currency', style: 'font-size:0.82rem;color:var(--muted);white-space:nowrap;', textContent: 'Currency' }),
        curSelect
      ])
    ])
  );

  // Jurisdiction & Sourcing card
  const sourcingSelect = el('select', { id: 'st-sourcing', style: inputStyle }, [
    el('option', { value: 'destination', textContent: 'Destination-based (buyer location)' }),
    el('option', { value: 'origin', textContent: 'Origin-based (seller location)' })
  ]);

  const stateSelect = el('select', { id: 'st-state', style: inputStyle }, [
    el('option', { value: '', textContent: 'Custom / None (0% state base)' }),
    ...Object.entries(STATE_TAX).map(([code, rate]) =>
      el('option', { value: code, textContent: `${STATE_NAMES[code]} (${code}) — ${rate}%` })
    )
  ]);

  const countyInput = el('input', { id: 'st-county', type: 'number', min: '0', max: '50', step: '0.01', value: '0', style: inputStyle });
  const cityInput = el('input', { id: 'st-city', type: 'number', min: '0', max: '50', step: '0.01', value: '0', style: inputStyle });
  const modeSelect = el('select', { id: 'st-mode', style: inputStyle }, [
    el('option', { value: 'exclusive', textContent: 'Price + Tax (add tax on top)' }),
    el('option', { value: 'inclusive', textContent: 'Tax-Inclusive (extract tax from total)' })
  ]);
  const sourcingNote = el('p', { id: 'st-sourcing-note', style: 'font-size:0.8rem;color:var(--muted);margin:10px 0 0;' });

  root.appendChild(
    el('section', { style: cardStyle }, [
      el('h3', { style: 'margin:0 0 12px;font-size:1.05rem;', textContent: 'Tax Jurisdiction & Mode' }),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;' }, [
        el('div', {}, [el('label', { for: 'st-state', style: 'font-size:0.82rem;color:var(--muted);display:block;', textContent: 'US State (Base Rate)' }), stateSelect]),
        el('div', {}, [el('label', { for: 'st-county', style: 'font-size:0.82rem;color:var(--muted);display:block;', textContent: 'County Tax Rate (%)' }), countyInput]),
        el('div', {}, [el('label', { for: 'st-city', style: 'font-size:0.82rem;color:var(--muted);display:block;', textContent: 'City / Local Rate (%)' }), cityInput]),
        el('div', {}, [el('label', { for: 'st-mode', style: 'font-size:0.82rem;color:var(--muted);display:block;', textContent: 'Calculation Mode' }), modeSelect]),
        el('div', {}, [el('label', { for: 'st-sourcing', style: 'font-size:0.82rem;color:var(--muted);display:block;', textContent: 'Sourcing Rule' }), sourcingSelect])
      ]),
      sourcingNote
    ])
  );

  // Single item card
  const priceInput = el('input', { id: 'st-price', type: 'number', min: '0', step: '0.01', value: '100', style: inputStyle });
  const exemptCheckbox = el('input', { id: 'st-exempt', type: 'checkbox', style: 'width:16px;height:16px;cursor:pointer;' });
  const singleSection = el('section', { id: 'section-single', style: cardStyle }, [
    el('h3', { style: 'margin:0 0 12px;font-size:1.05rem;', textContent: 'Item Price' }),
    el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;align-items:end;' }, [
      el('div', {}, [el('label', { for: 'st-price', style: 'font-size:0.82rem;color:var(--muted);display:block;', textContent: 'Amount' }), priceInput]),
      el('label', { for: 'st-exempt', style: 'display:flex;align-items:center;gap:8px;padding:10px 0;font-size:0.85rem;color:var(--muted);cursor:pointer;' }, [
        exemptCheckbox,
        'Tax-exempt purchase (0% tax applied)'
      ])
    ])
  ]);
  root.appendChild(singleSection);

  // Multi-item cart card
  const cartRowsWrap = el('div', { id: 'cart-rows', style: 'display:grid;gap:8px;' });
  const btnAddItem = el('button', { type: 'button', id: 'btn-add-item', className: 'btn-ghost btn-sm', textContent: '+ Add Item' });
  const cartSection = el('section', { id: 'section-cart', style: `${cardStyle}display:none;` }, [
    el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;' }, [
      el('h3', { style: 'margin:0;font-size:1.05rem;', textContent: 'Multi-Item Cart' }),
      btnAddItem
    ]),
    cartRowsWrap
  ]);
  root.appendChild(cartSection);

  // Validation error banner
  const errorBox = el('div', {
    id: 'st-error',
    role: 'alert',
    style: 'display:none;padding:10px 14px;border-radius:10px;border:1px solid #ef4444;background:rgba(239,68,68,0.08);color:#b91c1c;font-size:0.86rem;font-weight:500;'
  });
  root.appendChild(errorBox);

  // Result card
  const resNet = el('div', { id: 'res-net', style: 'font-size:1.35rem;font-weight:700;', textContent: '—' });
  const resTax = el('div', { id: 'res-tax', style: 'font-size:1.35rem;font-weight:700;color:#10b981;', textContent: '—' });
  const resGross = el('div', { id: 'res-gross', style: 'font-size:1.35rem;font-weight:700;', textContent: '—' });
  const resRate = el('div', { id: 'res-rate', style: 'font-size:1.35rem;font-weight:700;', textContent: '—' });
  const statusEl = el('p', { id: 'inv-status', style: 'font-size:0.82rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;' });

  const btnCopy = el('button', { type: 'button', id: 'btn-copy', className: 'btn-ghost btn-sm', textContent: 'Copy Summary' });
  const btnCsv = el('button', { type: 'button', id: 'btn-csv', className: 'btn-ghost btn-sm', textContent: 'Export CSV' });
  const btnReset = el('button', { type: 'button', id: 'btn-reset', className: 'btn-ghost btn-sm', textContent: 'Reset' });

  root.appendChild(
    el('section', { style: cardStyle }, [
      el('h3', { style: 'margin:0 0 12px;font-size:1.05rem;', textContent: 'Tax Breakdown' }),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:14px;' }, [
        el('div', { style: 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;' }, [
          el('div', { style: 'font-size:0.78rem;color:var(--muted);', textContent: 'Net Subtotal' }),
          resNet
        ]),
        el('div', { style: 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;' }, [
          el('div', { style: 'font-size:0.78rem;color:var(--muted);', textContent: 'Total Sales Tax' }),
          resTax
        ]),
        el('div', { style: 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;' }, [
          el('div', { style: 'font-size:0.78rem;color:var(--muted);', textContent: 'Gross Total' }),
          resGross
        ]),
        el('div', { style: 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;' }, [
          el('div', { style: 'font-size:0.78rem;color:var(--muted);', textContent: 'Effective Rate' }),
          resRate
        ])
      ]),
      el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;' }, [btnCopy, btnCsv, btnReset]),
      statusEl
    ])
  );

  // State Reference Table card
  const tableSearch = el('input', {
    id: 'st-table-search',
    type: 'search',
    placeholder: 'Search state name or code (e.g. Texas, WA)...',
    style: `${inputStyle}max-width:340px;margin-top:0;`
  });
  const tableBody = el('tbody', { id: 'rate-table' });

  root.appendChild(
    el('section', { style: cardStyle }, [
      el('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;' }, [
        el('h3', { style: 'margin:0;font-size:1.05rem;', textContent: 'US State Base Sales Tax Rates (2026 Reference)' }),
        tableSearch
      ]),
      el('p', { style: 'font-size:0.78rem;color:var(--muted);margin:0 0 10px;', textContent: 'Click any row to apply that state base rate. Local county/city taxes are additional where levied.' }),
      el('div', { style: 'overflow-x:auto;max-height:360px;overflow-y:auto;' }, [
        el('table', { style: 'width:100%;border-collapse:collapse;font-size:0.85rem;' }, [
          el('thead', {}, [
            el('tr', { style: 'border-bottom:2px solid var(--border-outer);' }, [
              el('th', { style: 'text-align:left;padding:8px 6px;color:var(--muted);', textContent: 'State' }),
              el('th', { style: 'text-align:left;padding:8px 6px;color:var(--muted);', textContent: 'Code' }),
              el('th', { style: 'text-align:right;padding:8px 6px;color:var(--muted);', textContent: 'Base Rate' }),
              el('th', { style: 'text-align:left;padding:8px 6px;color:var(--muted);', textContent: 'Typical Sourcing' })
            ])
          ]),
          tableBody
        ])
      ])
    ])
  );

  container.appendChild(root);

  function setError(msg) {
    lastValid = null;
    errorBox.style.display = 'block';
    errorBox.textContent = msg;
    resNet.textContent = '—';
    resTax.textContent = '—';
    resGross.textContent = '—';
    resRate.textContent = '—';
    btnCopy.disabled = true;
    btnCsv.disabled = true;
    statusEl.textContent = '';
  }

  function clearError() {
    errorBox.style.display = 'none';
    errorBox.textContent = '';
    btnCopy.disabled = false;
    btnCsv.disabled = false;
  }

  function renderCartRows() {
    cartRowsWrap.replaceChildren();
    cartItems.forEach((item) => {
      const nameInp = el('input', {
        type: 'text',
        value: item.name,
        placeholder: 'Item name',
        'aria-label': 'Item name',
        style: `${inputStyle}margin-top:0;`
      });
      const qtyInp = el('input', {
        type: 'number',
        min: '0',
        step: '1',
        value: item.qty,
        'aria-label': 'Quantity',
        style: `${inputStyle}margin-top:0;`
      });
      const priceInp = el('input', {
        type: 'number',
        min: '0',
        step: '0.01',
        value: item.price,
        'aria-label': 'Unit price',
        style: `${inputStyle}margin-top:0;`
      });
      const exemptChk = el('input', {
        type: 'checkbox',
        checked: item.exempt,
        'aria-label': 'Tax exempt',
        style: 'width:16px;height:16px;cursor:pointer;'
      });
      const rmBtn = el('button', {
        type: 'button',
        className: 'btn-ghost btn-sm',
        textContent: 'Remove',
        style: 'white-space:nowrap;'
      });

      nameInp.addEventListener('input', () => { item.name = nameInp.value; update(); });
      qtyInp.addEventListener('input', () => { item.qty = qtyInp.value; update(); });
      priceInp.addEventListener('input', () => { item.price = priceInp.value; update(); });
      exemptChk.addEventListener('change', () => { item.exempt = exemptChk.checked; update(); });
      rmBtn.addEventListener('click', () => {
        if (cartItems.length <= 1) return;
        cartItems = cartItems.filter((x) => x.id !== item.id);
        renderCartRows();
        update();
      });

      cartRowsWrap.appendChild(
        el('div', {
          style: 'display:grid;grid-template-columns:2fr 72px 110px auto auto;gap:8px;align-items:center;padding:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;'
        }, [
          nameInp,
          qtyInp,
          priceInp,
          el('label', { style: 'display:flex;align-items:center;gap:4px;font-size:0.78rem;color:var(--muted);cursor:pointer;white-space:nowrap;' }, [
            exemptChk, 'Exempt'
          ]),
          rmBtn
        ])
      );
    });
  }

  function renderRates() {
    const filter = tableSearch.value.trim().toLowerCase();
    tableBody.replaceChildren();
    Object.entries(STATE_TAX).forEach(([code, rate]) => {
      const name = STATE_NAMES[code];
      if (filter && !name.toLowerCase().includes(filter) && !code.toLowerCase().includes(filter)) return;
      const isOrigin = ORIGIN_STATES.has(code);
      const tr = el('tr', {
        style: 'border-bottom:1px solid var(--border-outer);cursor:pointer;',
        onClick: () => {
          stateSelect.value = code;
          update();
        }
      }, [
        el('td', { style: 'padding:7px 6px;color:var(--text);font-weight:500;', textContent: name }),
        el('td', { style: 'padding:7px 6px;color:var(--muted);', textContent: code }),
        el('td', { style: 'padding:7px 6px;color:var(--text);text-align:right;font-variant-numeric:tabular-nums;', textContent: `${rate.toFixed(rate % 1 === 0 ? 2 : 3)}%` }),
        el('td', { style: 'padding:7px 6px;color:var(--muted);font-size:0.8rem;', textContent: rate === 0 ? 'No state tax' : isOrigin ? 'Origin-based*' : 'Destination-based*' })
      ]);
      tableBody.appendChild(tr);
    });
  }

  function update() {
    const state = stateSelect.value;
    const mode = modeSelect.value;
    const sourcing = sourcingSelect.value;

    const countyP = parseRate(countyInput.value, 'County tax rate');
    if (!countyP.ok) return setError(countyP.error);
    const cityP = parseRate(cityInput.value, 'City tax rate');
    if (!cityP.ok) return setError(cityP.error);

    const stateRate = state ? (STATE_TAX[state] ?? 0) : 0;
    const combinedRate = stateRate + countyP.value + cityP.value;

    if (state) {
      const typicallyOrigin = ORIGIN_STATES.has(state);
      const mismatch = (sourcing === 'origin' && !typicallyOrigin) || (sourcing === 'destination' && typicallyOrigin);
      sourcingNote.textContent = `${STATE_NAMES[state]} typically uses ${typicallyOrigin ? 'origin-based' : 'destination-based'} intrastate sourcing.${mismatch ? ' Double-check your nexus and local filing rules for the selected mode.' : ''}`;
    } else {
      sourcingNote.textContent = 'Select a state to apply its base rate, or enter county/city rates manually.';
    }

    if (viewMode === 'single') {
      const priceP = parseNonNegative(priceInput.value, 'Amount');
      if (!priceP.ok) return setError(priceP.error);
      const exempt = exemptCheckbox.checked;
      const effectiveRate = exempt ? 0 : combinedRate;
      const result = calculateTax(priceP.value, effectiveRate, mode);
      clearError();
      resNet.textContent = fmtMoney(result.net, cur);
      resTax.textContent = fmtMoney(result.tax, cur);
      resGross.textContent = fmtMoney(result.gross, cur);
      resRate.textContent = `${effectiveRate.toFixed(3).replace(/\.?0+$/, '')}%`;

      const stateLabel = state ? `${STATE_NAMES[state]} (${stateRate}%)` : 'None (0%)';
      statusEl.textContent = exempt
        ? `${stateLabel} — Tax-exempt purchase applied (0%).`
        : `${stateLabel} + County ${countyP.value}% + City ${cityP.value}% = ${combinedRate.toFixed(3).replace(/\.?0+$/, '')}%. Mode: ${mode === 'exclusive' ? 'Tax added on top' : 'Tax extracted from total'}.`;
      lastValid = { viewMode, state, sourcing, mode, stateRate, county: countyP.value, city: cityP.value, combinedRate, exempt, ...result, amount: priceP.value };
    } else {
      let totalNet = 0;
      let totalTax = 0;
      let totalGross = 0;
      const itemBreakdown = [];

      for (let i = 0; i < cartItems.length; i += 1) {
        const it = cartItems[i];
        const qtyP = parseNonNegative(it.qty, `Item ${i + 1} quantity`);
        if (!qtyP.ok) return setError(qtyP.error);
        const pP = parseNonNegative(it.price, `Item ${i + 1} price`);
        if (!pP.ok) return setError(pP.error);
        const lineAmt = qtyP.value * pP.value;
        const rate = it.exempt ? 0 : combinedRate;
        const calc = calculateTax(lineAmt, rate, mode);
        totalNet += calc.net;
        totalTax += calc.tax;
        totalGross += calc.gross;
        itemBreakdown.push({ name: it.name || `Item ${i + 1}`, qty: qtyP.value, unitPrice: pP.value, exempt: it.exempt, rate, ...calc });
      }

      clearError();
      const effRate = totalNet > 0 ? (totalTax / totalNet) * 100 : 0;
      resNet.textContent = fmtMoney(totalNet, cur);
      resTax.textContent = fmtMoney(totalTax, cur);
      resGross.textContent = fmtMoney(totalGross, cur);
      resRate.textContent = `${effRate.toFixed(2)}%`;

      statusEl.textContent = `${cartItems.length} item(s) calculated at ${combinedRate.toFixed(3).replace(/\.?0+$/, '')}% combined rate (${sourcing}-based). Exempt items taxed at 0%.`;
      lastValid = { viewMode, state, sourcing, mode, stateRate, county: countyP.value, city: cityP.value, combinedRate, net: totalNet, tax: totalTax, gross: totalGross, effRate, items: itemBreakdown };
    }
  }

  function setMode(next) {
    viewMode = next;
    singleSection.style.display = next === 'single' ? '' : 'none';
    cartSection.style.display = next === 'cart' ? '' : 'none';
    tabSingle.className = next === 'single' ? 'btn-sm' : 'btn-ghost btn-sm';
    tabCart.className = next === 'cart' ? 'btn-sm' : 'btn-ghost btn-sm';
    update();
  }

  tabSingle.addEventListener('click', () => setMode('single'));
  tabCart.addEventListener('click', () => setMode('cart'));
  btnAddItem.addEventListener('click', () => {
    cartItems.push({ id: nextItemId++, name: `Item ${cartItems.length + 1}`, qty: '1', price: '0', exempt: false });
    renderCartRows();
    update();
  });

  curSelect.addEventListener('change', () => { cur = curSelect.value; update(); });
  [stateSelect, countyInput, cityInput, modeSelect, sourcingSelect, priceInput, exemptCheckbox].forEach((node) => {
    node.addEventListener('input', update);
    node.addEventListener('change', update);
  });
  tableSearch.addEventListener('input', renderRates);

  btnCopy.addEventListener('click', () => {
    if (!lastValid) return;
    const summary = `Net: ${resNet.textContent} | Sales Tax: ${resTax.textContent} | Total: ${resGross.textContent} | Effective Rate: ${resRate.textContent}`;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(summary).then(() => {
        statusEl.textContent = 'Summary copied to clipboard.';
      }).catch(() => {
        statusEl.textContent = 'Clipboard permission blocked; copy manually.';
      });
    } else {
      statusEl.textContent = summary;
    }
  });

  btnCsv.addEventListener('click', () => {
    if (!lastValid) return;
    const rows = [
      ['Field', 'Value'],
      ['State', lastValid.state ? STATE_NAMES[lastValid.state] : 'Custom / None'],
      ['Sourcing', lastValid.sourcing],
      ['Mode', lastValid.mode],
      ['State Rate (%)', lastValid.stateRate],
      ['County Rate (%)', lastValid.county],
      ['City Rate (%)', lastValid.city],
      ['Combined Rate (%)', lastValid.combinedRate]
    ];
    if (lastValid.viewMode === 'single') {
      rows.push(['Tax Exempt', lastValid.exempt ? 'Yes' : 'No']);
      rows.push(['Net Subtotal', lastValid.net.toFixed(2)]);
      rows.push(['Sales Tax', lastValid.tax.toFixed(2)]);
      rows.push(['Gross Total', lastValid.gross.toFixed(2)]);
    } else {
      rows.push(['', '']);
      rows.push(['Item', 'Qty', 'Unit Price', 'Exempt', 'Net', 'Tax', 'Total']);
      lastValid.items.forEach((it) => {
        rows.push([it.name, it.qty, it.unitPrice.toFixed(2), it.exempt ? 'Yes' : 'No', it.net.toFixed(2), it.tax.toFixed(2), it.gross.toFixed(2)]);
      });
      rows.push(['TOTAL', '', '', '', lastValid.net.toFixed(2), lastValid.tax.toFixed(2), lastValid.gross.toFixed(2)]);
    }
    const csv = rows.map((r) => r.map(csvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'us-sales-tax-calculation.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
    statusEl.textContent = 'CSV exported.';
  });

  btnReset.addEventListener('click', () => {
    stateSelect.value = '';
    countyInput.value = '0';
    cityInput.value = '0';
    modeSelect.value = 'exclusive';
    sourcingSelect.value = 'destination';
    priceInput.value = '100';
    exemptCheckbox.checked = false;
    tableSearch.value = '';
    cartItems = [
      { id: 1, name: 'Laptop Stand', qty: '1', price: '100', exempt: false },
      { id: 2, name: 'Groceries (example)', qty: '1', price: '25', exempt: true }
    ];
    nextItemId = 3;
    renderCartRows();
    renderRates();
    update();
  });

  renderCartRows();
  renderRates();
  update();
}
