/*
 * Restaurant RevPASH & Table Turnover Calculator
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
function makeField(label,id,value,type,placeholder){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const input=document.createElement('input');input.style.cssText=inputStyle;input.id=id;input.type=type||'text';input.value=value;if(placeholder)input.placeholder=placeholder;wrap.appendChild(lab);wrap.appendChild(input);return {wrap,input};}
function fmtMoney(n,sym){if(!isFinite(n))return sym+'0.00';const sign=n<0?'-':'';const v=Math.abs(n);return sign+sym+v.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});}
function fmtNum(n,d){if(!isFinite(n))return '0';return n.toLocaleString(undefined,{minimumFractionDigits:d||0,maximumFractionDigits:d||0});}
function safeNum(v){const n=parseFloat(v);return isFinite(n)?n:0;}
function escCsv(v){const s=String(v==null?'':v);if(/[",\n]/.test(s))return '"'+s.replace(/"/g,'""')+'"';return s;}

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Restaurant RevPASH & Table Turnover Calculator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Measure how well your restaurant uses its seats and time. Calculate RevPASH (Revenue Per Available Seat Hour), seat turnover, table turnover, revenue per seat, and estimated gross profit. Compare a normal period with a peak or slow scenario. 100% client-side.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const settings=document.createElement('div'); settings.style.cssText=cardStyle; settings.appendChild(sectionTitle('Settings'));
  const sg=makeGrid('220px');
  const currencyF=makeSelect('Currency','rv-currency',CURRENCIES.map(function(c,i){return {value:c.code,label:c.name,selected:i===0};}));
  const periodF=makeSelect('Period','rv-period',[{value:'Day',label:'Per day'},{value:'Week',label:'Per week'},{value:'Month',label:'Per month',selected:true}]);
  sg.appendChild(currencyF.wrap); sg.appendChild(periodF.wrap); settings.appendChild(sg); root.appendChild(settings);

  function buildScenario(title, defaults){
    const card=document.createElement('div'); card.style.cssText=cardStyle; card.appendChild(sectionTitle(title));
    const g=makeGrid('200px');
    const seats=makeField('Available seats','',defaults.seats,'number'); seats.input.min='0';
    const tables=makeField('Tables (optional)','',defaults.tables,'number'); tables.input.min='0';
    const hours=makeField('Operating hours in period','',defaults.hours,'number'); hours.input.min='0'; hours.input.step='0.5';
    const covers=makeField('Guests served (covers)','',defaults.covers,'number'); covers.input.min='0';
    const avgCheck=makeField('Average check per guest','',defaults.avgCheck,'number'); avgCheck.input.min='0'; avgCheck.input.step='0.01';
    const foodCost=makeField('Food cost % (optional)','',defaults.foodCost,'number'); foodCost.input.min='0'; foodCost.input.max='100'; foodCost.input.step='0.1';
    [seats,tables,hours,covers,avgCheck,foodCost].forEach(function(f){g.appendChild(f.wrap);});
    card.appendChild(g);
    return {card,seats,tables,hours,covers,avgCheck,foodCost};
  }

  const normal=buildScenario('Normal Period', {seats:'60',tables:'15',hours:'240',covers:'3600',avgCheck:'18',foodCost:'30'});
  const compare=buildScenario('Comparison Period (Peak / Slow)', {seats:'60',tables:'15',hours:'240',covers:'4800',avgCheck:'20',foodCost:'28'});
  root.appendChild(normal.card); root.appendChild(compare.card);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Calculate & Export'));
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Calculate RevPASH';
  const csvBtn=document.createElement('button'); csvBtn.type='button'; csvBtn.style.cssText=btnSecondary; csvBtn.textContent='Download CSV Report';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  actionRow.appendChild(calcBtn); actionRow.appendChild(csvBtn); actionRow.appendChild(resetBtn); actionCard.appendChild(actionRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(msg);
  root.appendChild(actionCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Results'));
  const resultWrap=document.createElement('div'); resultWrap.style.cssText='overflow-x:auto;';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.88rem;min-width:760px;';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['Metric','Normal Period','Comparison Period','Difference'].forEach(function(h){const th=document.createElement('th');th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);';th.textContent=h;hr.appendChild(th);});
  thead.appendChild(hr); table.appendChild(thead); const tbody=document.createElement('tbody'); table.appendChild(tbody); resultWrap.appendChild(table); resultCard.appendChild(resultWrap);
  root.appendChild(resultCard);

  function getSymbol(){const code=currencyF.select.value; const found=CURRENCIES.find(function(c){return c.code===code;}); return found?found.symbol:'$';}
  function calc(s){
    const seats=safeNum(s.seats.input.value); const tables=safeNum(s.tables.input.value); const hours=safeNum(s.hours.input.value);
    const covers=safeNum(s.covers.input.value); const avgCheck=safeNum(s.avgCheck.input.value); const foodCostPct=safeNum(s.foodCost.input.value);
    const revenue=covers*avgCheck;
    const seatHours=seats*hours;
    const revpash=seatHours>0?revenue/seatHours:0;
    const seatTurnover=seats>0?covers/seats:0;
    const tableTurnover=tables>0?covers/tables:0;
    const revenuePerSeat=seats>0?revenue/seats:0;
    const revenuePerHour=hours>0?revenue/hours:0;
    const grossProfit=revenue*(1-(foodCostPct/100));
    const foodCost=revenue*(foodCostPct/100);
    return {seats,tables,hours,covers,avgCheck,foodCostPct,revenue,seatHours,revpash,seatTurnover,tableTurnover,revenuePerSeat,revenuePerHour,grossProfit,foodCost};
  }

  let last=null;
  function render(){
    const sym=getSymbol();
    const a=calc(normal); const b=calc(compare);
    const rows=[
      {label:'Total revenue',av:fmtMoney(a.revenue,sym),bv:fmtMoney(b.revenue,sym),dv:fmtMoney(b.revenue-a.revenue,sym)},
      {label:'RevPASH (Revenue per available seat hour)',av:fmtMoney(a.revpash,sym),bv:fmtMoney(b.revpash,sym),dv:fmtMoney(b.revpash-a.revpash,sym)},
      {label:'Seat turnover (covers per seat)',av:fmtNum(a.seatTurnover,2),bv:fmtNum(b.seatTurnover,2),dv:fmtNum(b.seatTurnover-a.seatTurnover,2)},
      {label:'Table turnover (covers per table)',av:a.tables>0?fmtNum(a.tableTurnover,2):'N/A',bv:b.tables>0?fmtNum(b.tableTurnover,2):'N/A',dv:(a.tables>0&&b.tables>0)?fmtNum(b.tableTurnover-a.tableTurnover,2):'N/A'},
      {label:'Revenue per seat',av:fmtMoney(a.revenuePerSeat,sym),bv:fmtMoney(b.revenuePerSeat,sym),dv:fmtMoney(b.revenuePerSeat-a.revenuePerSeat,sym)},
      {label:'Revenue per operating hour',av:fmtMoney(a.revenuePerHour,sym),bv:fmtMoney(b.revenuePerHour,sym),dv:fmtMoney(b.revenuePerHour-a.revenuePerHour,sym)},
      {label:'Available seat-hours',av:fmtNum(a.seatHours,0),bv:fmtNum(b.seatHours,0),dv:fmtNum(b.seatHours-a.seatHours,0)},
      {label:'Estimated food cost',av:fmtMoney(a.foodCost,sym),bv:fmtMoney(b.foodCost,sym),dv:fmtMoney(b.foodCost-a.foodCost,sym)},
      {label:'Estimated gross profit (after food cost)',av:fmtMoney(a.grossProfit,sym),bv:fmtMoney(b.grossProfit,sym),dv:fmtMoney(b.grossProfit-a.grossProfit,sym)}
    ];
    tbody.textContent='';
    rows.forEach(function(r){
      const tr=document.createElement('tr');
      function td(text,style){const cell=document.createElement('td');cell.style.cssText='padding:10px 8px;border-bottom:1px solid var(--border);color:var(--text);vertical-align:top;'+(style||'');cell.textContent=text;return cell;}
      tr.appendChild(td(r.label,'font-weight:600;color:var(--text);min-width:220px;'));
      tr.appendChild(td(r.av));
      tr.appendChild(td(r.bv));
      const diffStyle = (typeof r.dv==='string' && r.dv.indexOf('-')>-1) ? 'color:#dc2626;font-weight:700;' : 'color:#16a34a;font-weight:700;';
      tr.appendChild(td(r.dv,diffStyle));
      tbody.appendChild(tr);
    });
    last={a,b,sym,period:periodF.select.value};
    msg.style.color='#16a34a'; msg.textContent='Results updated.';
  }

  function runProgress(done){progressWrap.style.display='block';progressBar.style.width='0%';progressLabel.textContent='Progress: 0%';let p=0;const t=setInterval(function(){p+=Math.floor(Math.random()*18)+12;if(p>=100)p=100;progressBar.style.width=p+'%';progressLabel.textContent='Progress: '+p+'%';if(p>=100){clearInterval(t);setTimeout(function(){if(done)done();},120);}},60);}
  function downloadCsv(){
    if(!last) render();
    msg.style.color='var(--muted)'; msg.textContent='Preparing CSV report...'; csvBtn.disabled=true;
    runProgress(function(){
      const r=last;
      const lines=[];
      lines.push(['Restaurant RevPASH & Table Turnover Report'].map(escCsv).join(','));
      lines.push(['Period',r.period].map(escCsv).join(','));
      lines.push(['Currency',currencyF.select.value].map(escCsv).join(','));
      lines.push('');
      lines.push(['Metric','Normal Period','Comparison Period'].map(escCsv).join(','));
      const map=[
        ['Total revenue',r.a.revenue,r.b.revenue],['RevPASH',r.a.revpash,r.b.revpash],['Seat turnover',r.a.seatTurnover,r.b.seatTurnover],
        ['Table turnover',r.a.tableTurnover,r.b.tableTurnover],['Revenue per seat',r.a.revenuePerSeat,r.b.revenuePerSeat],
        ['Revenue per hour',r.a.revenuePerHour,r.b.revenuePerHour],['Seat-hours',r.a.seatHours,r.b.seatHours],
        ['Food cost',r.a.foodCost,r.b.foodCost],['Gross profit after food cost',r.a.grossProfit,r.b.grossProfit]
      ];
      map.forEach(function(m){ lines.push([m[0], Number(m[1]).toFixed(2), Number(m[2]).toFixed(2)].map(escCsv).join(',')); });
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='revpash-table-turnover-report.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){URL.revokeObjectURL(url);},800);
      csvBtn.disabled=false; msg.style.color='#16a34a'; msg.textContent='CSV report downloaded (100%).';
    });
  }

  function reset(){
    currencyF.select.value='USD'; periodF.select.value='Month';
    normal.seats.input.value='60'; normal.tables.input.value='15'; normal.hours.input.value='240'; normal.covers.input.value='3600'; normal.avgCheck.input.value='18'; normal.foodCost.input.value='30';
    compare.seats.input.value='60'; compare.tables.input.value='15'; compare.hours.input.value='240'; compare.covers.input.value='4800'; compare.avgCheck.input.value='20'; compare.foodCost.input.value='28';
    progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; render();
    msg.style.color='var(--muted)'; msg.textContent='Sample values restored.';
  }

  calcBtn.addEventListener('click', render);
  csvBtn.addEventListener('click', downloadCsv);
  resetBtn.addEventListener('click', reset);
  [currencyF.select,periodF.select].forEach(function(el){el.addEventListener('change', render);});
  [normal,compare].forEach(function(s){[s.seats,s.tables,s.hours,s.covers,s.avgCheck,s.foodCost].forEach(function(f){f.input.addEventListener('input', render); f.input.addEventListener('change', render);});});

  render();
  container.appendChild(root);
}
