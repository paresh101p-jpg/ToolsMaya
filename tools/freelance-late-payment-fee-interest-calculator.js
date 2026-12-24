const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($) - United States' },
  { code: 'EUR', symbol: '€', label: 'EUR (€) - Eurozone' },
  { code: 'GBP', symbol: '£', label: 'GBP (£) - United Kingdom' },
  { code: 'INR', symbol: '₹', label: 'INR (₹) - India' },
  { code: 'CAD', symbol: 'C$', label: 'CAD (C$) - Canada' },
  { code: 'AUD', symbol: 'A$', label: 'AUD (A$) - Australia' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥) - Japan' },
  { code: 'AED', symbol: 'د.إ ', label: 'AED (د.إ) - UAE' },
  { code: 'SGD', symbol: 'S$', label: 'SGD (S$) - Singapore' },
  { code: 'CHF', symbol: 'CHF ', label: 'CHF - Switzerland' },
  { code: 'CNY', symbol: '¥', label: 'CNY (¥) - China' },
  { code: 'SAR', symbol: '﷼ ', label: 'SAR (﷼) - Saudi Arabia' },
  { code: 'BRL', symbol: 'R$', label: 'BRL (R$) - Brazil' },
  { code: 'MXN', symbol: 'MX$', label: 'MXN (MX$) - Mexico' },
  { code: 'ZAR', symbol: 'R ', label: 'ZAR (R) - South Africa' }
];

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}
function clampNum(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}
function parseDateInput(val) {
  if (!val) return null;
  const d = new Date(val + 'T00:00:00');
  return Number.isNaN(d.getTime()) ? null : d;
}
function daysBetween(a, b) {
  const ms = 24 * 60 * 60 * 1000;
  return Math.round((b.getTime() - a.getTime()) / ms);
}
function fmtDate(d) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' });
}

