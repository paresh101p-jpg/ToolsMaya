// Tools Maya — Loan Affordability Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Calculates maximum affordable loan amount and EMI based on income, existing EMIs, rate and term.

const STORAGE_KEY = 'toolsmaya-loan-affordability';

function loadPrefs(){
  try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r); }catch(e){}
  return { monthlyIncome: 0, currency: 'USD', existingEmi: 0, affordRatio: 40, interestRate: 8.5, termYears: 20 };
}
function savePrefs(p){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }catch(e){} }
function fmt(n,d=2){ return isFinite(n)?Number(n.toFixed(d)).toLocaleString('en-US'):'—'; }
function sym(c){ const m={USD:'$',INR:'₹',EUR:'€',GBP:'£',CAD:'C$',AUD:'A$'}; return m[c]||'$'; }

// Present value of an annuity: P = EMI * (1 - (1+r)^-n) / r
function pvOfAnnuity(emi, monthlyRate, n){
  if(monthlyRate===0) return emi*n;
  return emi*(1-Math.pow(1+monthlyRate,-n))/monthlyRate;
}

export function mount(container){
  if(!container) return;
  container.innerHTML='';
  const prefs=loadPrefs();
  const root=document.createElement('div'); root.className='laf-tool';

  const style=document.createElement('style');
  style.textContent=
    '.laf-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}' +
    '.laf-tool *{box-sizing:border-box;}' +
    '.laf-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}' +
    '.laf-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}' +
    '.laf-title em{font-weight:400;font-size:.9rem;color:#6b7280;}' +
    '.laf-field{display:flex;flex-direction:column;gap:6px;min-width:0;}' +
    '.laf-field label{font-size:.85rem;color:#374151;font-weight:600;}' +
    '.laf-row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;}' +
    '.laf-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.laf-input[type=number]{width:140px;}' +
    '.laf-select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.laf-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}' +
    '.laf-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 16px;font-size:.92rem;cursor:pointer;color:#111827;}' +
    '.laf-btn.primary{background:#2563eb;color:#fff;border-color:#2563eb;}' +
    '.laf-btn:disabled{opacity:.6;cursor:not-allowed;}' +
    '.laf-result{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:10px;}' +
    '.laf-stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;min-width:0;}' +
    '.laf-stat .k{font-size:.72rem;color:#64748b;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}' +
    '.laf-stat .v{font-size:1.15rem;font-weight:800;margin-top:4px;color:#111827;}' +
    '.laf-stat .s{font-size:.78rem;color:#64748b;margin-top:2px;}' +
    '.laf-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}' +
    '.laf-warning{border-left:4px solid #f59e0b;background:#fffbeb;padding:10px 14px;border-radius:0 8px 8px 0;margin-top:10px;font-size:.82rem;color:#92400e;}' +
    '@media (max-width:640px){.laf-card{padding:16px;}.laf-actions{flex-direction:column;}.laf-result{grid-template-columns:1fr;}}';
  root.appendChild(style);

  // Card 1: inputs
  const inCard=document.createElement('div'); inCard.className='laf-card';
  const inTitle=document.createElement('h2'); inTitle.className='laf-title';
  inTitle.innerHTML='<span aria-hidden="true">🏦</span> Loan Affordability Calculator <em>— free, private, offline</em>';
  inCard.appendChild(inTitle);
  const inNote=document.createElement('div'); inNote.className='laf-note';
  inNote.textContent='Work out how much loan you can afford based on monthly income, existing EMIs, interest rate and loan term. Shows max loan amount and affordable EMI.';
  inCard.appendChild(inNote);

  const row1=document.createElement('div'); row1.className='laf-row';
  const mkField=(label,id,val,typeAttr,min,step)=>{ const w=document.createElement('div'); w.className='laf-field'; const l=document.createElement('label'); l.textContent=label; w.appendChild(l); const i=document.createElement('input'); i.type=typeAttr||'text'; i.id=id; i.value=String(val); if(min!==undefined) i.min=min; if(step!==undefined) i.step=step; i.className='laf-input'; w.appendChild(i); return {w,input:i}; };
  const fMI=mkField('Monthly income','laf-mi',prefs.monthlyIncome,'number',0,'0.01');
  const fCur=document.createElement('div'); fCur.className='laf-field'; const fCurLab=document.createElement('label'); fCurLab.textContent='Currency'; fCur.appendChild(fCurLab); const selCur=document.createElement('select'); selCur.id='laf-cur'; selCur.className='laf-select'; [['USD','$'],['INR','₹'],['EUR','€'],['GBP','£'],['CAD','C$'],['AUD','A$']].forEach(([v,l])=>{ const o=document.createElement('option'); o.value=v; o.textContent=l+(v==='USD'?' ($)':''); if(v===prefs.currency) o.selected=true; selCur.appendChild(o); }); fCur.appendChild(selCur);
  const fEE=mkField('Existing monthly EMIs','laf-ee',prefs.existingEmi,'number',0,'0.01');
  row1.appendChild(fMI.w); row1.appendChild(fCur); row1.appendChild(fEE.w);
  inCard.appendChild(row1);

  const row2=document.createElement('div'); row2.className='laf-row';
  const fAR=mkField('Affordability ratio (%)','laf-ar',prefs.affordRatio,'number',0,1);
  const fIR=mkField('Interest rate (annual %)','laf-ir',prefs.interestRate,'number',0,'0.01');
  const fTY=mkField('Loan term (years)','laf-ty',prefs.termYears,'number',1,1);
  row2.appendChild(fAR.w); row2.appendChild(fIR.w); row2.appendChild(fTY.w);
  inCard.appendChild(row2);

  const actions=document.createElement('div'); actions.className='laf-actions';
  const copyBtn=document.createElement('button'); copyBtn.className='laf-btn'; copyBtn.textContent='Copy result link';
  const dlBtn=document.createElement('button'); dlBtn.className='laf-btn primary'; dlBtn.textContent='Download summary (.txt)';
  actions.appendChild(copyBtn); actions.appendChild(dlBtn);
  inCard.appendChild(actions);
  root.appendChild(inCard);

  // Card 2: results
  const resCard=document.createElement('div'); resCard.className='laf-card';
  const resTitle=document.createElement('div'); resTitle.style.fontWeight='700'; resTitle.style.marginBottom='10px'; resTitle.textContent='Affordability summary';
  resCard.appendChild(resTitle);
  const results=document.createElement('div'); results.className='laf-result';
  const mkStat=(k,v,s)=>{ const box=document.createElement('div'); box.className='laf-stat'; const kk=document.createElement('div'); kk.className='k'; kk.textContent=k; const vv=document.createElement('div'); vv.className='v'; vv.textContent=v; const ss=document.createElement('div'); ss.className='s'; ss.textContent=s; box.appendChild(kk); box.appendChild(vv); box.appendChild(ss); return box; };
  const stMaxEmi=mkStat('Max affordable EMI','—','Income × ratio − existing EMIs');
  const stMaxLoan=mkStat('Max loan amount','—','Present value of affordable EMI');
  const stTotalInt=mkStat('Total interest','—','Total paid − loan amount');
  results.appendChild(stMaxEmi); results.appendChild(stMaxLoan); results.appendChild(stTotalInt);
  resCard.appendChild(results);
  root.appendChild(resCard);

  const warn=document.createElement('div'); warn.className='laf-warning';
  warn.textContent='Disclaimer: This is an estimation tool only and does not constitute financial advice. Actual eligibility depends on lender policies, credit score and documentation.';
  root.appendChild(warn);
  const note=document.createElement('div'); note.className='laf-note';
  note.textContent='Everything runs in your browser. No financial data is uploaded or stored on any server.';
  root.appendChild(note);
  container.appendChild(root);

  const allInputs=[fMI.input,fEE.input,fAR.input,fIR.input,fTY.input];

  function getCurrency(){ return selCur.value; }
  function readVals(){ return { monthlyIncome:parseFloat(fMI.input.value)||0, currency:getCurrency(), existingEmi:parseFloat(fEE.input.value)||0, affordRatio:parseFloat(fAR.input.value)||40, interestRate:parseFloat(fIR.input.value)||8.5, termYears:parseInt(fTY.input.value,10)||20 }; }

  function update(){ const v=readVals(); prefs.monthlyIncome=v.monthlyIncome; prefs.currency=v.currency; prefs.existingEmi=v.existingEmi; prefs.affordRatio=v.affordRatio; prefs.interestRate=v.interestRate; prefs.termYears=v.termYears; savePrefs(prefs);

  const grossAffordableEmi=v.monthlyIncome*(v.affordRatio/100);
  const maxEmi=Math.max(0,grossAffordableEmi - v.existingEmi);
  const monthlyRate=v.interestRate/100/12;
  const n=v.termYears*12;
  const maxLoan=pvOfAnnuity(maxEmi, monthlyRate, n);
  const totalPaid=maxEmi*n;
  const totalInt=Math.max(0,totalPaid-maxLoan);

  stMaxEmi.querySelector('.v').textContent=sym(v.currency)+fmt(maxEmi,0);
  stMaxEmi.querySelector('.s').textContent='Max monthly EMI you can afford';
  stMaxLoan.querySelector('.v').textContent=sym(v.currency)+fmt(maxLoan,0);
  stMaxLoan.querySelector('.s').textContent='Maximum loan amount';
  stTotalInt.querySelector('.v').textContent=sym(v.currency)+fmt(totalInt,0);
  stTotalInt.querySelector('.s').textContent='Total interest over '+v.termYears+' year(s)';
  }

  allInputs.forEach(i=>i.addEventListener('input',update));
  selCur.addEventListener('change',update);
  update();

  copyBtn.addEventListener('click',()=>{ const v=readVals(); const url=new URL(location.origin+'/?tool=loan-affordability-calculator'); url.searchParams.set('monthlyIncome',v.monthlyIncome); url.searchParams.set('currency',v.currency); url.searchParams.set('existingEmi',v.existingEmi); url.searchParams.set('affordRatio',v.affordRatio); url.searchParams.set('interestRate',v.interestRate); url.searchParams.set('termYears',v.termYears); const text=url.toString(); const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); }; if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(fb); } else fb(); function fb(){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); done();}catch(e){} document.body.removeChild(ta); } });

  dlBtn.addEventListener('click',()=>{ const v=readVals(); const grossAffordableEmi=v.monthlyIncome*(v.affordRatio/100); const maxEmi=Math.max(0,grossAffordableEmi - v.existingEmi); const monthlyRate=v.interestRate/100/12; const n=v.termYears*12; const maxLoan=pvOfAnnuity(maxEmi, monthlyRate, n); const totalPaid=maxEmi*n; const totalInt=Math.max(0,totalPaid-maxLoan); let lines=['Loan Affordability Summary','==========================','Currency: '+v.currency,'Monthly income: '+sym(v.currency)+fmt(v.monthlyIncome,0),'Existing monthly EMIs: '+sym(v.currency)+fmt(v.existingEmi,0),'Affordability ratio: '+v.affordRatio+'%','Interest rate (annual): '+v.interestRate+'%','Loan term: '+v.termYears+' year(s)','','Max affordable EMI: '+sym(v.currency)+fmt(maxEmi,0),'Maximum loan amount: '+sym(v.currency)+fmt(maxLoan,0),'Total interest payable: '+sym(v.currency)+fmt(totalInt,0),'Total amount payable: '+sym(v.currency)+fmt(totalPaid,0),'','Note: Estimation only. Not financial advice. Actual eligibility depends on lender.']; const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='loan-affordability.txt'; a.click(); URL.revokeObjectURL(url); });

  try{ const sp=new URLSearchParams(location.search); const set=(id,val)=>{ if(val!==null){ const el=document.getElementById(id); if(el) el.value=val; } }; set('laf-mi',sp.get('monthlyIncome')); if(sp.get('currency')!==null) selCur.value=sp.get('currency'); set('laf-ee',sp.get('existingEmi')); set('laf-ar',sp.get('affordRatio')); set('laf-ir',sp.get('interestRate')); set('laf-ty',sp.get('termYears')); update(); }catch(e){}
}
