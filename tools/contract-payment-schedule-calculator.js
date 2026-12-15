// Tools Maya — Contract Payment Schedule Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Calculates contract total value, installment schedule, retainer and milestone payments.

const STORAGE_KEY = 'toolsmaya-contract-payment-schedule';

function loadPrefs(){
  try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r); }catch(e){}
  return { contractValue: 0, currency: 'USD', installments: 1, frequency: 'monthly', downPayment: 0, startDate: '', retainer: 0 };
}
function savePrefs(p){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }catch(e){} }
function clamp(v,a,b){ return Math.min(b, Math.max(a, v)); }
function fmt(n,d=2){ return isFinite(n)?Number(n.toFixed(d)).toLocaleString('en-US'):'—'; }
function fmtDate(d){ if(!d) return '—'; const m=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; const dt=new Date(d+'T00:00:00'); return dt.getDate()+'-'+m[dt.getMonth()]+'-'+dt.getFullYear(); }
function addMonths(d, n){ const dt=new Date(d+'T00:00:00'); dt.setMonth(dt.getMonth()+n); const m=String(dt.getMonth()+1).padStart(2,'0'); const day=String(dt.getDate()).padStart(2,'0'); const y=dt.getFullYear(); return y+'-'+m+'-'+day; }

export function mount(container){
  if(!container) return;
  container.innerHTML='';
  const prefs=loadPrefs();
  const root=document.createElement('div'); root.className='cps-tool';

  const style=document.createElement('style');
  style.textContent=
    '.cps-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}' +
    '.cps-tool *{box-sizing:border-box;}' +
    '.cps-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}' +
    '.cps-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}' +
    '.cps-title em{font-weight:400;font-size:.9rem;color:#6b7280;}' +
    '.cps-field{display:flex;flex-direction:column;gap:6px;min-width:0;}' +
    '.cps-field label{font-size:.85rem;color:#374151;font-weight:600;}' +
    '.cps-row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;}' +
    '.cps-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.cps-input[type=number]{width:130px;}' +
    '.cps-select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.cps-chip{display:inline-flex;align-items:center;gap:8px;border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:6px 12px;font-size:.9rem;cursor:pointer;}' +
    '.cps-chip input{appearance:none;width:16px;height:16px;border:1px solid #d1d5db;border-radius:4px;cursor:pointer;}' +
    '.cps-chip input:checked{border-color:#2563eb;background:#2563eb;}' +
    '.cps-chip input:checked::after{content:"✓";color:#fff;font-size:10px;position:absolute;}' +
    '.cps-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}' +
    '.cps-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 16px;font-size:.92rem;cursor:pointer;color:#111827;}' +
    '.cps-btn.primary{background:#2563eb;color:#fff;border-color:#2563eb;}' +
    '.cps-btn:disabled{opacity:.6;cursor:not-allowed;}' +
    '.cps-result{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:10px;}' +
    '.cps-stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;min-width:0;}' +
    '.cps-stat .k{font-size:.72rem;color:#64748b;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}' +
    '.cps-stat .v{font-size:1.15rem;font-weight:800;margin-top:4px;color:#111827;}' +
    '.cps-stat .s{font-size:.78rem;color:#64748b;margin-top:2px;}' +
    '.cps-table{width:100%;border-collapse:collapse;margin-top:12px;font-size:.88rem;}' +
    '.cps-table th,.cps-table td{border:1px solid #e5e7eb;padding:8px 10px;text-align:left;}' +
    '.cps-table th{background:#f3f4f6;font-weight:700;color:#374151;}' +
    '.cps-table tr:nth-child(even){background:#fafbfc;}' +
    '.cps-empty{text-align:center;color:#9ca3af;padding:24px;font-size:.9rem;}' +
    '.cps-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}' +
    '.cps-warning{border-left:4px solid #f59e0b;background:#fffbeb;padding:10px 14px;border-radius:0 8px 8px 0;margin-top:10px;font-size:.82rem;color:#92400e;}' +
    '@media (max-width:640px){.cps-card{padding:16px;}.cps-actions{flex-direction:column;}.cps-result{grid-template-columns:1fr;}}';
  root.appendChild(style);

  // Card 1: inputs
  const inCard=document.createElement('div'); inCard.className='cps-card';
  const inTitle=document.createElement('h2'); inTitle.className='cps-title';
  inTitle.innerHTML='<span aria-hidden="true">📋</span> Contract Payment Schedule Calculator <em>— free, private, offline</em>';
  inCard.appendChild(inTitle);
  const inNote=document.createElement('div'); inNote.className='cps-note';
  inNote.textContent='Calculate total contract value, installment amounts, retainer and a milestone/due-date payment schedule. Enter contract value, down payment, number of installments and frequency.';
  inCard.appendChild(inNote);

  const row1=document.createElement('div'); row1.className='cps-row';
  const mkField=(label,id,val,typeAttr,min,step)=>{ const w=document.createElement('div'); w.className='cps-field'; const l=document.createElement('label'); l.textContent=label; w.appendChild(l); const i=document.createElement('input'); i.type=typeAttr||'text'; i.id=id; i.value=String(val); if(min!==undefined) i.min=min; if(step!==undefined) i.step=step; i.className='cps-input'; w.appendChild(i); return {w,input:i}; };
  const fCV=mkField('Contract total value','cps-cv',prefs.contractValue,'number',0,'0.01');
  const fCur=document.createElement('div'); fCur.className='cps-field'; const fCurLab=document.createElement('label'); fCurLab.textContent='Currency'; fCur.appendChild(fCurLab); const selCur=document.createElement('select'); selCur.id='cps-cur'; selCur.className='cps-select'; [['USD','$'],['INR','₹'],['EUR','€'],['GBP','£'],['CAD','C$'],['AUD','A$']].forEach(([v,l])=>{ const o=document.createElement('option'); o.value=v; o.textContent=l+(v==='USD'?' ($)':''); if(v===prefs.currency) o.selected=true; selCur.appendChild(o); }); fCur.appendChild(selCur);
  const fDP=mkField('Down payment (advance)','cps-dp',prefs.downPayment,'number',0,'0.01');
  row1.appendChild(fCV.w); row1.appendChild(fCur); row1.appendChild(fDP.w);
  inCard.appendChild(row1);

  const row2=document.createElement('div'); row2.className='cps-row';
  const fIns=mkField('Number of installments','cps-ins',prefs.installments,'number',1,1);
  const fFreq=document.createElement('div'); fFreq.className='cps-field'; const fFreqLab=document.createElement('label'); fFreqLab.textContent='Payment frequency'; fFreq.appendChild(fFreqLab); const selFreq=document.createElement('select'); selFreq.id='cps-freq'; selFreq.className='cps-select'; [['monthly','Monthly'],['quarterly','Quarterly'],['yearly','Yearly'],['onetime','One-time']].forEach(([v,l])=>{ const o=document.createElement('option'); o.value=v; o.textContent=l; if(v===prefs.frequency) o.selected=true; selFreq.appendChild(o); }); fFreq.appendChild(selFreq);
  const fRet=mkField('Retainer (upfront fee)','cps-ret',prefs.retainer,'number',0,'0.01');
  row2.appendChild(fIns.w); row2.appendChild(fFreq); row2.appendChild(fRet.w);
  inCard.appendChild(row2);

  const fSD=mkField('Start date','cps-sd',prefs.startDate,'date');
  inCard.appendChild(fSD.w);

  const actions=document.createElement('div'); actions.className='cps-actions';
  const copyBtn=document.createElement('button'); copyBtn.className='cps-btn'; copyBtn.textContent='Copy schedule link';
  const dlBtn=document.createElement('button'); dlBtn.className='cps-btn primary'; dlBtn.textContent='Download schedule (.txt)';
  actions.appendChild(copyBtn); actions.appendChild(dlBtn);
  inCard.appendChild(actions);
  root.appendChild(inCard);

  // Card 2: results
  const resCard=document.createElement('div'); resCard.className='cps-card';
  const resTitle=document.createElement('div'); resTitle.style.fontWeight='700'; resTitle.style.marginBottom='10px'; resTitle.textContent='Payment summary';
  resCard.appendChild(resTitle);
  const results=document.createElement('div'); results.className='cps-result';
  const mkStat=(k,v,s)=>{ const box=document.createElement('div'); box.className='cps-stat'; const kk=document.createElement('div'); kk.className='k'; kk.textContent=k; const vv=document.createElement('div'); vv.className='v'; vv.textContent=v; const ss=document.createElement('div'); ss.className='s'; ss.textContent=s; box.appendChild(kk); box.appendChild(vv); box.appendChild(ss); return box; };
  const stPayable=mkStat('Total payable','—','Contract value − down payment + retainer');
  const stInstallment=mkStat('Each installment','—','Remaining ÷ number of installments');
  const stFirstDue=mkStat('First due date','—','Start date + frequency');
  results.appendChild(stPayable); results.appendChild(stInstallment); results.appendChild(stFirstDue);
  resCard.appendChild(results);
  root.appendChild(resCard);

  // Schedule table
  const tabCard=document.createElement('div'); tabCard.className='cps-card';
  const tabTitle=document.createElement('div'); tabTitle.style.fontWeight='700'; tabTitle.style.marginBottom='10px'; tabTitle.textContent='Payment schedule';
  tabCard.appendChild(tabTitle);
  const tableWrap=document.createElement('div');
  const table=document.createElement('table'); table.className='cps-table';
  const thead=document.createElement('thead');
  const trh=document.createElement('tr');
  ['#','Due date','Amount','Balance after'].forEach(h=>{ const th=document.createElement('th'); th.textContent=h; trh.appendChild(th); });
  thead.appendChild(trh); table.appendChild(thead);
  const tbody=document.createElement('tbody'); table.appendChild(tbody);
  tableWrap.appendChild(table);
  const empty=document.createElement('div'); empty.className='cps-empty'; empty.textContent='Enter values to generate schedule';
  tableWrap.appendChild(empty);
  tabCard.appendChild(tableWrap);
  root.appendChild(tabCard);

  const warn=document.createElement('div'); warn.className='cps-warning';
  warn.textContent='Disclaimer: This calculator is for estimation only and does not constitute legal or financial advice. Review actual contract terms with a qualified professional.';
  root.appendChild(warn);
  const note=document.createElement('div'); note.className='cps-note';
  note.textContent='Everything runs in your browser. No contract data is uploaded or stored on any server.';
  root.appendChild(note);
  container.appendChild(root);

  const allInputs=[fCV.input,fDP.input,fIns.input,fRet.input,fSD.input];

  function getCurrency(){ return selCur.value; }
  function getFrequency(){ return selFreq.value; }
  function readVals(){ return { contractValue:parseFloat(fCV.input.value)||0, currency:getCurrency(), installments:parseInt(fIns.input.value,10)||1, frequency:getFrequency(), downPayment:parseFloat(fDP.input.value)||0, startDate:fSD.input.value, retainer:parseFloat(fRet.input.value)||0 }; }
  function sym(c){ const m={USD:'$',INR:'₹',EUR:'€',GBP:'£',CAD:'C$',AUD:'A$'}; return m[c]||'$'; }

  function update(){ const v=readVals(); prefs.contractValue=v.contractValue; prefs.currency=v.currency; prefs.installments=v.installments; prefs.frequency=v.frequency; prefs.downPayment=v.downPayment; prefs.startDate=v.startDate; prefs.retainer=v.retainer; savePrefs(prefs);

  const payable=v.contractValue - v.downPayment + v.retainer;
  const remaining=Math.max(0,payable);
  const perInstallment=v.installments>0?remaining/v.installments:0;
  const firstDue=v.startDate?addMonths(v.startDate, v.frequency==='monthly'?1: v.frequency==='quarterly'?3: v.frequency==='yearly'?12:0):'—';

  stPayable.querySelector('.v').textContent=sym(v.currency)+fmt(payable,2);
  stPayable.querySelector('.s').textContent='Contract value − down payment + retainer';
  stInstallment.querySelector('.v').textContent=sym(v.currency)+fmt(perInstallment,2);
  stInstallment.querySelector('.s').textContent='Remaining ÷ '+v.installments+' installment(s)';
  stFirstDue.querySelector('.v').textContent=fmtDate(firstDue);
  stFirstDue.querySelector('.s').textContent='First payment due';

  tbody.innerHTML='';
  if(v.installments>0 && remaining>0){
    empty.style.display='none'; table.style.display='table';
    let balance=remaining;
    let due=v.startDate||'';
    for(let i=1;i<=v.installments;i++){
      if(i===1){ due=v.startDate; } else { due=addMonths(due, v.frequency==='monthly'?1: v.frequency==='quarterly'?3: v.frequency==='yearly'?12:0); }
      const amt=Math.min(perInstallment, balance);
      balance=Math.max(0,balance-amt);
      const tr=document.createElement('tr');
      const td1=document.createElement('td'); td1.textContent=i;
      const td2=document.createElement('td'); td2.textContent=fmtDate(due);
      const td3=document.createElement('td'); td3.textContent=sym(v.currency)+fmt(amt,2);
      const td4=document.createElement('td'); td4.textContent=sym(v.currency)+fmt(balance,2);
      tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3); tr.appendChild(td4); tbody.appendChild(tr);
    }
  } else {
    empty.style.display='block'; table.style.display='none';
  }
  }

  allInputs.forEach(i=>i.addEventListener('input',update));
  selCur.addEventListener('change',update); selFreq.addEventListener('change',update);
  update();

  copyBtn.addEventListener('click',()=>{ const v=readVals(); const url=new URL(location.origin+'/?tool=contract-payment-schedule-calculator'); url.searchParams.set('contractValue',v.contractValue); url.searchParams.set('currency',v.currency); url.searchParams.set('installments',v.installments); url.searchParams.set('frequency',v.frequency); url.searchParams.set('downPayment',v.downPayment); url.searchParams.set('startDate',v.startDate); url.searchParams.set('retainer',v.retainer); const text=url.toString(); const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy schedule link';},1500); }; if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(fb); } else fb(); function fb(){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); done();}catch(e){} document.body.removeChild(ta); } });

  dlBtn.addEventListener('click',()=>{ const v=readVals(); const payable=v.contractValue - v.downPayment + v.retainer; const remaining=Math.max(0,payable); const perInstallment=v.installments>0?remaining/v.installments:0; let lines=['Contract Payment Schedule','========================','Contract value: '+sym(v.currency)+fmt(v.contractValue,2),'Down payment: '+sym(v.currency)+fmt(v.downPayment,2),'Retainer: '+sym(v.currency)+fmt(v.retainer,2),'Total payable: '+sym(v.currency)+fmt(payable,2),'Installments: '+v.installments+' ('+v.frequency+')','Currency: '+v.currency,'Start date: '+fmtDate(v.startDate),'','Payment Schedule:','---------------']; let balance=remaining; let due=v.startDate||''; for(let i=1;i<=v.installments;i++){ if(i===1) due=v.startDate; else due=addMonths(due, v.frequency==='monthly'?1: v.frequency==='quarterly'?3: v.frequency==='yearly'?12:0); const amt=Math.min(perInstallment, balance); balance=Math.max(0,balance-amt); lines.push(i+'. '+fmtDate(due)+' — '+sym(v.currency)+fmt(amt,2)+' (balance: '+sym(v.currency)+fmt(balance,2)+')'); } lines.push('','Note: Estimation only. Not legal or financial advice.'); const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='contract-payment-schedule.txt'; a.click(); URL.revokeObjectURL(url); });

  try{ const sp=new URLSearchParams(location.search); const set=(id,val)=>{ if(val!==null){ const el=document.getElementById(id); if(el) el.value=val; } }; set('cps-cv',sp.get('contractValue')); if(sp.get('currency')!==null) selCur.value=sp.get('currency'); set('cps-dp',sp.get('downPayment')); set('cps-ins',sp.get('installments')); if(sp.get('frequency')!==null) selFreq.value=sp.get('frequency'); set('cps-ret',sp.get('retainer')); set('cps-sd',sp.get('startDate')); update(); }catch(e){}
}
