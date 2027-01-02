/*
 * Net Worth Calculator — 100% client-side.
 * Add assets (cash, investments, property, vehicles, other) and liabilities
 * (credit card, loan, mortgage, other) to compute total assets, total debt,
 * net worth, debt-to-asset ratio, and a liquid net worth snapshot.
 * No uploads, no sign-up.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const CURRENCIES = [
  ['USD', 'US Dollar'], ['EUR', 'Euro'], ['GBP', 'British Pound'], ['INR', 'Indian Rupee'],
  ['CAD', 'Canadian Dollar'], ['AUD', 'Australian Dollar'], ['JPY', 'Japanese Yen'],
  ['AED', 'UAE Dirham'], ['SGD', 'Singapore Dollar'], ['CHF', 'Swiss Franc'],
  ['CNY', 'Chinese Yuan'], ['SAR', 'Saudi Riyal'], ['BRL', 'Brazilian Real'],
  ['NGN', 'Nigerian Naira'], ['ZAR', 'South African Rand']
];

let CUR = 'USD';
const MAX_BALANCE = 1000000000000;

function money(n) {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: CUR, minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
  } catch { return CUR + ' ' + (Number.isFinite(n) ? n : 0).toFixed(Number.isInteger(n) ? 0 : 2); }
}

function pct(n, total) {
  if (!total) return '0.0%';
  return new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format((Number.isFinite(n) ? n : 0) / total);
}

function fieldRow(label, id, value) {
  return `
    <div>
      <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">${label}</label>
      <input id="${id}" type="number" min="0" max="1000000000000" step="0.01" value="${value}" style="${inputStyle}" inputmode="decimal" />
    </div>
  `;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <!-- Currency -->
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;flex-wrap:wrap;">
        <label style="font-size:0.82rem;color:var(--muted);white-space:nowrap;">Currency</label>
        <select id="nw-currency" style="${inputStyle};max-width:260px;margin-top:0;"></select>
      </div>

      <!-- Assets -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          Assets — what you own
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          ${fieldRow('Cash & bank', 'nw-cash', '15000')}
          ${fieldRow('Investments', 'nw-invest', '45000')}
          ${fieldRow('Property value', 'nw-property', '0')}
          ${fieldRow('Vehicles', 'nw-vehicles', '12000')}
          ${fieldRow('Other assets', 'nw-other', '0')}
        </div>
        <p style="font-size:0.78rem;color:var(--muted);margin:10px 0 0;">Tip: use 0 for categories that don't apply. Leave no field blank.</p>
      </section>

      <!-- Liabilities -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 2h2v2h-2zm4 0h2v2h-2zm-4 2v2h2V7zm0 4h2v2h-2zm0 4v2h2v-2z"/></svg>
          Liabilities — what you owe
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          ${fieldRow('Credit card', 'nw-cc', '3000')}
          ${fieldRow('Personal / car loan', 'nw-loan', '8000')}
          ${fieldRow('Mortgage', 'nw-mortgage', '0')}
          ${fieldRow('Student loan', 'nw-student', '0')}
          ${fieldRow('Other debt', 'nw-debt', '0')}
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2z"/></svg>
          Result
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Assets</div>
            <div style="font-size:1.55rem;font-weight:700;overflow-wrap:anywhere;color:#10b981;" id="res-assets">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Liabilities</div>
            <div style="font-size:1.55rem;font-weight:700;overflow-wrap:anywhere;color:#ef4444;" id="res-liab">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Net Worth</div>
            <div style="font-size:1.75rem;font-weight:700;overflow-wrap:anywhere;" id="res-net">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Debt-to-Asset Ratio</div>
            <div style="font-size:1.35rem;font-weight:700;overflow-wrap:anywhere;color:var(--text);" id="res-ratio">0.0%</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Liquid Net Worth</div>
            <div style="font-size:1.35rem;font-weight:700;overflow-wrap:anywhere;color:var(--text);" id="res-liquid">$0</div>
          </div>
        </div>
        <div style="height:10px;border-radius:999px;background:var(--bg);border:1px solid var(--border-outer);overflow:hidden;min-width:0;">
          <div id="res-bar" style="height:100%;width:0%;background:#2563eb;transition:width .2s ease;"></div>
        </div>
        <p id="nw-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>

        <div style="margin-top:14px;overflow:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:0.84rem;min-width:420px;">
            <thead>
              <tr style="text-align:left;color:var(--muted);">
                <th style="padding:8px;border-bottom:1px solid var(--border-outer);">Category</th>
                <th style="padding:8px;border-bottom:1px solid var(--border-outer);">Type</th>
                <th style="padding:8px;border-bottom:1px solid var(--border-outer);">Amount</th>
                <th style="padding:8px;border-bottom:1px solid var(--border-outer);">Share</th>
              </tr>
            </thead>
            <tbody id="nw-breakdown"></tbody>
          </table>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy summary</button>
          <button id="btn-download" class="btn-ghost btn-sm">Download CSV</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#nw-status');
  const breakdownBody = q('#nw-breakdown');

  // Populate currency selector
  const curSel = q('#nw-currency');
  CURRENCIES.forEach(([code, name]) => {
    const o = document.createElement('option');
    o.value = code; o.textContent = `${code} — ${name}`;
    curSel.appendChild(o);
  });
  curSel.value = CUR;
  curSel.addEventListener('change', () => { CUR = curSel.value; runAll(); });

  const ASSETS = [
    ['nw-cash', 'Cash & bank', 'Asset', true],
    ['nw-invest', 'Investments', 'Asset', true],
    ['nw-property', 'Property value', 'Asset', false],
    ['nw-vehicles', 'Vehicles', 'Asset', false],
    ['nw-other', 'Other assets', 'Asset', false]
  ];
  const LIABS = [
    ['nw-cc', 'Credit card', 'Liability', false],
    ['nw-loan', 'Personal / car loan', 'Liability', false],
    ['nw-mortgage', 'Mortgage', 'Liability', false],
    ['nw-student', 'Student loan', 'Liability', false],
    ['nw-debt', 'Other debt', 'Liability', false]
  ];
  const ALL = [...ASSETS, ...LIABS];

  function readValues() {
    const values = {};
    const errors = [];
    for (const [id, label] of ALL) {
      const raw = q('#' + id).value;
      if (raw === '' || raw === null) {
        errors.push(`${label} is empty. Enter 0 if it doesn't apply.`);
        values[id] = NaN;
        continue;
      }
      const n = Number(raw);
      if (!Number.isFinite(n)) {
        errors.push(`${label} must be a valid number.`);
        values[id] = NaN;
        continue;
      }
      if (n < 0) {
        errors.push(`${label} can't be negative.`);
        values[id] = NaN;
        continue;
      }
      if (n > MAX_BALANCE || !/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(raw)) {
        errors.push(`${label}: enter up to 1 trillion with no more than two decimal places.`);
        values[id] = NaN;
        continue;
      }
      values[id] = Math.round(n * 100) / 100;
    }
    return { values, errors };
  }

  function compute(values) {
    const cents = id => Math.round(values[id] * 100);
    const a = ASSETS.reduce((s, [id]) => s + cents(id), 0);
    const l = LIABS.reduce((s, [id]) => s + cents(id), 0);
    const liquid = cents('nw-cash') + cents('nw-invest') - l;
    if (![a,l,a-l,liquid].every(Number.isSafeInteger)) throw new Error('Unsafe balance total');
    const assets = a / 100, liab = l / 100, net = (a-l) / 100, liquidNet = liquid / 100;
    const ratio = assets > 0 ? (liab / assets) : (liab > 0 ? Infinity : 0);
    return { assets, liab, net, liquidNet, ratio };
  }

  function clearOutputs() {
    q('#res-assets').textContent = '—';
    q('#res-liab').textContent = '—';
    q('#res-net').textContent = '—';
    q('#res-net').style.color = 'var(--text)';
    q('#res-ratio').textContent = '—';
    q('#res-liquid').textContent = '—';
    q('#res-liquid').style.color = 'var(--text)';
    q('#res-bar').style.width = '0%';
    breakdownBody.innerHTML = '<tr><td colspan="4" style="padding:10px;color:var(--muted);">Fix the highlighted input to see the breakdown.</td></tr>';
  }

  function render(values, r) {
    q('#res-assets').textContent = money(r.assets);
    q('#res-liab').textContent = money(r.liab);
    q('#res-net').textContent = money(r.net);
    q('#res-net').style.color = r.net >= 0 ? 'var(--badge-text, #065f46)' : '#ef4444';
    q('#res-ratio').textContent = Number.isFinite(r.ratio) ? pct(r.ratio, 1) : 'N/A';
    q('#res-liquid').textContent = money(r.liquidNet);
    q('#res-liquid').style.color = r.liquidNet >= 0 ? 'var(--badge-text, #065f46)' : '#ef4444';
    const denom = r.assets > 0 ? r.assets : 1;
    q('#res-bar').style.width = Math.min(100, Math.max(0, (r.liab / denom) * 100)).toFixed(1) + '%';

    const rows = [];
    for (const [id, label, type] of ASSETS) {
      rows.push({ label, type, amount: values[id] || 0, share: pct(values[id] || 0, r.assets) });
    }
    for (const [id, label, type] of LIABS) {
      rows.push({ label, type, amount: values[id] || 0, share: pct(values[id] || 0, r.liab) });
    }
    breakdownBody.innerHTML = rows.map((row) => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid var(--border-outer);">${row.label}</td>
        <td style="padding:8px;border-bottom:1px solid var(--border-outer);color:${row.type === 'Asset' ? '#10b981' : '#ef4444'};">${row.type}</td>
        <td style="padding:8px;border-bottom:1px solid var(--border-outer);">${money(row.amount)}</td>
        <td style="padding:8px;border-bottom:1px solid var(--border-outer);">${row.share}</td>
      </tr>
    `).join('');

    status.style.color = 'var(--badge-text, #065f46)';
    const ratioText = Number.isFinite(r.ratio) ? pct(r.ratio, 1) : 'N/A';
    if (r.net >= 0) {
      status.textContent = 'Positive net worth: ' + money(r.net) + '. Debt-to-asset ratio: ' + ratioText + '. Liquid net worth: ' + money(r.liquidNet) + '.';
    } else {
      status.textContent = 'Negative net worth: ' + money(r.net) + ' (debt exceeds assets by ' + money(-r.net) + '). Debt-to-asset ratio: ' + ratioText + '.';
    }
  }

  function runAll() {
    const { values, errors } = readValues();
    if (errors.length) {
      status.style.color = '#ef4444';
      status.textContent = errors[0];
      clearOutputs();
      return null;
    }
    const r = compute(values);
    render(values, r);
    return { values, r };
  }

  container.querySelectorAll('input').forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', async () => {
    const out = runAll();
    if (!out) return;
    const { r } = out;
    const ratioText = Number.isFinite(r.ratio) ? pct(r.ratio, 1) : 'N/A';
    const txt = [
      'Net worth summary',
      'Total assets: ' + money(r.assets),
      'Total liabilities: ' + money(r.liab),
      'Net worth: ' + money(r.net),
      'Debt-to-asset ratio: ' + ratioText,
      'Liquid net worth (cash + investments - liabilities): ' + money(r.liquidNet)
    ].join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Summary copied to clipboard.';
    } catch {
      status.style.color = '#ef4444';
      status.textContent = 'Could not copy automatically. Please copy the summary manually.';
    }
  });

  q('#btn-download').addEventListener('click', () => {
    const out = runAll();
    if (!out) return;
    const { values, r } = out;
    const ratioText = Number.isFinite(r.ratio) ? pct(r.ratio, 1) : 'N/A';
    const lines = [
      ['Category', 'Type', 'Amount', 'Currency'],
      ...ASSETS.map(([id, label]) => [label, 'Asset', String(values[id] || 0), CUR]),
      ...LIABS.map(([id, label]) => [label, 'Liability', String(values[id] || 0), CUR]),
      [],
      ['Metric', 'Value', '', CUR],
      ['Total assets', String(r.assets), '', CUR],
      ['Total liabilities', String(r.liab), '', CUR],
      ['Net worth', String(r.net), '', CUR],
      ['Debt-to-asset ratio', ratioText, '', ''],
      ['Liquid net worth', String(r.liquidNet), '', CUR]
    ];
    const csv = lines.map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'net-worth-summary.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = 'CSV summary downloaded.';
  });

  q('#btn-print').addEventListener('click', () => {
    if (runAll()) window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#nw-cash').value = '15000';
    q('#nw-invest').value = '45000';
    q('#nw-property').value = '0';
    q('#nw-vehicles').value = '12000';
    q('#nw-other').value = '0';
    q('#nw-cc').value = '3000';
    q('#nw-loan').value = '8000';
    q('#nw-mortgage').value = '0';
    q('#nw-student').value = '0';
    q('#nw-debt').value = '0';
    runAll();
  });

  runAll();
}
