/*
 * Personal Loan Calculator — 100% client-side.
 * Monthly payment, total interest, payoff date, DTI check, origination fee/true APR,
 * extra-payment savings, and side-by-side loan offer comparison.
 * No uploads, no sign-up — everything runs locally in your browser.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const cardStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';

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
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: CUR, maximumFractionDigits: 2 }).format(Number(n) || 0);
  } catch { return CUR + ' ' + (Number(n) || 0).toFixed(2); }
}

function pct(n) {
  return (Number(n) || 0).toFixed(2) + '%';
}

function monthsToDate(monthsFromNow) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + Math.max(0, Math.ceil(monthsFromNow)));
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function monthlyPayment(principal, apr, months) {
  const p = Math.max(0, principal);
  const n = Math.max(1, Math.round(months));
  const r = Math.max(0, apr) / 100 / 12;
  if (p === 0) return 0;
  if (r === 0) return p / n;
  const f = Math.pow(1 + r, n);
  return p * (r * f) / (f - 1);
}

function amortize(principal, apr, months, extraMonthly) {
  let balance = Math.max(0, principal);
  const r = Math.max(0, apr) / 100 / 12;
  const base = monthlyPayment(balance, apr, months);
  let totalInterest = 0;
  let totalPaid = 0;
  let m = 0;
  const rows = [];
  const maxMonths = Math.max(1, Math.round(months)) + 600;
  while (balance > 0.01 && m < maxMonths) {
    m++;
    const interest = balance * r;
    let principalPart = base - interest;
    if (r === 0) principalPart = base;
    let payment = base;
    let extra = Math.max(0, extraMonthly);
    if (principalPart + extra > balance) {
      extra = Math.max(0, balance - principalPart);
      payment = interest + principalPart;
    }
    if (payment + extra > balance + interest) {
      payment = balance + interest - extra;
    }
    const payThis = Math.min(balance + interest, payment + extra);
    const principalPaid = Math.max(0, payThis - interest);
    balance = Math.max(0, balance - principalPaid);
    totalInterest += interest;
    totalPaid += payThis;
    if (m <= 12 || m % 12 === 0 || balance <= 0.01) {
      rows.push({ m, payThis, interest, principalPaid, extra, balance });
    }
  }
  return { base, totalInterest, totalPaid, monthsActual: m, balance, rows };
}

function effectiveApr(principal, apr, months, originationFee) {
  // Approx APR including upfront origination fee (fee deducted from proceeds / added to cost).
  const netProceeds = Math.max(1, principal - originationFee);
  const pay = monthlyPayment(principal, apr, months);
  // Solve for rate using binary search.
  let lo = 0, hi = 200; // percent annual
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const r = mid / 100 / 12;
    let pv = 0;
    if (r === 0) pv = pay * months;
    else pv = pay * (1 - Math.pow(1 + r, -months)) / r;
    if (pv > netProceeds) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

export function mount(container) {
  container.textContent = '';

  const root = document.createElement('div');

  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  intro.innerHTML = '<div style="font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;">Personal Loan Calculator</div>' +
    '<div style="font-size:0.85rem;color:var(--muted);line-height:1.6;">Estimate monthly payment, total interest, payoff date, debt-to-income (DTI), origination fee impact, and compare loan offers side by side. 100% client-side — no sign-up, no data upload.</div>';
  root.appendChild(intro);

  // Currency selector
  const curWrap = document.createElement('div');
  curWrap.style.cssText = 'display:flex;gap:8px;align-items:center;margin-bottom:10px;';
  const curLab = document.createElement('label');
  curLab.style.cssText = 'font-size:0.82rem;color:var(--muted);white-space:nowrap;';
  curLab.textContent = 'Currency';
  const curSel = document.createElement('select');
  curSel.id = 'pl-currency';
  curSel.style.cssText = inputStyle;
  CURRENCIES.forEach(([code, name]) => {
    const o = document.createElement('option');
    o.value = code; o.textContent = `${code} — ${name}`;
    curSel.appendChild(o);
  });
  curSel.value = 'USD';
  curWrap.appendChild(curLab); curWrap.appendChild(curSel);
  root.appendChild(curWrap);

  const form = document.createElement('div');
  form.style.cssText = cardStyle;
  form.innerHTML = '<div style="font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;">Loan details</div>';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;';

  function field(label, id, value, type='number', step='any', min='0') {
    const wrap = document.createElement('div');
    const lab = document.createElement('label');
    lab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;';
    lab.textContent = label;
    lab.htmlFor = id;
    const inp = document.createElement('input');
    inp.id = id; inp.type = type; inp.value = value; inp.step = step; inp.min = min;
    inp.style.cssText = inputStyle;
    wrap.appendChild(lab); wrap.appendChild(inp);
    grid.appendChild(wrap);
    return inp;
  }

  const amount = field('Loan amount', 'pl-amount', '15000', 'number', '100', '0');
  const apr = field('APR (%)', 'pl-apr', '9.5', 'number', '0.01', '0');
  const term = field('Term (months)', 'pl-term', '60', 'number', '1', '1');
  const fee = field('Origination fee', 'pl-fee', '0', 'number', '1', '0');
  const extra = field('Extra monthly payment', 'pl-extra', '0', 'number', '10', '0');
  const income = field('Gross monthly income', 'pl-income', '5000', 'number', '100', '0');
  const debts = field('Other monthly debts', 'pl-debts', '800', 'number', '10', '0');
  form.appendChild(grid);

  // Compare offer
  const cmpTitle = document.createElement('div');
  cmpTitle.style.cssText = 'font-size:0.95rem;font-weight:700;color:var(--text);margin:14px 0 8px;';
  cmpTitle.textContent = 'Compare another offer (optional)';
  form.appendChild(cmpTitle);
  const grid2 = document.createElement('div');
  grid2.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;';
  function field2(label, id, value) {
    const wrap = document.createElement('div');
    const lab = document.createElement('label');
    lab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;';
    lab.textContent = label; lab.htmlFor = id;
    const inp = document.createElement('input');
    inp.id = id; inp.type = 'number'; inp.value = value; inp.step = 'any'; inp.min = '0';
    inp.style.cssText = inputStyle;
    wrap.appendChild(lab); wrap.appendChild(inp); grid2.appendChild(wrap); return inp;
  }
  const amount2 = field2('Offer B amount', 'pl2-amount', '15000');
  const apr2 = field2('Offer B APR (%)', 'pl2-apr', '11.0');
  const term2 = field2('Offer B term (months)', 'pl2-term', '48');
  const fee2 = field2('Offer B origination fee', 'pl2-fee', '300');
  form.appendChild(grid2);

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;';
  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.style.cssText = 'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#6366f1);background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;';
  calcBtn.textContent = 'Calculate';
  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.style.cssText = 'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;';
  resetBtn.textContent = 'Reset';
  actions.appendChild(calcBtn); actions.appendChild(resetBtn);
  form.appendChild(actions);
  root.appendChild(form);

  const results = document.createElement('div');
  results.style.cssText = cardStyle;
  root.appendChild(results);

  const chartWrap = document.createElement('div');
  chartWrap.style.cssText = cardStyle + 'margin-top:0;';
  root.appendChild(chartWrap);

  const compare = document.createElement('div');
  compare.style.cssText = cardStyle;
  root.appendChild(compare);

  const schedule = document.createElement('div');
  schedule.style.cssText = cardStyle;
  root.appendChild(schedule);

  container.appendChild(root);

  function render() {
    const P = Math.max(0, Number(amount.value) || 0);
    const A = Math.max(0, Number(apr.value) || 0);
    const N = Math.max(1, Math.round(Number(term.value) || 1));
    const F = Math.max(0, Number(fee.value) || 0);
    const E = Math.max(0, Number(extra.value) || 0);
    const inc = Math.max(0, Number(income.value) || 0);
    const debt = Math.max(0, Number(debts.value) || 0);

    const base = monthlyPayment(P, A, N);
    const noExtra = amortize(P, A, N, 0);
    const withExtra = amortize(P, A, N, E);
    const netProceeds = Math.max(0, P - F);
    const trueApr = effectiveApr(P, A, N, F);
    const dti = inc > 0 ? ((debt + base) / inc) * 100 : 0;
    const dtiLevel = dti === 0 ? 'Enter income to estimate DTI' : dti < 36 ? 'Healthy (under 36%)' : dti <= 43 ? 'Borderline (36–43%)' : 'High (over 43%)';
    const dtiColor = dti === 0 ? 'var(--muted)' : dti < 36 ? '#10b981' : dti <= 43 ? '#f59e0b' : '#ef4444';

    const stats = [
      ['Monthly payment', money(base)],
      ['Total interest', money(noExtra.totalInterest)],
      ['Total cost (principal + interest + fee)', money(P + noExtra.totalInterest + F)],
      ['Payoff date', monthsToDate(noExtra.monthsActual)],
      ['Net proceeds after fee', money(netProceeds)],
      ['True APR (incl. fee)', pct(trueApr)],
    ];

    results.textContent = '';
    const h = document.createElement('div');
    h.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
    h.textContent = 'Results';
    results.appendChild(h);

    const sgrid = document.createElement('div');
    sgrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;';
    stats.forEach(([label, value]) => {
      const card = document.createElement('div');
      card.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;';
      const l = document.createElement('div'); l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:4px;'; l.textContent=label;
      const v = document.createElement('div'); v.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);'; v.textContent=value;
      card.appendChild(l); card.appendChild(v); sgrid.appendChild(card);
    });
    results.appendChild(sgrid);

    const dtiBox = document.createElement('div');
    dtiBox.style.cssText = 'margin-top:12px;padding:12px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);';
    dtiBox.innerHTML = '';
    const dtiL = document.createElement('div'); dtiL.style.cssText='font-size:0.8rem;color:var(--muted);'; dtiL.textContent='Debt-to-Income (DTI) ratio (including this loan)';
    const dtiV = document.createElement('div'); dtiV.style.cssText=`font-size:1.2rem;font-weight:800;color:${dtiColor};margin-top:4px;`; dtiV.textContent = inc > 0 ? `${pct(dti)} — ${dtiLevel}` : dtiLevel;
    const dtiNote = document.createElement('div'); dtiNote.style.cssText='font-size:0.78rem;color:var(--muted);margin-top:6px;line-height:1.5;'; dtiNote.textContent='Many lenders prefer DTI under 36% (and often below 43%). This is an estimate, not an approval decision.';
    dtiBox.appendChild(dtiL); dtiBox.appendChild(dtiV); dtiBox.appendChild(dtiNote);
    results.appendChild(dtiBox);

    const extraBox = document.createElement('div');
    extraBox.style.cssText = 'margin-top:12px;font-size:0.85rem;color:var(--muted);line-height:1.6;';
    if (E > 0) {
      const savedInterest = Math.max(0, noExtra.totalInterest - withExtra.totalInterest);
      const monthsSaved = Math.max(0, noExtra.monthsActual - withExtra.monthsActual);
      extraBox.textContent = `With ${money(E)}/month extra: payoff in ${withExtra.monthsActual} months (${monthsToDate(withExtra.monthsActual)}), interest ${money(withExtra.totalInterest)}. You save ${money(savedInterest)} interest and ${monthsSaved} months.`;
    } else {
      extraBox.textContent = 'Tip: Add an extra monthly payment to see interest saved and an earlier payoff date.';
    }
    results.appendChild(extraBox);

    // Cost breakdown chart (principal vs interest over time)
    chartWrap.textContent = '';
    const chLabel = document.createElement('div');
    chLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
    chLabel.textContent = 'Cost breakdown — principal vs interest';
    chartWrap.appendChild(chLabel);
    const canvas = document.createElement('canvas');
    canvas.width = 520;
    canvas.height = 260;
    canvas.style.cssText = 'width:100%;max-width:520px;height:auto;display:block;margin:0 auto;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;';
    chartWrap.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const pad = 40;
    const plotW = W - pad * 2;
    const plotH = H - pad * 2 - 24;
    const totalInterest = noExtra.totalInterest;
    const totalPrincipal = P;
    const maxVal = Math.max(totalPrincipal + totalInterest, 1);
    const months = withExtra.monthsActual;
    const years = Math.ceil(months / 12);
    const barW = Math.max(2, Math.floor(plotW / Math.max(years, 1)) - 6);
    ctx.clearRect(0, 0, W, H);
    // Axis labels
    ctx.fillStyle = 'var(--muted)';
    ctx.font = '11px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Year', W / 2, H - 8);
    ctx.textAlign = 'right';
    ctx.fillText(CUR === 'INR' ? '₹' : '$', pad - 8, pad + 10);
    // Draw stacked bars by year
    for (let y = 0; y < years; y++) {
      let yrPrin = 0, yrInt = 0;
      const startM = y * 12 + 1;
      const endM = Math.min((y + 1) * 12, months);
      for (let m = startM; m <= endM; m++) {
        const row = withExtra.rows.find(r => r.m === m);
        if (row) {
          yrPrin += row.principalPaid;
          yrInt += row.interest;
        }
      }
      const x = pad + y * (barW + 6) + barW / 2;
      const prinH = (yrPrin / maxVal) * plotH;
      const intH = (yrInt / maxVal) * plotH;
      const baseY = H - pad - 12;
      // Principal portion (green)
      ctx.fillStyle = '#10b981';
      ctx.fillRect(x - barW / 2, baseY - prinH, barW, prinH);
      // Interest portion (red/orange) stacked on top
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - barW / 2, baseY - prinH - intH, barW, intH);
      // Year label
      ctx.fillStyle = 'var(--muted)';
      ctx.textAlign = 'center';
      ctx.fillText('Y' + (y + 1), x, baseY + 16);
    }
    // Legend
    ctx.textAlign = 'left';
    ctx.fillStyle = '#10b981';
    ctx.fillRect(pad + 10, pad, 14, 14);
    ctx.fillStyle = 'var(--muted)';
    ctx.font = '12px system-ui, -apple-system, sans-serif';
    ctx.fillText('Principal', pad + 28, pad + 12);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(pad + 140, pad, 14, 14);
    ctx.fillStyle = 'var(--muted)';
    ctx.fillText('Interest', pad + 158, pad + 12);

    // Comparison
    compare.textContent = '';
    const ch = document.createElement('div'); ch.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;'; ch.textContent='Loan offer comparison';
    compare.appendChild(ch);
    const Bamt = Math.max(0, Number(amount2.value)||0);
    const Bapr = Math.max(0, Number(apr2.value)||0);
    const Bterm = Math.max(1, Math.round(Number(term2.value)||1));
    const Bfee = Math.max(0, Number(fee2.value)||0);
    const bBase = monthlyPayment(Bamt, Bapr, Bterm);
    const bAm = amortize(Bamt, Bapr, Bterm, 0);
    const bTrue = effectiveApr(Bamt, Bapr, Bterm, Bfee);

    const table = document.createElement('table');
    table.style.cssText = 'width:100%;border-collapse:collapse;font-size:0.84rem;';
    const rows = [
      ['Metric','Offer A (main)','Offer B'],
      ['Monthly payment', money(base), money(bBase)],
      ['APR', pct(A), pct(Bapr)],
      ['Term', N + ' months', Bterm + ' months'],
      ['Origination fee', money(F), money(Bfee)],
      ['True APR (incl. fee)', pct(trueApr), pct(bTrue)],
      ['Total interest', money(noExtra.totalInterest), money(bAm.totalInterest)],
      ['Total cost', money(P + noExtra.totalInterest + F), money(Bamt + bAm.totalInterest + Bfee)],
      ['Payoff date', monthsToDate(noExtra.monthsActual), monthsToDate(bAm.monthsActual)],
    ];
    rows.forEach((r, i) => {
      const tr = document.createElement('tr');
      r.forEach((cell, j) => {
        const td = document.createElement(i===0?'th':'td');
        td.style.cssText = `padding:8px;border-bottom:1px solid var(--border-outer);text-align:${j===0?'left':'right'};color:${i===0?'var(--muted)':'var(--text)'};${i===0?'font-weight:600;':''}`;
        td.textContent = cell;
        tr.appendChild(td);
      });
      table.appendChild(tr);
    });
    const wrap = document.createElement('div'); wrap.style.cssText='overflow-x:auto;'; wrap.appendChild(table); compare.appendChild(wrap);

    const winner = document.createElement('div');
    winner.style.cssText='margin-top:10px;font-size:0.84rem;color:var(--muted);';
    const costA = P + noExtra.totalInterest + F;
    const costB = Bamt + bAm.totalInterest + Bfee;
    winner.textContent = costA === costB ? 'Both offers have the same estimated total cost.' :
      (costA < costB ? `Offer A is cheaper by ${money(costB-costA)} total.` : `Offer B is cheaper by ${money(costA-costB)} total.`);
    compare.appendChild(winner);

    // Schedule
    schedule.textContent = '';
    const sh = document.createElement('div'); sh.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;'; sh.textContent='Amortization snapshot';
    schedule.appendChild(sh);
    const st = document.createElement('table');
    st.style.cssText='width:100%;border-collapse:collapse;font-size:0.82rem;';
    const head = document.createElement('tr');
    ['Month','Payment','Interest','Principal','Extra','Balance'].forEach(t=>{
      const th=document.createElement('th'); th.style.cssText='padding:8px;border-bottom:1px solid var(--border-outer);text-align:right;color:var(--muted);'; th.textContent=t; head.appendChild(th);
    });
    head.firstChild.style.textAlign='left';
    st.appendChild(head);
    withExtra.rows.forEach(row=>{
      const tr=document.createElement('tr');
      const vals=[String(row.m), money(row.payThis), money(row.interest), money(row.principalPaid), money(row.extra), money(row.balance)];
      vals.forEach((v,i)=>{ const td=document.createElement('td'); td.style.cssText=`padding:8px;border-bottom:1px solid var(--border-outer);text-align:${i===0?'left':'right'};color:var(--text);`; td.textContent=v; tr.appendChild(td); });
      st.appendChild(tr);
    });
    const sw=document.createElement('div'); sw.style.cssText='overflow-x:auto;'; sw.appendChild(st); schedule.appendChild(sw);
  }

  calcBtn.addEventListener('click', render);
  resetBtn.addEventListener('click', () => {
    amount.value='15000'; apr.value='9.5'; term.value='60'; fee.value='0'; extra.value='0'; income.value='5000'; debts.value='800';
    amount2.value='15000'; apr2.value='11.0'; term2.value='48'; fee2.value='300';
    render();
  });
  [amount,apr,term,fee,extra,income,debts,amount2,apr2,term2,fee2].forEach(el=>el.addEventListener('input', render));
  curSel.addEventListener('change', () => { CUR = curSel.value; render(); });

  render();
}
