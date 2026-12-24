/*
 * ACA Premium Tax Credit & Health Subsidy Estimator
 * 100% client-side. No uploads, no sign-up, no ads. Educational estimate only.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
const FPL=[0,15650,21150,26650,32150,37650,43150,48650,54150];
const BRACKETS=[
  {upTo:150,low:0.020,high:0.020},
  {upTo:200,low:0.020,high:0.040},
  {upTo:250,low:0.040,high:0.055},
  {upTo:300,low:0.055,high:0.070},
  {upTo:400,low:0.070,high:0.085}
];
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeSelect(label,id,options){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.selected)op.selected=true;sel.appendChild(op);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function makeField(label,id,value,type,step,min,max){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const input=document.createElement('input');input.style.cssText=inputStyle;input.id=id;input.type=type||'text';input.value=value;if(step)input.step=step;if(min!=null)input.min=min;if(max!=null)input.max=max;wrap.appendChild(lab);wrap.appendChild(input);return {wrap,input};}
function fmtMoney(n){if(!isFinite(n))return '$0.00';const sign=n<0?'-':'';const v=Math.abs(n);return sign+'$'+v.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});}
function safeNum(v){const n=parseFloat(v);return isFinite(n)?n:0;}
function clamp(n,min,max){return Math.max(min,Math.min(max,n));}
function escCsv(v){const s=String(v==null?'':v);if(/[",\n]/.test(s))return '"'+s.replace(/"/g,'""')+'"';return s;}

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='ACA Premium Tax Credit & Health Subsidy Estimator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Estimate your Affordable Care Act premium tax credit without handing your income to a lead-gen broker. Enter household size, estimated MAGI, and the monthly price of the benchmark Silver plan to see your expected contribution, monthly subsidy, and net premium. Educational estimate only — confirm on Healthcare.gov. 100% local and private.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const settings=document.createElement('div'); settings.style.cssText=cardStyle; settings.appendChild(sectionTitle('Household & Income'));
  const sg=makeGrid('220px');
  const household=makeSelect('Household size','aca-size',[1,2,3,4,5,6,7,8].map(function(n){return {value:String(n),label:String(n)+(n===4?' (default)':''),selected:n===4};}));
  const magi=makeField('Estimated annual household MAGI','aca-magi','62000','number','100','0');
  const filing=makeSelect('Tax filing status','aca-filing',[
    {value:'single',label:'Single',selected:true},{value:'joint',label:'Married filing jointly'},{value:'separate',label:'Married filing separately'},{value:'hoh',label:'Head of household'}
  ]);
  const premium=makeField('Benchmark Silver plan (monthly)','aca-premium','620','number','1','0');
  [household,magi,filing,premium].forEach(function(f){sg.appendChild(f.wrap);}); settings.appendChild(sg);
  const hint=document.createElement('div'); hint.style.cssText='font-size:0.8rem;color:var(--muted);margin-top:10px;line-height:1.5;'; hint.textContent='MAGI is roughly adjusted gross income plus tax-exempt interest and certain deductions. The benchmark is the second-lowest-cost Silver plan in your rating area. FPL figures shown are 2025 48-state reference values and are editable by checking current official tables.';
  settings.appendChild(hint); root.appendChild(settings);

  const fplCard=document.createElement('div'); fplCard.style.cssText=cardStyle; fplCard.appendChild(sectionTitle('Federal Poverty Level Reference (Optional)'));
  const fg=makeGrid('220px');
  const fplInput=makeField('FPL amount for your household size','aca-fpl',String(FPL[4]),'number','1','1');
  fg.appendChild(fplInput.wrap); fplCard.appendChild(fg); root.appendChild(fplCard);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Estimate & Export'));
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Estimate Subsidy';
  const csvBtn=document.createElement('button'); csvBtn.type='button'; csvBtn.style.cssText=btnSecondary; csvBtn.textContent='Download CSV Estimate';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  actionRow.appendChild(calcBtn); actionRow.appendChild(csvBtn); actionRow.appendChild(resetBtn); actionCard.appendChild(actionRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(msg);
  root.appendChild(actionCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Premium Tax Credit Estimate'));
  const summaryGrid=makeGrid('190px'); resultCard.appendChild(summaryGrid);
  const flags=document.createElement('div'); flags.style.cssText='font-size:0.86rem;color:var(--text);line-height:1.7;margin-top:12px;padding:12px;border-radius:10px;background:var(--bg);border:1px solid var(--border-outer);'; resultCard.appendChild(flags);
  const disclaimer=document.createElement('div'); disclaimer.style.cssText='font-size:0.8rem;color:var(--muted);line-height:1.6;margin-top:12px;'; disclaimer.textContent='This is an educational estimate using approximate ACA contribution percentages and 2025 48-state FPL reference amounts. Actual premium tax credit depends on official FPL tables for the coverage year, your exact MAGI, enrollment in a Marketplace plan, and reconciliation on Form 8962. It is not tax advice.';
  resultCard.appendChild(disclaimer); root.appendChild(resultCard);

  function applicablePct(ratio){
    if(ratio<150) return 0.020;
    for(let i=0;i<BRACKETS.length;i++){
      const b=BRACKETS[i];
      const prev=i===0?150:BRACKETS[i-1].upTo;
      if(ratio<=b.upTo){const t=(ratio-prev)/(b.upTo-prev);return b.low+(b.high-b.low)*t;}
    }
    return 0.085;
  }
  let last=null;
  function render(){
    const size=clamp(Math.round(safeNum(household.select.value)),1,8);
    const income=Math.max(0,safeNum(magi.input.value));
    const monthlyPrem=Math.max(0,safeNum(premium.input.value));
    const fpl=Math.max(1,safeNum(fplInput.input.value));
    const ratio=(income/fpl)*100;
    const pct=applicablePct(ratio);
    const annualPrem=monthlyPrem*12;
    const expectedAnnual=Math.min(income*pct,annualPrem);
    const annualCredit=ratio>=400 ? Math.max(0,annualPrem-income*0.085) : Math.max(0,annualPrem-expectedAnnual);
    const monthlyCredit=annualCredit/12;
    const netMonthly=Math.max(0,monthlyPrem-monthlyCredit);
    const extra=[];
    if(ratio<100) extra.push('Below 100% FPL: in Medicaid expansion states you may qualify for Medicaid instead of a Marketplace subsidy; in non-expansion states rules differ.');
    if(ratio>=400) extra.push('At or above 400% FPL: standard premium tax credit ended in 2025 under current law, but you may still qualify if the benchmark premium exceeds 8.5% of income. Verify current-year rules.');
    if(filing.select.value==='separate') extra.push('Married filing separately is generally not eligible for the premium tax credit.');
    if(ratio>=150&&ratio<400) extra.push('Estimated applicable contribution percentage: '+(pct*100).toFixed(2)+'% of household MAGI.');
    if(!extra.length) extra.push('Based on these numbers, check your exact eligibility and plan prices on Healthcare.gov.');
    flags.textContent='';
    const h=document.createElement('div'); h.style.cssText='font-weight:700;font-size:0.92rem;margin-bottom:6px;'; h.textContent='Eligibility notes'; flags.appendChild(h);
    const ul=document.createElement('ul'); ul.style.cssText='margin:0;padding-left:20px;'; extra.forEach(function(x){const li=document.createElement('li');li.style.cssText='margin-bottom:4px;';li.textContent=x;ul.appendChild(li);}); flags.appendChild(ul);
    summaryGrid.textContent='';
    const cards=[
      {label:'Federal poverty level %',value:ratio.toFixed(1)+'%'},
      {label:'FPL reference amount',value:fmtMoney(fpl)},
      {label:'Applicable contribution %',value:(pct*100).toFixed(2)+'%'},
      {label:'Expected yearly contribution',value:fmtMoney(expectedAnnual)},
      {label:'Estimated monthly tax credit',value:fmtMoney(monthlyCredit)},
      {label:'Estimated annual tax credit',value:fmtMoney(annualCredit)},
      {label:'Benchmark Silver premium / mo',value:fmtMoney(monthlyPrem)},
      {label:'Estimated net premium / mo',value:fmtMoney(netMonthly)}
    ];
    cards.forEach(function(c){const box=document.createElement('div');box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';const l=document.createElement('div');l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;line-height:1.4;';l.textContent=c.label;const v=document.createElement('div');v.style.cssText='font-size:1.05rem;font-weight:800;color:var(--text);word-break:break-word;';v.textContent=c.value;box.appendChild(l);box.appendChild(v);summaryGrid.appendChild(box);});
    last={size,income,filing:filing.select.value,monthlyPrem,fpl,ratio,pct,annualPrem,expectedAnnual,annualCredit,monthlyCredit,netMonthly,extra};
    msg.style.color=annualCredit>0?'#16a34a':'#d97706';
    msg.textContent=annualCredit>0?('Estimated subsidy: '+fmtMoney(monthlyCredit)+'/month.'):'No estimated credit under these inputs — review the eligibility notes.';
  }
  function runProgress(done){progressWrap.style.display='block';progressBar.style.width='0%';progressLabel.textContent='Progress: 0%';let p=0;const t=setInterval(function(){p+=Math.floor(Math.random()*18)+12;if(p>=100)p=100;progressBar.style.width=p+'%';progressLabel.textContent='Progress: '+p+'%';if(p>=100){clearInterval(t);setTimeout(function(){if(done)done();},120);}},60);}
  function downloadCsv(){
    if(!last) render();
    msg.style.color='var(--muted)'; msg.textContent='Preparing CSV estimate...'; csvBtn.disabled=true;
    runProgress(function(){
      const r=last, lines=[];
      lines.push(['ACA Premium Tax Credit & Health Subsidy Estimate (Educational)'].map(escCsv).join(','));
      lines.push(['Household size',r.size].map(escCsv).join(','));
      lines.push(['Estimated annual MAGI',r.income.toFixed(2)].map(escCsv).join(','));
      lines.push(['Filing status',r.filing].map(escCsv).join(','));
      lines.push(['FPL reference amount',r.fpl.toFixed(2)].map(escCsv).join(','));
      lines.push(['FPL percentage',r.ratio.toFixed(2)].map(escCsv).join(','));
      lines.push(['Applicable contribution percentage',(r.pct*100).toFixed(2)].map(escCsv).join(','));
      lines.push(['Benchmark Silver monthly premium',r.monthlyPrem.toFixed(2)].map(escCsv).join(','));
      lines.push(['Expected yearly contribution',r.expectedAnnual.toFixed(2)].map(escCsv).join(','));
      lines.push(['Estimated monthly tax credit',r.monthlyCredit.toFixed(2)].map(escCsv).join(','));
      lines.push(['Estimated annual tax credit',r.annualCredit.toFixed(2)].map(escCsv).join(','));
      lines.push(['Estimated net monthly premium',r.netMonthly.toFixed(2)].map(escCsv).join(','));
      lines.push('');
      lines.push(['Eligibility notes'].map(escCsv).join(','));
      r.extra.forEach(function(x){lines.push([x].map(escCsv).join(','));});
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='aca-subsidy-estimate.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){URL.revokeObjectURL(url);},800);
      csvBtn.disabled=false; msg.style.color='#16a34a'; msg.textContent='CSV estimate downloaded (100%).';
    });
  }
  function reset(){
    household.select.value='4'; magi.input.value='62000'; filing.select.value='single'; premium.input.value='620'; fplInput.input.value=String(FPL[4]);
    progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; render();
    msg.style.color='var(--muted)'; msg.textContent='Sample household restored.';
  }
  household.select.addEventListener('change',function(){fplInput.input.value=String(FPL[clamp(Math.round(safeNum(household.select.value)),1,8)]);render();});
  calcBtn.addEventListener('click',render);
  csvBtn.addEventListener('click',downloadCsv);
  resetBtn.addEventListener('click',reset);
  [magi.input,filing.select,premium.input,fplInput.input].forEach(function(el){el.addEventListener('input',render);el.addEventListener('change',render);});
  render();
  container.appendChild(root);
}
