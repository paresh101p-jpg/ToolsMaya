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
function el(tag, css, text){ const n=document.createElement(tag); if(css) n.style.cssText=css; if(text!==undefined&&text!==null) n.textContent=text; return n; }
function clampNum(v,min,max){ const n=Number(v); if(!Number.isFinite(n)) return min; return Math.min(max,Math.max(min,n)); }
function parseDateInput(val){ if(!val) return null; const d=new Date(val+'T00:00:00'); return Number.isNaN(d.getTime())?null:d; }
function daysBetween(a,b){ return Math.round((b.getTime()-a.getTime())/(24*60*60*1000)); }
function fmtDate(d){ if(!(d instanceof Date)||Number.isNaN(d.getTime())) return '—'; return d.toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}); }
function todayISO(){ return new Date().toISOString().slice(0,10); }

export function mount(container){
  container.innerHTML='';
  const root = el('div','max-width:1100px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss='display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss='width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const btnCss='padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.16));background:var(--surface-2,#1b2230);color:var(--text,#f3f4f6);font-size:0.88rem;font-weight:700;cursor:pointer;';
  const primaryBtnCss='padding:10px 16px;border-radius:10px;border:1px solid rgba(99,102,241,0.5);background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-size:0.9rem;font-weight:800;cursor:pointer;';

  const header=el('div',card);
  header.append(el('div','font-size:1.1rem;font-weight:800;margin-bottom:6px;','Accounts Receivable Aging Calculator'));
  header.append(el('p','margin:0;color:var(--text-muted,#9aa4b2);font-size:0.88rem;line-height:1.6;','Track unpaid invoices and see how much is current vs overdue in 1–30, 31–60, 61–90, and 90+ day buckets. Add invoices, pick an “as of” date, and get an instant AR aging report. 100% client-side.'));

  // Progress
  const progressCard=el('div',card+'display:grid;gap:8px;');
  const pTop=el('div','display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;');
  pTop.append(el('div','font-size:0.86rem;font-weight:700;','Report Progress'), el('div','font-size:0.76rem;color:var(--text-muted,#9aa4b2);','Live aging calculation'));
  const pTrack=el('div','width:100%;height:12px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:999px;overflow:hidden;');
  const pFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#22c55e,#6366f1);border-radius:999px;transition:width .25s ease;');
  pTrack.appendChild(pFill);
  const pText=el('div','font-size:0.8rem;color:var(--text-muted,#9aa4b2);','0% — Add invoices and calculate aging.');
  progressCard.append(pTop,pTrack,pText);

  // Controls
  const ctrlCard=el('div',card+'display:grid;gap:12px;');
  const ctrlGrid=el('div','display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;');
  function mkField(lbl,control,hint){ const w=el('div'); w.appendChild(el('label',labelCss,lbl)); w.appendChild(control); if(hint) w.appendChild(el('div','margin-top:4px;font-size:0.72rem;color:var(--text-muted,#9aa4b2);line-height:1.4;',hint)); return w; }
  const curSel=el('select',inputCss); CURRENCIES.forEach(c=>{const o=el('option','',c.label); o.value=c.code; curSel.appendChild(o);}); curSel.value='USD';
  const asOf=el('input',inputCss); asOf.type='date'; asOf.value=todayISO();
  ctrlGrid.append(mkField('Currency',curSel,'Currency for all amounts.'), mkField('As of date',asOf,'Aging is calculated as of this date.'));
  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const addBtn=el('button',btnCss,'+ Add Invoice'); addBtn.type='button';
  const calcBtn=el('button',primaryBtnCss,'Calculate Aging'); calcBtn.type='button';
  const sampleBtn=el('button',btnCss,'Load Sample'); sampleBtn.type='button';
  const clearBtn=el('button',btnCss,'Clear All'); clearBtn.type='button';
  const copyBtn=el('button',btnCss,'Copy Summary'); copyBtn.type='button';
  const csvBtn=el('button',btnCss,'Download CSV'); csvBtn.type='button';
  const statusMsg=el('div','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;flex:1 1 220px;','');
  actions.append(addBtn,calcBtn,sampleBtn,clearBtn,copyBtn,csvBtn,statusMsg);
  ctrlCard.append(ctrlGrid,actions);

  // Invoice table
  const invCard=el('div',card+'display:grid;gap:10px;');
  invCard.appendChild(el('div','font-size:0.96rem;font-weight:700;','Invoices'));
  const invWrap=el('div','width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;');
  const invTable=el('table','width:100%;min-width:760px;border-collapse:collapse;font-size:0.86rem;');
  const invHead=el('thead'); const invHr=el('tr');
  ['Customer','Invoice #','Amount','Due Date','Days Overdue','Bucket',''].forEach(h=>invHr.appendChild(el('th','text-align:left;padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.14));color:var(--text-muted,#9aa4b2);font-weight:700;white-space:nowrap;',h)));
  invHead.appendChild(invHr); const invBody=el('tbody'); invTable.append(invHead,invBody); invWrap.appendChild(invTable);
  invCard.append(invWrap, el('div','font-size:0.75rem;color:var(--text-muted,#9aa4b2);','Tip: scroll sideways on mobile. Days overdue and bucket update when you calculate.'));

  // Summary
  const sumCard=el('div',card+'display:grid;gap:12px;');
  sumCard.appendChild(el('div','font-size:0.96rem;font-weight:700;','Aging summary'));
  const kpiGrid=el('div','display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;');
  function mkKpi(label){ const box=el('div','padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));min-width:0;'); const t=el('div','font-size:0.74rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;line-height:1.35;',label); const v=el('div','font-size:1.15rem;font-weight:800;word-break:break-word;','—'); box.append(t,v); return {box,v}; }
  const kTotal=mkKpi('Total receivables'); const kCurrent=mkKpi('Current (not due)'); const k1=mkKpi('1–30 days'); const k31=mkKpi('31–60 days'); const k61=mkKpi('61–90 days'); const k90=mkKpi('90+ days'); const kOverdue=mkKpi('Total overdue');
  kpiGrid.append(kTotal.box,kCurrent.box,k1.box,k31.box,k61.box,k90.box,kOverdue.box);
  sumCard.appendChild(kpiGrid);
  const verdict=el('div','padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;line-height:1.6;','Add invoices and click Calculate Aging to see your AR aging report.');
  sumCard.appendChild(verdict);

  // Bucket table
  const bucketCard=el('div',card+'display:grid;gap:10px;');
  bucketCard.appendChild(el('div','font-size:0.96rem;font-weight:700;','Bucket breakdown'));
  const bWrap=el('div','width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;');
  const bTable=el('table','width:100%;min-width:420px;border-collapse:collapse;font-size:0.86rem;');
  const bHead=el('thead'); const bHr=el('tr'); ['Bucket','Amount','% of total','Invoices'].forEach(h=>bHr.appendChild(el('th','text-align:left;padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.14));color:var(--text-muted,#9aa4b2);font-weight:700;white-space:nowrap;',h))); bHead.appendChild(bHr);
  const bBody=el('tbody'); bTable.append(bHead,bBody); bWrap.appendChild(bTable); bucketCard.appendChild(bWrap);

  root.append(header,progressCard,ctrlCard,invCard,sumCard,bucketCard);
  container.appendChild(root);

  function money(n){ const cur=CURRENCIES.find(c=>c.code===curSel.value)||CURRENCIES[0]; const abs=Math.abs(Number(n)||0); const digits=cur.code==='JPY'?0:2; const formatted=abs.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits}); const sign=(Number(n)||0)<0?'-':''; return sign+cur.symbol+formatted; }
  function setProgress(pct,msg){ const p=Math.max(0,Math.min(100,Math.round(pct))); pFill.style.width=p+'%'; pText.textContent=p+'% — '+msg; }
  function animateProgressTo(target,msg,doneMsg,cb){ const t0=performance.now(); function step(now){ const t=Math.min(1,(now-t0)/500); const e=1-Math.pow(1-t,3); setProgress(target*e,msg); if(t<1) requestAnimationFrame(step); else { setProgress(target,doneMsg||msg); if(cb) cb(); } } requestAnimationFrame(step); }

  function makeRow(data){
    const tr=el('tr');
    function td(){ return el('td','padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));vertical-align:middle;'); }
    const cName=el('input',inputCss); cName.type='text'; cName.placeholder='Customer name'; cName.value=data?.name||'';
    const cInv=el('input',inputCss); cInv.type='text'; cInv.placeholder='INV-001'; cInv.value=data?.inv||'';
    const cAmt=el('input',inputCss); cAmt.type='number'; cAmt.min='0'; cAmt.step='0.01'; cAmt.placeholder='0.00'; cAmt.value=data?.amt ?? '';
    const cDue=el('input',inputCss); cDue.type='date'; cDue.value=data?.due || '';
    const cDays=el('div','font-size:0.85rem;color:var(--text-muted,#9aa4b2);white-space:nowrap;','—');
    const cBucket=el('div','font-size:0.85rem;font-weight:700;white-space:nowrap;','—');
    const delBtn=el('button',btnCss,'✕'); delBtn.type='button'; delBtn.style.padding='8px 10px'; delBtn.title='Remove row';
    delBtn.addEventListener('click', ()=>{ tr.remove(); updateProgressHint(); });
    [cName,cInv,cAmt,cDue].forEach(inp=>{ inp.addEventListener('input', updateProgressHint); });
    const td1=td(),td2=td(),td3=td(),td4=td(),td5=td(),td6=td(),td7=td();
    td1.appendChild(cName); td2.appendChild(cInv); td3.appendChild(cAmt); td4.appendChild(cDue); td5.appendChild(cDays); td6.appendChild(cBucket); td7.appendChild(delBtn);
    tr.append(td1,td2,td3,td4,td5,td6,td7);
    tr._refs={cName,cInv,cAmt,cDue,cDays,cBucket};
    return tr;
  }

  function addRow(data){ invBody.appendChild(makeRow(data)); updateProgressHint(); }
  function getRows(){ return Array.from(invBody.querySelectorAll('tr')).map(tr=>tr._refs).filter(Boolean); }

  function updateProgressHint(){
    const rows=getRows();
    const filled=rows.filter(r=>String(r.cAmt.value).trim()!=='' && String(r.cDue.value).trim()!=='').length;
    const pct = rows.length===0 ? 0 : Math.min(99, Math.round((filled/rows.length)*100));
    setProgress(pct, rows.length===0 ? 'Add invoices to start.' : (pct>=99?'Ready to calculate. Click Calculate Aging.':'Filling invoices ('+pct+'% ready).'));
  }

  function bucketFor(days){
    if(days<=0) return 'Current';
    if(days<=30) return '1-30';
    if(days<=60) return '31-60';
    if(days<=90) return '61-90';
    return '90+';
  }

  function render(){
    const asOfDate = parseDateInput(asOf.value) || new Date();
    const rows=getRows();
    let total=0,current=0,b1=0,b31=0,b61=0,b90=0,overdue=0;
    const counts={Current:0,'1-30':0,'31-60':0,'61-90':0,'90+':0};
    const items=[];
    rows.forEach(r=>{
      const amt=clampNum(r.cAmt.value,0,100000000000);
      const due=parseDateInput(r.cDue.value);
      const name=r.cName.value.trim();
      const inv=r.cInv.value.trim();
      let days=0,bucket='Current';
      if(due){ days=daysBetween(due, asOfDate); bucket=bucketFor(days); }
      r.cDays.textContent = due ? String(days) : '—';
      r.cBucket.textContent = due ? bucket : '—';
      r.cBucket.style.color = bucket==='Current' ? '#22c55e' : (bucket==='1-30' ? '#f59e0b' : '#ef4444');
      total+=amt;
      if(bucket==='Current') current+=amt; else { overdue+=amt; if(bucket==='1-30') b1+=amt; else if(bucket==='31-60') b31+=amt; else if(bucket==='61-90') b61+=amt; else b90+=amt; }
      if(due) counts[bucket]+=1;
      items.push({name,inv,amt,due,days,bucket});
    });
    kTotal.v.textContent=money(total); kTotal.v.style.color='var(--text,#f3f4f6)';
    kCurrent.v.textContent=money(current); kCurrent.v.style.color='#22c55e';
    k1.v.textContent=money(b1); k1.v.style.color='#f59e0b';
    k31.v.textContent=money(b31); k31.v.style.color='#fb7185';
    k61.v.textContent=money(b61); k61.v.style.color='#ef4444';
    k90.v.textContent=money(b90); k90.v.style.color='#dc2626';
    kOverdue.v.textContent=money(overdue); kOverdue.v.style.color=overdue>0?'#ef4444':'#22c55e';

    const pct = (n)=> total>0 ? ((n/total)*100).toFixed(1)+'%' : '0.0%';
    bBody.textContent='';
    [['Current',current,counts['Current']],['1–30 days',b1,counts['1-30']],['31–60 days',b31,counts['31-60']],['61–90 days',b61,counts['61-90']],['90+ days',b90,counts['90+']]].forEach(([label,amt,cnt])=>{
      const tr=el('tr');
      [label, money(amt), pct(amt), String(cnt)].forEach((txt,i)=>{ const td=el('td','padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));white-space:nowrap;'+(i===1?'font-weight:700;':'')); td.textContent=txt; tr.appendChild(td); });
      bBody.appendChild(tr);
    });

    const overduePct = total>0 ? ((overdue/total)*100).toFixed(1) : '0.0';
    verdict.textContent = rows.length===0 ? 'Add at least one invoice to generate an AR aging report.' : ('As of '+fmtDate(asOfDate)+', total receivables are '+money(total)+'. Overdue amount is '+money(overdue)+' ('+overduePct+'% of total). Current (not due) is '+money(current)+'.');
    verdict.style.background = overdue>0 ? 'rgba(239,68,68,0.10)' : 'rgba(34,197,94,0.10)';
    verdict.style.border = overdue>0 ? '1px solid rgba(239,68,68,0.35)' : '1px solid rgba(34,197,94,0.35)';
    return {asOfDate,items,total,current,b1,b31,b61,b90,overdue,counts};
  }
  function buildSummary(res){
    const cur=(CURRENCIES.find(c=>c.code===curSel.value)||CURRENCIES[0]).code;
    const lines=[
      'Accounts Receivable Aging Calculator — ToolsMaya',
      'Currency: '+cur,
      'As of: '+fmtDate(res.asOfDate),
      'Total receivables: '+money(res.total),
      'Current: '+money(res.current),
      '1-30 days: '+money(res.b1),
      '31-60 days: '+money(res.b31),
      '61-90 days: '+money(res.b61),
      '90+ days: '+money(res.b90),
      'Total overdue: '+money(res.overdue),
      '--- Invoices ---'
    ];
    res.items.forEach((it,idx)=>{
      lines.push((idx+1)+'. '+(it.name||'Customer')+' | '+(it.inv||'-')+' | '+money(it.amt)+' | Due: '+(it.due?fmtDate(it.due):'-')+' | Days: '+(it.due?it.days:'-')+' | '+(it.due?it.bucket:'-'));
    });
    lines.push('https://toolsmaya.com/?tool=accounts-receivable-aging-calculator');
    return lines.join('\n');
  }
  function downloadCsv(res){
    const cur=(CURRENCIES.find(c=>c.code===curSel.value)||CURRENCIES[0]).code;
    const rows=[['Currency',cur],['As of',fmtDate(res.asOfDate)],[],['Customer','Invoice #','Amount','Due Date','Days Overdue','Bucket']];
    res.items.forEach(it=>rows.push([it.name||'',it.inv||'',it.amt.toFixed(2),it.due?fmtDate(it.due):'',it.due?it.days:'',it.due?it.bucket:'']));
    rows.push([]); rows.push(['Bucket','Amount','% of total','Invoices']);
    const pct=(n)=>res.total>0?((n/res.total)*100).toFixed(2)+'%':'0.00%';
    rows.push(['Current',res.current.toFixed(2),pct(res.current),res.counts['Current']]);
    rows.push(['1-30',res.b1.toFixed(2),pct(res.b1),res.counts['1-30']]);
    rows.push(['31-60',res.b31.toFixed(2),pct(res.b31),res.counts['31-60']]);
    rows.push(['61-90',res.b61.toFixed(2),pct(res.b61),res.counts['61-90']]);
    rows.push(['90+',res.b90.toFixed(2),pct(res.b90),res.counts['90+']]);
    rows.push(['Total',res.total.toFixed(2),'100%',res.items.length]);
    const csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='accounts-receivable-aging-report.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  }

  let lastResult=null;
  function doCalculate(withAnimation){ const run=()=>{ lastResult=render(); setProgress(100,'Aging report ready.'); statusMsg.textContent='Aging calculated successfully.'; statusMsg.style.color='#22c55e'; }; if(withAnimation){ statusMsg.textContent='Calculating aging...'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; animateProgressTo(100,'Calculating buckets and totals...','Aging report ready.',run); } else { run(); } }

  addBtn.addEventListener('click', ()=>{ addRow({name:'',inv:'',amt:'',due:''}); });
  calcBtn.addEventListener('click', ()=>doCalculate(true));
  sampleBtn.addEventListener('click', ()=>{
    invBody.textContent='';
    const t=new Date();
    const iso=(d)=>d.toISOString().slice(0,10);
    const d=(n)=>{ const x=new Date(t.getTime()+n*24*60*60*1000); return iso(x); };
    [{name:'Acme Co',inv:'INV-1001',amt:'1200',due:d(-5)},{name:'Bright Studio',inv:'INV-1002',amt:'850',due:d(-25)},{name:'Nova LLC',inv:'INV-1003',amt:'2200',due:d(-45)},{name:'Pixel Works',inv:'INV-1004',amt:'500',due:d(-75)},{name:'Orbit Inc',inv:'INV-1005',amt:'3100',due:d(-95)},{name:'Green Mart',inv:'INV-1006',amt:'640',due:d(10)}].forEach(addRow);
    statusMsg.textContent='Sample invoices loaded.'; statusMsg.style.color='var(--text-muted,#9aa4b2)';
    doCalculate(true);
  });
  clearBtn.addEventListener('click', ()=>{ invBody.textContent=''; lastResult=render(); setProgress(0,'Cleared. Add invoices to start.'); statusMsg.textContent='All invoices cleared.'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; });
  copyBtn.addEventListener('click', async ()=>{ if(!lastResult) lastResult=render(); const text=buildSummary(lastResult); try{ await navigator.clipboard.writeText(text); statusMsg.textContent='Summary copied to clipboard.'; statusMsg.style.color='#22c55e'; } catch(e){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); statusMsg.textContent='Summary copied to clipboard.'; statusMsg.style.color='#22c55e'; } });
  csvBtn.addEventListener('click', ()=>{ if(!lastResult) lastResult=render(); statusMsg.textContent='Preparing CSV...'; statusMsg.style.color='var(--text-muted,#9aa4b2)'; animateProgressTo(100,'Generating CSV export...','CSV ready. Download started.', ()=>{ downloadCsv(lastResult); statusMsg.textContent='CSV downloaded.'; statusMsg.style.color='#22c55e'; }); });

  [curSel,asOf].forEach(inp=>{ inp.addEventListener('input', ()=>{ lastResult=render(); }); inp.addEventListener('change', ()=>{ lastResult=render(); }); });

  // initial rows
  sampleBtn.click();
}
