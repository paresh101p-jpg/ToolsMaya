/*
 * Landed Cost Calculator — 100% client-side, private.
 *
 * Works out the real per-unit cost of an imported product: goods + freight +
 * insurance + customs duty + tax + broker fee, then a suggested selling price
 * for a target margin. Duty rates are entered by the user because they depend
 * on HS code and origin; nothing is fetched from a server.
 */

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
  { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah' },
  { code: 'TRY', symbol: '₺', name: 'Turkish Lira' },
  { code: 'VND', symbol: '₫', name: 'Vietnamese Dong' },
  { code: 'RUB', symbol: '₽', name: 'Russian Ruble' },
  { code: 'MXN', symbol: 'Mex$', name: 'Mexican Peso' }
];

// Reference VAT/GST rates only. Duty always depends on the product's HS code,
// so the tool never pretends to know it — the user enters the real rate.
const COUNTRIES = [
  { code: 'US', name: 'United States', tax: 0, note: 'Sales tax varies by state' },
  { code: 'GB', name: 'United Kingdom', tax: 20, note: 'Standard VAT 20%' },
  { code: 'DE', name: 'Germany', tax: 19, note: 'Standard VAT 19%' },
  { code: 'FR', name: 'France', tax: 20, note: 'Standard VAT 20%' },
  { code: 'IN', name: 'India', tax: 18, note: 'Typical GST 18%, plus BCD' },
  { code: 'CA', name: 'Canada', tax: 5, note: 'Federal GST 5%' },
  { code: 'AU', name: 'Australia', tax: 10, note: 'GST 10%' },
  { code: 'JP', name: 'Japan', tax: 10, note: 'Consumption tax 10%' },
  { code: 'AE', name: 'United Arab Emirates', tax: 5, note: 'VAT 5%' },
  { code: 'SG', name: 'Singapore', tax: 9, note: 'GST 9%' },
  { code: 'CH', name: 'Switzerland', tax: 8.1, note: 'Standard VAT 8.1%' },
  { code: 'CN', name: 'China', tax: 13, note: 'Standard VAT 13%' },
  { code: 'SA', name: 'Saudi Arabia', tax: 15, note: 'VAT 15%' },
  { code: 'BR', name: 'Brazil', tax: 17, note: 'ICMS varies by state' },
  { code: 'ZA', name: 'South Africa', tax: 15, note: 'Standard VAT 15%' },
  { code: 'ID', name: 'Indonesia', tax: 11, note: 'PPN 11%' },
  { code: 'TR', name: 'Turkey', tax: 20, note: 'Standard VAT 20%' },
  { code: 'VN', name: 'Vietnam', tax: 10, note: 'Standard VAT 10%' },
  { code: 'RU', name: 'Russia', tax: 20, note: 'Standard VAT 20%' },
  { code: 'MX', name: 'Mexico', tax: 16, note: 'Standard VAT 16%' }
];

const PARTS = [
  { key: 'goods', label: 'Product cost', color: '#4f46e5' },
  { key: 'freight', label: 'Freight & shipping', color: '#0ea5e9' },
  { key: 'insurance', label: 'Insurance', color: '#8b5cf6' },
  { key: 'duty', label: 'Customs duty', color: '#f59e0b' },
  { key: 'tax', label: 'VAT / GST / tax', color: '#ef4444' },
  { key: 'handling', label: 'Broker & handling', color: '#10b981' }
];

const fieldStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.92rem;box-sizing:border-box;font-family:inherit;';
const labelStyle = 'display:block;font-size:0.82rem;font-weight:700;margin-top:12px;';
const btnStyle = 'padding:10px 16px;border-radius:10px;border:none;background:var(--primary,#4f46e5);color:#fff;font-size:0.86rem;font-weight:700;cursor:pointer;';
const ghostBtn = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.86rem;font-weight:700;cursor:pointer;';
const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const trackStyle = 'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;';

function num(id, root) {
  const v = parseFloat((root.querySelector('#' + id) || {}).value);
  return Number.isFinite(v) && v >= 0 ? v : 0;
}

function money(v, code) {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: code, maximumFractionDigits: 2 }).format(v);
  } catch (e) {
    return code + ' ' + Number(v).toFixed(2);
  }
}

