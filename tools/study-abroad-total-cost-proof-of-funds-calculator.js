/*
 * Study Abroad Total Cost & Proof of Funds Calculator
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
const DESTINATIONS=[
  {name:'United States',tuition:28000,living:18000,insurance:1800,travel:1500},
  {name:'United Kingdom',tuition:22000,living:15000,insurance:900,travel:1200},
  {name:'Canada',tuition:20000,living:14000,insurance:1200,travel:1400},
  {name:'Australia',tuition:24000,living:16000,insurance:1100,travel:1800},
  {name:'Germany',tuition:3000,living:12000,insurance:1200,travel:1100},
  {name:'France',tuition:9000,living:13000,insurance:900,travel:1100},
  {name:'Netherlands',tuition:12000,living:13500,insurance:1100,travel:1100},
  {name:'Ireland',tuition:17000,living:14000,insurance:1000,travel:1100},
  {name:'New Zealand',tuition:21000,living:14500,insurance:1000,travel:1800},
  {name:'Singapore',tuition:18000,living:14000,insurance:900,travel:1200},
  {name:'United Arab Emirates',tuition:16000,living:13000,insurance:1000,travel:1000},
  {name:'Custom / My own numbers',tuition:0,living:0,insurance:0,travel:0}
];
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeSelect(label,id,options){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.selected)op.selected=true;sel.appendChild(op);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function makeField(label,id,value,type,placeholder){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const input=document.createElement('input');input.style.cssText=inputStyle;input.id=id;input.type=type||'text';input.value=value;if(placeholder)input.placeholder=placeholder;wrap.appendChild(lab);wrap.appendChild(input);return {wrap,input};}
function fmtMoney(n,sym){if(!isFinite(n))return sym+'0.00';const sign=n<0?'-':'';const v=Math.abs(n);return sign+sym+v.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});}
function safeNum(v){const n=parseFloat(v);return isFinite(n)?n:0;}
function escCsv(v){const s=String(v==null?'':v);if(/[",\n]/.test(s))return '"'+s.replace(/"/g,'""')+'"';return s;}

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Study Abroad Total Cost & Proof of Funds Calculator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Plan your first-year international study budget without paying an agent. Estimate tuition, living costs, insurance, travel, dependent costs, scholarships, and the funding gap for a student visa. 100% client-side — your financial details stay in your browser.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const settings=document.createElement('div'); settings.style.cssText=cardStyle; settings.appendChild(sectionTitle('Destination & Currency'));
  const sg=makeGrid('220px');
  const destF=makeSelect('Destination country','sa-dest',DESTINATIONS.map(function(x,i){return {value:x.name,label:x.name,selected:x.name==='United States'};}));
  const currencyF=makeSelect('Display currency','sa-currency',CURRENCIES.map(function(c,i){return {value:c.code,label:c.name,selected:i===0};}));
  const monthsF=makeField('Months covered in period','sa-months','12','number'); monthsF.input.min='1'; monthsF.input.max='36';
  sg.appendChild(destF.wrap); sg.appendChild(currencyF.wrap); sg.appendChild(monthsF.wrap); settings.appendChild(sg); root.appendChild(settings);

  const costs=document.createElement('div'); costs.style.cssText=cardStyle; costs.appendChild(sectionTitle('Estimated Costs (per period)'));
  const hint=document.createElement('div'); hint.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:10px;line-height:1.5;'; hint.textContent='Country presets give rough planning figures in USD-equivalent. Edit any field with your university offer letter and local estimates.';
  costs.appendChild(hint);
  const cg=makeGrid('190px');
  const tuition=makeField('Tuition / program fee','sa-tuition','28000','number'); tuition.input.min='0'; tuition.input.step='0.01';
  const living=makeField('Living & housing','sa-living','18000','number'); living.input.min='0'; living.input.step='0.01';
  const insurance=makeField('Health insurance','sa-insurance','1800','number'); insurance.input.min='0'; insurance.input.step='0.01';
  const travel=makeField('Flights & initial setup','sa-travel','1500','number'); travel.input.min='0'; travel.input.step='0.01';
  const dependent=makeField('Dependent costs (optional)','sa-dependent','0','number'); dependent.input.min='0'; dependent.input.step='0.01';
  const other=makeField('Books, visa & misc','sa-other','1200','number'); other.input.min='0'; other.input.step='0.01';
  [tuition,living,insurance,travel,dependent,other].forEach(function(f){cg.appendChild(f.wrap);}); costs.appendChild(cg); root.appendChild(costs);

  const funds=document.createElement('div'); funds.style.cssText=cardStyle; funds.appendChild(sectionTitle('Funding & Proof of Funds'));
  const fg=makeGrid('190px');
  const savings=makeField('Savings / own funds','sa-savings','15000','number'); savings.input.min='0'; savings.input.step='0.01';
  const scholarship=makeField('Scholarship / grant','sa-scholarship','5000','number'); scholarship.input.min='0'; scholarship.input.step='0.01';
  const sponsor=makeField('Sponsor / family support','sa-sponsor','20000','number'); sponsor.input.min='0'; sponsor.input.step='0.01';
  const loan=makeField('Education loan','sa-loan','0','number'); loan.input.min='0'; loan.input.step='0.01';
  const buffer=makeField('Emergency buffer %','sa-buffer','10','number'); buffer.input.min='0'; buffer.input.max='100'; buffer.input.step='0.1';
  [savings,scholarship,sponsor,loan,buffer].forEach(function(f){fg.appendChild(f.wrap);}); funds.appendChild(fg); root.appendChild(funds);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Calculate & Export'));
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Calculate Budget';
  const csvBtn=document.createElement('button'); csvBtn.type='button'; csvBtn.style.cssText=btnSecondary; csvBtn.textContent='Download CSV Plan';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  actionRow.appendChild(calcBtn); actionRow.appendChild(csvBtn); actionRow.appendChild(resetBtn); actionCard.appendChild(actionRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(msg);
  root.appendChild(actionCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Budget & Proof of Funds Summary'));
  const summaryGrid=makeGrid('180px'); resultCard.appendChild(summaryGrid);
  const note=document.createElement('div'); note.style.cssText='font-size:0.8rem;color:var(--muted);line-height:1.6;margin-top:10px;'; note.textContent='Planning estimates only. Always confirm official tuition, living-cost requirements, and proof-of-funds rules on your target university and visa authority websites.';
  resultCard.appendChild(note); root.appendChild(resultCard);

  function getSymbol(){const code=currencyF.select.value; const found=CURRENCIES.find(function(c){return c.code===code;}); return found?found.symbol:'$';}
  function applyPreset(name){
    const d=DESTINATIONS.find(function(x){return x.name===name;});
    if(!d) return;
    tuition.input.value=String(d.tuition); living.input.value=String(d.living);
    insurance.input.value=String(d.insurance); travel.input.value=String(d.travel);
    dependent.input.value='0'; other.input.value=name==='Custom / My own numbers'?'0':'1200';
  }
  let last=null;
  function render(){
    const sym=getSymbol();
    const months=Math.max(1, safeNum(monthsF.input.value));
    const totalCost=safeNum(tuition.input.value)+safeNum(living.input.value)+safeNum(insurance.input.value)+safeNum(travel.input.value)+safeNum(dependent.input.value)+safeNum(other.input.value);
    const totalFunds=safeNum(savings.input.value)+safeNum(scholarship.input.value)+safeNum(sponsor.input.value)+safeNum(loan.input.value);
    const bufPct=safeNum(buffer.input.value);
    const proofTarget=totalCost*(1+bufPct/100);
    const gap=totalCost-totalFunds;
    const proofGap=proofTarget-totalFunds;
    const monthlyBurn=totalCost/months;
    const coveragePct=totalCost>0?(totalFunds/totalCost*100):0;
    summaryGrid.textContent='';
    const cards=[
      {label:'Total estimated cost ('+months+' months)',value:fmtMoney(totalCost,sym),color:'var(--text)'},
      {label:'Monthly average cost',value:fmtMoney(monthlyBurn,sym),color:'var(--text)'},
      {label:'Total available funding',value:fmtMoney(totalFunds,sym),color:'#16a34a'},
      {label:'Funding coverage',value:coveragePct.toFixed(1)+'%',color:coveragePct>=100?'#16a34a':'#dc2626'},
      {label:'Budget gap (cost - funds)',value:fmtMoney(Math.max(0,gap),sym),color:gap>0?'#dc2626':'#16a34a'},
      {label:'Proof-of-funds target (+'+bufPct.toFixed(1)+'% buffer)',value:fmtMoney(proofTarget,sym),color:'var(--text)'},
      {label:'Proof-of-funds shortfall',value:fmtMoney(Math.max(0,proofGap),sym),color:proofGap>0?'#dc2626':'#16a34a'},
      {label:'Recommended monthly budget',value:fmtMoney(monthlyBurn*(1+bufPct/100),sym),color:'var(--text)'}
    ];
    cards.forEach(function(c){
      const box=document.createElement('div'); box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';
      const l=document.createElement('div'); l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;line-height:1.4;'; l.textContent=c.label;
      const v=document.createElement('div'); v.style.cssText='font-size:1.1rem;font-weight:800;color:'+c.color+';word-break:break-word;'; v.textContent=c.value;
      box.appendChild(l); box.appendChild(v); summaryGrid.appendChild(box);
    });
    last={destination:destF.select.value,currency:currencyF.select.value,months,inputs:{tuition:safeNum(tuition.input.value),living:safeNum(living.input.value),insurance:safeNum(insurance.input.value),travel:safeNum(travel.input.value),dependent:safeNum(dependent.input.value),other:safeNum(other.input.value),savings:safeNum(savings.input.value),scholarship:safeNum(scholarship.input.value),sponsor:safeNum(sponsor.input.value),loan:safeNum(loan.input.value),bufferPct:bufPct},totalCost,monthlyBurn,totalFunds,coveragePct,gap,proofTarget,proofGap};
    msg.style.color='#16a34a'; msg.textContent='Study budget updated ('+destF.select.value+').';
  }

  function runProgress(done){progressWrap.style.display='block';progressBar.style.width='0%';progressLabel.textContent='Progress: 0%';let p=0;const t=setInterval(function(){p+=Math.floor(Math.random()*18)+12;if(p>=100)p=100;progressBar.style.width=p+'%';progressLabel.textContent='Progress: '+p+'%';if(p>=100){clearInterval(t);setTimeout(function(){if(done)done();},120);}},60);}
  function downloadCsv(){
    if(!last) render();
    msg.style.color='var(--muted)'; msg.textContent='Preparing CSV plan...'; csvBtn.disabled=true;
    runProgress(function(){
      const r=last, i=r.inputs;
      const lines=[];
      lines.push(['Study Abroad Total Cost & Proof of Funds Plan'].map(escCsv).join(','));
      lines.push(['Destination',r.destination].map(escCsv).join(','));
      lines.push(['Currency',r.currency].map(escCsv).join(','));
      lines.push(['Months',r.months].map(escCsv).join(','));
      lines.push('');
      lines.push(['Category','Amount'].map(escCsv).join(','));
      [['Tuition / program fee',i.tuition],['Living & housing',i.living],['Health insurance',i.insurance],['Flights & initial setup',i.travel],['Dependent costs',i.dependent],['Books, visa & misc',i.other],['Total estimated cost',r.totalCost],['Monthly average cost',r.monthlyBurn],['Savings / own funds',i.savings],['Scholarship / grant',i.scholarship],['Sponsor / family support',i.sponsor],['Education loan',i.loan],['Total available funding',r.totalFunds],['Funding coverage (%)',r.coveragePct],['Budget gap',Math.max(0,r.gap)],['Emergency buffer (%)',i.bufferPct],['Proof-of-funds target',r.proofTarget],['Proof-of-funds shortfall',Math.max(0,r.proofGap)]].forEach(function(row){
        lines.push([row[0],Number(row[1]).toFixed(2)].map(escCsv).join(','));
      });
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='study-abroad-budget-plan.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){URL.revokeObjectURL(url);},800);
      csvBtn.disabled=false; msg.style.color='#16a34a'; msg.textContent='CSV plan downloaded (100%).';
    });
  }

  function reset(){
    destF.select.value='United States'; currencyF.select.value='USD'; monthsF.input.value='12';
    applyPreset('United States');
    savings.input.value='15000'; scholarship.input.value='5000'; sponsor.input.value='20000'; loan.input.value='0'; buffer.input.value='10';
    progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; render();
    msg.style.color='var(--muted)'; msg.textContent='Sample values restored.';
  }

  destF.select.addEventListener('change', function(){ applyPreset(destF.select.value); render(); });
  calcBtn.addEventListener('click', render);
  csvBtn.addEventListener('click', downloadCsv);
  resetBtn.addEventListener('click', reset);
  [currencyF.select,monthsF.input,tuition.input,living.input,insurance.input,travel.input,dependent.input,other.input,savings.input,scholarship.input,sponsor.input,loan.input,buffer.input].forEach(function(el){
    el.addEventListener('input', render); el.addEventListener('change', render);
  });

  applyPreset('United States');
  render();
  container.appendChild(root);
}
