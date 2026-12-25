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
  { code: 'SAR', symbol: '﷼ ', label: 'SAR (﷼) - Saudi Arabia' }
];
function el(tag,css,text){const n=document.createElement(tag); if(css) n.style.cssText=css; if(text!==undefined&&text!==null) n.textContent=text; return n;}
function clampNum(v,min,max){const n=Number(v); if(!Number.isFinite(n)) return min; return Math.min(max,Math.max(min,n));}

export function mount(container){
  container.innerHTML='';
  const root=el('div','max-width:980px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss='display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss='width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const btnCss='padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.16));background:var(--surface-2,#1b2230);color:var(--text,#f3f4f6);font-size:0.88rem;font-weight:700;cursor:pointer;';
  const primaryBtnCss='padding:10px 16px;border-radius:10px;border:1px solid rgba(99,102,241,0.5);background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-size:0.9rem;font-weight:800;cursor:pointer;';

  root.appendChild((()=>{const h=el('div',card); h.append(el('div','font-size:1.1rem;font-weight:800;margin-bottom:6px;','Home Affordability Calculator'), el('p','margin:0;color:var(--text-muted,#9aa4b2);font-size:0.88rem;line-height:1.6;','Estimate how much house you can afford based on income, debts, down payment, interest rate, and loan term. See max home price, monthly payment, and DTI. 100% client-side.')); return h;})());

  const progressCard=el('div',card+'display:grid;gap:8px;'); const pTop=el('div','display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;'); pTop.append(el('div','font-size:0.86rem;font-weight:700;','Calculation Progress'), el('div','font-size:0.76rem;color:var(--text-muted,#9aa4b2);','Live affordability estimate')); const pTrack=el('div','width:100%;height:12px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:999px;overflow:hidden;'); const pFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#22c55e,#6366f1);border-radius:999px;transition:width .25s ease;'); pTrack.appendChild(pFill); const pText=el('div','font-size:0.8rem;color:var(--text-muted,#9aa4b2);','0% — Enter details and calculate.'); progressCard.append(pTop,pTrack,pText);

  const form=el('div',card+'display:grid;gap:14px;'); form.appendChild(el('div','font-size:0.96rem;font-weight:700;','Your numbers'));
  const grid=el('div','display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;');
  function mkField(lbl,control,hint){const w=el('div'); w.appendChild(el('label',labelCss,lbl)); w.appendChild(control); if(hint) w.appendChild(el('div','margin-top:4px;font-size:0.72rem;color:var(--text-muted,#9aa4b2);line-height:1.4;',hint)); return w;}
  function mkInput(type,value){const i=el('input',inputCss); i.type=type; if(value!==undefined) i.value=value; return i;}
  const curSel=el('select',inputCss); CURRENCIES.forEach(c=>{const o=el('option','',c.label); o.value=c.code; curSel.appendChild(o);}); curSel.value='USD';
  const income=mkInput('number','90000'); income.min='0'; income.step='100';
  const monthlyDebts=mkInput('number','500'); monthlyDebts.min='0'; monthlyDebts.step='10';
  const downPayment=mkInput('number','60000'); downPayment.min='0'; downPayment.step='100';
  const rate=mkInput('number','6.5'); rate.min='0'; rate.step='0.01';
  const term=mkInput('number','30'); term.min='1'; term.step='1';
  const taxIns=mkInput('number','350'); taxIns.min='0'; taxIns.step='10';
  const dtiLimit=mkInput('number','36'); dtiLimit.min='1'; dtiLimit.max='60'; dtiLimit.step='0.5';
  grid.append(mkField('Currency',curSel), mkField('Annual gross income',income), mkField('Monthly debt payments',monthlyDebts,'Car loan, student loan, credit cards, etc.'), mkField('Down payment',downPayment), mkField('Interest rate (%)',rate), mkField('Loan term (years)',term), mkField('Monthly property tax + insurance',taxIns,'Estimated monthly taxes and insurance.'), mkField('Max debt-to-income (DTI) %',dtiLimit,'Common guideline is 36%.'));
  form.appendChild(grid);
  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',primaryBtnCss,'Calculate Affordability'); calcBtn.type='button';
  const resetBtn=el('button',btnCss,'Reset'); resetBtn.type='button';
  const copyBtn=el('button',btnCss,'Copy Summary'); copyBtn.type='button';
  const csvBtn=el('button',btnCss,'Download CSV'); csvBtn.type='button';
  const statusMsg=el('div','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;flex:1 1 220px;','');
  actions.append(calcBtn,resetBtn,copyBtn,csvBtn,statusMsg); form.appendChild(actions);

  const resCard=el('div',card+'display:grid;gap:12px;'); resCard.appendChild(el('div','font-size:0.96rem;font-weight:700;','Affordability result'));
  const kpiGrid=el('div','display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;');
  function mkKpi(label){ const box=el('div','padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));min-width:0;'); const t=el('div','font-size:0.74rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;line-height:1.35;',label); const v=el('div','font-size:1.2rem;font-weight:800;word-break:break-word;','—'); box.append(t,v); return {box,v}; }
  const kMaxHome=mkKpi('Max home price'); const kLoan=mkKpi('Max loan amount'); const kPay=mkKpi('Estimated monthly mortgage (P&I)'); const kTotal=mkKpi('Total monthly housing cost'); const kDti=mkKpi('DTI used'); const kIncome=mkKpi('Monthly gross income');
  kpiGrid.append(kMaxHome.box,kLoan.box,kPay.box,kTotal.box,kDti.box,kIncome.box); resCard.appendChild(kpiGrid);
  const verdict=el('div','padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;line-height:1.6;','Enter your details to estimate affordability.'); resCard.appendChild(verdict);
  root.append(progressCard,form,resCard); container.appendChild(root);

  function money(n){const cur=CURRENCIES.find(c=>c.code===curSel.value)||CURRENCIES[0]; const abs=Math.abs(Number(n)||0); const digits=cur.code==='JPY'?0:2; const formatted=abs.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits}); const sign=(Number(n)||0)<0?'-':''; return sign+cur.symbol+formatted;}
  function setProgress(pct,msg){const p=Math.max(0,Math.min(100,Math.round(pct))); pFill.style.width=p+'%'; pText.textContent=p+'% — '+msg;}
  function animateProgressTo(target,msg,doneMsg,cb){const t0=performance.now(); function step(now){const t=Math.min(1,(now-t0)/450); const e=1-Math.pow(1-t,3); setProgress(target*e,msg); if(t<1) requestAnimationFrame(step); else { setProgress(target,doneMsg||msg); if(cb) cb(); } } requestAnimationFrame(step); }

  function compute(){
    const annual=clampNum(income.value,0,1e12); const monthly=annual/12;
    const debts=clampNum(monthlyDebts.value,0,1e12);
    const down=clampNum(downPayment.value,0,1e12);
    const r=clampNum(rate.value,0,100)/100/12;
    const n=Math.max(1,Math.round(clampNum(term.value,1,60)))*12;
    const tax=clampNum(taxIns.value,0,1e12);
    const dti=clampNum(dtiLimit.value,1,60)/100;
    const maxTotalHousing = Math.max(0, monthly*dti - debts);
    const maxPI = Math.max(0, maxTotalHousing - tax);
    let maxLoan=0;
    if(maxPI<=0) maxLoan=0;
    else if(r===0) maxLoan=maxPI*n;
    else maxLoan = maxPI * (1 - Math.pow(1+r, -n)) / r;
    const maxHome = maxLoan + down;
    const totalHousing = maxPI + tax;
    return {annual,monthly,debts,down,rate:r,termMonths:n,tax,dti,maxPI,maxLoan,maxHome,totalHousing,maxTotalHousing};
  }
  function render(){
    const r=compute();
    kMaxHome.v.textContent=money(r.maxHome); kMaxHome.v.style.color='#22c55e';
    kLoan.v.textContent=money(r.maxLoan); kLoan.v.style.color='#60a5fa';
    kPay.v.textContent=money(r.maxPI); kPay.v.style.color='var(--text,#f3f4f6)';
    kTotal.v.textContent=money(r.totalHousing); kTotal.v.style.color='#f59e0b';
    kDti.v.textContent=(r.dti*100).toFixed(1)+'%';
    kIncome.v.textContent=money(r.monthly);
    if(r.maxPI<=0){
      verdict.textContent='Based on your income, debts, and DTI limit, there is no room for a mortgage payment. Try lowering debts, increasing income/down payment, or adjusting the DTI limit.';
      verdict.style.background='rgba(239,68,68,0.10)'; verdict.style.border='1px solid rgba(239,68,68,0.35)';
    } else {
      verdict.textContent='With '+money(r.monthly)+' monthly gross income and '+(r.dti*100).toFixed(1)+'% DTI, your estimated max housing budget is '+money(r.maxTotalHousing)+'/month. After '+money(r.tax)+' for taxes/insurance, you can afford about '+money(r.maxPI)+'/month for principal & interest, which supports a home price around '+money(r.maxHome)+' with '+money(r.down)+' down.';
      verdict.style.background='rgba(34,197,94,0.10)'; verdict.style.border='1px solid rgba(34,197,94,0.35)';
    }
    return r;
  }
  function buildSummary(r){ return ['Home Affordability Calculator — ToolsMaya','Annual income: '+money(r.annual),'Monthly debts: '+money(r.debts),'Down payment: '+money(r.down),'Interest rate: '+(r.rate*12*100).toFixed(2)+'%','Loan term: '+(r.termMonths/12)+' years','Monthly tax+insurance: '+money(r.tax),'DTI limit: '+(r.dti*100).toFixed(1)+'%','Max home price: '+money(r.maxHome),'Max loan amount: '+money(r.maxLoan),'Max monthly P&I: '+money(r.maxPI),'Total monthly housing: '+money(r.totalHousing),'https://toolsmaya.com/?tool=home-affordability-calculator'].join('\n'); }
  function downloadCsv(r){ const rows=[['Metric','Value'],['Annual income',r.annual],['Monthly income',r.monthly.toFixed(2)],['Monthly debts',r.debts],['Down payment',r.down],['Interest rate annual %',(r.rate*12*100).toFixed(4)],['Term months',r.termMonths],['Monthly tax+insurance',r.tax],['DTI limit %',(r.dti*100).toFixed(2)],['Max monthly housing budget',r.maxTotalHousing.toFixed(2)],['Max monthly P&I',r.maxPI.toFixed(2)],['Max loan amount',r.maxLoan.toFixed(2)],['Max home price',r.maxHome.toFixed(2)]]; const csv=rows.map(rw=>rw.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n'); const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='home-affordability-calculator.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); }
  let last=null;
  function doCalc(anim){ const run=()=>{ last=render(); setProgress(100,'Affordability calculated.'); statusMsg.textContent='Calculated successfully.'; statusMsg.style.color='#22c55e'; }; if(anim){ statusMsg.textContent='Calculating...'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; animateProgressTo(100,'Calculating max home price...','Affordability calculated.',run);} else run(); }
  calcBtn.addEventListener('click', ()=>doCalc(true));
  resetBtn.addEventListener('click', ()=>{ curSel.value='USD'; income.value='90000'; monthlyDebts.value='500'; downPayment.value='60000'; rate.value='6.5'; term.value='30'; taxIns.value='350'; dtiLimit.value='36'; doCalc(true); });
  copyBtn.addEventListener('click', async ()=>{ if(!last) last=render(); const text=buildSummary(last); try{ await navigator.clipboard.writeText(text); statusMsg.textContent='Summary copied.'; statusMsg.style.color='#22c55e'; } catch(e){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); statusMsg.textContent='Summary copied.'; statusMsg.style.color='#22c55e'; } });
  csvBtn.addEventListener('click', ()=>{ if(!last) last=render(); statusMsg.textContent='Preparing CSV...'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; animateProgressTo(100,'Generating CSV...','CSV ready. Download started.', ()=>{ downloadCsv(last); statusMsg.textContent='CSV downloaded.'; statusMsg.style.color='#22c55e'; }); });
  [curSel,income,monthlyDebts,downPayment,rate,term,taxIns,dtiLimit].forEach(inp=>{ inp.addEventListener('input', ()=>{ const filled=[income,downPayment,rate,term].filter(x=>String(x.value).trim()!=='').length; setProgress(Math.min(99,Math.round((filled/4)*100)),'Filling inputs...'); last=render(); }); });
  setProgress(10,'Loading default example...'); last=render(); setProgress(100,'Ready. Default example loaded.'); statusMsg.textContent='Default example loaded.'; statusMsg.style.color='var(--text-muted,#9aa4b2)';
}