function animateProgress(node, label, finalText, done) {
  if (node._timer) clearInterval(node._timer);
  let pct = 0;
  node.style.width = '0%';
  label.textContent = '0%';
  node._timer = setInterval(() => {
    pct += 20;
    node.style.width = pct + '%';
    label.textContent = pct + '%';
    if (pct >= 100) {
      clearInterval(node._timer);
      node._timer = null;
      if (finalText) label.textContent = finalText;
      if (done) done();
    }
  }, 55);
}

export function mount(container) {
  container.textContent = '';

  const shell = document.createElement('div');
  shell.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  shell.innerHTML = `
    <section style="${cardStyle}">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">Landed Cost Calculator</h3>
      <p style="margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;">
        See what an imported product really costs per unit. Enter all amounts in one currency; duty depends on your HS code, so you enter that rate yourself.
      </p>

      <label style="${labelStyle}" for="lc-currency">Currency for all amounts</label>
      <select id="lc-currency" style="${fieldStyle}">
        ${CURRENCIES.map(c => `<option value="${c.code}">${c.code} — ${c.name} (${c.symbol})</option>`).join('')}
      </select>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
        <div>
          <label style="${labelStyle}" for="lc-origin">Origin country</label>
          <select id="lc-origin" style="${fieldStyle}">
            ${COUNTRIES.map(c => `<option value="${c.code}">${c.name}</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="${labelStyle}" for="lc-dest">Destination country</label>
          <select id="lc-dest" style="${fieldStyle}">
            ${COUNTRIES.map((c, i) => `<option value="${c.code}"${i === 4 ? ' selected' : ''}>${c.name}</option>`).join('')}
          </select>
        </div>
      </div>
      <div id="lc-tax-note" style="font-size:0.78rem;color:var(--muted);margin-top:8px;"></div>
    </section>

    <section style="${cardStyle}">
      <h3 style="margin:0 0 6px;font-size:1rem;">Costs for this shipment</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
        <div><label style="${labelStyle}" for="lc-product">Product cost per unit</label><input id="lc-product" type="number" min="0" step="any" value="10" style="${fieldStyle}"/></div>
        <div><label style="${labelStyle}" for="lc-qty">Number of units</label><input id="lc-qty" type="number" min="1" step="1" value="100" style="${fieldStyle}"/></div>
        <div><label style="${labelStyle}" for="lc-freight">Freight total (whole shipment)</label><input id="lc-freight" type="number" min="0" step="any" value="120" style="${fieldStyle}"/></div>
        <div><label style="${labelStyle}" for="lc-insurance">Insurance (% of goods value)</label><input id="lc-insurance" type="number" min="0" step="any" value="1" style="${fieldStyle}"/></div>
        <div><label style="${labelStyle}" for="lc-duty">Customs duty (%)</label><input id="lc-duty" type="number" min="0" step="any" value="10" style="${fieldStyle}"/></div>
        <div><label style="${labelStyle}" for="lc-tax">VAT / GST (%)</label><input id="lc-tax" type="number" min="0" step="any" value="18" style="${fieldStyle}"/></div>
        <div><label style="${labelStyle}" for="lc-handling">Broker & handling (shipment)</label><input id="lc-handling" type="number" min="0" step="any" value="35" style="${fieldStyle}"/></div>
        <div><label style="${labelStyle}" for="lc-margin">Target profit margin (%)</label><input id="lc-margin" type="number" min="0" max="99" step="any" value="30" style="${fieldStyle}"/></div>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:16px;">
        <button id="lc-calc" type="button" style="${btnStyle}">Calculate landed cost</button>
        <button id="lc-reset" type="button" style="${ghostBtn}">Reset</button>
        <span id="lc-progress-label" style="font-size:0.82rem;color:var(--muted);font-weight:700;">Ready</span>
      </div>
      <div style="${trackStyle}"><div id="lc-progress" style="height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .1s linear;"></div></div>
    </section>

    <section id="lc-results" style="${cardStyle};display:none;">
      <h3 style="margin:0 0 10px;font-size:1.05rem;">Your landed cost</h3>
      <div id="lc-composition" style="display:flex;height:18px;border-radius:6px;overflow:hidden;margin-bottom:6px;"></div>
      <div id="lc-legend" style="display:flex;flex-wrap:wrap;gap:10px;font-size:0.74rem;color:var(--muted);margin-bottom:14px;"></div>
      <div style="overflow-x:auto;-webkit-overflow-scrolling:touch;">
        <table style="width:100%;border-collapse:collapse;min-width:340px;font-size:0.85rem;">
          <thead><tr>
            <th style="text-align:left;padding:8px 6px;border-bottom:1px solid var(--border-outer);">Cost component</th>
            <th style="text-align:right;padding:8px 6px;border-bottom:1px solid var(--border-outer);">Per unit</th>
            <th style="text-align:right;padding:8px 6px;border-bottom:1px solid var(--border-outer);">Shipment</th>
          </tr></thead>
          <tbody id="lc-rows"></tbody>
        </table>
      </div>
      <div id="lc-summary" style="margin-top:14px;display:grid;gap:6px;"></div>
      <div id="lc-fx-note" style="font-size:0.78rem;color:var(--muted);margin-top:10px;"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
        <button id="lc-copy" type="button" style="${ghostBtn}">Copy summary</button>
        <button id="lc-csv" type="button" style="${ghostBtn}">Download CSV</button>
      </div>
    </section>
  `;
  container.appendChild(shell);

  const $ = (id) => container.querySelector('#' + id);
  const progress = $('lc-progress');
  const progressLabel = $('lc-progress-label');
  const results = $('lc-results');

  let lastResult = null;
  let summaryText = '';

  function destInfo() {
    const code = $('lc-dest').value;
    return COUNTRIES.find(c => c.code === code) || COUNTRIES[0];
  }

  function syncTaxNote() {
    const c = destInfo();
    $('lc-tax').value = c.tax;
    $('lc-tax-note').textContent = `${c.name} reference: ${c.note}. Enter the exact tax rate for your goods.`;
  }

  $('lc-dest').addEventListener('change', () => {
    const c = destInfo();
    $('lc-tax').value = c.tax;
    $('lc-tax-note').textContent = `${c.name} reference: ${c.note}. Enter the exact tax rate for your goods.`;
  });

  function calculate() {
    const code = $('lc-currency').value;
    const qty = Math.max(1, Math.floor(num('lc-qty', container)) || 1);
    const unitProduct = num('lc-product', container);
    const goods = unitProduct * qty;
    const freight = num('lc-freight', container);
    const insurance = goods * num('lc-insurance', container) / 100;
    const cif = goods + freight + insurance;
    const duty = cif * num('lc-duty', container) / 100;
    const tax = (cif + duty) * num('lc-tax', container) / 100;
    const handling = num('lc-handling', container);
    const landed = cif + duty + tax + handling;
    const perUnit = landed / qty;
    const margin = Math.min(99, num('lc-margin', container));
    const price = margin >= 100 ? perUnit : perUnit / (1 - margin / 100);
    const profit = price - perUnit;

    const parts = {
      goods: goods / qty,
      freight: freight / qty,
      insurance: insurance / qty,
      duty: duty / qty,
      tax: tax / qty,
      handling: handling / qty
    };

    return { code, qty, parts, perUnit, landed, price, profit, margin,
      totals: { goods, freight, insurance, duty, tax, handling } };
  }

  function renderTable(res) {
    const body = $('lc-rows');
    body.textContent = '';
    for (const p of PARTS) {
      const row = document.createElement('tr');
      const a = document.createElement('td');
      a.style.cssText = 'padding:7px 6px;border-bottom:1px solid var(--border-outer);';
      a.textContent = p.label;
      const b = document.createElement('td');
      b.style.cssText = 'padding:7px 6px;border-bottom:1px solid var(--border-outer);text-align:right;';
      b.textContent = money(res.parts[p.key], res.code);
      const c = document.createElement('td');
      c.style.cssText = 'padding:7px 6px;border-bottom:1px solid var(--border-outer);text-align:right;color:var(--muted);';
      c.textContent = money(res.totals[p.key], res.code);
      row.appendChild(a); row.appendChild(b); row.appendChild(c);
      body.appendChild(row);
    }

    const summary = $('lc-summary');
    summary.textContent = '';
    const highlight = (label, value, big) => {
      const row = document.createElement('div');
      row.style.cssText = `display:flex;justify-content:space-between;gap:10px;padding:${big ? '12px' : '7px'} 10px;border-radius:10px;background:${big ? 'var(--primary,#4f46e5)' : 'var(--bg)'};color:${big ? '#fff' : 'var(--text)'};font-weight:${big ? '800' : '600'};font-size:${big ? '1rem' : '0.86rem'};`;
      const l = document.createElement('span'); l.textContent = label;
      const v = document.createElement('span'); v.textContent = value;
      row.appendChild(l); row.appendChild(v);
      summary.appendChild(row);
    };
    highlight('Landed cost per unit', money(res.perUnit, res.code), true);
    highlight('Total landed cost (' + res.qty + ' units)', money(res.landed, res.code), false);
    highlight('Suggested price at ' + res.margin + '% margin', money(res.price, res.code), false);
    highlight('Gross profit per unit', money(res.profit, res.code), false);

    const comp = $('lc-composition');
    const legend = $('lc-legend');
    comp.textContent = ''; legend.textContent = '';
    for (const p of PARTS) {
      const pct = res.landed > 0 ? (res.parts[p.key] / res.perUnit) * 100 : 0;
      if (pct <= 0) continue;
      const seg = document.createElement('div');
      seg.style.cssText = `width:${pct}%;background:${p.color};`;
      seg.title = `${p.label}: ${pct.toFixed(1)}%`;
      comp.appendChild(seg);
      const item = document.createElement('span');
      const dot = document.createElement('span');
      dot.style.cssText = `display:inline-block;width:8px;height:8px;border-radius:50%;background:${p.color};margin-right:5px;`;
      item.appendChild(dot);
      item.appendChild(document.createTextNode(`${p.label} ${pct.toFixed(1)}%`));
      legend.appendChild(item);
    }
    $('lc-fx-note').textContent = '';
  }

  function buildSummary(res) {
    const lines = [
      `Landed Cost Summary (${destInfo().name})`,
      `Quantity: ${res.qty}`,
      ...PARTS.map(p => `${p.label}: ${money(res.parts[p.key], res.code)} per unit`),
      `Landed cost per unit: ${money(res.perUnit, res.code)}`,
      `Total landed cost: ${money(res.landed, res.code)}`,
      `Suggested price (${res.margin}% margin): ${money(res.price, res.code)}`,
      `Gross profit per unit: ${money(res.profit, res.code)}`
    ];
    return lines.join('\n');
  }

  $('lc-calc').addEventListener('click', () => {
    lastResult = calculate();
    renderTable(lastResult);
    summaryText = buildSummary(lastResult);
    results.style.display = 'block';
    const c = destInfo();
    $('lc-fx-note').textContent = `Duty and tax are estimates based on the rates you entered. Check the current tariff for ${c.name} and your HS code before pricing.`;
    animateProgress(progress, progressLabel, '100% — done', () => {
      progressLabel.textContent = 'Updated just now';
    });
  });

  $('lc-reset').addEventListener('click', () => {
    const defaults = {
      'lc-product': '10', 'lc-qty': '100', 'lc-freight': '120', 'lc-insurance': '1',
      'lc-duty': '10', 'lc-tax': '18', 'lc-handling': '35', 'lc-margin': '30'
    };
    for (const [id, val] of Object.entries(defaults)) $(id).value = val;
    $('lc-dest').value = 'IN';
    $('lc-origin').value = 'CN';
    $('lc-currency').value = 'USD';
    syncTaxNote();
    results.style.display = 'none';
    lastResult = null;
    summaryText = '';
    progress.style.width = '0%';
    progressLabel.textContent = 'Ready';
  });

  $('lc-copy').addEventListener('click', async () => {
    if (!summaryText) return;
    try {
      await navigator.clipboard.writeText(summaryText);
      $('lc-copy').textContent = 'Copied!';
      setTimeout(() => { $('lc-copy').textContent = 'Copy summary'; }, 1500);
    } catch (e) {
      $('lc-copy').textContent = 'Select + copy';
    }
  });

  $('lc-csv').addEventListener('click', () => {
    if (!lastResult) return;
    animateProgress(progress, progressLabel, 'CSV ready', () => {
      const r = lastResult;
      const rows = [
        ['Component', 'Per unit', 'Shipment'],
        ...PARTS.map(p => [p.label, r.parts[p.key].toFixed(2), r.totals[p.key].toFixed(2)]),
        ['Landed cost', r.perUnit.toFixed(2), r.landed.toFixed(2)],
        ['Suggested price', r.price.toFixed(2), ''],
        ['Gross profit per unit', r.profit.toFixed(2), '']
      ];
      const csv = rows.map(row => row.map(cell => '"' + String(cell).replace(/"/g, '""') + '"').join(',')).join('\n');
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'landed-cost-' + r.code + '.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    });
  });

  // Default selection: China -> India, a common dropshipping route.
  $('lc-origin').value = 'CN';
  syncTaxNote();
}
