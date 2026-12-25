function el(tag,css,text){const n=document.createElement(tag); if(css) n.style.cssText=css; if(text!==undefined&&text!==null) n.textContent=text; return n;}
function clampNum(v,min,max){const n=Number(v); if(!Number.isFinite(n)) return min; return Math.min(max,Math.max(min,n));}
function parseDateInput(val){ if(!val) return null; const d=new Date(val+'T00:00:00'); return Number.isNaN(d.getTime())?null:d; }
function fmtDate(d){ if(!(d instanceof Date)||Number.isNaN(d.getTime())) return '—'; return d.toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}); }
function monthsBetween(a,b){ return (b.getFullYear()-a.getFullYear())*12 + (b.getMonth()-a.getMonth()) + ((b.getDate()-a.getDate())/30.4375); }
function daysBetween(a,b){ return (b.getTime()-a.getTime())/(24*60*60*1000); }

export function mount(container){
  container.innerHTML='';
  const root=el('div','max-width:980px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss='display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss='width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const btnCss='padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.16));background:var(--surface-2,#1b2230);color:var(--text,#f3f4f6);font-size:0.88rem;font-weight:700;cursor:pointer;';
  const primaryBtnCss='padding:10px 16px;border-radius:10px;border:1px solid rgba(99,102,241,0.5);background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-size:0.9rem;font-weight:800;cursor:pointer;';

  root.appendChild((()=>{const h=el('div',card); h.append(el('div','font-size:1.1rem;font-weight:800;margin-bottom:6px;','PTO & Vacation Accrual Calculator'), el('p','margin:0;color:var(--text-muted,#9aa4b2);font-size:0.88rem;line-height:1.6;','Calculate how much PTO or vacation time you have earned, used, and available. Supports hourly accrual by month, pay period, or year, plus carryover and cap. 100% client-side.')); return h;})());

  const progressCard=el('div',card+'display:grid;gap:8px;'); const pTop=el('div','display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;'); pTop.append(el('div','font-size:0.86rem;font-weight:700;','Calculation Progress'), el('div','font-size:0.76rem;color:var(--text-muted,#9aa4b2);','Live PTO balance')); const pTrack=el('div','width:100%;height:12px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:999px;overflow:hidden;'); const pFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#22c55e,#6366f1);border-radius:999px;transition:width .25s ease;'); pTrack.appendChild(pFill); const pText=el('div','font-size:0.8rem;color:var(--text-muted,#9aa4b2);','0% — Enter details and calculate.'); progressCard.append(pTop,pTrack,pText);

  const form=el('div',card+'display:grid;gap:14px;'); form.appendChild(el('div','font-size:0.96rem;font-weight:700;','Accrual details'));
  const grid=el('div','display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;');
  function mkField(lbl,control,hint){const w=el('div'); w.appendChild(el('label',labelCss,lbl)); w.appendChild(control); if(hint) w.appendChild(el('div','margin-top:4px;font-size:0.72rem;color:var(--text-muted,#9aa4b2);line-height:1.4;',hint)); return w;}
  function mkInput(type,value){const i=el('input',inputCss); i.type=type; if(value!==undefined) i.value=value; return i;}
  const accrualRate=mkInput('number','1.67'); accrualRate.min='0'; accrualRate.step='0.01';
  const accrualPeriod=el('select',inputCss); [{v:'month',t:'Per month'},{v:'year',t:'Per year'},{v:'week',t:'Per week'},{v:'payperiod',t:'Per pay period'}].forEach(x=>{const o=el('option','',x.t); o.value=x.v; accrualPeriod.appendChild(o);});
  const startDate=mkInput('date','2026-01-01');
  const asOfDate=mkInput('date', new Date().toISOString().slice(0,10));
  const usedHours=mkInput('number','16'); usedHours.min='0'; usedHours.step='0.1';
  const carryover=mkInput('number','8'); carryover.min='0'; carryover.step='0.1';
  const capHours=mkInput('number','120'); capHours.min='0'; capHours.step='0.1';
  const hoursPerDay=mkInput('number','8'); hoursPerDay.min='0.1'; hoursPerDay.step='0.1';
  const payPeriodsPerYear=mkInput('number','26'); payPeriodsPerYear.min='1'; payPeriodsPerYear.step='1';
  grid.append(
    mkField('Accrual rate (hours)',accrualRate,'How many PTO hours are earned per period.'),
    mkField('Accrual period',accrualPeriod,'Month, year, week, or pay period.'),
    mkField('Employment/accrual start date',startDate),
    mkField('As of date',asOfDate,'Calculate balance as of this date.'),
    mkField('PTO already used (hours)',usedHours),
    mkField('Carryover balance (hours)',carryover,'Hours carried from previous period.'),
    mkField('Maximum accrual cap (hours)',capHours,'0 means no cap.'),
    mkField('Hours per workday',hoursPerDay,'Used to convert hours to days.'),
    mkField('Pay periods per year (if used)',payPeriodsPerYear,'e.g. 26 biweekly, 24 semi-monthly, 12 monthly.')
  );
  form.appendChild(grid);
  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',primaryBtnCss,'Calculate PTO'); calcBtn.type='button';
  const resetBtn=el('button',btnCss,'Reset'); resetBtn.type='button';
  const copyBtn=el('button',btnCss,'Copy Summary'); copyBtn.type='button';
  const csvBtn=el('button',btnCss,'Download CSV'); csvBtn.type='button';
  const statusMsg=el('div','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;flex:1 1 220px;','');
  actions.append(calcBtn,resetBtn,copyBtn,csvBtn,statusMsg); form.appendChild(actions);

  const resCard=el('div',card+'display:grid;gap:12px;'); resCard.appendChild(el('div','font-size:0.96rem;font-weight:700;','PTO balance'));
  const kpiGrid=el('div','display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;');
  function mkKpi(label){ const box=el('div','padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));min-width:0;'); const t=el('div','font-size:0.74rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;line-height:1.35;',label); const v=el('div','font-size:1.2rem;font-weight:800;word-break:break-word;','—'); box.append(t,v); return {box,v}; }
  const kAccrued=mkKpi('Accrued hours'); const kCarry=mkKpi('Carryover'); const kUsed=mkKpi('Used hours'); const kAvail=mkKpi('Available balance'); const kDays=mkKpi('Available days'); const kCap=mkKpi('Cap remaining');
  kpiGrid.append(kAccrued.box,kCarry.box,kUsed.box,kAvail.box,kDays.box,kCap.box); resCard.appendChild(kpiGrid);
  const verdict=el('div','padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;line-height:1.6;','Enter your accrual details to see your PTO balance.'); resCard.appendChild(verdict);

  const tableCard=el('div',card+'display:grid;gap:10px;'); tableCard.appendChild(el('div','font-size:0.96rem;font-weight:700;','Breakdown')); const tw=el('div','width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;'); const table=el('table','width:100%;min-width:420px;border-collapse:collapse;font-size:0.86rem;'); const thead=el('thead'); const hr=el('tr'); ['Item','Value','Notes'].forEach(h=>hr.appendChild(el('th','text-align:left;padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.14));color:var(--text-muted,#9aa4b2);font-weight:700;white-space:nowrap;',h))); thead.appendChild(hr); const tbody=el('tbody'); table.append(thead,tbody); tw.appendChild(table); tableCard.appendChild(tw);

  root.append(progressCard,form,resCard,tableCard); container.appendChild(root);

  function setProgress(pct,msg){const p=Math.max(0,Math.min(100,Math.round(pct))); pFill.style.width=p+'%'; pText.textContent=p+'% — '+msg;}
  function animateProgressTo(target,msg,doneMsg,cb){const t0=performance.now(); function step(now){const t=Math.min(1,(now-t0)/450); const e=1-Math.pow(1-t,3); setProgress(target*e,msg); if(t<1) requestAnimationFrame(step); else { setProgress(target,doneMsg||msg); if(cb) cb(); } } requestAnimationFrame(step); }

  function compute(){
    const rate=clampNum(accrualRate.value,0,100000);
    const period=accrualPeriod.value;
    const start=parseDateInput(startDate.value);
    const asOf=parseDateInput(asOfDate.value);
    const used=clampNum(usedHours.value,0,1000000);
    const carry=clampNum(carryover.value,0,1000000);
    const cap=clampNum(capHours.value,0,10000000);
    const hpd=Math.max(0.1,clampNum(hoursPerDay.value,0.1,24));
    const ppy=Math.max(1,clampNum(payPeriodsPerYear.value,1,366));
    let periods=0;
    if(start && asOf && asOf>=start){
      if(period==='month') periods = Math.max(0, monthsBetween(start,asOf));
      else if(period==='year') periods = Math.max(0, daysBetween(start,asOf)/365.25);
      else if(period==='week') periods = Math.max(0, daysBetween(start,asOf)/7);
      else periods = Math.max(0, (daysBetween(start,asOf)/365.25)*ppy);
    }
    let accrued = rate * periods;
    let cappedAccrued = accrued;
    let capRemaining = cap>0 ? Math.max(0, cap - (carry + accrued)) : Infinity;
    if(cap>0){ const maxAccrualAllowed = Math.max(0, cap - carry); cappedAccrued = Math.min(accrued, maxAccrualAllowed); capRemaining = Math.max(0, cap - (carry + cappedAccrued)); }
    const available = Math.max(0, carry + cappedAccrued - used);
    const availableDays = available / hpd;
    return {rate,period,start,asOf,used,carry,cap,hpd,ppy,periods,accrued,cappedAccrued,available,availableDays,capRemaining};
  }
  function render(){
    const r=compute();
    kAccrued.v.textContent=r.cappedAccrued.toFixed(2)+' hrs'; kAccrued.v.style.color='#60a5fa';
    kCarry.v.textContent=r.carry.toFixed(2)+' hrs';
    kUsed.v.textContent=r.used.toFixed(2)+' hrs'; kUsed.v.style.color='#f59e0b';
    kAvail.v.textContent=r.available.toFixed(2)+' hrs'; kAvail.v.style.color='#22c55e';
    kDays.v.textContent=r.availableDays.toFixed(2)+' days'; kDays.v.style.color='#22c55e';
    kCap.v.textContent = (r.cap>0 ? r.capRemaining.toFixed(2)+' hrs' : 'No cap');
    kCap.v.style.color = (r.cap>0 && r.capRemaining<=0) ? '#ef4444' : 'var(--text,#f3f4f6)';

    const parts=[];
    if(!r.start||!r.asOf) parts.push('Please select valid start and as-of dates.');
    else if(r.asOf < r.start) parts.push('As-of date is before the start date. Please fix the dates.');
    else parts.push('From '+fmtDate(r.start)+' to '+fmtDate(r.asOf)+', you accrued about '+r.cappedAccrued.toFixed(2)+' hours ('+r.periods.toFixed(2)+' '+r.period+' periods).');
    parts.push('Available balance: '+r.available.toFixed(2)+' hours ('+r.availableDays.toFixed(2)+' workdays) after carryover '+r.carry.toFixed(2)+' and used '+r.used.toFixed(2)+'.');
    if(r.cap>0 && r.cappedAccrued < r.accrued) parts.push('Accrual cap applied: uncapped accrual would be '+r.accrued.toFixed(2)+' hours, but cap limits balance to '+r.cap.toFixed(2)+' hours total.');
    verdict.textContent=parts.join(' ');
    verdict.style.background='rgba(34,197,94,0.10)'; verdict.style.border='1px solid rgba(34,197,94,0.35)';

    tbody.textContent='';
    const rows=[
      ['Accrual rate', r.rate.toFixed(2)+' hrs / '+r.period, 'Your configured accrual rate'],
      ['Periods elapsed', r.periods.toFixed(2), 'Between start and as-of date'],
      ['Accrued (uncapped)', r.accrued.toFixed(2)+' hrs', 'Rate × periods'],
      ['Accrued (after cap)', r.cappedAccrued.toFixed(2)+' hrs', r.cap>0?'Cap applied if needed':'No cap'],
      ['Carryover', r.carry.toFixed(2)+' hrs', 'Carried from previous period'],
      ['Used PTO', r.used.toFixed(2)+' hrs', 'Already taken'],
      ['Available balance', r.available.toFixed(2)+' hrs', 'Carryover + accrued - used'],
      ['Available balance (days)', r.availableDays.toFixed(2)+' days', 'Based on '+r.hpd.toFixed(2)+' hrs/day']
    ];
    rows.forEach(row=>{ const tr=el('tr'); row.forEach((txt,i)=>{ const td=el('td','padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));'+(i===2?'color:var(--text-muted,#9aa4b2);':'white-space:nowrap;')+(row[0]==='Available balance'&&i===1?'font-weight:800;color:#22c55e;':'')); td.textContent=txt; tr.appendChild(td); }); tbody.appendChild(tr); });
    return r;
  }

  function buildSummary(r){ return ['PTO & Vacation Accrual Calculator — ToolsMaya','Start date: '+(r.start?fmtDate(r.start):'-'),'As of date: '+(r.asOf?fmtDate(r.asOf):'-'),'Accrual rate: '+r.rate.toFixed(2)+' hrs per '+r.period,'Periods elapsed: '+r.periods.toFixed(2),'Accrued (after cap): '+r.cappedAccrued.toFixed(2)+' hrs','Carryover: '+r.carry.toFixed(2)+' hrs','Used: '+r.used.toFixed(2)+' hrs','Available balance: '+r.available.toFixed(2)+' hrs ('+r.availableDays.toFixed(2)+' days)','Cap: '+(r.cap>0?r.cap.toFixed(2)+' hrs':'None'),'https://toolsmaya.com/?tool=pto-vacation-accrual-calculator'].join('\n'); }
  function downloadCsv(r){ const rows=[['Metric','Value'],['Start date',r.start?fmtDate(r.start):''],['As of date',r.asOf?fmtDate(r.asOf):''],['Accrual rate (hrs)',r.rate],['Accrual period',r.period],['Periods elapsed',r.periods.toFixed(4)],['Accrued uncapped hrs',r.accrued.toFixed(4)],['Accrued after cap hrs',r.cappedAccrued.toFixed(4)],['Carryover hrs',r.carry],['Used hrs',r.used],['Available hrs',r.available.toFixed(4)],['Available days',r.availableDays.toFixed(4)],['Cap hrs',r.cap]]; const csv=rows.map(rw=>rw.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n'); const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='pto-vacation-accrual-calculator.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); }

  let last=null;
  function doCalc(anim){ const run=()=>{ last=render(); setProgress(100,'PTO balance calculated.'); statusMsg.textContent='Calculated successfully.'; statusMsg.style.color='#22c55e'; }; if(anim){ statusMsg.textContent='Calculating...'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; animateProgressTo(100,'Calculating accrued PTO...','PTO balance calculated.',run);} else run(); }
  calcBtn.addEventListener('click', ()=>doCalc(true));
  resetBtn.addEventListener('click', ()=>{ accrualRate.value='1.67'; accrualPeriod.value='month'; startDate.value='2026-01-01'; asOfDate.value=new Date().toISOString().slice(0,10); usedHours.value='16'; carryover.value='8'; capHours.value='120'; hoursPerDay.value='8'; payPeriodsPerYear.value='26'; doCalc(true); });
  copyBtn.addEventListener('click', async ()=>{ if(!last) last=render(); const text=buildSummary(last); try{ await navigator.clipboard.writeText(text); statusMsg.textContent='Summary copied.'; statusMsg.style.color='#22c55e'; } catch(e){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); statusMsg.textContent='Summary copied.'; statusMsg.style.color='#22c55e'; } });
  csvBtn.addEventListener('click', ()=>{ if(!last) last=render(); statusMsg.textContent='Preparing CSV...'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; animateProgressTo(100,'Generating CSV...','CSV ready. Download started.', ()=>{ downloadCsv(last); statusMsg.textContent='CSV downloaded.'; statusMsg.style.color='#22c55e'; }); });
  [accrualRate,accrualPeriod,startDate,asOfDate,usedHours,carryover,capHours,hoursPerDay,payPeriodsPerYear].forEach(inp=>{ inp.addEventListener('input', ()=>{ const filled=[accrualRate,startDate,asOfDate].filter(x=>String(x.value).trim()!=='').length; setProgress(Math.min(99,Math.round((filled/3)*100)),'Filling inputs...'); last=render(); }); });
  setProgress(10,'Loading default example...'); last=render(); setProgress(100,'Ready. Default example loaded.'); statusMsg.textContent='Default example loaded.'; statusMsg.style.color='var(--text-muted,#9aa4b2)';
}
