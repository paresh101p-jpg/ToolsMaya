/*
 * Shaving Cost & Razor Longevity Calculator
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
const METHODS=[
  {name:'Cartridge razor',device:'20',packCost:'18',units:'4',shavesPerUnit:'5',cream:'0.25'},
  {name:'Safety razor',device:'35',packCost:'12',units:'20',shavesPerUnit:'8',cream:'0.20'},
  {name:'Electric shaver',device:'120',packCost:'30',units:'1',shavesPerUnit:'120',cream:'0.10'}
];
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeSelect(label,id,options){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.selected)op.selected=true;sel.appendChild(op);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function makeField(label,id,value,type,step,min){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const input=document.createElement('input');input.style.cssText=inputStyle;input.id=id;input.type=type||'text';input.value=value;if(step)input.step=step;if(min!=null)input.min=min;wrap.appendChild(lab);wrap.appendChild(input);return {wrap,input};}
function fmtMoney(n,sym){if(!isFinite(n))return sym+'0.00';const sign=n<0?'-':'';const v=Math.abs(n);return sign+sym+v.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});}
function safeNum(v){const n=parseFloat(v);return isFinite(n)?n:0;}
function escCsv(v){const s=String(v==null?'':v);if(/[",\n]/.test(s))return '"'+s.replace(/"/g,'""')+'"';return s;}

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Shaving Cost & Razor Longevity Calculator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Cartridge razors, safety razors, or electric shavers — see what you really spend per shave. Compare blade longevity, cream costs, and multi-year savings in your own currency. 100% client-side and private.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const settings=document.createElement('div'); settings.style.cssText=cardStyle; settings.appendChild(sectionTitle('Settings'));
  const sg=makeGrid('200px');
  const currencyF=makeSelect('Currency','sh-currency',CURRENCIES.map(function(c,i){return {value:c.code,label:c.name,selected:i===0};}));
  const perWeek=makeField('Shaves per week','sh-week','5','number','0.5','0');
  const years=makeSelect('Projection period','sh-years',[{value:'1',label:'1 year'},{value:'3',label:'3 years'},{value:'5',label:'5 years',selected:true},{value:'10',label:'10 years'}]);
  [currencyF,perWeek,years].forEach(function(f){sg.appendChild(f.wrap);}); settings.appendChild(sg); root.appendChild(settings);

  const methodsCard=document.createElement('div'); methodsCard.style.cssText=cardStyle; methodsCard.appendChild(sectionTitle('Compare Shaving Methods'));
  const hint=document.createElement('div'); hint.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:10px;line-height:1.5;'; hint.textContent='For electric shavers, put the replacement foil/head cost in "Pack cost", units per pack = 1, and shaves per unit = its lifespan. Device cost is counted once at the start.';
  methodsCard.appendChild(hint);
  const methodRows=[];
  METHODS.forEach(function(m,i){
    const box=document.createElement('div'); box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;margin-bottom:12px;';
    const title=document.createElement('div'); title.style.cssText='font-size:0.95rem;font-weight:700;color:var(--text);margin-bottom:8px;'; title.textContent=m.name; box.appendChild(title);
    const g=makeGrid('150px');
    const device=makeField('Handle / device cost','sh-dev-'+i,m.device,'number','0.01','0');
    const pack=makeField('Pack / refill cost','sh-pack-'+i,m.packCost,'number','0.01','0');
    const units=makeField('Units in pack','sh-units-'+i,m.units,'number','1','1');
    const shaves=makeField('Shaves per unit','sh-shaves-'+i,m.shavesPerUnit,'number','1','1');
    const cream=makeField('Cream / gel per shave','sh-cream-'+i,m.cream,'number','0.01','0');
    [device,pack,units,shaves,cream].forEach(function(f){g.appendChild(f.wrap);}); box.appendChild(g); methodsCard.appendChild(box);
    methodRows.push({name:m.name,device,pack,units,shaves,cream});
  });
  root.appendChild(methodsCard);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Calculate & Export'));
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Compare Costs';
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

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Savings Summary'));
  const summaryGrid=makeGrid('180px'); resultCard.appendChild(summaryGrid);
  const resultWrap=document.createElement('div'); resultWrap.style.cssText='overflow-x:auto;margin-top:14px;';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.86rem;min-width:700px;';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['Method','Blade / refill cost per shave','Cream per shave','Total cost per shave','Monthly cost','Yearly cost',years.select.options[2].text+' total','Saved vs priciest'].forEach(function(h){const th=document.createElement('th');th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-size:0.78rem;';th.textContent=h;hr.appendChild(th);});
  thead.appendChild(hr); table.appendChild(thead); const tbody=document.createElement('tbody'); table.appendChild(tbody); resultWrap.appendChild(table); resultCard.appendChild(resultWrap);
  root.appendChild(resultCard);

  function getSymbol(){const code=currencyF.select.value; const found=CURRENCIES.find(function(c){return c.code===code;}); return found?found.symbol:'$';}
  let last=null;
  function render(){
    const sym=getSymbol();
    const w=Math.max(0,safeNum(perWeek.input.value));
    const yrs=safeNum(years.select.value);
    const shavesPerMonth=w*52/12;
    const shavesPerYear=w*52;
    const totalShaves=shavesPerYear*yrs;
    const computed=methodRows.map(function(r){
      const device=safeNum(r.device.input.value);
      const pack=safeNum(r.pack.input.value);
      const units=Math.max(1,safeNum(r.units.input.value));
      const shaves=Math.max(1,safeNum(r.shaves.input.value));
      const cream=safeNum(r.cream.input.value);
      const bladePerShave=(pack/units)/shaves;
      const perShave=bladePerShave+cream;
      const monthly=perShave*shavesPerMonth;
      const yearly=perShave*shavesPerYear;
      const projection=device+perShave*totalShaves;
      return {name:r.name,device,pack,units,shaves,cream,bladePerShave,perShave,monthly,yearly,projection};
    });
    const minProj=Math.min.apply(null,computed.map(function(c){return c.projection;}));
    const maxProj=Math.max.apply(null,computed.map(function(c){return c.projection;}));
    const cheapest=computed.find(function(c){return c.projection===minProj;});
    const priciest=computed.find(function(c){return c.projection===maxProj;});
    const savings=maxProj-minProj;
    tbody.textContent='';
    computed.forEach(function(c){
      const tr=document.createElement('tr');
      function td(text,style){const cell=document.createElement('td');cell.style.cssText='padding:10px 8px;border-bottom:1px solid var(--border);color:var(--text);vertical-align:top;'+(style||'');cell.textContent=text;return cell;}
      const isCheapest=c.projection===minProj;
      tr.appendChild(td(c.name+(isCheapest?' ★':''),'font-weight:700;min-width:140px;'+(isCheapest?'color:#16a34a;':'')));
      tr.appendChild(td(fmtMoney(c.bladePerShave,sym)));
      tr.appendChild(td(fmtMoney(c.cream,sym)));
      tr.appendChild(td(fmtMoney(c.perShave,sym),'font-weight:700;'));
      tr.appendChild(td(fmtMoney(c.monthly,sym)));
      tr.appendChild(td(fmtMoney(c.yearly,sym)));
      tr.appendChild(td(fmtMoney(c.projection,sym),'font-weight:700;'));
      tr.appendChild(td(fmtMoney(maxProj-c.projection,sym),'color:#16a34a;'));
      tbody.appendChild(tr);
    });
    summaryGrid.textContent='';
    const cards=[
      {label:'Cheapest method ('+yrs+' yrs)',value:cheapest.name},
      {label:'Cost per shave (cheapest)',value:fmtMoney(cheapest.perShave,sym)},
      {label:'Most expensive method',value:priciest.name},
      {label:'Potential savings over '+yrs+' yrs',value:fmtMoney(savings,sym)},
      {label:'Savings per year',value:fmtMoney(savings/yrs,sym)},
      {label:'Total shaves in period',value:Math.round(totalShaves).toLocaleString()}
    ];
    cards.forEach(function(c){const box=document.createElement('div');box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';const l=document.createElement('div');l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;line-height:1.4;';l.textContent=c.label;const v=document.createElement('div');v.style.cssText='font-size:1.05rem;font-weight:800;color:var(--text);word-break:break-word;';v.textContent=c.value;box.appendChild(l);box.appendChild(v);summaryGrid.appendChild(box);});
    const ths=thead.querySelectorAll('th');
    if(ths.length>6) ths[6].textContent=yrs+' year total';
    last={sym,currency:currencyF.select.value,years:yrs,shavesPerWeek:w,totalShaves,computed,cheapest,priciest,savings};
    msg.style.color='#16a34a'; msg.textContent='Comparison updated ('+sym+', '+yrs+' year projection).';
  }
  function runProgress(done){progressWrap.style.display='block';progressBar.style.width='0%';progressLabel.textContent='Progress: 0%';let p=0;const t=setInterval(function(){p+=Math.floor(Math.random()*18)+12;if(p>=100)p=100;progressBar.style.width=p+'%';progressLabel.textContent='Progress: '+p+'%';if(p>=100){clearInterval(t);setTimeout(function(){if(done)done();},120);}},60);}
  function downloadCsv(){
    if(!last) render();
    msg.style.color='var(--muted)'; msg.textContent='Preparing CSV comparison...'; csvBtn.disabled=true;
    runProgress(function(){
      const r=last, lines=[];
      lines.push(['Shaving Cost & Razor Longevity Comparison'].map(escCsv).join(','));
      lines.push(['Currency',r.currency].map(escCsv).join(','));
      lines.push(['Shaves per week',r.shavesPerWeek].map(escCsv).join(','));
      lines.push(['Projection years',r.years].map(escCsv).join(','));
      lines.push(['Total shaves',Math.round(r.totalShaves)].map(escCsv).join(','));
      lines.push(['Cheapest method',r.cheapest.name].map(escCsv).join(','));
      lines.push(['Potential savings',r.savings.toFixed(2)].map(escCsv).join(','));
      lines.push('');
      lines.push(['Method','Device cost','Blade/refill per shave','Cream per shave','Total per shave','Monthly cost','Yearly cost','Projection total'].map(escCsv).join(','));
      r.computed.forEach(function(c){lines.push([c.name,c.device.toFixed(2),c.bladePerShave.toFixed(4),c.cream.toFixed(4),c.perShave.toFixed(4),c.monthly.toFixed(2),c.yearly.toFixed(2),c.projection.toFixed(2)].map(escCsv).join(','));});
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='shaving-cost-comparison.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){URL.revokeObjectURL(url);},800);
      csvBtn.disabled=false; msg.style.color='#16a34a'; msg.textContent='CSV comparison downloaded (100%).';
    });
  }
  function reset(){
    currencyF.select.value='USD'; perWeek.input.value='5'; years.select.value='5';
    methodRows.forEach(function(r,i){const m=METHODS[i];r.device.input.value=m.device;r.pack.input.value=m.packCost;r.units.input.value=m.units;r.shaves.input.value=m.shavesPerUnit;r.cream.input.value=m.cream;});
    progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; render();
    msg.style.color='var(--muted)'; msg.textContent='Sample values restored.';
  }
  calcBtn.addEventListener('click', render);
  csvBtn.addEventListener('click', downloadCsv);
  resetBtn.addEventListener('click', reset);
  [currencyF.select,perWeek.input,years.select].forEach(function(el){el.addEventListener('input',render);el.addEventListener('change',render);});
  methodRows.forEach(function(r){[r.device,r.pack,r.units,r.shaves,r.cream].forEach(function(f){f.input.addEventListener('input',render);f.input.addEventListener('change',render);});});
  render();
  container.appendChild(root);
}
