/*
 * Scholarship Eligibility & Award Impact Calculator
 * 100% client-side. No uploads, no sign-up, no ads.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
const CURRENCIES=[
  {code:'USD',symbol:'$',name:'USD - US Dollar'},{code:'EUR',symbol:'€',name:'EUR - Euro'},{code:'GBP',symbol:'£',name:'GBP - British Pound'},
  {code:'INR',symbol:'₹',name:'INR - Indian Rupee'},{code:'CAD',symbol:'C$',name:'CAD - Canadian Dollar'},{code:'AUD',symbol:'A$',name:'AUD - Australian Dollar'},
  {code:'JPY',symbol:'¥',name:'JPY - Japanese Yen'},{code:'AED',symbol:'AED ',name:'AED - UAE Dirham'},{code:'SGD',symbol:'S$',name:'SGD - Singapore Dollar'},
  {code:'CHF',symbol:'CHF ',name:'CHF - Swiss Franc'},{code:'CNY',symbol:'¥',name:'CNY - Chinese Yuan'},{code:'SAR',symbol:'SAR ',name:'SAR - Saudi Riyal'},
  {code:'ZAR',symbol:'R',name:'ZAR - South African Rand'},{code:'BRL',symbol:'R$',name:'BRL - Brazilian Real'},{code:'MXN',symbol:'MX$',name:'MXN - Mexican Peso'}
];
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeSelect(label,id,options){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.selected)op.selected=true;sel.appendChild(op);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function makeField(label,id,value,type,step,min,max){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const input=document.createElement('input');input.style.cssText=inputStyle;input.id=id;input.type=type||'text';input.value=value;if(step)input.step=step;if(min!=null)input.min=min;if(max!=null)input.max=max;wrap.appendChild(lab);wrap.appendChild(input);return {wrap,input};}
function fmtMoney(n,sym){if(!isFinite(n))return sym+'0.00';const sign=n<0?'-':'';const v=Math.abs(n);return sign+sym+v.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});}
function safeNum(v){const n=parseFloat(v);return isFinite(n)?n:0;}
function clamp(n,min,max){return Math.max(min,Math.min(max,n));}
function escCsv(v){const s=String(v==null?'':v);if(/[",\n]/.test(s))return '"'+s.replace(/"/g,'""')+'"';return s;}

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Scholarship Eligibility & Award Impact Calculator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Estimate how competitive you are for a merit or need-based scholarship and see what an award does to your tuition bill. Compare two application scenarios side by side. No signup, no lead form — everything runs in your browser.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const settings=document.createElement('div'); settings.style.cssText=cardStyle; settings.appendChild(sectionTitle('Settings'));
  const sg=makeGrid('220px');
  const currencyF=makeSelect('Currency','se-currency',CURRENCIES.map(function(c,i){return {value:c.code,label:c.name,selected:i===0};}));
  const scaleF=makeSelect('GPA scale','se-scale',[{value:'4',label:'4.0 scale (US)',selected:true},{value:'10',label:'10.0 scale'},{value:'100',label:'Percentage (0-100)'}]);
  sg.appendChild(currencyF.wrap); sg.appendChild(scaleF.wrap); settings.appendChild(sg); root.appendChild(settings);

  const criteria=document.createElement('div'); criteria.style.cssText=cardStyle; criteria.appendChild(sectionTitle('Award Criteria & Tuition'));
  const hint=document.createElement('div'); hint.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:10px;line-height:1.5;'; hint.textContent='Enter the published criteria for one scholarship or grant. Weights should add up to 100% (merit + financial need + profile/fit).';
  criteria.appendChild(hint);
  const cg=makeGrid('200px');
  const tuition=makeField('Annual tuition / cost of attendance','se-tuition','32000','number','0.01','0');
  const awardMax=makeField('Maximum award amount','se-awardmax','12000','number','0.01','0');
  const minGpa=makeField('Minimum GPA required','se-mingpa','3.0','number','0.01','0');
  const incomeCap=makeField('Need-based income cap','se-incomecap','80000','number','0.01','0');
  const wMerit=makeField('Merit weight %','se-wmerit','50','number','1','0','100');
  const wNeed=makeField('Need weight %','se-wneed','30','number','1','0','100');
  const wFit=makeField('Profile / fit weight %','se-wfit','20','number','1','0','100');
  [tuition,awardMax,minGpa,incomeCap,wMerit,wNeed,wFit].forEach(function(f){cg.appendChild(f.wrap);}); criteria.appendChild(cg); root.appendChild(criteria);

  function buildProfile(title,idPrefix,defaults){
    const card=document.createElement('div'); card.style.cssText=cardStyle; card.appendChild(sectionTitle(title));
    const g=makeGrid('190px');
    const gpa=makeField('Your GPA',idPrefix+'-gpa',defaults.gpa,'number','0.01','0');
    const income=makeField('Household income (yearly)',idPrefix+'-income',defaults.income,'number','0.01','0');
    const test=makeField('Test score (SAT / 0-1600, optional)',idPrefix+'-test',defaults.test,'number','1','0','1600');
    const activities=makeField('Activities / clubs / leadership',idPrefix+'-act',defaults.activities,'number','1','0');
    const volunteer=makeField('Volunteer hours (yearly)',idPrefix+'-vol',defaults.volunteer,'number','1','0');
    const essay=makeSelect('Essay / recommendation strength',idPrefix+'-essay',[{value:'1',label:'1 - Basic'},{value:'2',label:'2 - Fair'},{value:'3',label:'3 - Good',selected:true},{value:'4',label:'4 - Strong'},{value:'5',label:'5 - Exceptional'}]);
    [gpa,income,test,activities,volunteer,essay].forEach(function(f){g.appendChild(f.wrap);}); card.appendChild(g);
    return {card,gpa,income,test,activities,volunteer,essay};
  }
  const profileA=buildProfile('Scenario A — Primary Application','sa',{gpa:'3.7',income:'52000',test:'1280',activities:'4',volunteer:'80'});
  const profileB=buildProfile('Scenario B — What-If Comparison','sb',{gpa:'3.9',income:'45000',test:'1380',activities:'6',volunteer:'140'});
  root.appendChild(profileA.card); root.appendChild(profileB.card);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Calculate & Export'));
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Calculate Eligibility';
  const csvBtn=document.createElement('button'); csvBtn.type='button'; csvBtn.style.cssText=btnSecondary; csvBtn.textContent='Download CSV Comparison';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  actionRow.appendChild(calcBtn); actionRow.appendChild(csvBtn); actionRow.appendChild(resetBtn); actionCard.appendChild(actionRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(msg);
  root.appendChild(actionCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Eligibility & Award Impact'));
  const resultWrap=document.createElement('div'); resultWrap.style.cssText='overflow-x:auto;';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.88rem;min-width:720px;';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['Metric','Scenario A','Scenario B','Difference'].forEach(function(h){const th=document.createElement('th');th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);';th.textContent=h;hr.appendChild(th);});
  thead.appendChild(hr); table.appendChild(thead); const tbody=document.createElement('tbody'); table.appendChild(tbody); resultWrap.appendChild(table); resultCard.appendChild(resultWrap);
  const note=document.createElement('div'); note.style.cssText='font-size:0.8rem;color:var(--muted);line-height:1.6;margin-top:10px;'; note.textContent='This is a planning estimate based on the criteria you enter, not an official award decision. Scholarship committees use their own rubrics, deadlines, and verification. Never pay a fee to submit an application.';
  resultCard.appendChild(note); root.appendChild(resultCard);

  function getSymbol(){const code=currencyF.select.value; const found=CURRENCIES.find(function(c){return c.code===code;}); return found?found.symbol:'$';}
  function scaleMax(){return safeNum(scaleF.select.value)||4;}
  function calc(p){
    const gpaScale=scaleMax();
    const gpa=safeNum(p.gpa.value), income=safeNum(p.income.value), test=safeNum(p.test.value);
    const activities=safeNum(p.activities.value), volunteer=safeNum(p.volunteer.value), essay=safeNum(p.essay.select.value);
    const minG=safeNum(minGpa.input.value), cap=safeNum(incomeCap.input.value);
    const wM=safeNum(wMerit.input.value), wN=safeNum(wNeed.input.value), wF=safeNum(wFit.input.value);
    const wSum=Math.max(1,wM+wN+wF);
    const gpaScore = gpaScale>minG ? clamp((gpa-minG)/(gpaScale-minG),0,1)*100 : 0;
    const testScore = test>0 ? clamp(test/1600,0,1)*100 : 55;
    const profileScore = clamp(activities*8 + volunteer*0.4 + (essay-1)*12, 0, 100);
    const meritScore = clamp(gpaScore*0.6 + testScore*0.2 + profileScore*0.2, 0, 100);
    const needScore = cap>0 ? clamp((cap-income)/cap,0,1)*100 : 0;
    let fitScore = 0;
    if(gpa>=minG) fitScore+=40;
    if(cap>0 && income<=cap) fitScore+=35;
    if(activities>=2 && essay>=3) fitScore+=25;
    let eligibility = clamp((wM*meritScore + wN*needScore + wF*fitScore)/wSum,0,100);
    let gateNote='';
    if(gpa<minG){ eligibility*=0.35; gateNote='GPA below the stated minimum. Check whether exceptions exist.'; }
    else if(cap>0 && income>cap){ eligibility*=0.75; gateNote='Income above the need-based cap; merit award may still be possible.'; }
    const status = eligibility>=75?'Strong':(eligibility>=55?'Competitive':(eligibility>=35?'Reach':'Low chance'));
    const awardMaxVal=safeNum(awardMax.input.value);
    const award=awardMaxVal * (0.15 + 0.85*(eligibility/100));
    const meritPart=award*(wM/wSum), needPart=award*(wN/wSum), fitPart=award*(wF/wSum);
    const tuitionVal=safeNum(tuition.input.value);
    const netTuition=Math.max(0,tuitionVal-award);
    const coverage=tuitionVal>0?clamp(award/tuitionVal*100,0,100):0;
    return {gpa,income,test,activities,volunteer,essay,minG,cap,gpaScore,meritScore,needScore,fitScore,eligibility,status,gateNote,award,meritPart,needPart,fitPart,tuitionVal,netTuition,coverage};
  }
  let last=null;
  function render(){
    const sym=getSymbol();
    const a=calc(profileA), b=calc(profileB);
    const rows=[
      {label:'Eligibility score / 100',av:a.eligibility.toFixed(1),bv:b.eligibility.toFixed(1),dv:(b.eligibility-a.eligibility).toFixed(1),pct:true},
      {label:'Competitiveness',av:a.status,bv:b.status,dv:''},
      {label:'Merit sub-score / 100',av:a.meritScore.toFixed(1),bv:b.meritScore.toFixed(1),dv:(b.meritScore-a.meritScore).toFixed(1)},
      {label:'Financial need sub-score / 100',av:a.needScore.toFixed(1),bv:b.needScore.toFixed(1),dv:(b.needScore-a.needScore).toFixed(1)},
      {label:'Criteria fit sub-score / 100',av:a.fitScore.toFixed(1),bv:b.fitScore.toFixed(1),dv:(b.fitScore-a.fitScore).toFixed(1)},
      {label:'Estimated award',av:fmtMoney(a.award,sym),bv:fmtMoney(b.award,sym),dv:fmtMoney(b.award-a.award,sym)},
      {label:'Merit portion',av:fmtMoney(a.meritPart,sym),bv:fmtMoney(b.meritPart,sym),dv:fmtMoney(b.meritPart-a.meritPart,sym)},
      {label:'Need-based portion',av:fmtMoney(a.needPart,sym),bv:fmtMoney(b.needPart,sym),dv:fmtMoney(b.needPart-a.needPart,sym)},
      {label:'Tuition after award',av:fmtMoney(a.netTuition,sym),bv:fmtMoney(b.netTuition,sym),dv:fmtMoney(b.netTuition-a.netTuition,sym)},
      {label:'Tuition covered',av:a.coverage.toFixed(1)+'%',bv:b.coverage.toFixed(1)+'%',dv:(b.coverage-a.coverage).toFixed(1)+' pts'}
    ];
    tbody.textContent='';
    rows.forEach(function(r){
      const tr=document.createElement('tr');
      function td(text,style){const cell=document.createElement('td');cell.style.cssText='padding:10px 8px;border-bottom:1px solid var(--border);color:var(--text);vertical-align:top;'+(style||'');cell.textContent=text;return cell;}
      tr.appendChild(td(r.label,'font-weight:600;min-width:200px;'));
      tr.appendChild(td(r.av));
      tr.appendChild(td(r.bv));
      const diffStyle=(typeof r.dv==='string' && r.dv.indexOf('-')>-1)?'color:#dc2626;font-weight:700;':'color:#16a34a;font-weight:700;';
      tr.appendChild(td(r.dv,diffStyle));
      tbody.appendChild(tr);
    });
    const flags=[];
    if(a.gateNote) flags.push('A: '+a.gateNote);
    if(b.gateNote) flags.push('B: '+b.gateNote);
    msg.style.color=flags.length?'#d97706':'#16a34a';
    msg.textContent=flags.length ? flags.join(' | ') : 'Eligibility comparison updated.';
    last={a,b,sym,currency:currencyF.select.value,gpaScale:scaleMax()};
  }

  function runProgress(done){progressWrap.style.display='block';progressBar.style.width='0%';progressLabel.textContent='Progress: 0%';let p=0;const t=setInterval(function(){p+=Math.floor(Math.random()*18)+12;if(p>=100)p=100;progressBar.style.width=p+'%';progressLabel.textContent='Progress: '+p+'%';if(p>=100){clearInterval(t);setTimeout(function(){if(done)done();},120);}},60);}
  function downloadCsv(){
    if(!last) render();
    msg.style.color='var(--muted)'; msg.textContent='Preparing CSV comparison...'; csvBtn.disabled=true;
    runProgress(function(){
      const r=last;
      const lines=[];
      lines.push(['Scholarship Eligibility & Award Impact Comparison'].map(escCsv).join(','));
      lines.push(['Currency',r.currency].map(escCsv).join(','));
      lines.push(['GPA scale',String(r.gpaScale)].map(escCsv).join(','));
      lines.push(['Tuition',safeNum(tuition.input.value).toFixed(2)].map(escCsv).join(','));
      lines.push(['Maximum award',safeNum(awardMax.input.value).toFixed(2)].map(escCsv).join(','));
      lines.push('');
      lines.push(['Metric','Scenario A','Scenario B'].map(escCsv).join(','));
      [['GPA',r.a.gpa,r.b.gpa],['Household income',r.a.income,r.b.income],['Eligibility score / 100',r.a.eligibility,r.b.eligibility],['Competitiveness',r.a.status,r.b.status],['Merit score / 100',r.a.meritScore,r.b.meritScore],['Need score / 100',r.a.needScore,r.b.needScore],['Fit score / 100',r.a.fitScore,r.b.fitScore],['Estimated award',r.a.award,r.b.award],['Merit portion',r.a.meritPart,r.b.meritPart],['Need portion',r.a.needPart,r.b.needPart],['Tuition after award',r.a.netTuition,r.b.netTuition],['Tuition covered (%)',r.a.coverage,r.b.coverage]].forEach(function(row){
        lines.push([row[0],row[1],row[2]].map(escCsv).join(','));
      });
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='scholarship-eligibility-comparison.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){URL.revokeObjectURL(url);},800);
      csvBtn.disabled=false; msg.style.color='#16a34a'; msg.textContent='CSV comparison downloaded (100%).';
    });
  }
  function reset(){
    currencyF.select.value='USD'; scaleF.select.value='4';
    tuition.input.value='32000'; awardMax.input.value='12000'; minGpa.input.value='3.0'; incomeCap.input.value='80000';
    wMerit.input.value='50'; wNeed.input.value='30'; wFit.input.value='20';
    profileA.gpa.value='3.7'; profileA.income.value='52000'; profileA.test.value='1280'; profileA.activities.value='4'; profileA.volunteer.value='80'; profileA.essay.select.value='3';
    profileB.gpa.value='3.9'; profileB.income.value='45000'; profileB.test.value='1380'; profileB.activities.value='6'; profileB.volunteer.value='140'; profileB.essay.select.value='3';
    progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; render();
    msg.style.color='var(--muted)'; msg.textContent='Sample values restored.';
  }

  calcBtn.addEventListener('click', render);
  csvBtn.addEventListener('click', downloadCsv);
  resetBtn.addEventListener('click', reset);
  [currencyF.select,scaleF.select,tuition.input,awardMax.input,minGpa.input,incomeCap.input,wMerit.input,wNeed.input,wFit.input].forEach(function(el){el.addEventListener('input',render);el.addEventListener('change',render);});
  [profileA,profileB].forEach(function(p){[p.gpa.input,p.income.input,p.test.input,p.activities.input,p.volunteer.input,p.essay.select].forEach(function(el){el.addEventListener('input',render);el.addEventListener('change',render);});});

  render();
  container.appendChild(root);
}
