// Tools Maya — Debt Payoff Strategy Calculator (Snowball vs Avalanche)
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Compares debt payoff strategies across multiple debts with balances, APRs and minimum payments.

const STORAGE_KEY = 'toolsmaya-debt-payoff-strategy';

const CURRENCIES = [
  ['USD', '$'], ['INR', '₹'], ['EUR', '€'], ['GBP', '£'], ['CAD', 'C$'],
  ['AUD', 'A$'], ['JPY', '¥'], ['AED', 'د.إ'], ['SGD', 'S$'], ['CHF', 'Fr'],
  ['CNY', '¥'], ['SAR', 'ر.س']
];

function fmtMoney(n, cur) {
  const v = Math.max(0, Number(n) || 0);
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(v);
  } catch (e) {
    return '$' + v.toFixed(2);
  }
}

function sym(cur) {
  const m = Object.fromEntries(CURRENCIES);
  return m[cur] || '$';
}

function fmtNum(n) {
  return (Math.max(0, Number(n) || 0)).toLocaleString('en-US');
}

function monthName(d) {
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

// Simulate payoff for a list of debts under a given strategy.
// strategy: 'snowball' | 'avalanche' | 'custom'
// extra: extra monthly payment toward the target debt
// Returns { months, totalInterest, totalPaid, payoffDate, perDebt: [{name, payoffMonth, interest}] }
function simulate(debts, strategy, extraMonthly) {
  const extra = Math.max(0, Number(extraMonthly) || 0);
  const safeDebts = (Array.isArray(debts) ? debts : []).filter(d => d && typeof d === 'object');
  const state = safeDebts.map((d, i) => ({
    index: i,
    name: d.name || 'Debt #' + (i + 1),
    balance: Math.max(0, Number(d.balance) || 0),
    apr: Math.max(0, Number(d.apr) || 0),
    minPayment: Math.max(0, Number(d.minPayment) || 0),
    originalBalance: Math.max(0, Number(d.balance) || 0),
    interestPaid: 0,
    payoffMonth: null,
    active: Math.max(0, Number(d.balance) || 0) > 0.005
  })).filter(s => s.active);

  if (state.length === 0) {
    return { months: 0, totalInterest: 0, totalPaid: 0, payoffDate: null, perDebt: [] };
  }

  const rByDebt = state.map(s => s.apr / 100 / 12);
  let totalInterest = 0;
  let totalPaid = 0;
  let month = 0;
  const maxMonths = 1200; // 100 years safety cap

  while (month < maxMonths) {
    const active = state.filter(s => s.balance > 0.005);
    if (active.length === 0) break;
    month++;

    // Determine target debt (the one receiving extra + freed-up payments)
    let targetIndexInActive = 0;
    if (strategy === 'avalanche') {
      targetIndexInActive = active.reduce((best, s, idx) => (rByDebt[state.indexOf(s)] > rByDebt[state.indexOf(best)] ? idx : best), 0);
    } else {
      // snowball or custom: smallest balance first
      targetIndexInActive = active.reduce((best, s, idx) => (s.balance < best.balance ? idx : best), 0);
    }
    const target = active[targetIndexInActive];

    // Available money to distribute: sum of minimum payments of all active debts + extra
    let pool = active.reduce((sum, s) => sum + s.minPayment, 0) + extra;

    // Pay minimum on all non-target debts first
    const payments = {};
    active.forEach(s => { payments[s.index] = s.minPayment; });

    // Apply remaining pool to target
    let remainingForTarget = pool - active.reduce((sum, s) => sum + (s.index === target.index ? 0 : s.minPayment), 0);
    remainingForTarget = Math.max(0, remainingForTarget);

    // Process each active debt
    active.forEach(s => {
      const interest = s.balance * rByDebt[state.indexOf(s)];
      let principalPayment = payments[s.index] - interest;
      if (principalPayment < 0) principalPayment = 0;

      let extraForThis = 0;
      if (s.index === target.index) extraForThis = remainingForTarget;

      let totalOut = interest + principalPayment + extraForThis;
      if (totalOut > s.balance + interest) {
        totalOut = s.balance + interest;
        extraForThis = Math.max(0, totalOut - interest - principalPayment);
      }

      const principalPaid = Math.max(0, totalOut - interest);
      s.balance = Math.max(0, s.balance - principalPaid);
      s.interestPaid += interest;
      totalInterest += interest;
      totalPaid += totalOut;

      if (s.balance <= 0.005 && s.payoffMonth === null) {
        s.payoffMonth = month;
        s.balance = 0;
      }
    });
  }

  const perDebt = safeDebts.map((d, i) => {
    const s = state.find(x => x.index === i);
    return {
      name: (d && d.name) || 'Debt #' + (i + 1),
      balance: Math.max(0, Number(d.balance) || 0),
      apr: Math.max(0, Number(d.apr) || 0),
      minPayment: Math.max(0, Number(d.minPayment) || 0),
      interestPaid: s ? s.interestPaid : 0,
      payoffMonth: s ? s.payoffMonth : null,
      paidOff: s ? s.payoffMonth !== null : false
    };
  });

  // payoffDate: last month any debt paid off, shifted from now
  let payoffDate = null;
  if (month > 0) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + month);
    payoffDate = d;
  }

  return { months: month, totalInterest, totalPaid, payoffDate, perDebt };
}

