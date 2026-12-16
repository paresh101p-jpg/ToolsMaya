/*
 * Subscription & Recurring Expense Tracker — 100% client-side.
 * Track monthly/annual subscriptions, simulate cancellations, and export CSV.
 * No bank linking, no server uploads, data saved locally in your browser.
 */

const CURRENCIES = {
  USD: { symbol: '$', locale: 'en-US' },
  INR: { symbol: '₹', locale: 'en-IN' },
  EUR: { symbol: '€', locale: 'en-IE' },
  GBP: { symbol: '£', locale: 'en-GB' },
  CAD: { symbol: 'CA$', locale: 'en-CA' },
  AUD: { symbol: 'A$', locale: 'en-AU' },
  JPY: { symbol: '¥', locale: 'ja-JP' },
  AED: { symbol: 'AED ', locale: 'en-AE' },
  SGD: { symbol: 'S$', locale: 'en-SG' },
  CHF: { symbol: 'CHF ', locale: 'de-CH' },
};

const CYCLES = {
  monthly: { label: 'Monthly', perYear: 12 },
  yearly: { label: 'Yearly', perYear: 1 },
  quarterly: { label: 'Quarterly', perYear: 4 },
  weekly: { label: 'Weekly', perYear: 52 },
};

const CATEGORIES = ['Streaming', 'SaaS & AI', 'Cloud & Storage', 'Fitness', 'News & Reading', 'Utilities', 'Other'];
const STORAGE_KEY = 'tm_sub_tracker_v1';

function fmtMoney(n, cur) {
  const cfg = CURRENCIES[cur] || CURRENCIES.USD;
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency: cur,
    maximumFractionDigits: cur === 'JPY' ? 0 : 2,
  }).format(Number.isFinite(n) ? n : 0);
}

