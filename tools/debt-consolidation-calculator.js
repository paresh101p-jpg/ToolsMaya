/*
 * Debt Consolidation Calculator — 100% client-side.
 * Compare current debts (minimums, avalanche, snowball) vs a consolidation loan.
 * Includes payoff timeline, fees rolled into loan, extra payment simulator,
 * amortization schedule, and copy/export. No uploads, no sign-up.
 */

const STORAGE_KEY = 'toolsmaya-debt-consolidation-calculator';

const CURRENCIES = [
  ['USD', '$', 'United States'],
  ['EUR', '€', 'Euro'],
  ['GBP', '£', 'United Kingdom'],
  ['INR', '₹', 'India'],
  ['CAD', 'C$', 'Canada'],
  ['AUD', 'A$', 'Australia'],
  ['JPY', '¥', 'Japan'],
  ['AED', 'د.إ', 'UAE'],
  ['SGD', 'S$', 'Singapore'],
  ['CHF', 'Fr', 'Switzerland'],
  ['CNY', '¥', 'China'],
  ['SAR', 'ر.س', 'Saudi Arabia'],
  ['BRL', 'R$', 'Brazil'],
  ['MXN', 'MX$', 'Mexico'],
  ['ZAR', 'R', 'South Africa']
];

function getSym(code) {
  const f = CURRENCIES.find(c => c[0] === code);
  return f ? f[1] : '$';
}
function fmtMoney(n, code) {
  const v = Number(n);
  if (!Number.isFinite(v)) return getSym(code) + '0.00';
  const abs = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  try {
    return sign + new Intl.NumberFormat('en-US', { style: 'currency', currency: code, maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(abs);
  } catch (e) {
    return sign + getSym(code) + abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
function fmtMonths(totalMonths) {
  const m = Math.max(0, Math.round(totalMonths));
  const y = Math.floor(m / 12);
  const rem = m % 12;
  if (m === 0) return '0 months';
  if (y === 0) return m + ' month' + (m === 1 ? '' : 's');
  if (rem === 0) return y + ' year' + (y === 1 ? '' : 's') + ' (' + m + ' mo)';
  return y + ' yr ' + rem + ' mo (' + m + ' mo)';
}
function monthYearFromNow(months) {
  const m = Math.max(0, Math.round(months));
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + m);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

function monthlyPayment(principal, aprPct, months) {
  const P = Math.max(0, Number(principal) || 0);
  const n = Math.max(1, Math.round(Number(months) || 1));
  const r = Math.max(0, Number(aprPct) || 0) / 100 / 12;
  if (P === 0) return 0;
  if (r === 0) return P / n;
  const f = Math.pow(1 + r, n);
  return P * (r * f) / (f - 1);
}

function amortize(principal, aprPct, months, extraMonthly) {
  let bal = Math.max(0, Number(principal) || 0);
  const r = Math.max(0, Number(aprPct) || 0) / 100 / 12;
  const base = monthlyPayment(bal, aprPct, months);
  const extra = Math.max(0, Number(extraMonthly) || 0);
  let totalInterest = 0;
  let totalPaid = 0;
  let m = 0;
  const rows = [];
  const maxM = Math.max(1, Math.round(months)) + 1200;
  while (bal > 0.005 && m < maxM) {
    m++;
    const interest = bal * r;
    let payment = base + extra;
    if (r === 0) payment = base + extra;
    let principalPart = payment - interest;
    if (principalPart <= 0) {
      // negative amortization guard
      principalPart = 0;
      payment = interest;
    }
    if (principalPart > bal) {
      principalPart = bal;
      payment = interest + principalPart;
    }
    bal = Math.max(0, bal - principalPart);
    totalInterest += interest;
    totalPaid += payment;
    rows.push({ m, payment, interest, principal: principalPart, extra: Math.max(0, payment - base), balance: bal });
  }
  return { monthly: base, totalInterest, totalPaid, months: m, rows, balance: bal };
}

// Simulate existing debts with a strategy.
// strategy: 'minimums' (no rollover) | 'snowball' | 'avalanche' (rollover)
function simulateDebts(debts, strategy) {
  const items = debts.map((d, i) => ({
    id: i,
    name: d.name || 'Debt ' + (i + 1),
    balance: Math.max(0, Number(d.balance) || 0),
    apr: Math.max(0, Number(d.apr) || 0),
    min: Math.max(0, Number(d.min) || 0),
    paidInterest: 0,
    payoffMonth: null
  })).filter(d => d.balance > 0.005);

  if (!items.length) return { months: 0, totalInterest: 0, totalPaid: 0, items: [], infeasible: false };

  const totalMin = items.reduce((s, d) => s + d.min, 0);
  let month = 0;
  const maxMonths = 1200;
  let infeasible = false;

  function active() { return items.filter(d => d.balance > 0.005); }

  while (month < maxMonths) {
    const act = active();
    if (!act.length) break;
    month++;

    // accrue interest
    act.forEach(d => {
      const r = d.apr / 100 / 12;
      d._interest = d.balance * r;
      d._payment = 0;
    });

    if (strategy === 'minimums') {
      act.forEach(d => {
        let pay = d.min;
        const needed = d.balance + d._interest;
        if (pay > needed) pay = needed;
        if (pay < d._interest) { pay = d._interest; infeasible = true; } // negative amortization
        d._payment = pay;
      });
    } else {
      // rollover: fixed budget = totalMin
      let budget = totalMin;
      // minimums first
      act.forEach(d => {
        let minPay = d.min;
        const needed = d.balance + d._interest;
        if (minPay > needed) minPay = needed;
        if (minPay < d._interest) { minPay = d._interest; infeasible = true; }
        d._payment = minPay;
        budget -= minPay;
      });
      if (budget < -0.01) budget = 0;
      // pick target
      let target = null;
      if (strategy === 'snowball') {
        target = act.slice().sort((a,b)=>a.balance-b.balance || b.apr-a.apr)[0];
      } else {
        // avalanche
        target = act.slice().sort((a,b)=>b.apr-a.apr || a.balance-b.balance)[0];
      }
      // allocate extra to target, then others if target paid
      const order = act.slice().sort((a,b)=>{
        if (strategy === 'snowball') return a.balance-b.balance || b.apr-a.apr;
        return b.apr-a.apr || a.balance-b.balance;
      });
      for (const d of order) {
        if (budget <= 0.005) break;
        const room = (d.balance + d._interest) - d._payment;
        if (room <= 0) continue;
        const extra = Math.min(budget, room);
        d._payment += extra;
        budget -= extra;
      }
    }

    // apply
    act.forEach(d => {
      const principal = Math.max(0, d._payment - d._interest);
      d.balance = Math.max(0, d.balance - principal);
      d.paidInterest += d._interest;
      if (d.balance <= 0.005 && d.payoffMonth === null) {
        d.payoffMonth = month;
        d.balance = 0;
      }
    });
  }

  const totalInterest = items.reduce((s,d)=>s+d.paidInterest,0);
  const totalPaid = items.reduce((s,d)=>s+d.paidInterest,0) + debts.reduce((s,d)=>s+Math.max(0,Number(d.balance)||0),0);
  return { months: month, totalInterest, totalPaid, items, infeasible, totalMin };
}

function loadState() {
  try { const r = localStorage.getItem(STORAGE_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; }
}
function saveState(s) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) {} }

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary = 'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary = 'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';

export function mount(container) {
  container.textContent = '';
  const saved = loadState() || {};
  const defaultDebts = Array.isArray(saved.debts) && saved.debts.length ? saved.debts : [
    { name: 'Credit Card A', balance: 5000, apr: 24.99, min: 150 },
    { name: 'Credit Card B', balance: 3000, apr: 19.99, min: 90 },
    { name: 'Personal Loan', balance: 4000, apr: 12.5, min: 120 }
  ];
  const state = {
    currency: saved.currency || 'USD',
    debts: defaultDebts.map((d, i) => ({
      name: String(d.name || ('Debt ' + (i + 1))).slice(0, 40),
      balance: Number(d.balance) || 0,
      apr: Number(d.apr) || 0,
      min: Number(d.min) || 0
    })),
    loanApr: Number(saved.loanApr ?? 9.99),
    loanTerm: Number(saved.loanTerm ?? 48),
    loanFeePct: Number(saved.loanFeePct ?? 3),
    loanFeeFixed: Number(saved.loanFeeFixed ?? 0),
    rollFees: saved.rollFees !== false,
    extraMonthly: Number(saved.extraMonthly ?? 0)
  };

  const root = document.createElement('div');

  const intro = document.createElement('div'); intro.style.cssText = cardStyle;
  const title = document.createElement('div'); title.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;';
  title.textContent = 'Debt Consolidation Calculator';
  const desc = document.createElement('div'); desc.style.cssText = 'font-size:0.85rem;color:var(--muted);line-height:1.6;';
  desc.textContent = 'Compare your current debts (minimums, avalanche, snowball) with a consolidation loan. See payoff time, interest saved, fees impact, and a full amortization schedule. 100% private — runs in your browser.';
  intro.appendChild(title); intro.appendChild(desc); root.appendChild(intro);

  // Settings
  const settings = document.createElement('div'); settings.style.cssText = cardStyle;
  const setHead = document.createElement('div'); setHead.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;'; setHead.textContent = 'Settings';
  settings.appendChild(setHead);
  const setGrid = document.createElement('div'); setGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;';
  function mkField(label, id, type, value, attrs) {
    const w = document.createElement('div');
    const l = document.createElement('label'); l.htmlFor = id; l.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;'; l.textContent = label;
    const inp = document.createElement('input'); inp.id=id; inp.type=type||'number'; inp.value=String(value); inp.style.cssText=inputStyle;
    if (attrs) Object.keys(attrs).forEach(k=>inp.setAttribute(k, String(attrs[k])));
    w.appendChild(l); w.appendChild(inp); setGrid.appendChild(w); return inp;
  }
  const currWrap = document.createElement('div');
  const currLab = document.createElement('label'); currLab.style.cssText='font-size:0.82rem;color:var(--muted);display:block;'; currLab.textContent='Currency';
  const currSel = document.createElement('select'); currSel.style.cssText=inputStyle;
  CURRENCIES.forEach(([code,sym,name])=>{ const o=document.createElement('option'); o.value=code; o.textContent=code+' ('+sym+') — '+name; if(code===state.currency) o.selected=true; currSel.appendChild(o); });
  currWrap.appendChild(currLab); currWrap.appendChild(currSel); setGrid.appendChild(currWrap);
  settings.appendChild(setGrid);
  root.appendChild(settings);

  // Debts
  const debtsCard = document.createElement('div'); debtsCard.style.cssText = cardStyle;
  const debtsHead = document.createElement('div'); debtsHead.style.cssText='display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap;';
  const debtsTitle = document.createElement('div'); debtsTitle.style.cssText='font-size:1rem;font-weight:700;color:var(--text);'; debtsTitle.textContent='Your current debts';
  const addDebtBtn = document.createElement('button'); addDebtBtn.type='button'; addDebtBtn.textContent='+ Add debt'; addDebtBtn.style.cssText=btnSecondary;
  debtsHead.appendChild(debtsTitle); debtsHead.appendChild(addDebtBtn); debtsCard.appendChild(debtsHead);
  const debtsList = document.createElement('div'); debtsList.style.cssText='display:flex;flex-direction:column;gap:10px;';
  debtsCard.appendChild(debtsList);
  const debtHint = document.createElement('div'); debtHint.style.cssText='margin-top:8px;font-size:0.75rem;color:var(--muted);line-height:1.5;';
  debtHint.textContent='Enter balance, APR (%), and minimum monthly payment for each debt. Add up to 20 debts.';
  debtsCard.appendChild(debtHint);
  root.appendChild(debtsCard);

  // Loan
  const loanCard = document.createElement('div'); loanCard.style.cssText = cardStyle;
  const loanHead = document.createElement('div'); loanHead.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;'; loanHead.textContent='Consolidation loan';
  loanCard.appendChild(loanHead);
  const loanGrid = document.createElement('div'); loanGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;';
  function mkL(label,id,val,attrs){ const w=document.createElement('div'); const l=document.createElement('label'); l.htmlFor=id; l.style.cssText='font-size:0.82rem;color:var(--muted);display:block;'; l.textContent=label; const inp=document.createElement('input'); inp.id=id; inp.type='number'; inp.value=String(val); inp.style.cssText=inputStyle; if(attrs) Object.keys(attrs).forEach(k=>inp.setAttribute(k,String(attrs[k]))); w.appendChild(l); w.appendChild(inp); loanGrid.appendChild(w); return inp; }
  const loanAprInp = mkL('New loan APR (%)','dc-apr',state.loanApr,{min:'0',step:'0.01'});
  const loanTermInp = mkL('Loan term (months)','dc-term',state.loanTerm,{min:'1',step:'1'});
  const feePctInp = mkL('Origination fee (%)','dc-fee-pct',state.loanFeePct,{min:'0',step:'0.01'});
  const feeFixedInp = mkL('Fixed fee / closing cost','dc-fee-fixed',state.loanFeeFixed,{min:'0',step:'0.01'});
  const extraInp = mkL('Extra monthly payment (simulator)','dc-extra',state.extraMonthly,{min:'0',step:'1'});
  loanCard.appendChild(loanGrid);
  const rollRow = document.createElement('label'); rollRow.style.cssText='display:flex;gap:8px;align-items:center;margin-top:12px;font-size:0.84rem;color:var(--text);cursor:pointer;';
  const rollChk = document.createElement('input'); rollChk.type='checkbox'; rollChk.checked = state.rollFees !== false;
  const rollTxt = document.createElement('span'); rollTxt.textContent='Roll fees into the new loan amount (otherwise pay fees upfront)';
  rollRow.appendChild(rollChk); rollRow.appendChild(rollTxt); loanCard.appendChild(rollRow);

  const actions = document.createElement('div'); actions.style.cssText='display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;align-items:center;';
  const calcBtn = document.createElement('button'); calcBtn.type='button'; calcBtn.textContent='Calculate comparison'; calcBtn.style.cssText=btnPrimary;
  const resetBtn = document.createElement('button'); resetBtn.type='button'; resetBtn.textContent='Reset'; resetBtn.style.cssText=btnSecondary;
  const copyBtn = document.createElement('button'); copyBtn.type='button'; copyBtn.textContent='Copy summary'; copyBtn.style.cssText=btnSecondary;
  actions.appendChild(calcBtn); actions.appendChild(resetBtn); actions.appendChild(copyBtn); loanCard.appendChild(actions);

  const progWrap = document.createElement('div'); progWrap.style.cssText='margin-top:10px;display:none;';
  const progTrack = document.createElement('div'); progTrack.style.cssText='width:100%;height:8px;background:#e5e7eb;border-radius:999px;overflow:hidden;';
  const progFill = document.createElement('div'); progFill.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#2563eb,#22c55e);border-radius:999px;transition:width 0.1s linear;';
  progTrack.appendChild(progFill); const progText=document.createElement('div'); progText.style.cssText='font-size:0.75rem;color:var(--muted);margin-top:4px;text-align:right;'; progText.textContent='0%';
  progWrap.appendChild(progTrack); progWrap.appendChild(progText); loanCard.appendChild(progWrap);

  const err = document.createElement('div'); err.style.cssText='margin-top:10px;font-size:0.83rem;color:#dc2626;display:none;line-height:1.5;'; loanCard.appendChild(err);
  root.appendChild(loanCard);

  // Results
  const resultCard = document.createElement('div'); resultCard.style.cssText=cardStyle;
  const resHead = document.createElement('div'); resHead.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;'; resHead.textContent='Comparison results';
  resultCard.appendChild(resHead);
  const resGrid = document.createElement('div'); resGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;';
  resultCard.appendChild(resGrid);
  const resMsg = document.createElement('div'); resMsg.style.cssText='margin-top:12px;font-size:0.84rem;color:var(--muted);line-height:1.7;';
  resultCard.appendChild(resMsg);
  root.appendChild(resultCard);

  // Comparison table
  const tableCard = document.createElement('div'); tableCard.style.cssText=cardStyle;
  const tableHead = document.createElement('div'); tableHead.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;'; tableHead.textContent='Payoff timeline comparison';
  tableCard.appendChild(tableHead);
  const tableWrap = document.createElement('div'); tableWrap.style.cssText='overflow:auto;';
  tableCard.appendChild(tableWrap);
  root.appendChild(tableCard);

  // Amortization
  const amortCard = document.createElement('div'); amortCard.style.cssText=cardStyle;
  const amortHead = document.createElement('div'); amortHead.style.cssText='display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;';
  const amortTitle = document.createElement('div'); amortTitle.style.cssText='font-size:1rem;font-weight:700;color:var(--text);'; amortTitle.textContent='Consolidation loan amortization schedule';
  const amortToggle = document.createElement('button'); amortToggle.type='button'; amortToggle.textContent='Show full schedule'; amortToggle.style.cssText=btnSecondary;
  amortHead.appendChild(amortTitle); amortHead.appendChild(amortToggle); amortCard.appendChild(amortHead);
  const amortWrap = document.createElement('div'); amortWrap.style.cssText='overflow:auto;display:none;';
  amortCard.appendChild(amortWrap);
  root.appendChild(amortCard);

  container.appendChild(root);

  function statCard(label, value, color) {
    const card = document.createElement('div');
    card.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;';
    const l = document.createElement('div'); l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:4px;'; l.textContent=label;
    const v = document.createElement('div'); v.style.cssText='font-size:1.15rem;font-weight:800;color:'+(color||'var(--text)')+';word-break:break-word;'; v.textContent=value;
    card.appendChild(l); card.appendChild(v); return card;
  }

  function persist() {
    state.currency = currSel.value;
    state.loanApr = Number(loanAprInp.value) || 0;
    state.loanTerm = Math.max(1, Math.round(Number(loanTermInp.value) || 1));
    state.loanFeePct = Number(feePctInp.value) || 0;
    state.loanFeeFixed = Number(feeFixedInp.value) || 0;
    state.rollFees = rollChk.checked;
    state.extraMonthly = Math.max(0, Number(extraInp.value) || 0);
    saveState(state);
  }

  function buildDebtRow(debt, idx) {
    const row = document.createElement('div');
    row.style.cssText = 'display:grid;grid-template-columns:minmax(120px,1.2fr) minmax(100px,1fr) minmax(90px,0.8fr) minmax(100px,1fr) auto;gap:8px;align-items:end;padding:10px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);';
    function mk(label, val, attrs) {
      const w=document.createElement('div'); const l=document.createElement('label'); l.style.cssText='font-size:0.74rem;color:var(--muted);display:block;margin-bottom:4px;'; l.textContent=label;
      const inp=document.createElement('input'); inp.type=attrs && attrs.type ? attrs.type : 'number'; inp.value=String(val); inp.style.cssText='width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.86rem;box-sizing:border-box;';
      if (attrs) Object.keys(attrs).forEach(k=>{ if(k!=='type') inp.setAttribute(k,String(attrs[k])); });
      w.appendChild(l); w.appendChild(inp); return {w,inp};
    }
    const name = mk('Debt name', debt.name, {type:'text', maxlength:'40'});
    const bal = mk('Balance ('+getSym(state.currency)+')', debt.balance, {min:'0', step:'0.01'});
    const apr = mk('APR (%)', debt.apr, {min:'0', step:'0.01'});
    const min = mk('Min payment ('+getSym(state.currency)+')', debt.min, {min:'0', step:'0.01'});
    const remWrap=document.createElement('div');
    const remLab=document.createElement('div'); remLab.style.cssText='font-size:0.74rem;color:transparent;margin-bottom:4px;'; remLab.textContent='.';
    const remBtn=document.createElement('button'); remBtn.type='button'; remBtn.textContent='Remove'; remBtn.style.cssText='padding:9px 10px;border-radius:8px;border:1px solid #fecaca;background:#fff;color:#dc2626;font-size:0.78rem;font-weight:600;cursor:pointer;';
    remWrap.appendChild(remLab); remWrap.appendChild(remBtn);

    name.inp.addEventListener('input', ()=>{ state.debts[idx].name = name.inp.value.slice(0,40); persist(); });
    bal.inp.addEventListener('input', ()=>{ state.debts[idx].balance = Math.max(0, Number(bal.inp.value)||0); persist(); });
    apr.inp.addEventListener('input', ()=>{ state.debts[idx].apr = Math.max(0, Number(apr.inp.value)||0); persist(); });
    min.inp.addEventListener('input', ()=>{ state.debts[idx].min = Math.max(0, Number(min.inp.value)||0); persist(); });
    remBtn.addEventListener('click', ()=>{
      if (state.debts.length <= 1) { err.style.display='block'; err.textContent='Keep at least one debt to compare.'; return; }
      state.debts.splice(idx,1); persist(); renderDebtList(); err.style.display='none';
    });

    row.appendChild(name.w); row.appendChild(bal.w); row.appendChild(apr.w); row.appendChild(min.w); row.appendChild(remWrap);
    return row;
  }

  function renderDebtList() {
    debtsList.textContent = '';
    state.debts.forEach((d, idx) => debtsList.appendChild(buildDebtRow(d, idx)));
  }

  addDebtBtn.addEventListener('click', () => {
    if (state.debts.length >= 20) { err.style.display='block'; err.textContent='You can add up to 20 debts.'; return; }
    state.debts.push({ name: 'Debt ' + (state.debts.length+1), balance: 1000, apr: 15, min: 30 });
    persist(); renderDebtList(); err.style.display='none';
  });

  currSel.addEventListener('change', () => { persist(); renderDebtList(); /* re-render labels */ });

  let lastSummary = '';
  let lastAmortRows = [];
  let amortVisible = false;

  function renderAmort(rows, currency) {
    amortWrap.textContent = '';
    const table = document.createElement('table');
    table.style.cssText = 'width:100%;border-collapse:collapse;font-size:0.8rem;min-width:620px;';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    ['Month','Payment','Principal','Interest','Extra','Balance','Cumulative interest'].forEach(h=>{
      const th=document.createElement('th'); th.textContent=h; th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-weight:700;white-space:nowrap;'; hr.appendChild(th);
    });
    thead.appendChild(hr); table.appendChild(thead);
    const tbody = document.createElement('tbody');
    let cumInt = 0;
    const show = rows.slice(0, 360); // cap render
    show.forEach((r, i)=>{
      cumInt += r.interest;
      const tr=document.createElement('tr');
      const cells=[String(r.m), fmtMoney(r.payment,currency), fmtMoney(r.principal,currency), fmtMoney(r.interest,currency), fmtMoney(r.extra,currency), fmtMoney(r.balance,currency), fmtMoney(cumInt,currency)];
      cells.forEach((c,ci)=>{
        const td=document.createElement('td'); td.textContent=c; td.style.cssText='padding:8px;border-bottom:1px solid var(--border,#eee);color:'+(ci===5?'var(--text)':'var(--text)')+';white-space:nowrap;'; tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    amortWrap.appendChild(table);
    if (rows.length > 360) {
      const note=document.createElement('div'); note.style.cssText='margin-top:8px;font-size:0.75rem;color:var(--muted);'; note.textContent='Showing first 360 months. Export/copy summary for full totals.';
      amortWrap.appendChild(note);
    }
  }

  amortToggle.addEventListener('click', () => {
    amortVisible = !amortVisible;
    amortWrap.style.display = amortVisible ? 'block' : 'none';
    amortToggle.textContent = amortVisible ? 'Hide schedule' : 'Show full schedule';
    if (amortVisible && lastAmortRows.length) renderAmort(lastAmortRows, state.currency);
  });

  function setError(msg) { err.style.display='block'; err.style.color='#dc2626'; err.textContent=msg; }
  function clearError() { err.style.display='none'; err.style.color='#dc2626'; err.textContent=''; }

  function calculate() {
    persist();
    const debts = state.debts.map(d=>({name:d.name, balance:Number(d.balance)||0, apr:Number(d.apr)||0, min:Number(d.min)||0})).filter(d=>d.balance>0);
    if (!debts.length) { setError('Add at least one debt with a balance greater than 0.'); return; }
    for (const d of debts) {
      if (d.min <= 0) { setError('Each debt needs a minimum monthly payment greater than 0.'); return; }
      if (d.apr < 0) { setError('APR cannot be negative.'); return; }
      // min must cover interest roughly? allow but warn via infeasible
    }
    const totalDebt = debts.reduce((s,d)=>s+d.balance,0);
    const weightedApr = totalDebt > 0 ? debts.reduce((s,d)=>s + d.balance*d.apr,0)/totalDebt : 0;
    const totalMin = debts.reduce((s,d)=>s+d.min,0);

    const minOnly = simulateDebts(debts, 'minimums');
    const avalanche = simulateDebts(debts, 'avalanche');
    const snowball = simulateDebts(debts, 'snowball');

    const feePct = Math.max(0, Number(loanAprInp.value)===Number(loanAprInp.value)?Number(feePctInp.value):0);
    const feeFixed = Math.max(0, Number(feeFixedInp.value)||0);
    const feeAmount = (totalDebt * (Number(feePctInp.value)||0) / 100) + feeFixed;
    const loanPrincipal = state.rollFees ? (totalDebt + feeAmount) : totalDebt;
    const term = Math.max(1, Math.round(Number(loanTermInp.value)||1));
    const apr = Math.max(0, Number(loanAprInp.value)||0);
    const extra = Math.max(0, Number(extraInp.value)||0);
    const amort = amortize(loanPrincipal, apr, term, extra);
    const upfrontFee = state.rollFees ? 0 : feeAmount;
    const loanTotalCost = amort.totalPaid + upfrontFee; // interest+principal+upfront fees
    const loanInterestAndFees = (amort.totalPaid - loanPrincipal) + feeAmount; // interest plus all fees

    // for "interest saved" compare to minimums baseline (most common user expectation)
    const baselineInterest = minOnly.totalInterest;
    const interestSavedVsMin = baselineInterest - loanInterestAndFees;
    const monthsSavedVsMin = minOnly.months - amort.months;
    const paymentDiff = totalMin - amort.monthly - extra;

    clearError();
    resGrid.textContent=''; resMsg.textContent=''; tableWrap.textContent='';

    resGrid.appendChild(statCard('Total debt', fmtMoney(totalDebt,state.currency), 'var(--text,#111827)'));
    resGrid.appendChild(statCard('Weighted APR', weightedApr.toFixed(2)+'%', 'var(--text,#111827)'));
    resGrid.appendChild(statCard('Current minimums (total)', fmtMoney(totalMin,state.currency) + '/mo', 'var(--text,#111827)'));
    resGrid.appendChild(statCard('Consolidation payment', fmtMoney(amort.monthly + extra,state.currency) + '/mo', '#2563eb'));
    resGrid.appendChild(statCard('Payoff time (new loan)', fmtMonths(amort.months), '#2563eb'));
    resGrid.appendChild(statCard('Interest + fees (new loan)', fmtMoney(loanInterestAndFees,state.currency), loanInterestAndFees <= baselineInterest ? '#16a34a' : '#dc2626'));

    const lines = [];
    lines.push('Current debts: ' + debts.length + ' | Total: ' + fmtMoney(totalDebt,state.currency) + ' | Weighted APR: ' + weightedApr.toFixed(2) + '% | Total minimums: ' + fmtMoney(totalMin,state.currency) + '/mo.');
    lines.push('Consolidation loan: ' + fmtMoney(loanPrincipal,state.currency) + ' principal' + (state.rollFees && feeAmount>0 ? ' (includes ' + fmtMoney(feeAmount,state.currency) + ' fees rolled in)' : '') + ' at ' + apr.toFixed(2) + '% for ' + term + ' months. Monthly: ' + fmtMoney(amort.monthly,state.currency) + (extra>0 ? ' + ' + fmtMoney(extra,state.currency) + ' extra = ' + fmtMoney(amort.monthly+extra,state.currency) : '') + '.');
    if (!state.rollFees && feeAmount>0) lines.push('Upfront fees (paid now, not rolled in): ' + fmtMoney(feeAmount,state.currency) + '.');
    lines.push('New loan payoff: ' + fmtMonths(amort.months) + ' (debt-free around ' + monthYearFromNow(amort.months) + '). Total interest: ' + fmtMoney(amort.totalPaid - loanPrincipal,state.currency) + '.');
    if (monthsSavedVsMin > 0) lines.push('Time saved vs paying minimums: ' + fmtMonths(monthsSavedVsMin) + '.');
    else if (monthsSavedVsMin < 0) lines.push('This loan takes ' + fmtMonths(Math.abs(monthsSavedVsMin)) + ' longer than the minimums-only payoff (but may lower monthly payment).');
    else lines.push('Payoff time is about the same as minimums-only.');
    if (interestSavedVsMin > 0) lines.push('Interest/fees saved vs minimums: ' + fmtMoney(interestSavedVsMin,state.currency) + '.');
    else if (interestSavedVsMin < 0) lines.push('This option costs ' + fmtMoney(Math.abs(interestSavedVsMin),state.currency) + ' more in interest/fees than minimums-only (often due to fees or longer term).');
    lines.push('Monthly cash-flow change vs current minimums: ' + (paymentDiff >= 0 ? 'pay ' + fmtMoney(paymentDiff,state.currency) + ' less/month' : 'pay ' + fmtMoney(Math.abs(paymentDiff),state.currency) + ' more/month') + '.');
    if (minOnly.infeasible || avalanche.infeasible || snowball.infeasible) lines.push('Warning: One or more minimum payments may not cover monthly interest (negative amortization). Increase minimums or APR is too high for that payment.');
    if (extra > 0) lines.push('Extra payment simulator: adding ' + fmtMoney(extra,state.currency) + '/month saves ' + fmtMoney((amortize(loanPrincipal, apr, term, 0).totalInterest) - amort.totalInterest,state.currency) + ' interest and pays off ' + fmtMonths(amortize(loanPrincipal, apr, term, 0).months - amort.months) + ' sooner.');

    resMsg.textContent = '';
    lines.forEach(line=>{ const p=document.createElement('div'); p.style.cssText='margin-bottom:6px;'; p.textContent=line; resMsg.appendChild(p); });

    // table
    const rows = [
      { name:'Current (minimums only)', months:minOnly.months, interest:minOnly.totalInterest, total:minOnly.totalPaid, monthly:totalMin, note:'No rollover; can be slow' },
      { name:'Avalanche (highest APR first)', months:avalanche.months, interest:avalanche.totalInterest, total:avalanche.totalPaid, monthly:totalMin, note:'Uses same total monthly budget with rollover' },
      { name:'Snowball (smallest balance first)', months:snowball.months, interest:snowball.totalInterest, total:snowball.totalPaid, monthly:totalMin, note:'Uses same total monthly budget with rollover' },
      { name:'Consolidation loan' + (extra>0?' + extra':''), months:amort.months, interest:loanInterestAndFees, total:loanTotalCost, monthly:amort.monthly+extra, note: (state.rollFees?'Fees rolled in':'Fees paid upfront') }
    ];
    const table = document.createElement('table');
    table.style.cssText='width:100%;border-collapse:collapse;font-size:0.82rem;min-width:680px;';
    const thead=document.createElement('thead'); const hr=document.createElement('tr');
    ['Strategy','Monthly','Payoff time','Debt-free by','Total interest/fees','Total paid','Notes'].forEach(h=>{ const th=document.createElement('th'); th.textContent=h; th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-weight:700;white-space:nowrap;'; hr.appendChild(th); });
    thead.appendChild(hr); table.appendChild(thead);
    const tbody=document.createElement('tbody');
    rows.forEach(r=>{
      const tr=document.createElement('tr');
      const vals=[r.name, fmtMoney(r.monthly,state.currency), fmtMonths(r.months), monthYearFromNow(r.months), fmtMoney(r.interest,state.currency), fmtMoney(r.total,state.currency), r.note];
      vals.forEach((v,i)=>{ const td=document.createElement('td'); td.textContent=v; td.style.cssText='padding:8px;border-bottom:1px solid var(--border,#eee);color:var(--text);vertical-align:top;'+(i===0?'font-weight:600;':''); tr.appendChild(td); });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody); tableWrap.appendChild(table);

    lastAmortRows = amort.rows;
    if (amortVisible) renderAmort(lastAmortRows, state.currency);

    lastSummary = [
      'Debt Consolidation Calculator — Tools Maya',
      'Total debt: ' + fmtMoney(totalDebt,state.currency),
      'Weighted APR: ' + weightedApr.toFixed(2)+'%',
      'Total minimums: ' + fmtMoney(totalMin,state.currency) + '/mo',
      'Minimums-only payoff: ' + fmtMonths(minOnly.months) + ' | Interest: ' + fmtMoney(minOnly.totalInterest,state.currency),
      'Avalanche payoff: ' + fmtMonths(avalanche.months) + ' | Interest: ' + fmtMoney(avalanche.totalInterest,state.currency),
      'Snowball payoff: ' + fmtMonths(snowball.months) + ' | Interest: ' + fmtMoney(snowball.totalInterest,state.currency),
      'Consolidation loan: ' + fmtMoney(loanPrincipal,state.currency) + ' @ ' + apr.toFixed(2)+'% for ' + term + ' months',
      'Loan payment: ' + fmtMoney(amort.monthly + extra,state.currency) + '/mo' + (extra>0?' (includes extra '+fmtMoney(extra,state.currency)+')':''),
      'Loan payoff: ' + fmtMonths(amort.months) + ' (' + monthYearFromNow(amort.months) + ')',
      'Loan interest+fees: ' + fmtMoney(loanInterestAndFees,state.currency),
      'Saved vs minimums: ' + fmtMoney(interestSavedVsMin,state.currency) + ' | Time diff: ' + fmtMonths(Math.abs(monthsSavedVsMin)) + (monthsSavedVsMin>=0?' sooner':' longer')
    ].join('\n');
  }

  function runWithProgress(fn) {
    progWrap.style.display='block'; progFill.style.width='0%'; progText.textContent='0%';
    calcBtn.disabled=true;
    let p=0;
    const timer=setInterval(()=>{ p=Math.min(90,p+18); progFill.style.width=p+'%'; progText.textContent=p+'%'; }, 40);
    setTimeout(()=>{
      clearInterval(timer); progFill.style.width='100%'; progText.textContent='100%';
      try { fn(); } finally { setTimeout(()=>{ progWrap.style.display='none'; calcBtn.disabled=false; }, 250); }
    }, 200);
  }

  calcBtn.addEventListener('click', ()=> runWithProgress(calculate));
  resetBtn.addEventListener('click', ()=>{
    state.currency='USD'; state.debts=[
      { name: 'Credit Card A', balance: 5000, apr: 24.99, min: 150 },
      { name: 'Credit Card B', balance: 3000, apr: 19.99, min: 90 },
      { name: 'Personal Loan', balance: 4000, apr: 12.5, min: 120 }
    ]; state.loanApr=9.99; state.loanTerm=48; state.loanFeePct=3; state.loanFeeFixed=0; state.rollFees=true; state.extraMonthly=0;
    currSel.value='USD'; loanAprInp.value='9.99'; loanTermInp.value='48'; feePctInp.value='3'; feeFixedInp.value='0'; rollChk.checked=true; extraInp.value='0';
    renderDebtList(); clearError(); resGrid.textContent=''; resMsg.textContent='Reset to defaults.'; tableWrap.textContent=''; amortWrap.textContent=''; amortWrap.style.display='none'; amortVisible=false; amortToggle.textContent='Show full schedule';
    lastSummary=''; lastAmortRows=[]; persist();
  });
  copyBtn.addEventListener('click', async ()=>{
    if (!lastSummary) { runWithProgress(calculate); }
    if (!lastSummary) return;
    try {
      await navigator.clipboard.writeText(lastSummary);
      setError('Summary copied to clipboard.');
      err.style.color = '#16a34a';
      setTimeout(()=>{ clearError(); }, 1500);
    } catch(e) {
      setError('Could not copy automatically. Please copy manually.');
    }
  });

  [loanAprInp, loanTermInp, feePctInp, feeFixedInp, extraInp, rollChk].forEach(el=>{
    el.addEventListener('change', persist);
    el.addEventListener('input', ()=>{});
  });

  // initial
  renderDebtList();
  calculate();
}