function loadPrefs() {
  try {
    const r = localStorage.getItem(STORAGE_KEY);
    if (r) return JSON.parse(r);
  } catch (e) {}
  return {
    currency: 'USD',
    extraPayment: 0,
    debts: [
      { name: 'Credit Card 1', balance: 5000, apr: 21.99, minPayment: 150 },
      { name: 'Credit Card 2', balance: 3000, apr: 18.99, minPayment: 90 },
      { name: 'Personal Loan', balance: 10000, apr: 12.5, minPayment: 250 }
    ]
  };
}
function savePrefs(p) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
}

export function mount(container) {
  if (!container) return;
  container.textContent = '';
  const prefs = loadPrefs();

  const root = document.createElement('div');
  root.style.cssText = 'max-width:900px;margin:0 auto;padding:16px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;';
  root.className = 'dps-tool';

  const style = document.createElement('style');
  style.textContent =
    '.dps-card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 3px rgba(0,0,0,.06);min-width:0;}' +
    '.dps-title{font-size:1.2rem;font-weight:700;margin:0 0 8px;display:flex;align-items:center;gap:10px;}' +
    '.dps-title em{font-weight:400;font-size:.85rem;color:#6b7280;}' +
    '.dps-note{font-size:.82rem;color:#6b7280;line-height:1.5;margin-bottom:10px;}' +
    '.dps-row{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;}' +
    '.dps-field{display:flex:flex-direction:column;gap:6px;min-width:150px;flex:1;}' +
    '.dps-field label{font-size:.82rem;color:#374151;font-weight:600;}' +
    '.dps-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:9px 12px;font-size:.9rem;background:#fff;box-sizing:border-box;}' +
    '.dps-input:focus{border-color:#2563eb;outline:none;}' +
    '.dps-table{width:100%;border-collapse:collapse;font-size:.88rem;}' +
    '.dps-table th{text-align:left;background:#f8fafc;border-bottom:1px solid #e2e8f0;padding:8px 10px;font-weight:700;color:#475569;}' +
    '.dps-table td{border-bottom:1px solid #e2e8f0;padding:8px 10px;}' +
    '.dps-table tr:hover{background:#f8fafc;}' +
    '.dps-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:9px 14px;font-size:.9rem;cursor:pointer;color:#111827;}' +
    '.dps-btn:disabled{opacity:.6;cursor:not-allowed;}' +
    '.dps-btn.primary{background:#2563eb;color:#fff;border-color:#2563eb;}' +
    '.dps-btn.danger{background:#fef2f2;border-color:#fecaca;color:#991b1b;}' +
    '.dps-btn.primary:hover{background:#1d4ed8;}' +
    '.dps-btn.secondary{background:#f1f5f9;color:#475569;}' +
    '.dps-btn.secondary:hover{background:#e2e8f0;}' +
    '.dps-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;}' +
    '.dps-result-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:10px;}' +
    '.dps-stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;min-width:0;}' +
    '.dps-stat .k{font-size:.72rem;color:#64748b;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}' +
    '.dps-stat .v{font-size:1.25rem;font-weight:800;margin-top:4px;color:#111827;word-break:break-word;}' +
    '.dps-stat .s{font-size:.76rem;color:#64748b;margin-top:2px;}' +
    '.dps-badge{display:inline-block;font-size:.7rem;font-weight:700;padding:2px 8px;border-radius:10px;color:#fff;}' +
    '.dps-badge.snowball{background:#059669;}' +
    '.dps-badge.avalanche{background:#2563eb;}' +
    '.dps-progress{width:100%;height:8px;background:#e5e7eb;border-radius:4px;overflow:hidden;margin-top:8px;display:none;}' +
    '.dps-progress-bar{height:100%;background:#2563eb;width:0%;transition:width .2s;}' +
    '.dps-progress-text{font-size:.8rem;color:#6b7280;margin-top:4px;display:none;}' +
    '.dps-empty{color:#6b7280;font-size:.85rem;padding:8px 0;}' +
    '.dps-warning{border-left:4px solid #f59e0b;background:#fffbeb;padding:10px 14px;border-radius:0 8px 8px 0;margin-top:10px;font-size:.82rem;color:#92400e;}' +
    '.dps-method-note{margin-top:6px;font-size:.82rem;color:#6b7280;}' +
    '@media (max-width:640px){.dps-card{padding:14px;}.dps-table{font-size:.8rem;}.dps-table th,.dps-table td{padding:6px 8px;}.dps-result-grid{grid-template-columns:1fr;}}';
  root.appendChild(style);

  // ---------- Header card ----------
  const headCard = document.createElement('div'); headCard.className = 'dps-card';
  const headTitle = document.createElement('div'); headTitle.className = 'dps-title';
  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden','true');
  icon.textContent = '💳';
  headTitle.appendChild(icon);
  headTitle.appendChild(document.createTextNode(' Debt Payoff Strategy Calculator '));
  const em = document.createElement('em');
  em.textContent = '— Snowball vs Avalanche';
  headTitle.appendChild(em);
  headCard.appendChild(headTitle);
  const headNote = document.createElement('div'); headNote.className = 'dps-note';
  headNote.textContent = 'Enter your debts (credit cards, personal loans, medical bills, etc.) with balance, APR and minimum monthly payment. Compare snowball vs avalanche to see which gets you debt-free faster and saves more interest. Everything runs in your browser — nothing is uploaded.';
  headCard.appendChild(headNote);
  root.appendChild(headCard);

  // ---------- Global controls ----------
  const ctrlCard = document.createElement('div'); ctrlCard.className = 'dps-card';
  const ctrlRow = document.createElement('div'); ctrlRow.className = 'dps-row';

  const curField = document.createElement('div'); curField.className = 'dps-field';
  const curLab = document.createElement('label'); curLab.textContent = 'Currency'; curField.appendChild(curLab);
  const curSel = document.createElement('select'); curSel.className = 'dps-input';
  CURRENCIES.forEach(([v, l]) => {
    const o = document.createElement('option'); o.value = v; o.textContent = l + ' (' + v + ')'; if (v === prefs.currency) o.selected = true;
    curSel.appendChild(o);
  });
  curField.appendChild(curSel);

  const extraField = document.createElement('div'); extraField.className = 'dps-field';
  const extraLab = document.createElement('label'); extraLab.textContent = 'Extra monthly payment'; extraField.appendChild(extraLab);
  const extraInp = document.createElement('input'); extraInp.type = 'number'; extraInp.value = String(prefs.extraPayment || 0); extraInp.min = '0'; extraInp.step = '0.01'; extraInp.className = 'dps-input'; extraField.appendChild(extraInp);

  ctrlRow.appendChild(curField);
  ctrlRow.appendChild(extraField);

  const addBtn = document.createElement('button'); addBtn.className = 'dps-btn primary'; addBtn.textContent = '+ Add debt';
  addBtn.style.marginLeft = 'auto';

  ctrlCard.appendChild(ctrlRow);
  ctrlCard.appendChild(addBtn);
  root.appendChild(ctrlCard);

  // ---------- Debt table ----------
  const tableCard = document.createElement('div'); tableCard.className = 'dps-card';
  const tableTitle = document.createElement('div'); tableTitle.style.cssText = 'font-weight:700;font-size:1rem;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;';
  tableTitle.textContent = 'Your debts';
  const clearBtn = document.createElement('button'); clearBtn.className = 'dps-btn danger'; clearBtn.textContent = '✕ Clear all';
  clearBtn.style.fontSize = '.8rem'; clearBtn.style.padding = '6px 10px';
  tableTitle.appendChild(clearBtn);
  tableCard.appendChild(tableTitle);

  const tableWrap = document.createElement('div'); tableWrap.style.cssText = 'overflow-x:auto;';
  const table = document.createElement('table'); table.className = 'dps-table';
  const thead = document.createElement('thead');
  const trHead = document.createElement('tr');
  ['Name', 'Balance', 'APR (%)', 'Min. payment/month', '', ''].forEach(h => {
    const th = document.createElement('th'); th.textContent = h; trHead.appendChild(th);
  });
  thead.appendChild(trHead);
  table.appendChild(thead);
  const tbody = document.createElement('tbody');
  table.appendChild(tbody);
  tableWrap.appendChild(table);
  tableCard.appendChild(tableWrap);
  root.appendChild(tableCard);

  const emptyMsg = document.createElement('div'); emptyMsg.className = 'dps-empty';
  emptyMsg.textContent = 'No debts added yet. Click "+ Add debt" to get started.';
  root.appendChild(emptyMsg);

  // ---------- Progress ----------
  const progressWrap = document.createElement('div');
  const progressBar = document.createElement('div'); progressBar.className = 'dps-progress';
  const progressBarInner = document.createElement('div'); progressBarInner.className = 'dps-progress-bar';
  progressBar.appendChild(progressBarInner);
  const progressText = document.createElement('div'); progressText.className = 'dps-progress-text';
  progressWrap.appendChild(progressBar);
  progressWrap.appendChild(progressText);
  root.appendChild(progressWrap);

  // ---------- Results ----------
  const resCard = document.createElement('div'); resCard.className = 'dps-card';
  const resTitle = document.createElement('div'); resTitle.style.cssText = 'font-weight:700;font-size:1rem;margin-bottom:10px;';
  resTitle.textContent = 'Strategy comparison';
  resCard.appendChild(resTitle);
  const resGrid = document.createElement('div'); resGrid.className = 'dps-result-grid';
  resCard.appendChild(resGrid);
  root.appendChild(resCard);

  // ---------- Warning + privacy ----------
  const warn = document.createElement('div'); warn.className = 'dps-warning';
  warn.textContent = 'Estimation only. This tool does not constitute financial advice. Actual payoff depends on lender terms, compounding and fees.';
  root.appendChild(warn);
  const priv = document.createElement('div'); priv.className = 'dps-note';
  priv.textContent = '100% client-side: all calculations happen in your browser. No debt data is uploaded or stored on any server.';
  root.appendChild(priv);

  container.appendChild(root);

  // ---------- Logic ----------
  let debts = (prefs.debts && Array.isArray(prefs.debts) && prefs.debts.length) ? prefs.debts : [
    { name: 'Credit Card 1', balance: 5000, apr: 21.99, minPayment: 150 },
    { name: 'Credit Card 2', balance: 3000, apr: 18.99, minPayment: 90 },
    { name: 'Personal Loan', balance: 10000, apr: 12.5, minPayment: 250 }
  ];

  let updateTimer = null;

  function renderTable() {
    tbody.textContent = '';
    if (debts.length === 0) {
      emptyMsg.style.display = 'block';
    } else {
      emptyMsg.style.display = 'none';
      debts.forEach((d, i) => {
        const tr = document.createElement('tr');
        const tdName = document.createElement('td');
        const inName = document.createElement('input'); inName.type = 'text'; inName.value = d.name || ''; inName.className = 'dps-input'; inName.style.width = '100%';
        tdName.appendChild(inName);
        tr.appendChild(tdName);

        const tdBal = document.createElement('td');
        const inBal = document.createElement('input'); inBal.type = 'number'; inBal.value = String(d.balance); inBal.min = '0'; inBal.step = '0.01'; inBal.className = 'dps-input';
        tdBal.appendChild(inBal);
        tr.appendChild(tdBal);

        const tdApr = document.createElement('td');
        const inApr = document.createElement('input'); inApr.type = 'number'; inApr.value = String(d.apr); inApr.min = '0'; inApr.step = '0.01'; inApr.className = 'dps-input';
        tdApr.appendChild(inApr);
        tr.appendChild(tdApr);

        const tdMin = document.createElement('td');
        const inMin = document.createElement('input'); inMin.type = 'number'; inMin.value = String(d.minPayment); inMin.min = '0'; inMin.step = '0.01'; inMin.className = 'dps-input';
        tdMin.appendChild(inMin);
        tr.appendChild(tdMin);

        const tdMove = document.createElement('td');
        const btnUp = document.createElement('button'); btnUp.className = 'dps-btn secondary'; btnUp.textContent = '▲'; btnUp.style.fontSize = '.75rem'; btnUp.style.padding = '4px 6px'; btnUp.disabled = (i === 0);
        btnUp.title = 'Move up';
        const btnDown = document.createElement('button'); btnDown.className = 'dps-btn secondary'; btnDown.textContent = '▼'; btnDown.style.fontSize = '.75rem'; btnDown.style.padding = '4px 6px'; btnDown.disabled = (i === debts.length - 1);
        btnDown.title = 'Move down';
        tdMove.appendChild(btnUp); tdMove.appendChild(btnDown);
        tr.appendChild(tdMove);

        const tdDel = document.createElement('td');
        const btnDel = document.createElement('button'); btnDel.className = 'dps-btn danger'; btnDel.textContent = 'Delete'; btnDel.style.fontSize = '.8rem'; btnDel.style.padding = '4px 8px';
        tdDel.appendChild(btnDel);
        tr.appendChild(tdDel);

        tbody.appendChild(tr);

        [inName, inBal, inApr, inMin].forEach(inp => {
          inp.addEventListener('input', () => {
            if (!debts[i]) return;
            d.name = inName.value.trim() || 'Debt #' + (i + 1);
            d.balance = parseFloat(inBal.value) || 0;
            d.apr = parseFloat(inApr.value) || 0;
            d.minPayment = parseFloat(inMin.value) || 0;
            scheduleUpdate();
          });
        });
        btnUp.addEventListener('click', () => { if (i > 0 && i < debts.length && debts[i] && debts[i - 1]) { [debts[i - 1], debts[i]] = [debts[i], debts[i - 1]]; renderTable(); scheduleUpdate(); } });
        btnDown.addEventListener('click', () => { if (i >= 0 && i < debts.length - 1 && debts[i] && debts[i + 1]) { [debts[i], debts[i + 1]] = [debts[i + 1], debts[i]]; renderTable(); scheduleUpdate(); } });
        btnDel.addEventListener('click', () => { if (i >= 0 && i < debts.length) { debts.splice(i, 1); debts = debts.filter(Boolean); renderTable(); scheduleUpdate(); } });
      });
    }
  }

  function readGlobal() {
    return { currency: curSel.value, extraPayment: parseFloat(extraInp.value) || 0 };
  }

  function showProgress(show) {
    progressBar.style.display = show ? 'block' : 'none';
    progressText.style.display = show ? 'block' : 'none';
  }

  function scheduleUpdate() {
    clearTimeout(updateTimer);
    updateTimer = setTimeout(doUpdate, 150);
  }

  function cleanDebts() {
    debts = (Array.isArray(debts) ? debts : []).filter(d => d && typeof d === 'object');
    return debts;
  }

  function doUpdate() {
    cleanDebts();
    const g = readGlobal();
    prefs.currency = g.currency;
    prefs.extraPayment = g.extraPayment;
    prefs.debts = debts.map(d => ({ name: d.name || '', balance: Number(d.balance) || 0, apr: Number(d.apr) || 0, minPayment: Number(d.minPayment) || 0 }));
    savePrefs(prefs);

    // Show progress during simulation
    showProgress(true);
    progressBarInner.style.width = '0%';
    progressText.textContent = 'Calculating payoff strategies...';

    // Small delay so the progress bar is visible (real work below)
    setTimeout(() => {
      progressBarInner.style.width = '50%';
      progressText.textContent = 'Running snowball & avalanche simulations...';

      const snowball = simulate(debts, 'snowball', g.extraPayment);
      progressBarInner.style.width = '75%';
      progressText.textContent = 'Computing interest savings...';

      const avalanche = simulate(debts, 'avalanche', g.extraPayment);
      progressBarInner.style.width = '100%';
      progressText.textContent = 'Done.';

      setTimeout(() => { showProgress(false); }, 300);

      renderResults(g.currency, g.extraPayment, snowball, avalanche);
    }, 120);
  }

  function renderResults(cur, extra, snowball, avalanche) {
    resGrid.textContent = '';

    const stat = (label, value, sub, badgeClass) => {
      const box = document.createElement('div'); box.className = 'dps-stat';
      const k = document.createElement('div'); k.className = 'k'; k.textContent = label; box.appendChild(k);
      const v = document.createElement('div'); v.className = 'v'; v.textContent = value; box.appendChild(v);
      const s = document.createElement('div'); s.className = 's'; s.textContent = sub; box.appendChild(s);
      if (badgeClass) {
        const b = document.createElement('span'); b.className = 'dps-badge ' + badgeClass;
        b.textContent = badgeClass === 'snowball' ? 'Snowball' : 'Avalanche';
        box.appendChild(b);
      }
      return box;
    };

    // Determine best
    const snowBetterInterest = avalanche.totalInterest < snowball.totalInterest;
    const snowBetterTime = snowball.months < avalanche.months;

    resGrid.appendChild(stat('Months to debt-free', snowball.months + ' mo', avalanche.months < snowball.months ? 'Avalanche faster by ' + (snowball.months - avalanche.months) + ' mo' : (avalanche.months > snowball.months ? 'Snowball faster by ' + (avalanche.months - snowball.months) + ' mo' : 'Same time'), 'snowball'));
    resGrid.appendChild(stat('Total interest paid', fmtMoney(snowball.totalInterest, cur), 'Interest across all debts', 'snowball'));
    resGrid.appendChild(stat('Payoff date', snowball.payoffDate ? monthName(snowball.payoffDate) : '—', 'Snowball method', 'snowball'));

    resGrid.appendChild(stat('Months to debt-free', avalanche.months + ' mo', snowball.months < avalanche.months ? 'Snowball faster by ' + (avalanche.months - snowball.months) + ' mo' : (snowball.months > avalanche.months ? 'Avalanche faster by ' + (snowball.months - avalanche.months) + ' mo' : 'Same time'), 'avalanche'));
    resGrid.appendChild(stat('Total interest paid', fmtMoney(avalanche.totalInterest, cur), 'Interest across all debts', 'avalanche'));
    resGrid.appendChild(stat('Payoff date', avalanche.payoffDate ? monthName(avalanche.payoffDate) : '—', 'Avalanche method', 'avalanche'));

    const saved = Math.max(0, snowball.totalInterest - avalanche.totalInterest);
    const monthsDiff = avalanche.months - snowball.months;
    let advice = '';
    if (saved > 0) {
      advice = 'Avalanche saves ' + fmtMoney(saved, cur) + ' in interest' + (monthsDiff !== 0 ? ' and is ' + Math.abs(monthsDiff) + ' month(s) ' + (monthsDiff > 0 ? 'faster' : 'slower') : '') + '.';
    } else {
      advice = 'Both methods cost about the same interest; choose the one that keeps you motivated.';
    }
    const adviceBox = document.createElement('div');
    adviceBox.style.cssText = 'margin-top:10px;padding:10px 14px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;font-size:.88rem;color:#1e40af;';
    adviceBox.textContent = '💡 ' + advice;
    resGrid.appendChild(adviceBox);

    // Per-debt detail under snowball
    const detail = document.createElement('div');
    detail.style.cssText = 'margin-top:12px;border-top:1px solid #e5e7eb;padding-top:10px;';
    const detailTitle = document.createElement('div'); detailTitle.style.cssText = 'font-weight:700;margin-bottom:6px;font-size:.9rem;';
    detailTitle.textContent = 'Payoff order (snowball — smallest balance first)';
    detail.appendChild(detailTitle);
    const list = document.createElement('div');
    list.style.cssText = 'font-size:.85rem;color:#374151;';
    const ordered = [...debts].sort((a, b) => a.balance - b.balance);
    ordered.forEach((d, idx) => {
      const p = snowball.perDebt.find(x => x.name === d.name);
      const line = document.createElement('div');
      line.style.cssText = 'margin-bottom:4px;display:flex;justify-content:space-between;gap:10px;';
      const left = document.createElement('span');
      left.textContent = (idx + 1) + '. ' + (d.name || 'Debt') + ' — ' + fmtMoney(d.balance, cur) + ' @ ' + d.apr.toFixed(2) + '%';
      const right = document.createElement('span');
      right.textContent = (p && p.payoffMonth !== null ? 'Month ' + p.payoffMonth : '—');
      line.appendChild(left);
      line.appendChild(right);
      list.appendChild(line);
    });
    detail.appendChild(list);
    resGrid.appendChild(detail);
  }

  // ---------- Actions ----------
  const actCard = document.createElement('div'); actCard.className = 'dps-card';
  const actRow = document.createElement('div'); actRow.className = 'dps-actions';

  const copyBtn = document.createElement('button'); copyBtn.className = 'dps-btn'; copyBtn.textContent = 'Copy shareable link';
  const dlBtn = document.createElement('button'); dlBtn.className = 'dps-btn primary'; dlBtn.textContent = 'Download summary (.txt)';

  actRow.appendChild(copyBtn); actRow.appendChild(dlBtn);
  actCard.appendChild(actRow);
  root.appendChild(actCard);

  addBtn.addEventListener('click', () => {
    debts.push({ name: 'New debt', balance: 0, apr: 0, minPayment: 0 });
    renderTable(); scheduleUpdate();
  });
  clearBtn.addEventListener('click', () => {
    debts = []; renderTable(); scheduleUpdate();
    resGrid.textContent = '';
  });
  curSel.addEventListener('change', scheduleUpdate);
  extraInp.addEventListener('input', scheduleUpdate);

  copyBtn.addEventListener('click', () => {
    cleanDebts();
    const g = readGlobal();
    const base = (typeof location !== 'undefined' && location.origin) ? location.origin : 'https://toolsmaya.com';
    const url = new URL(base + '/?tool=debt-payoff-strategy-calculator');
    url.searchParams.set('currency', g.currency);
    url.searchParams.set('extra', String(g.extraPayment));
    debts.forEach((d, i) => {
      if (!d) return;
      url.searchParams.set('d' + i + 'n', (d.name || ''));
      url.searchParams.set('d' + i + 'b', String(Number(d.balance) || 0));
      url.searchParams.set('d' + i + 'a', String(Number(d.apr) || 0));
      url.searchParams.set('d' + i + 'm', String(Number(d.minPayment) || 0));
    });
    const text = url.toString();
    const done = () => { copyBtn.textContent = 'Copied!'; setTimeout(() => { copyBtn.textContent = 'Copy shareable link'; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fb);
    } else { fb(); }
    function fb() {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  });

  dlBtn.addEventListener('click', () => {
    cleanDebts();
    const g = readGlobal();
    const snowball = simulate(debts, 'snowball', g.extraPayment);
    const avalanche = simulate(debts, 'avalanche', g.extraPayment);
    const lines = [];
    lines.push('Debt Payoff Strategy Summary - Tools Maya');
    lines.push('==========================================');
    lines.push('Currency: ' + g.currency);
    lines.push('Extra monthly payment: ' + fmtMoney(g.extraPayment, g.currency));
    lines.push('Debts: ' + debts.length);
    lines.push('');
    lines.push('Debts entered:');
    debts.forEach((d, i) => {
      if (!d) return;
      lines.push('  ' + (i + 1) + '. ' + (d.name || 'Debt') + ' - Balance: ' + fmtMoney(d.balance, g.currency) + ' | APR: ' + (Number(d.apr)||0).toFixed(2) + '% | Min payment: ' + fmtMoney(d.minPayment, g.currency));
    });
    lines.push('');
    lines.push('Snowball strategy (smallest balance first):');
    lines.push('  Months to debt-free: ' + snowball.months);
    lines.push('  Total interest paid: ' + fmtMoney(snowball.totalInterest, g.currency));
    lines.push('  Total amount paid: ' + fmtMoney(snowball.totalPaid, g.currency));
    lines.push('  Payoff date: ' + (snowball.payoffDate ? monthName(snowball.payoffDate) : '—'));
    lines.push('');
    lines.push('Avalanche strategy (highest APR first):');
    lines.push('  Months to debt-free: ' + avalanche.months);
    lines.push('  Total interest paid: ' + fmtMoney(avalanche.totalInterest, g.currency));
    lines.push('  Total amount paid: ' + fmtMoney(avalanche.totalPaid, g.currency));
    lines.push('  Payoff date: ' + (avalanche.payoffDate ? monthName(avalanche.payoffDate) : '—'));
    lines.push('');
    const saved = Math.max(0, snowball.totalInterest - avalanche.totalInterest);
    lines.push('Interest saved with avalanche: ' + fmtMoney(saved, g.currency));
    lines.push('');
    lines.push('Estimation only — not financial advice.');
    lines.push('Everything runs in your browser; no data is uploaded.');
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'debt-payoff-strategy.txt'; a.click();
    URL.revokeObjectURL(url);
  });

  // ---------- URL state restore ----------
  try {
    const sp = new URLSearchParams(location.search);
    if (sp.has('currency')) curSel.value = sp.get('currency');
    if (sp.has('extra')) extraInp.value = sp.get('extra');
    const restored = [];
    let i = 0;
    while (sp.has('d' + i + 'n')) {
      restored.push({
        name: sp.get('d' + i + 'n') || 'Debt #' + (i + 1),
        balance: parseFloat(sp.get('d' + i + 'b')) || 0,
        apr: parseFloat(sp.get('d' + i + 'a')) || 0,
        minPayment: parseFloat(sp.get('d' + i + 'm')) || 0
      });
      i++;
    }
    if (restored.length) {
      debts = restored;
    }
  } catch (e) {}

  renderTable();
  scheduleUpdate();
}
