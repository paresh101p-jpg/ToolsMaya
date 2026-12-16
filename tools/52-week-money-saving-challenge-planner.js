export function mount(container) {
  const CURRENCIES = [
    { code: 'USD', sym: '$' }, { code: 'EUR', sym: '€' }, { code: 'GBP', sym: '£' },
    { code: 'INR', sym: '₹' }, { code: 'CAD', sym: 'C$' }, { code: 'AUD', sym: 'A$' },
    { code: 'JPY', sym: '¥' }, { code: 'AED', sym: 'AED ' }, { code: 'SGD', sym: 'S$' }
  ];

  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .wk-wrap { max-width: 960px; margin: 0 auto; font-family: inherit; color: inherit; }
    .wk-card { background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; padding: 18px; margin-bottom: 16px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
    .wk-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
    .wk-field label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 5px; }
    .wk-field input, .wk-field select { width: 100%; padding: 9px 12px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; font-size: 0.94rem; background: var(--input-bg, #fff); color: inherit; box-sizing: border-box; }
    .wk-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-top: 14px; }
    .wk-kpi { background: var(--card-bg, #f8fafc); border: 1px solid var(--border-color, #e2e8f0); border-radius: 10px; padding: 14px; }
    .wk-kpi-label { font-size: 0.78rem; text-transform: uppercase; opacity: 0.75; }
    .wk-kpi-val { font-size: 1.4rem; font-weight: 700; margin-top: 4px; color: #16a34a; }
    .wk-table-wrap { overflow-x: auto; max-height: 360px; }
    .wk-table { width: 100%; border-collapse: collapse; min-width: 420px; font-size: 0.9rem; }
    .wk-table th, .wk-table td { padding: 8px 12px; text-align: left; border-bottom: 1px solid var(--border-color, #e2e8f0); }
    .wk-btn { padding: 10px 16px; border-radius: 8px; border: none; font-weight: 600; cursor: pointer; font-size: 0.9rem; background: #16a34a; color: #fff; margin-top: 12px; }
  `;
  container.appendChild(style);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const wrap = el('div', 'wk-wrap');
  container.appendChild(wrap);

  const card = el('div', 'wk-card');
  const grid = el('div', 'wk-grid');

  const makeField = (lbl, inp) => {
    const f = el('div', 'wk-field');
    f.appendChild(el('label', '', lbl));
    f.appendChild(inp);
    return f;
  };

  const currSel = el('select');
  CURRENCIES.forEach(c => {
    const o = el('option', '', `${c.code} (${c.sym.trim()})`);
    o.value = c.code;
    currSel.appendChild(o);
  });

  const startAmt = el('input');
  startAmt.type = 'number';
  startAmt.min = '1';
  startAmt.value = '10';

  const stepAmt = el('input');
  stepAmt.type = 'number';
  stepAmt.min = '1';
  stepAmt.value = '10';

  grid.appendChild(makeField('Currency', currSel));
  grid.appendChild(makeField('Week 1 Deposit', startAmt));
  grid.appendChild(makeField('Weekly Increase', stepAmt));
  card.appendChild(grid);

  const kpis = el('div', 'wk-kpis');
  const kTotal = el('div', 'wk-kpi');
  const kMax = el('div', 'wk-kpi');
  kpis.appendChild(kTotal);
  kpis.appendChild(kMax);
  card.appendChild(kpis);

  const csvBtn = el('button', 'wk-btn', 'Download 52-Week CSV');
  card.appendChild(csvBtn);
  wrap.appendChild(card);

  const tblCard = el('div', 'wk-card');
  const tWrap = el('div', 'wk-table-wrap');
  const table = el('table', 'wk-table');
  const thead = el('thead');
  const hr = el('tr');
  ['Week', 'Deposit', 'Cumulative Total'].forEach(h => hr.appendChild(el('th', '', h)));
  thead.appendChild(hr);
  const tbody = el('tbody');
  table.appendChild(thead);
  table.appendChild(tbody);
  tWrap.appendChild(table);
  tblCard.appendChild(tWrap);
  wrap.appendChild(tblCard);

  let rowsData = [];

  function update() {
    const curr = CURRENCIES.find(c => c.code === currSel.value) || CURRENCIES[0];
    const base = Math.max(1, parseFloat(startAmt.value) || 1);
    const step = Math.max(0, parseFloat(stepAmt.value) || 0);

    let total = 0;
    rowsData = [];
    tbody.textContent = '';

    for (let w = 1; w <= 52; w++) {
      const dep = base + (w - 1) * step;
      total += dep;
      rowsData.push({ w, dep, total });
      const tr = el('tr');
      tr.appendChild(el('td', '', `Week ${w}`));
      tr.appendChild(el('td', '', `${curr.sym}${dep.toFixed(2)}`));
      tr.appendChild(el('td', '', `${curr.sym}${total.toFixed(2)}`));
      tbody.appendChild(tr);
    }

    kTotal.textContent = '';
    kTotal.appendChild(el('div', 'wk-kpi-label', '52-Week Total Saved'));
    kTotal.appendChild(el('div', 'wk-kpi-val', `${curr.sym}${total.toFixed(2)}`));

    kMax.textContent = '';
    kMax.appendChild(el('div', 'wk-kpi-label', 'Week 52 Deposit'));
    kMax.appendChild(el('div', 'wk-kpi-val', `${curr.sym}${rowsData[51].dep.toFixed(2)}`));
  }

  csvBtn.addEventListener('click', () => {
    const csv = ['Week,Deposit,Cumulative', ...rowsData.map(r => `${r.w},${r.dep},${r.total}`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '52-week-savings-challenge.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  [currSel, startAmt, stepAmt].forEach(i => {
    i.addEventListener('input', update);
    i.addEventListener('change', update);
  });

  update();
}
