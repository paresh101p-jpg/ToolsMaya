/*
 * Cost Per Wear & Wardrobe Value Calculator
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
const PRESETS=[
  {name:'Quality wool coat',price:'320',wears:'3',care:'40',months:'60'},
  {name:'Trendy blouse',price:'45',wears:'1',care:'10',months:'12'},
  {name:'Everyday sneakers',price:'110',wears:'8',care:'20',months:'24'},
  {name:'Tailored blazer',price:'180',wears:'4',care:'35',months:'48'},
  {name:'',price:'',wears:'2',care:'0',months:'24'},
  {name:'',price:'',wears:'2',care:'0',months:'24'}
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
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Cost Per Wear & Wardrobe Value Calculator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Is the expensive coat actually the smarter buy? Compare up to 6 garments by cost per wear, care costs, break-even wears, and yearly wardrobe spend. Set your own target and decide with real numbers. 100% client-side and private.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const settings=document.createElement('div'); settings.style.cssText=cardStyle; settings.appendChild(sectionTitle('Settings'));
  const sg=makeGrid('200px');
  const currencyF=makeSelect('Currency','cpw-currency',CURRENCIES.map(function(c,i){return {value:c.code,label:c.name,selected:i===0};}));
  const target=makeField('Target cost per wear','cpw-target','2.00','number','0.01','0');
  [currencyF,target].forEach(function(f){sg.appendChild(f.wrap);}); settings.appendChild(sg); root.appendChild(settings);

  const itemsCard=document.createElement('div'); itemsCard.style.cssText=cardStyle; itemsCard.appendChild(sectionTitle('Garments to Compare'));
  const hint=document.createElement('div'); hint.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:10px;line-height:1.5;'; hint.textContent='Leave a row name and price blank to skip it. "Care & alterations" includes dry cleaning, repairs, or tailoring over the ownership period.';
  itemsCard.appendChild(hint);
  const tableWrap=document.createElement('div'); tableWrap.style.cssText='overflow-x:auto;';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.86rem;min-width:780px;';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['#','Item name','Purchase price','Wears per month','Care & alterations','Ownership (months)'].forEach(function(h){const th=document.createElement('th');th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-size:0.78rem;';th.textContent=h;hr.appendChild(th);});
  thead.appendChild(hr); table.appendChild(thead); const tbody=document.createElement('tbody'); table.appendChild(tbody); tableWrap.appendChild(table); itemsCard.appendChild(tableWrap);
  const rows=[];
  PRESETS.forEach(function(p,i){
    const tr=document.createElement('tr');
    function td(style){const c=document.createElement('td');c.style.cssText='padding:8px;border-bottom:1px solid var(--border);vertical-align:middle;'+(style||'');return c;}
    const c0=td('color:var(--muted);font-weight:700;'); c0.textContent=String(i+1); tr.appendChild(c0);
    const c1=td(); const name=document.createElement('input'); name.type='text'; name.value=p.name; name.placeholder='e.g. Winter coat'; name.style.cssText=inputStyle+'margin-top:0;min-width:150px;'; c1.appendChild(name); tr.appendChild(c1);
    const fields=[];
    [['price',p.price,'0.01','0'],['wears',p.wears,'0.1','0'],['care',p.care,'0.01','0'],['months',p.months,'1','1']].forEach(function(spec){
      const c=td(); const inp=document.createElement('input'); inp.type='number'; inp.value=spec[1]; inp.step=spec[2]; inp.min=spec[3]; inp.style.cssText=inputStyle+'margin-top:0;min-width:120px;'; c.appendChild(inp); tr.appendChild(c); fields.push(inp);
    });
    tbody.appendChild(tr);
    rows.push({name,price:{input:fields[0]},wears:{input:fields[1]},care:{input:fields[2]},months:{input:fields[3]}});
  });
  root.appendChild(itemsCard);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Calculate & Export'));
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Calculate Value';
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

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Wardrobe Value Summary'));
  const summaryGrid=makeGrid('185px'); resultCard.appendChild(summaryGrid);
  const resultWrap=document.createElement('div'); resultWrap.style.cssText='overflow-x:auto;margin-top:14px;';
  const outTable=document.createElement('table'); outTable.style.cssText='width:100%;border-collapse:collapse;font-size:0.86rem;min-width:760px;';
  const othead=document.createElement('thead'); const ohr=document.createElement('tr');
  ['Item','Total investment','Lifetime wears','Cost per wear','Wears to hit target','Yearly spend','Verdict'].forEach(function(h){const th=document.createElement('th');th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-size:0.78rem;';th.textContent=h;ohr.appendChild(th);});
  othead.appendChild(ohr); outTable.appendChild(othead); const otbody=document.createElement('tbody'); outTable.appendChild(otbody); resultWrap.appendChild(outTable); resultCard.appendChild(resultWrap);
  root.appendChild(resultCard);

  function getSymbol(){const code=currencyF.select.value; const found=CURRENCIES.find(function(c){return c.code===code;}); return found?found.symbol:'$';}
  let last=null;
  function render(){
    const sym=getSymbol();
    const tgt=safeNum(target.input.value);
    const items=[];
    rows.forEach(function(r,idx){
      const name=(r.name.value||'').trim() || ('Item '+(idx+1));
      const price=safeNum(r.price.input.value);
      if(!(r.name.value||'').trim() && price<=0) return;
      const wearsPerMonth=Math.max(0,safeNum(r.wears.input.value));
      const care=safeNum(r.care.input.value);
      const months=Math.max(1,safeNum(r.months.input.value));
      const investment=price+care;
      const lifetimeWears=wearsPerMonth*months;
      const cpw=lifetimeWears>0?investment/lifetimeWears:0;
      const breakEven=cpw>0?Math.ceil(investment/tgt):tgt>0?0:0;
      const yearly=wearsPerMonth*12*cpw;
      const verdict=tgt<=0?'Set target':(cpw<=tgt*0.75?'Great value':(cpw<=tgt?'Meets target':'Above target'));
      items.push({name,price,wearsPerMonth,care,months,investment,lifetimeWears,cpw,breakEven,yearly,verdict});
    });
    otbody.textContent='';
    const active=items.filter(function(x){return x.investment>0;});
    const sorted=active.slice().sort(function(a,b){return a.cpw-b.cpw;});
    const best=sorted[0], worst=sorted[sorted.length-1];
    items.forEach(function(x){
      const tr=document.createElement('tr');
      function td(text,style){const c=document.createElement('td');c.style.cssText='padding:10px 8px;border-bottom:1px solid var(--border);color:var(--text);vertical-align:top;'+(style||'');c.textContent=text;return c;}
      const isBest=best&&x===best;
      tr.appendChild(td(x.name+(isBest?' ★':''),'font-weight:700;min-width:150px;'+(isBest?'color:#16a34a;':'')));
      tr.appendChild(td(fmtMoney(x.investment,sym)));
      tr.appendChild(td(x.lifetimeWears.toFixed(0)));
      tr.appendChild(td(fmtMoney(x.cpw,sym),'font-weight:700;'));
      tr.appendChild(td(x.breakEven>0?x.breakEven.toFixed(0):'—'));
      tr.appendChild(td(fmtMoney(x.yearly,sym)));
      const vColor=(x.verdict==='Great value'||x.verdict==='Meets target')?'color:#16a34a;font-weight:700;':(x.verdict==='Above target'?'color:#dc2626;font-weight:700;':'color:var(--muted);');
      tr.appendChild(td(x.verdict,vColor));
      otbody.appendChild(tr);
    });
    const totalInvestment=active.reduce(function(s,x){return s+x.investment;},0);
    const annualSpend=active.reduce(function(s,x){return s+x.yearly;},0);
    const meeting=active.filter(function(x){return tgt>0&&x.cpw<=tgt;}).length;
    summaryGrid.textContent='';
    const cards=[
      {label:'Items compared',value:String(active.length)},
      {label:'Total investment',value:fmtMoney(totalInvestment,sym)},
      {label:'Yearly wardrobe spend',value:fmtMoney(annualSpend,sym)},
      {label:'Best value (lowest CPW)',value:best?best.name+' — '+fmtMoney(best.cpw,sym):'—'},
      {label:'Highest cost per wear',value:worst?worst.name+' — '+fmtMoney(worst.cpw,sym):'—'},
      {label:'Meeting target CPW',value:meeting+' of '+active.length},
      {label:'Target cost per wear',value:fmtMoney(tgt,sym)}
    ];
    cards.forEach(function(c){const box=document.createElement('div');box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';const l=document.createElement('div');l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;line-height:1.4;';l.textContent=c.label;const v=document.createElement('div');v.style.cssText='font-size:1.02rem;font-weight:800;color:var(--text);word-break:break-word;';v.textContent=c.value;box.appendChild(l);box.appendChild(v);summaryGrid.appendChild(box);});
    last={sym,currency:currencyF.select.value,target:tgt,items,active,best,worst,totalInvestment,annualSpend,meeting};
    msg.style.color=active.length?'#16a34a':'#d97706';
    msg.textContent=active.length ? ('Cost per wear updated for '+active.length+' item(s).') : 'Add at least one item name or price to calculate.';
  }
  function runProgress(done){progressWrap.style.display='block';progressBar.style.width='0%';progressLabel.textContent='Progress: 0%';let p=0;const t=setInterval(function(){p+=Math.floor(Math.random()*18)+12;if(p>=100)p=100;progressBar.style.width=p+'%';progressLabel.textContent='Progress: '+p+'%';if(p>=100){clearInterval(t);setTimeout(function(){if(done)done();},120);}},60);}
  function downloadCsv(){
    if(!last) render();
    msg.style.color='var(--muted)'; msg.textContent='Preparing CSV report...'; csvBtn.disabled=true;
    runProgress(function(){
      const r=last, lines=[];
      lines.push(['Cost Per Wear & Wardrobe Value Report'].map(escCsv).join(','));
      lines.push(['Currency',r.currency].map(escCsv).join(','));
      lines.push(['Target cost per wear',r.target.toFixed(2)].map(escCsv).join(','));
      lines.push(['Total investment',r.totalInvestment.toFixed(2)].map(escCsv).join(','));
      lines.push(['Yearly wardrobe spend',r.annualSpend.toFixed(2)].map(escCsv).join(','));
      lines.push('');
      lines.push(['Item','Purchase price','Care & alterations','Wears per month','Ownership months','Total investment','Lifetime wears','Cost per wear','Wears to hit target','Yearly spend','Verdict'].map(escCsv).join(','));
      r.items.forEach(function(x){lines.push([x.name,x.price.toFixed(2),x.care.toFixed(2),x.wearsPerMonth,x.months,x.investment.toFixed(2),x.lifetimeWears.toFixed(0),x.cpw.toFixed(4),x.breakEven>0?x.breakEven.toFixed(0):'N/A',x.yearly.toFixed(2),x.verdict].map(escCsv).join(','));});
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='cost-per-wear-report.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){URL.revokeObjectURL(url);},800);
      csvBtn.disabled=false; msg.style.color='#16a34a'; msg.textContent='CSV report downloaded (100%).';
    });
  }
  function reset(){
    currencyF.select.value='USD'; target.input.value='2.00';
    rows.forEach(function(r,i){const p=PRESETS[i];r.name.value=p.name;r.price.input.value=p.price;r.wears.input.value=p.wears;r.care.input.value=p.care;r.months.input.value=p.months;});
    progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; render();
    msg.style.color='var(--muted)'; msg.textContent='Sample wardrobe restored.';
  }
  calcBtn.addEventListener('click',render);
  csvBtn.addEventListener('click',downloadCsv);
  resetBtn.addEventListener('click',reset);
  [currencyF.select,target.input].forEach(function(el){el.addEventListener('input',render);el.addEventListener('change',render);});
  rows.forEach(function(r){[r.name,r.price.input,r.wears.input,r.care.input,r.months.input].forEach(function(el){el.addEventListener('input',render);el.addEventListener('change',render);});});
  render();
  container.appendChild(root);
}
