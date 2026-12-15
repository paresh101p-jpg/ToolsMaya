// Tools Maya — Life Insurance Coverage Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Estimates recommended life insurance coverage using the Human Life Value approach.

const STORAGE_KEY = 'toolsmaya-life-insurance-coverage';

function loadPrefs(){
  try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r); }catch(e){}
  return { annualIncome: 0, currency: 'USD', yearsToRetirement: 25, existingCoverage: 0, outstandingDebt: 0, futureExpenses: 0, savings: 0, incomeMultiplier: 10 };
}
function savePrefs(p){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }catch(e){} }
function fmt(n,d=2){ return isFinite(n)?Number(n.toFixed(d)).toLocaleString('en-US'):'—'; }
function sym(c){ const m={USD:'$',INR:'₹',EUR:'€',GBP:'£',CAD:'C$',AUD:'A$'}; return m[c]||'$'; }

export function mount(container){
  if(!container) return;
  container.innerHTML='';
  const prefs=loadPrefs();
  const root=document.createElement('div'); root.className='lic-tool';

  const style=document.createElement('style');
  style.textContent=
    '.lic-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}' +
    '.lic-tool *{box-sizing:border-box;}' +
    '.lic-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}' +
    '.lic-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}' +
    '.lic-title em{font-weight:400;font-size:.9rem;color:#6b7280;}' +
    '.lic-field{display:flex;flex-direction:column;gap:6px;min-width:0;}' +
    '.lic-field label{font-size:.85rem;color:#374151;font-weight:600;}' +
    '.lic-row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;}' +
    '.lic-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.lic-input[type=number]{width:140px;}' +
    '.lic-select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.lic-chip{display:inline-flex;align-items:center;gap:8px;border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:6px 12px;font-size:.9rem;cursor:pointer;}' +
    '.lic-chip input{appearance:none;width:16px;height:16px;border:1px solid #d1d5db;border-radius:4px;cursor:pointer;}' +
    '.lic-chip input:checked{border-color:#2563eb;background:#2563eb;}' +
    '.lic-chip input:checked::after{content:"✓";color:#fff;font-size:10px;position:absolute;}' +
    '.lic-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}' +
    '.lic-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 16px;font-size:.92rem;cursor:pointer;color:#111827;}' +
    '.lic-btn.primary{background:#2563eb;color:#fff;border-color:#2563eb;}' +
    '.lic-btn:disabled{opacity:.6;cursor:not-allowed;}' +
    '.lic-result{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:10px;}' +
    '.lic-stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;min-width:0;}' +
    '.lic-stat .k{font-size:.72rem;color:#64748b;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}' +
    '.lic-stat .v{font-size:1.15rem;font-weight:800;margin-top:4px;color:#111827;}' +
    '.lic-stat .s{font-size:.78rem;color:#64748b;margin-top:2px;}' +
    '.lic-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}' +
    '.lic-warning{border-left:4px solid #f59e0b;background:#fffbeb;padding:10px 14px;border-radius:0 8px 8px 0;margin-top:10px;font-size:.82rem;color:#92400e;}' +
    '@media (max-width:640px){.lic-card{padding:16px;}.lic-actions{flex-direction:column;}.lic-result{grid-template-columns:1fr;}}';
  root.appendChild(style);

  // Card 1: inputs
  const inCard=document.createElement('div'); inCard.className='lic-card';
  const inTitle=document.createElement('h2'); inTitle.className='lic-title';
  inTitle.innerHTML='<span aria-hidden="true">🛡️</span> Life Insurance Coverage Calculator <em>— free, private, offline</em>';
  inCard.appendChild(inTitle);
  const inNote=document.createElement('div'); inNote.className='lic-note';
  inNote.textContent='Estimate recommended life cover using the Human Life Value approach. Enter annual income, working years left, debts, future expenses, existing cover and savings.';
  inCard.appendChild(inNote);

  const row1=document.createElement('div'); row1.className='lic-row';
  const mkField=(label,id,val,typeAttr,min,step)=>{ const w=document.createElement('div'); w.className='lic-field'; const l=document.createElement('label'); l.textContent=label; w.appendChild(l); const i=document.createElement('input'); i.type=typeAttr||'text'; i.id=id; i.value=String(val); if(min!==undefined) i.min=min; if(step!==undefined) i.step=step; i.className='lic-input'; w.appendChild(i); return {w,input:i}; };
  const fAI=mkField('Annual income','lic-ai',prefs.annualIncome,'number',0,'0.01');
  const fCur=document.createElement('div'); fCur.className='lic-field'; const fCurLab=document.createElement('label'); fCurLab.textContent='Currency'; fCur.appendChild(fCurLab); const selCur=document.createElement('select'); selCur.id='lic-cur'; selCur.className='lic-select'; [['USD','$'],['INR','₹'],['EUR','€'],['GBP','£'],['CAD','C$'],['AUD','A$']].forEach(([v,l])=>{ const o=document.createElement('option'); o.value=v; o.textContent=l+(v==='USD'?' ($)':''); if(v===prefs.currency) o.selected=true; selCur.appendChild(o); }); fCur.appendChild(selCur);
  const fEC=mkField('Existing coverage','lic-ec',prefs.existingCoverage,'number',0,'0.01');
  row1.appendChild(fAI.w); row1.appendChild(fCur); row1.appendChild(fEC.w);
  inCard.appendChild(row1);

  const row2=document.createElement('div'); row2.className='lic-row';
  const fYR=mkField('Years to retirement','lic-yr',prefs.yearsToRetirement,'number',0,1);
  const fOD=mkField('Outstanding debt','lic-od',prefs.outstandingDebt,'number',0,'0.01');
  const fFE=mkField('Future expenses (edu, etc.)','lic-fe',prefs.futureExpenses,'number',0,'0.01');
  row2.appendChild(fYR.w); row2.appendChild(fOD.w); row2.appendChild(fFE.w);
  inCard.appendChild(row2);

  const row3=document.createElement('div'); row3.className='lic-row';
  const fSV=mkField('Current savings','lic-sv',prefs.savings,'number',0,'0.01');
  const fIM=mkField('Income multiplier (×)','lic-im',prefs.incomeMultiplier,'number',1,1);
  row3.appendChild(fSV.w); row3.appendChild(fIM.w);
  inCard.appendChild(row3);

  const actions=document.createElement('div'); actions.className='lic-actions';
  const copyBtn=document.createElement('button'); copyBtn.className='lic-btn'; copyBtn.textContent='Copy result link';
  const dlBtn=document.createElement('button'); dlBtn.className='lic-btn primary'; dlBtn.textContent='Download summary (.txt)';
  actions.appendChild(copyBtn); actions.appendChild(dlBtn);
  inCard.appendChild(actions);
  root.appendChild(inCard);

  // Card 2: results
  const resCard=document.createElement('div'); resCard.className='lic-card';
  const resTitle=document.createElement('div'); resTitle.style.fontWeight='700'; resTitle.style.marginBottom='10px'; resTitle.textContent='Recommended coverage';
  resCard.appendChild(resTitle);
  const results=document.createElement('div'); results.className='lic-result';
  const mkStat=(k,v,s)=>{ const box=document.createElement('div'); box.className='lic-stat'; const kk=document.createElement('div'); kk.className='k'; kk.textContent=k; const vv=document.createElement('div'); vv.className='v'; vv.textContent=v; const ss=document.createElement('div'); ss.className='s'; ss.textContent=s; box.appendChild(kk); box.appendChild(vv); box.appendChild(ss); return box; };
  const stHlv=mkStat('Human Life Value','—','Income × years to retirement');
  const stNetNeed=mkStat('Net coverage need','—','Total needs − existing cover − savings');
  stNetNeed.querySelector('.v').classList.add('lic-big');
  const stGap=mkStat('Coverage gap','—','Additional cover recommended');
  results.appendChild(stHlv); results.appendChild(stNetNeed); results.appendChild(stGap);
  resCard.appendChild(results);
  root.appendChild(resCard);

  const style2=document.createElement('style');
  style2.textContent='.lic-big{font-size:1.4rem!important;color:#1d4ed8!important;}';
  root.appendChild(style2);

  const warn=document.createElement('div'); warn.className='lic-warning';
  warn.textContent='Disclaimer: This is an estimation tool only and does not constitute financial or insurance advice. Consult a qualified advisor before buying any policy.';
  root.appendChild(warn);
  const note=document.createElement('div'); note.className='lic-note';
  note.textContent='Everything runs in your browser. No personal or financial data is uploaded or stored on any server.';
  root.appendChild(note);
  container.appendChild(root);

  const allInputs=[fAI.input,fEC.input,fYR.input,fOD.input,fFE.input,fSV.input,fIM.input];

  function getCurrency(){ return selCur.value; }
  function readVals(){ return { annualIncome:parseFloat(fAI.input.value)||0, currency:getCurrency(), yearsToRetirement:parseInt(fYR.input.value,10)||0, existingCoverage:parseFloat(fEC.input.value)||0, outstandingDebt:parseFloat(fOD.input.value)||0, futureExpenses:parseFloat(fFE.input.value)||0, savings:parseFloat(fSV.input.value)||0, incomeMultiplier:parseFloat(fIM.input.value)||10 }; }

  function update(){ const v=readVals(); prefs.annualIncome=v.annualIncome; prefs.currency=v.currency; prefs.yearsToRetirement=v.yearsToRetirement; prefs.existingCoverage=v.existingCoverage; prefs.outstandingDebt=v.outstandingDebt; prefs.futureExpenses=v.futureExpenses; prefs.savings=v.savings; prefs.incomeMultiplier=v.incomeMultiplier; savePrefs(prefs);

  const hlv=v.annualIncome * v.yearsToRetirement * v.incomeMultiplier/10;
  const totalNeeds=hlv + v.outstandingDebt + v.futureExpenses;
  const netNeed=Math.max(0,totalNeeds - v.existingCoverage - v.savings);

  stHlv.querySelector('.v').textContent=sym(v.currency)+fmt(hlv,0);
  stHlv.querySelector('.s').textContent='Income × years × multiplier';
  stNetNeed.querySelector('.v').textContent=sym(v.currency)+fmt(netNeed,0);
  stNetNeed.querySelector('.s').textContent='Recommended life cover';
  stGap.querySelector('.v').textContent=sym(v.currency)+fmt(Math.max(0,netNeed),0);
  stGap.querySelector('.s').textContent='Additional cover suggested';
  }

  allInputs.forEach(i=>i.addEventListener('input',update));
  selCur.addEventListener('change',update);
  update();

  copyBtn.addEventListener('click',()=>{ const v=readVals(); const url=new URL(location.origin+'/?tool=life-insurance-coverage-calculator'); url.searchParams.set('annualIncome',v.annualIncome); url.searchParams.set('currency',v.currency); url.searchParams.set('yearsToRetirement',v.yearsToRetirement); url.searchParams.set('existingCoverage',v.existingCoverage); url.searchParams.set('outstandingDebt',v.outstandingDebt); url.searchParams.set('futureExpenses',v.futureExpenses); url.searchParams.set('savings',v.savings); url.searchParams.set('incomeMultiplier',v.incomeMultiplier); const text=url.toString(); const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); }; if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(fb); } else fb(); function fb(){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); done();}catch(e){} document.body.removeChild(ta); } });

  dlBtn.addEventListener('click',()=>{ const v=readVals(); const hlv=v.annualIncome * v.yearsToRetirement * v.incomeMultiplier/10; const totalNeeds=hlv + v.outstandingDebt + v.futureExpenses; const netNeed=Math.max(0,totalNeeds - v.existingCoverage - v.savings); let lines=['Life Insurance Coverage Summary','==============================','Currency: '+v.currency,'Annual income: '+sym(v.currency)+fmt(v.annualIncome,0),'Years to retirement: '+v.yearsToRetirement,'Income multiplier: ×'+v.incomeMultiplier,'','Human Life Value: '+sym(v.currency)+fmt(hlv,0),'Outstanding debt: '+sym(v.currency)+fmt(v.outstandingDebt,0),'Future expenses: '+sym(v.currency)+fmt(v.futureExpenses,0),'Total needs: '+sym(v.currency)+fmt(totalNeeds,0),'Existing coverage: '+sym(v.currency)+fmt(v.existingCoverage,0),'Current savings: '+sym(v.currency)+fmt(v.savings,0),'','Recommended life cover: '+sym(v.currency)+fmt(netNeed,0),'Additional cover suggested: '+sym(v.currency)+fmt(Math.max(0,netNeed),0),'','Note: Estimation only. Not financial or insurance advice. Consult a qualified advisor.']; const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='life-insurance-coverage.txt'; a.click(); URL.revokeObjectURL(url); });

  try{ const sp=new URLSearchParams(location.search); const set=(id,val)=>{ if(val!==null){ const el=document.getElementById(id); if(el) el.value=val; } }; set('lic-ai',sp.get('annualIncome')); if(sp.get('currency')!==null) selCur.value=sp.get('currency'); set('lic-yr',sp.get('yearsToRetirement')); set('lic-ec',sp.get('existingCoverage')); set('lic-od',sp.get('outstandingDebt')); set('lic-fe',sp.get('futureExpenses')); set('lic-sv',sp.get('savings')); set('lic-im',sp.get('incomeMultiplier')); update(); }catch(e){}
}