export function mount(container) {
  container.innerHTML = '';
  const root = el('div', 'max-width:980px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const card = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';
  const btnCss = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.16));background:var(--surface-2,#1b2230);color:var(--text,#f3f4f6);font-size:0.88rem;font-weight:700;cursor:pointer;';
  const primaryBtnCss = 'padding:10px 16px;border-radius:10px;border:1px solid rgba(99,102,241,0.5);background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-size:0.9rem;font-weight:800;cursor:pointer;';

  const header = el('div', card);
  header.append(
    el('div', 'font-size:1.1rem;font-weight:800;margin-bottom:6px;', 'Freelance Late Payment Fee & Interest Calculator'),
    el('p', 'margin:0;color:var(--text-muted,#9aa4b2);font-size:0.88rem;line-height:1.6;', 'Calculate how much a client owes when an invoice is overdue. Add flat late fees, percentage fees, annual interest, and a grace period to see the total due now. Runs 100% in your browser.')
  );

  const progressCard = el('div', card + 'display:grid;gap:8px;');
  const progressTop = el('div', 'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;');
  progressTop.append(el('div', 'font-size:0.86rem;font-weight:700;', 'Calculation Progress'), el('div', 'font-size:0.76rem;color:var(--text-muted,#9aa4b2);', 'Live overdue total'));
  const progressTrack = el('div', 'width:100%;height:12px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:999px;overflow:hidden;');
  const progressFill = el('div', 'height:100%;width:0%;background:linear-gradient(90deg,#22c55e,#6366f1);border-radius:999px;transition:width .25s ease;');
  progressTrack.appendChild(progressFill);
  const progressText = el('div', 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);', '0% — Enter invoice details and click Calculate.');
  progressCard.append(progressTop, progressTrack, progressText);

  const formCard = el('div', card + 'display:grid;gap:14px;');
  formCard.appendChild(el('div', 'font-size:0.96rem;font-weight:700;', 'Invoice & late-fee details'));
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;');
  function mkField(lbl, control, hint) {
    const wrap = el('div');
    wrap.appendChild(el('label', labelCss, lbl));
    wrap.appendChild(control);
    if (hint) wrap.appendChild(el('div', 'margin-top:4px;font-size:0.72rem;color:var(--text-muted,#9aa4b2);line-height:1.4;', hint));
    return wrap;
  }
  function mkInput(type, value, min, max, step) {
    const i = el('input', inputCss); i.type = type;
    if (value !== undefined) i.value = String(value);
    if (min !== undefined) i.min = String(min);
    if (max !== undefined) i.max = String(max);
    if (step !== undefined) i.step = String(step);
    return i;
  }
  const curSel = el('select', inputCss);
  CURRENCIES.forEach((c)=>{ const o=el('option','',c.label); o.value=c.code; curSel.appendChild(o); }); curSel.value='USD';
  const invoiceAmount = mkInput('number', 1500, 0, 100000000, '0.01');
  const dueDate = mkInput('date', '', undefined, undefined, undefined);
  const paymentDate = mkInput('date', '', undefined, undefined, undefined);
  // default dates: due 20 days ago, payment today
  const today = new Date();
  const dueDefault = new Date(today.getTime() - 20*24*60*60*1000);
  dueDate.value = dueDefault.toISOString().slice(0,10);
  paymentDate.value = today.toISOString().slice(0,10);
  const graceDays = mkInput('number', 0, 0, 365, '1');
  const flatFee = mkInput('number', 25, 0, 100000000, '0.01');
  const percentFee = mkInput('number', 2, 0, 100, '0.1');
  const annualInterest = mkInput('number', 12, 0, 200, '0.1');
  const feeCap = mkInput('number', 0, 0, 100000000, '0.01');
  const interestType = el('select', inputCss);
  [{v:'simple',t:'Simple interest (daily, no compounding)'},{v:'monthly',t:'Monthly compounding'}].forEach(x=>{const o=el('option','',x.t);o.value=x.v;interestType.appendChild(o);});

  grid.append(
    mkField('Currency', curSel, 'Choose your invoice currency.'),
    mkField('Invoice amount', invoiceAmount, 'Original unpaid invoice amount.'),
    mkField('Invoice due date', dueDate, 'The date payment was due.'),
    mkField('Payment / calculation date', paymentDate, 'Date paid or today\'s date.'),
    mkField('Grace period (days)', graceDays, 'Days after due date before fees/interest apply.'),
    mkField('Flat late fee', flatFee, 'One-time fixed late fee (0 if none).'),
    mkField('Late fee (%)', percentFee, 'Percentage fee on invoice amount (0 if none).'),
    mkField('Annual interest rate (%)', annualInterest, 'Annual interest on overdue amount (0 if none).'),
    mkField('Interest type', interestType, 'Simple daily or monthly compounding.'),
    mkField('Maximum fee/interest cap (optional)', feeCap, '0 means no cap. Caps total extra charges.')
  );
  formCard.appendChild(grid);

  const actions = el('div', 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn = el('button', primaryBtnCss, 'Calculate'); calcBtn.type='button';
  const resetBtn = el('button', btnCss, 'Reset'); resetBtn.type='button';
  const copyBtn = el('button', btnCss, 'Copy Summary'); copyBtn.type='button';
  const csvBtn = el('button', btnCss, 'Download CSV'); csvBtn.type='button';
  const statusMsg = el('div', 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;flex:1 1 220px;', '');
  actions.append(calcBtn, resetBtn, copyBtn, csvBtn, statusMsg);
  formCard.appendChild(actions);

  const resultsCard = el('div', card + 'display:grid;gap:12px;');
  resultsCard.appendChild(el('div', 'font-size:0.96rem;font-weight:700;', 'Overdue payment breakdown'));
  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;');
  function mkKpi(label){ const box=el('div','padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));min-width:0;'); const t=el('div','font-size:0.74rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;line-height:1.35;',label); const v=el('div','font-size:1.2rem;font-weight:800;word-break:break-word;','—'); box.append(t,v); return {box,v}; }
  const kDays = mkKpi('Days overdue (after grace)');
  const kFlat = mkKpi('Flat late fee');
  const kPct = mkKpi('Percentage late fee');
  const kInterest = mkKpi('Interest');
  const kExtra = mkKpi('Total extra charges');
  const kTotal = mkKpi('Total due now');
  kpiGrid.append(kDays.box,kFlat.box,kPct.box,kInterest.box,kExtra.box,kTotal.box);
  resultsCard.appendChild(kpiGrid);
  const verdict = el('div','padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;line-height:1.6;','Enter invoice details to calculate the overdue total.');
  resultsCard.appendChild(verdict);

  const tableCard = el('div', card + 'display:grid;gap:10px;');
  tableCard.appendChild(el('div','font-size:0.96rem;font-weight:700;','Breakdown'));
  const tableWrap = el('div','width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;');
  const table = el('table','width:100%;min-width:420px;border-collapse:collapse;font-size:0.86rem;');
  const thead = el('thead'); const hr = el('tr');
  ['Item','Amount','Notes'].forEach(h=>hr.appendChild(el('th','text-align:left;padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.14));color:var(--text-muted,#9aa4b2);font-weight:700;white-space:nowrap;',h)));
  thead.appendChild(hr); const tbody = el('tbody'); table.append(thead,tbody); tableWrap.appendChild(table);
  tableCard.append(tableWrap);
  root.append(header, progressCard, formCard, resultsCard, tableCard);
  container.appendChild(root);

  function money(n){ const cur=CURRENCIES.find(c=>c.code===curSel.value)||CURRENCIES[0]; const abs=Math.abs(Number(n)||0); const digits=cur.code==='JPY'?0:2; const formatted=abs.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits}); const sign=(Number(n)||0)<0?'-':''; return sign+cur.symbol+formatted; }
  function setProgress(pct,msg){ const p=Math.max(0,Math.min(100,Math.round(pct))); progressFill.style.width=p+'%'; progressText.textContent=p+'% — '+msg; }
  function animateProgressTo(target,msg,doneMsg,cb){ const t0=performance.now(); function step(now){ const t=Math.min(1,(now-t0)/500); const eased=1-Math.pow(1-t,3); setProgress(target*eased,msg); if(t<1) requestAnimationFrame(step); else { setProgress(target,doneMsg||msg); if(cb) cb(); } } requestAnimationFrame(step); }

  function readValues(){
    return {
      invoiceAmount: clampNum(invoiceAmount.value,0,100000000),
      due: parseDateInput(dueDate.value),
      pay: parseDateInput(paymentDate.value),
      grace: Math.max(0, Math.round(clampNum(graceDays.value,0,3650))),
      flat: clampNum(flatFee.value,0,100000000),
      pct: clampNum(percentFee.value,0,100),
      annual: clampNum(annualInterest.value,0,500),
      cap: clampNum(feeCap.value,0,100000000),
      interestType: interestType.value
    };
  }
  function compute(v){
    let rawOverdue = 0;
    if (v.due && v.pay) rawOverdue = daysBetween(v.due, v.pay);
    const overdueDays = Math.max(0, rawOverdue - v.grace);
    const flatFeeAmt = overdueDays > 0 ? v.flat : 0;
    const pctFeeAmt = overdueDays > 0 ? (v.invoiceAmount * (v.pct/100)) : 0;
    let interestAmt = 0;
    if (overdueDays > 0 && v.annual > 0 && v.invoiceAmount > 0) {
      if (v.interestType === 'monthly') {
        const months = overdueDays / 30.4375;
        interestAmt = v.invoiceAmount * (Math.pow(1 + (v.annual/100)/12, months) - 1);
      } else {
        interestAmt = v.invoiceAmount * (v.annual/100) * (overdueDays / 365);
      }
    }
    let extra = flatFeeAmt + pctFeeAmt + interestAmt;
    let capped = false;
    if (v.cap > 0 && extra > v.cap) { extra = v.cap; capped = true; }
    const total = v.invoiceAmount + extra;
    const effectiveExtraPct = v.invoiceAmount > 0 ? (extra / v.invoiceAmount) * 100 : 0;
    return { rawOverdue, overdueDays, flatFeeAmt, pctFeeAmt, interestAmt, extra, total, capped, effectiveExtraPct };
  }
  function render(){
    const v = readValues();
    const r = compute(v);
    kDays.v.textContent = r.overdueDays.toLocaleString('en-US') + ' days';
    kDays.v.style.color = r.overdueDays > 0 ? '#f59e0b' : '#22c55e';
    kFlat.v.textContent = money(r.flatFeeAmt);
    kPct.v.textContent = money(r.pctFeeAmt);
    kInterest.v.textContent = money(r.interestAmt);
    kExtra.v.textContent = money(r.extra);
    kExtra.v.style.color = r.extra > 0 ? '#ef4444' : '#22c55e';
    kTotal.v.textContent = money(r.total);
    kTotal.v.style.color = '#60a5fa';

    const parts = [];
    if (!v.due || !v.pay) parts.push('Please select both due date and payment/calculation date.');
    else if (r.rawOverdue <= 0) parts.push('✅ This invoice is not overdue on the selected payment date.');
    else if (r.overdueDays <= 0) parts.push('✅ The invoice is past due by ' + r.rawOverdue + ' day(s), but it is still within the grace period (' + v.grace + ' day(s)). No extra charges applied.');
    else parts.push('⚠️ The invoice is ' + r.overdueDays + ' day(s) overdue after a ' + v.grace + '-day grace period. Total extra charges are ' + money(r.extra) + ' (' + r.effectiveExtraPct.toFixed(2) + '% of invoice).');
    if (r.capped) parts.push('A cap was applied: total extra charges were limited to ' + money(v.cap) + '.');
    if (v.due && v.pay && r.overdueDays > 0) parts.push('Total due now is ' + money(r.total) + ' (original ' + money(v.invoiceAmount) + ' + extra ' + money(r.extra) + ').');
    verdict.textContent = parts.join(' ');
    verdict.style.background = r.overdueDays > 0 ? 'rgba(239,68,68,0.10)' : 'rgba(34,197,94,0.10)';
    verdict.style.border = r.overdueDays > 0 ? '1px solid rgba(239,68,68,0.35)' : '1px solid rgba(34,197,94,0.35)';

    tbody.textContent = '';
    const rows = [
      ['Original invoice amount', money(v.invoiceAmount), 'Base amount'],
      ['Days past due (raw)', String(Math.max(0,r.rawOverdue)) + ' days', 'Payment date minus due date'],
      ['Grace period', v.grace + ' days', 'No charges during grace period'],
      ['Chargeable overdue days', r.overdueDays + ' days', 'After grace period'],
      ['Flat late fee', money(r.flatFeeAmt), r.overdueDays>0 && v.flat>0 ? 'Applied once' : 'Not applied'],
      ['Percentage late fee', money(r.pctFeeAmt), r.overdueDays>0 && v.pct>0 ? v.pct.toFixed(2)+'% of invoice' : 'Not applied'],
      ['Interest', money(r.interestAmt), r.overdueDays>0 && v.annual>0 ? v.annual.toFixed(2)+'% annual ('+(v.interestType==='monthly'?'monthly compounding':'simple daily')+')' : 'Not applied'],
      ['Total extra charges', money(r.extra), r.capped ? 'Capped at '+money(v.cap) : 'Sum of fee + interest'],
      ['Total due now', money(r.total), 'Invoice + extra charges']
    ];
    rows.forEach((row)=>{
      const tr = el('tr');
      row.forEach((txt, idx)=>{
        const td = el('td','padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));'+(idx===2?'color:var(--text-muted,#9aa4b2);':'white-space:nowrap;')+(row[0]==='Total due now'&&idx===1?'font-weight:800;color:#60a5fa;':'' )+(row[0]==='Total extra charges'&&idx===1?'font-weight:700;color:#ef4444;':''));
        td.textContent = txt; tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    return {v,r};
  }

  function buildSummary(result){
    const {v,r}=result; const cur=(CURRENCIES.find(c=>c.code===curSel.value)||CURRENCIES[0]).code;
    return [
      'Freelance Late Payment Fee & Interest Calculator — ToolsMaya',
      'Currency: '+cur,
      'Invoice amount: '+money(v.invoiceAmount),
      'Due date: '+(v.due?fmtDate(v.due):'—'),
      'Payment/calculation date: '+(v.pay?fmtDate(v.pay):'—'),
      'Grace period: '+v.grace+' days',
      'Flat late fee: '+money(v.flat),
      'Late fee %: '+v.pct.toFixed(2)+'%',
      'Annual interest: '+v.annual.toFixed(2)+'% ('+v.interestType+')',
      'Cap: '+(v.cap>0?money(v.cap):'None'),
      '--- Result ---',
      'Days overdue (after grace): '+r.overdueDays,
      'Flat fee: '+money(r.flatFeeAmt),
      'Percentage fee: '+money(r.pctFeeAmt),
      'Interest: '+money(r.interestAmt),
      'Total extra charges: '+money(r.extra),
      'Total due now: '+money(r.total),
      'https://toolsmaya.com/?tool=freelance-late-payment-fee-interest-calculator'
    ].join('\n');
  }
  function downloadCsv(result){
    const {v,r}=result; const cur=(CURRENCIES.find(c=>c.code===curSel.value)||CURRENCIES[0]).code;
    const rows=[['Metric','Value'],['Currency',cur],['Invoice amount',v.invoiceAmount],['Due date',v.due?fmtDate(v.due):''],['Payment date',v.pay?fmtDate(v.pay):''],['Grace days',v.grace],['Flat late fee',v.flat],['Late fee percent',v.pct],['Annual interest percent',v.annual],['Interest type',v.interestType],['Cap',v.cap],['Raw overdue days',Math.max(0,r.rawOverdue)],['Chargeable overdue days',r.overdueDays],['Flat fee amount',r.flatFeeAmt.toFixed(2)],['Percent fee amount',r.pctFeeAmt.toFixed(2)],['Interest amount',r.interestAmt.toFixed(2)],['Total extra charges',r.extra.toFixed(2)],['Total due now',r.total.toFixed(2)]];
    const csv=rows.map(rw=>rw.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='freelance-late-payment-fee-interest-calculator.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  }

  let lastResult=null;
  function doCalculate(withAnimation){ const run=()=>{ lastResult=render(); setProgress(100,'Calculation complete. Overdue total is ready.'); statusMsg.textContent='Calculated successfully.'; statusMsg.style.color='#22c55e'; }; if(withAnimation){ statusMsg.textContent='Calculating...'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; animateProgressTo(100,'Calculating late fees and interest...','Calculation complete. Overdue total is ready.',run);} else { run(); } }

  calcBtn.addEventListener('click', ()=>doCalculate(true));
  resetBtn.addEventListener('click', ()=>{ curSel.value='USD'; invoiceAmount.value='1500'; const t=new Date(); const d=new Date(t.getTime()-20*24*60*60*1000); dueDate.value=d.toISOString().slice(0,10); paymentDate.value=t.toISOString().slice(0,10); graceDays.value='0'; flatFee.value='25'; percentFee.value='2'; annualInterest.value='12'; interestType.value='simple'; feeCap.value='0'; statusMsg.textContent='Inputs reset to defaults.'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; doCalculate(true); });
  copyBtn.addEventListener('click', async ()=>{ if(!lastResult) lastResult=render(); const text=buildSummary(lastResult); try{ await navigator.clipboard.writeText(text); statusMsg.textContent='Summary copied to clipboard.'; statusMsg.style.color='#22c55e'; } catch(e){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); statusMsg.textContent='Summary copied to clipboard.'; statusMsg.style.color='#22c55e'; } });
  csvBtn.addEventListener('click', ()=>{ if(!lastResult) lastResult=render(); statusMsg.textContent='Preparing CSV...'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; animateProgressTo(100,'Generating CSV export...','CSV ready. Download started.', ()=>{ downloadCsv(lastResult); statusMsg.textContent='CSV downloaded.'; statusMsg.style.color='#22c55e'; }); });

  const inputs=[curSel,invoiceAmount,dueDate,paymentDate,graceDays,flatFee,percentFee,annualInterest,interestType,feeCap];
  inputs.forEach(inp=>{ inp.addEventListener('input', ()=>{ const filled=[invoiceAmount,dueDate,paymentDate].filter(x=>String(x.value).trim()!=='').length; const pct=Math.min(99,Math.round((filled/3)*100)); setProgress(pct, pct>=99?'Ready to calculate. Click Calculate for full breakdown.':'Filling inputs ('+pct+'% ready).'); lastResult=render(); statusMsg.textContent='Live preview updated.'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; }); inp.addEventListener('change', ()=>{ lastResult=render(); }); });

  setProgress(10,'Loading default example...'); lastResult=render(); setProgress(100,'Ready. Default example loaded — adjust numbers and calculate.'); statusMsg.textContent='Default example loaded.'; statusMsg.style.color='var(--text-muted,#9aa4b2)';
}
