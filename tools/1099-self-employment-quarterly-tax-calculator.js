export function mount(container) {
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
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: CUR, maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0));
    } catch { return CUR + ' ' + Math.round(Number(n) || 0).toFixed(0); }
  }
  function money2(n) {
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: CUR, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(n) || 0);
    } catch { return CUR + ' ' + (Number(n) || 0).toFixed(2); }
  }
  const STD_DEDUCTION = { single: 15000, mfj: 30000, hoh: 22500 };
  const BRACKETS = {
    single: [[11925, 0.10], [48475, 0.12], [103350, 0.22], [197300, 0.24], [250525, 0.32], [626350, 0.35], [Infinity, 0.37]],
    mfj: [[23850, 0.10], [96950, 0.12], [206700, 0.22], [394600, 0.24], [501050, 0.32], [751600, 0.35], [Infinity, 0.37]],
    hoh: [[17000, 0.10], [64850, 0.12], [103350, 0.22], [197300, 0.24], [250500, 0.32], [626350, 0.35], [Infinity, 0.37]]
  };

  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .se-wrap { max-width: 940px; margin: 0 auto; font-family: inherit; color: inherit; }
    .se-card { background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; padding: 18px; margin-bottom: 16px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
    .se-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; }
    .se-field label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 5px; }
    .se-field input, .se-field select { width: 100%; padding: 9px 12px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; font-size: 0.94rem; background: var(--input-bg, #fff); color: inherit; box-sizing: border-box; }
    .se-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 12px; margin-bottom: 14px; }
    .se-kpi { background: var(--card-bg, #f8fafc); border: 1px solid var(--border-color, #e2e8f0); border-radius: 10px; padding: 14px; }
    .se-kpi-label { font-size: 0.78rem; text-transform: uppercase; opacity: 0.75; }
    .se-kpi-val { font-size: 1.35rem; font-weight: 700; margin-top: 4px; color: #2563eb; }
    .se-table-wrap { overflow-x: auto; }
    .se-table { width: 100%; border-collapse: collapse; min-width: 480px; font-size: 0.9rem; }
    .se-table th, .se-table td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--border-color, #e2e8f0); }
    .se-btn { padding: 10px 16px; border-radius: 8px; border: none; font-weight: 600; cursor: pointer; font-size: 0.9rem; background: #2563eb; color: #fff; margin-top: 12px; }
  `;
  container.appendChild(style);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const wrap = el('div', 'se-wrap');
  container.appendChild(wrap);

  const card = el('div', 'se-card');
  const grid = el('div', 'se-grid');

  const makeField = (lbl, inp) => {
    const f = el('div', 'se-field');
    f.appendChild(el('label', '', lbl));
    f.appendChild(inp);
    return f;
  };

  const grossInput = el('input');
  grossInput.type = 'number';
  grossInput.min = '0';
  grossInput.value = '85000';

  const expInput = el('input');
  expInput.type = 'number';
  expInput.min = '0';
  expInput.value = '12000';

  // Currency selector
  const curWrap = el('div', 'se-field');
  curWrap.appendChild(el('label', '', 'Currency'));
  const curSel = el('select');
  CURRENCIES.forEach(([code, name]) => {
    const o = document.createElement('option');
    o.value = code;
    o.textContent = `${code} — ${name}`;
    curSel.appendChild(o);
  });
  curSel.value = CUR;
  curSel.className = '';
  curSel.style.cssText = 'width:100%;padding:9px 12px;border:1px solid var(--border-color, #cbd5e1);border-radius:8px;font-size:0.94rem;background:var(--input-bg, #fff);color:inherit;box-sizing:border-box;';
  curWrap.appendChild(curSel);
  grid.appendChild(curWrap);

  curSel.addEventListener('change', () => { CUR = curSel.value; update(); });

  const statusSel = el('select');
  [['single', 'Single'], ['mfj', 'Married Filing Jointly'], ['hoh', 'Head of Household']].forEach(([v, t]) => {
    const o = el('option', '', t);
    o.value = v;
    statusSel.appendChild(o);
  });

  const statePct = el('input');
  statePct.type = 'number';
  statePct.min = '0';
  statePct.max = '15';
  statePct.step = '0.1';
  statePct.value = '5';

  grid.appendChild(makeField('Gross 1099-NEC Income', grossInput));
  grid.appendChild(makeField('Business Expenses', expInput));
  grid.appendChild(makeField('Filing Status', statusSel));
  grid.appendChild(makeField('Est. State Tax Rate (%)', statePct));
  card.appendChild(grid);

  const csvBtn = el('button', 'se-btn', 'Download Quarterly Tax CSV');
  card.appendChild(csvBtn);
  wrap.appendChild(card);

  const resCard = el('div', 'se-card');
  const kpis = el('div', 'se-kpis');
  const kNet = el('div', 'se-kpi');
  const kSe = el('div', 'se-kpi');
  const kFed = el('div', 'se-kpi');
  const kQtr = el('div', 'se-kpi');
  kpis.appendChild(kNet);
  kpis.appendChild(kSe);
  kpis.appendChild(kFed);
  kpis.appendChild(kQtr);
  resCard.appendChild(kpis);

  const tWrap = el('div', 'se-table-wrap');
  const table = el('table', 'se-table');
  const thead = el('thead');
  const hr = el('tr');
  ['Quarter', 'IRS Due Date', 'Federal + SE Payment', 'Est. State Payment', 'Total'].forEach(h => hr.appendChild(el('th', '', h)));
  thead.appendChild(hr);
  const tbody = el('tbody');
  table.appendChild(thead);
  table.appendChild(tbody);
  tWrap.appendChild(table);
  resCard.appendChild(tWrap);
  wrap.appendChild(resCard);

  function setKpi(box, lbl, val) {
    box.textContent = '';
    box.appendChild(el('div', 'se-kpi-label', lbl));
    box.appendChild(el('div', 'se-kpi-val', val));
  }

  function calcIncomeTax(taxable, status) {
    let prev = 0;
    let tax = 0;
    for (const [cap, rate] of (BRACKETS[status] || BRACKETS.single)) {
      if (taxable <= prev) break;
      const chunk = Math.min(taxable, cap) - prev;
      tax += chunk * rate;
      prev = cap;
    }
    return tax;
  }

  let lastQ = null;

  function update() {
    const gross = Math.max(0, parseFloat(grossInput.value) || 0);
    const exp = Math.max(0, parseFloat(expInput.value) || 0);
    const netProfit = Math.max(0, gross - exp);
    const seBase = netProfit * 0.9235;
    const seTax = seBase * 0.153;
    const halfSe = seTax * 0.5;
    const status = statusSel.value;
    const stdDed = STD_DEDUCTION[status] || 15000;
    const taxable = Math.max(0, netProfit - halfSe - stdDed);
    const fedTax = calcIncomeTax(taxable, status);
    const stateTax = netProfit * ((parseFloat(statePct.value) || 0) / 100);

    const totalFedSe = seTax + fedTax;
    const totalAll = totalFedSe + stateTax;
    const qFedSe = totalFedSe / 4;
    const qState = stateTax / 4;
    const qTotal = totalAll / 4;

    setKpi(kNet, 'Net Schedule C Profit', money(netProfit));
    setKpi(kSe, 'Self-Employment Tax (15.3%)', money(seTax));
    setKpi(kFed, 'Federal Income Tax', money(fedTax));
    setKpi(kQtr, 'Total Quarterly Payment', money(qTotal));

    const quarters = [
      ['Q1 (Jan–Mar)', 'April 15'],
      ['Q2 (Apr–May)', 'June 15'],
      ['Q3 (Jun–Aug)', 'September 15'],
      ['Q4 (Sep–Dec)', 'January 15']
    ];
    tbody.textContent = '';
    quarters.forEach(([q, due]) => {
      const tr = el('tr');
      tr.appendChild(el('td', '', q));
      tr.appendChild(el('td', '', due));
      tr.appendChild(el('td', '', money2(qFedSe)));
      tr.appendChild(el('td', '', money2(qState)));
      tr.appendChild(el('td', '', money2(qTotal)));
      tbody.appendChild(tr);
    });
    lastQ = { quarters, qFedSe, qState, qTotal };
  }

  csvBtn.addEventListener('click', () => {
    if (!lastQ) return;
    const rows = ['Quarter,Due Date,Federal+SE,State,Total', ...lastQ.quarters.map(([q, d]) => `"${q}","${d}",${lastQ.qFedSe.toFixed(2)},${lastQ.qState.toFixed(2)},${lastQ.qTotal.toFixed(2)}`)];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '1099-quarterly-estimated-taxes.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  [grossInput, expInput, statusSel, statePct].forEach(i => {
    i.addEventListener('input', update);
    i.addEventListener('change', update);
  });

  update();
}