export function mount(container) {
  container.textContent = '';

  const styleEl = document.createElement('style');
  styleEl.textContent = `
    .st-wrap { max-width: 960px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; }
    .st-card { background: var(--surface); border: 1px solid var(--border-outer); border-radius: 14px; padding: 18px; }
    .st-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; }
    .st-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
    .st-stat { background: var(--bg); border: 1px solid var(--border-outer); border-radius: 10px; padding: 14px; }
    .st-k { font-size: 0.78rem; color: var(--muted); margin-bottom: 4px; }
    .st-v { font-size: 1.25rem; font-weight: 700; color: var(--text); }
    .st-label { display: block; font-size: 0.8rem; font-weight: 600; margin-bottom: 5px; color: var(--text); }
    .st-input, .st-select { width: 100%; padding: 9px 11px; border: 1px solid var(--border-outer); border-radius: 8px; background: var(--bg); color: var(--text); font-size: 0.9rem; box-sizing: border-box; }
    .st-btn { padding: 9px 14px; border-radius: 8px; border: 1px solid var(--border-outer); background: var(--surface); color: var(--text); font-weight: 600; font-size: 0.85rem; cursor: pointer; }
    .st-btn-primary { background: var(--accent, #2563eb); color: #fff; border-color: transparent; }
    .st-table-wrap { overflow-x: auto; }
    .st-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
    .st-table th, .st-table td { padding: 10px 8px; border-bottom: 1px solid var(--border-outer); text-align: left; }
  `;
  container.appendChild(styleEl);

  const wrap = document.createElement('div');
  wrap.className = 'st-wrap';
  container.appendChild(wrap);

  let state = {
    currency: 'USD',
    items: [
      { id: 1, name: 'Netflix', cost: 15.49, cycle: 'monthly', category: 'Streaming', active: true },
      { id: 2, name: 'Spotify', cost: 11.99, cycle: 'monthly', category: 'Streaming', active: true },
      { id: 3, name: 'Cloud Storage (2TB)', cost: 99.99, cycle: 'yearly', category: 'Cloud & Storage', active: true },
    ],
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && Array.isArray(saved.items)) state = saved;
  } catch { /* ignore */ }

  const saveState = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  };

  // Top Stats Card
  const statsCard = document.createElement('div');
  statsCard.className = 'st-card';
  const statsGrid = document.createElement('div');
  statsGrid.className = 'st-stats';
  statsCard.appendChild(statsGrid);
  wrap.appendChild(statsCard);

  // Add Subscription Card
  const addCard = document.createElement('div');
  addCard.className = 'st-card';
  const addGrid = document.createElement('div');
  addGrid.className = 'st-grid';

  const mkField = (lbl, el) => {
    const d = document.createElement('div');
    const l = document.createElement('label');
    l.className = 'st-label';
    l.textContent = lbl;
    d.append(l, el);
    addGrid.appendChild(d);
    return el;
  };

  const curSel = mkField('Currency', document.createElement('select'));
  curSel.className = 'st-select';
  Object.keys(CURRENCIES).forEach((c) => {
    const o = document.createElement('option');
    o.value = c;
    o.textContent = c;
    curSel.appendChild(o);
  });
  curSel.value = state.currency;

  const nameInp = mkField('Service Name', document.createElement('input'));
  nameInp.className = 'st-input';
  nameInp.placeholder = 'e.g. ChatGPT Plus';

  const costInp = mkField('Cost', document.createElement('input'));
  costInp.type = 'number';
  costInp.min = '0';
  costInp.step = '0.01';
  costInp.className = 'st-input';
  costInp.placeholder = '20';

  const cycSel = mkField('Billing Cycle', document.createElement('select'));
  cycSel.className = 'st-select';
  Object.keys(CYCLES).forEach((k) => {
    const o = document.createElement('option');
    o.value = k;
    o.textContent = CYCLES[k].label;
    cycSel.appendChild(o);
  });

  const catSel = mkField('Category', document.createElement('select'));
  catSel.className = 'st-select';
  CATEGORIES.forEach((c) => {
    const o = document.createElement('option');
    o.value = c;
    o.textContent = c;
    catSel.appendChild(o);
  });

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;';
  const addBtn = document.createElement('button');
  addBtn.className = 'st-btn st-btn-primary';
  addBtn.textContent = '+ Add Subscription';
  const copyBtn = document.createElement('button');
  copyBtn.className = 'st-btn';
  copyBtn.textContent = 'Copy Summary';
  const csvBtn = document.createElement('button');
  csvBtn.className = 'st-btn';
  csvBtn.textContent = 'Export CSV';
  btnRow.append(addBtn, copyBtn, csvBtn);

  addCard.append(addGrid, btnRow);
  wrap.appendChild(addCard);

  // Table Card
  const tblCard = document.createElement('div');
  tblCard.className = 'st-card';
  const tblWrap = document.createElement('div');
  tblWrap.className = 'st-table-wrap';
  tblCard.appendChild(tblWrap);
  wrap.appendChild(tblCard);

  function render() {
    saveState();
    let activeYearly = 0;
    let savedYearly = 0;

    state.items.forEach((it) => {
      const yr = (Number(it.cost) || 0) * (CYCLES[it.cycle]?.perYear || 12);
      if (it.active) activeYearly += yr;
      else savedYearly += yr;
    });

    statsGrid.textContent = '';
    [
      { k: 'Active Monthly Spend', v: fmtMoney(activeYearly / 12, state.currency) },
      { k: 'Active Yearly Spend', v: fmtMoney(activeYearly, state.currency) },
      { k: 'Simulated Cancel Savings/yr', v: fmtMoney(savedYearly, state.currency), accent: true },
      { k: 'Active Subscriptions', v: String(state.items.filter((x) => x.active).length) },
    ].forEach((s) => {
      const box = document.createElement('div');
      box.className = 'st-stat';
      const k = document.createElement('div');
      k.className = 'st-k';
      k.textContent = s.k;
      const v = document.createElement('div');
      v.className = 'st-v';
      v.textContent = s.v;
      if (s.accent) v.style.color = 'var(--accent, #2563eb)';
      box.append(k, v);
      statsGrid.appendChild(box);
    });

    tblWrap.textContent = '';
    const tbl = document.createElement('table');
    tbl.className = 'st-table';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    ['Service', 'Category', 'Cost', 'Cycle', 'Yearly Cost', 'Status', 'Action'].forEach((h) => {
      const th = document.createElement('th');
      th.textContent = h;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    tbl.appendChild(thead);

    const tbody = document.createElement('tbody');
    state.items.forEach((it) => {
      const tr = document.createElement('tr');
      if (!it.active) tr.style.opacity = '0.55';
      const yr = (Number(it.cost) || 0) * (CYCLES[it.cycle]?.perYear || 12);

      [
        it.name,
        it.category,
        fmtMoney(it.cost, state.currency),
        CYCLES[it.cycle]?.label || it.cycle,
        fmtMoney(yr, state.currency),
      ].forEach((val) => {
        const td = document.createElement('td');
        td.textContent = val;
        tr.appendChild(td);
      });

      const tdStatus = document.createElement('td');
      const togBtn = document.createElement('button');
      togBtn.className = 'st-btn';
      togBtn.textContent = it.active ? 'Keep' : 'Cancelled';
      togBtn.addEventListener('click', () => {
        it.active = !it.active;
        render();
      });
      tdStatus.appendChild(togBtn);

      const tdAct = document.createElement('td');
      const delBtn = document.createElement('button');
      delBtn.className = 'st-btn';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => {
        state.items = state.items.filter((x) => x.id !== it.id);
        render();
      });
      tdAct.appendChild(delBtn);

      tr.append(tdStatus, tdAct);
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    tblWrap.appendChild(tbl);
  }

  curSel.addEventListener('change', () => {
    state.currency = curSel.value;
    render();
  });

  addBtn.addEventListener('click', () => {
    const name = nameInp.value.trim();
    const cost = Number(costInp.value);
    if (!name || !Number.isFinite(cost) || cost < 0) return;
    state.items.push({
      id: Date.now(),
      name,
      cost,
      cycle: cycSel.value,
      category: catSel.value,
      active: true,
    });
    nameInp.value = '';
    costInp.value = '';
    render();
  });

  copyBtn.addEventListener('click', async () => {
    const activeYr = state.items.filter((x) => x.active).reduce((a, b) => a + b.cost * (CYCLES[b.cycle]?.perYear || 12), 0);
    const txt = `Subscriptions: ${state.items.filter((x) => x.active).length} active | Monthly: ${fmtMoney(activeYr / 12, state.currency)} | Yearly: ${fmtMoney(activeYr, state.currency)}`;
    try {
      await navigator.clipboard.writeText(txt);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Summary'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy failed';
    }
  });

  csvBtn.addEventListener('click', () => {
    const rows = [['Service', 'Category', 'Cost', 'Cycle', 'Status']];
    state.items.forEach((it) => {
      rows.push([`"${it.name}"`, `"${it.category}"`, it.cost, it.cycle, it.active ? 'Active' : 'Cancelled']);
    });
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'subscriptions.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  render();
}
