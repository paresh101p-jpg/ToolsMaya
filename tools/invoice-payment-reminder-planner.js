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
  { code: 'SAR', symbol: '﷼ ', label: 'SAR (﷼) - Saudi Arabia' }
];
function el(tag,css,text){const n=document.createElement(tag); if(css) n.style.cssText=css; if(text!==undefined&&text!==null) n.textContent=text; return n;}
function clampNum(v,min,max){const n=Number(v); if(!Number.isFinite(n)) return min; return Math.min(max,Math.max(min,n));}
function parseDateInput(val){ if(!val) return null; const d=new Date(val+'T00:00:00'); return Number.isNaN(d.getTime())?null:d; }
function fmtDate(d){ if(!(d instanceof Date)||Number.isNaN(d.getTime())) return '—'; return d.toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}); }
function addDays(d,n){ const x=new Date(d.getTime()); x.setDate(x.getDate()+n); return x; }
function todayISO(){ return new Date().toISOString().slice(0,10); }

export function mount(container){
  container.innerHTML='';
  const root=el('div','max-width:980px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss='display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss='width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const btnCss='padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.16));background:var(--surface-2,#1b2230);color:var(--text,#f3f4f6);font-size:0.88rem;font-weight:700;cursor:pointer;';
  const primaryBtnCss='padding:10px 16px;border-radius:10px;border:1px solid rgba(99,102,241,0.5);background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-size:0.9rem;font-weight:800;cursor:pointer;';

  root.appendChild((()=>{const h=el('div',card); h.append(el('div','font-size:1.1rem;font-weight:800;margin-bottom:6px;','Invoice Payment Reminder Schedule Planner'), el('p','margin:0;color:var(--text-muted,#9aa4b2);font-size:0.88rem;line-height:1.6;','Plan polite payment reminders before and after the due date. Generate a ready-to-use follow-up schedule and copy-paste messages for your clients. 100% client-side.')); return h;})());

  const progressCard=el('div',card+'display:grid;gap:8px;');
  const pTop=el('div','display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;');
  pTop.append(el('div','font-size:0.86rem;font-weight:700;','Planning Progress'), el('div','font-size:0.76rem;color:var(--text-muted,#9aa4b2);','Live reminder schedule'));
  const pTrack=el('div','width:100%;height:12px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:999px;overflow:hidden;');
  const pFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#22c55e,#6366f1);border-radius:999px;transition:width .25s ease;'); pTrack.appendChild(pFill);
  const pText=el('div','font-size:0.8rem;color:var(--text-muted,#9aa4b2);','0% — Fill details and generate schedule.'); progressCard.append(pTop,pTrack,pText);

  const form=el('div',card+'display:grid;gap:14px;'); form.appendChild(el('div','font-size:0.96rem;font-weight:700;','Invoice details'));
  const grid=el('div','display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;');
  function mkField(lbl,control,hint){const w=el('div'); w.appendChild(el('label',labelCss,lbl)); w.appendChild(control); if(hint) w.appendChild(el('div','margin-top:4px;font-size:0.72rem;color:var(--text-muted,#9aa4b2);line-height:1.4;',hint)); return w;}
  function mkInput(type,value){const i=el('input',inputCss); i.type=type; if(value!==undefined) i.value=value; return i;}
  const curSel=el('select',inputCss); CURRENCIES.forEach(c=>{const o=el('option','',c.label); o.value=c.code; curSel.appendChild(o);}); curSel.value='USD';
  const client=mkInput('text','Acme Co'); client.placeholder='Client name';
  const invNo=mkInput('text','INV-1042'); invNo.placeholder='Invoice number';
  const amount=mkInput('number','1500'); amount.min='0'; amount.step='0.01';
  const issue=mkInput('date', todayISO());
  const due=mkInput('date', (()=>{const d=new Date(); d.setDate(d.getDate()+7); return d.toISOString().slice(0,10);})());
  const before=mkInput('number','3'); before.min='0'; before.step='1';
  const after=mkInput('text','1,3,7,14'); after.placeholder='e.g. 1,3,7,14';
  const tone=el('select',inputCss); [{v:'friendly',t:'Friendly'},{v:'professional',t:'Professional'},{v:'firm',t:'Firm'}].forEach(x=>{const o=el('option','',x.t); o.value=x.v; tone.appendChild(o);});
  grid.append(mkField('Currency',curSel), mkField('Client name',client), mkField('Invoice number',invNo), mkField('Invoice amount',amount), mkField('Issue date',issue), mkField('Due date',due), mkField('Remind before due (days)',before,'Send a reminder this many days before due date.'), mkField('Remind after due (days list)',after,'Comma-separated days after due date.'), mkField('Tone',tone));
  form.appendChild(grid);
  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const genBtn=el('button',primaryBtnCss,'Generate Schedule'); genBtn.type='button';
  const copyBtn=el('button',btnCss,'Copy Schedule'); copyBtn.type='button';
  const csvBtn=el('button',btnCss,'Download CSV'); csvBtn.type='button';
  const resetBtn=el('button',btnCss,'Reset'); resetBtn.type='button';
  const statusMsg=el('div','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;flex:1 1 220px;','');
  actions.append(genBtn,copyBtn,csvBtn,resetBtn,statusMsg); form.appendChild(actions);

  const res=el('div',card+'display:grid;gap:12px;'); res.appendChild(el('div','font-size:0.96rem;font-weight:700;','Reminder schedule'));
  const tableWrap=el('div','width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;');
  const table=el('table','width:100%;min-width:720px;border-collapse:collapse;font-size:0.86rem;');
  const thead=el('thead'); const hr=el('tr'); ['When','Date','Status','Message (copy-ready)'].forEach(h=>hr.appendChild(el('th','text-align:left;padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.14));color:var(--text-muted,#9aa4b2);font-weight:700;white-space:nowrap;',h))); thead.appendChild(hr);
  const tbody=el('tbody'); table.append(thead,tbody); tableWrap.appendChild(table); res.appendChild(tableWrap);

  root.append(progressCard,form,res); container.appendChild(root);

  function money(n){const cur=CURRENCIES.find(c=>c.code===curSel.value)||CURRENCIES[0]; const abs=Math.abs(Number(n)||0); const digits=cur.code==='JPY'?0:2; const formatted=abs.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits}); const sign=(Number(n)||0)<0?'-':''; return sign+cur.symbol+formatted;}
  function setProgress(pct,msg){const p=Math.max(0,Math.min(100,Math.round(pct))); pFill.style.width=p+'%'; pText.textContent=p+'% — '+msg;}
  function animateProgressTo(target,msg,doneMsg,cb){const t0=performance.now(); function step(now){const t=Math.min(1,(now-t0)/450); const e=1-Math.pow(1-t,3); setProgress(target*e,msg); if(t<1) requestAnimationFrame(step); else { setProgress(target,doneMsg||msg); if(cb) cb(); } } requestAnimationFrame(step); }

  function messageFor(kind, days){
    const c=client.value.trim()||'there'; const inv=invNo.value.trim()||'your invoice'; const amt=money(clampNum(amount.value,0,1e12)); const dueStr = fmtDate(parseDateInput(due.value));
    const t=tone.value;
    if(kind==='before') return (t==='firm'?`Hello ${c}, this is a reminder that ${inv} (${amt}) is due on ${dueStr}. Please arrange payment before the due date.`:t==='professional'?`Hi ${c}, just a friendly reminder that ${inv} for ${amt} is due on ${dueStr}. Please let us know if you need any details.`:`Hi ${c}! Quick reminder that ${inv} for ${amt} is due on ${dueStr}. Thank you!`);
    if(kind==='due') return (t==='firm'?`Hello ${c}, ${inv} (${amt}) is due today (${dueStr}). Please complete payment today.`:t==='professional'?`Hi ${c}, ${inv} for ${amt} is due today (${dueStr}). Please share payment confirmation once done.`:`Hi ${c}! Just a note that ${inv} for ${amt} is due today. Thanks so much!`);
    return (t==='firm'?`Hello ${c}, ${inv} (${amt}) was due on ${dueStr} and is now ${days} day(s) overdue. Please make payment immediately and confirm.`:t==='professional'?`Hi ${c}, this is a follow-up regarding ${inv} for ${amt}, which was due on ${dueStr} (${days} day(s) overdue). Please let us know the payment status.`:`Hi ${c}, just checking in — ${inv} for ${amt} was due on ${dueStr} and is ${days} day(s) past due. Could you please share an update?`);
  }

  function buildSchedule(){
    const dueDate=parseDateInput(due.value);
    if(!dueDate) return [];
    const out=[];
    const beforeDays=Math.max(0,Math.round(clampNum(before.value,0,365)));
    if(beforeDays>0) out.push({when:`${beforeDays} day(s) before due`, date:addDays(dueDate,-beforeDays), status:'Upcoming', msg:messageFor('before',beforeDays)});
    out.push({when:'On due date', date:dueDate, status:'Due', msg:messageFor('due',0)});
    const afterList = String(after.value||'').split(',').map(s=>parseInt(s.trim(),10)).filter(n=>Number.isFinite(n)&&n>0).sort((a,b)=>a-b);
    const seen=new Set();
    afterList.forEach(n=>{ if(seen.has(n)) return; seen.add(n); out.push({when:`${n} day(s) after due`, date:addDays(dueDate,n), status:'Overdue', msg:messageFor('after',n)}); });
    return out;
  }

  function render(){
    tbody.textContent='';
    const rows=buildSchedule();
    rows.forEach(r=>{
      const tr=el('tr');
      [r.when, fmtDate(r.date), r.status, r.msg].forEach((txt,i)=>{
        const td=el('td','padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));vertical-align:top;'+(i===2?(r.status==='Overdue'?'color:#ef4444;font-weight:700;':r.status==='Due'?'color:#f59e0b;font-weight:700;':'color:#22c55e;font-weight:700;'):'')+(i===3?'min-width:280px;white-space:normal;':'white-space:nowrap;'));
        td.textContent=txt; tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    if(rows.length===0){ const tr=el('tr'); const td=el('td','padding:12px 8px;color:var(--text-muted,#9aa4b2);','Please set a valid due date.'); td.colSpan=4; tr.appendChild(td); tbody.appendChild(tr); }
    return rows;
  }

  let lastRows=[];
  function doGenerate(withAnim){ const run=()=>{ lastRows=render(); setProgress(100,'Schedule ready.'); statusMsg.textContent='Reminder schedule generated.'; statusMsg.style.color='#22c55e'; }; if(withAnim){ statusMsg.textContent='Generating schedule...'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; animateProgressTo(100,'Generating reminder dates and messages...','Schedule ready.',run);} else run(); }

  genBtn.addEventListener('click', ()=>doGenerate(true));
  copyBtn.addEventListener('click', async ()=>{ if(!lastRows.length) lastRows=render(); const text=lastRows.map(r=>`${r.when} | ${fmtDate(r.date)} | ${r.status}\n${r.msg}`).join('\n\n'); try{ await navigator.clipboard.writeText(text); statusMsg.textContent='Schedule copied.'; statusMsg.style.color='#22c55e'; } catch(e){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); statusMsg.textContent='Schedule copied.'; statusMsg.style.color='#22c55e'; } });
  csvBtn.addEventListener('click', ()=>{ if(!lastRows.length) lastRows=render(); statusMsg.textContent='Preparing CSV...'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; animateProgressTo(100,'Generating CSV...','CSV ready. Download started.', ()=>{ const rows=[['When','Date','Status','Message'], ...lastRows.map(r=>[r.when,fmtDate(r.date),r.status,r.msg])]; const csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n'); const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='invoice-payment-reminder-schedule.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); statusMsg.textContent='CSV downloaded.'; statusMsg.style.color='#22c55e'; }); });
  resetBtn.addEventListener('click', ()=>{ client.value='Acme Co'; invNo.value='INV-1042'; amount.value='1500'; curSel.value='USD'; issue.value=todayISO(); const d=new Date(); d.setDate(d.getDate()+7); due.value=d.toISOString().slice(0,10); before.value='3'; after.value='1,3,7,14'; tone.value='friendly'; doGenerate(true); statusMsg.textContent='Reset to defaults.'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; });
  [curSel,client,invNo,amount,issue,due,before,after,tone].forEach(inp=>{ inp.addEventListener('input', ()=>{ const filled=[client,invNo,amount,due].filter(x=>String(x.value).trim()!=='').length; setProgress(Math.min(99,Math.round((filled/4)*100)),'Filling details...'); lastRows=render(); }); });

  setProgress(10,'Loading default example...'); lastRows=render(); setProgress(100,'Ready. Default example loaded.'); statusMsg.textContent='Default example loaded.'; statusMsg.style.color='var(--text-muted,#9aa4b2)';
}
