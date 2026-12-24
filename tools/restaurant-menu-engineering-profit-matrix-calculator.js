/*
 * Restaurant Menu Engineering Profit Matrix Calculator
 * 100% client-side. No uploads, no sign-up, no ads.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const btnDanger='padding:8px 12px;border-radius:8px;border:1px solid #ef4444;background:transparent;color:#ef4444;font-weight:600;cursor:pointer;font-size:0.82rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';

const CURRENCIES=[
  {code:'USD',symbol:'$',name:'USD - US Dollar'},
  {code:'EUR',symbol:'€',name:'EUR - Euro'},
  {code:'GBP',symbol:'£',name:'GBP - British Pound'},
  {code:'INR',symbol:'₹',name:'INR - Indian Rupee'},
  {code:'CAD',symbol:'C$',name:'CAD - Canadian Dollar'},
  {code:'AUD',symbol:'A$',name:'AUD - Australian Dollar'},
  {code:'JPY',symbol:'¥',name:'JPY - Japanese Yen'},
  {code:'AED',symbol:'AED ',name:'AED - UAE Dirham'},
  {code:'SGD',symbol:'S$',name:'SGD - Singapore Dollar'},
  {code:'CHF',symbol:'CHF ',name:'CHF - Swiss Franc'},
  {code:'CNY',symbol:'¥',name:'CNY - Chinese Yuan'},
  {code:'SAR',symbol:'SAR ',name:'SAR - Saudi Riyal'},
  {code:'ZAR',symbol:'R',name:'ZAR - South African Rand'},
  {code:'BRL',symbol:'R$',name:'BRL - Brazilian Real'},
  {code:'MXN',symbol:'MX$',name:'MXN - Mexican Peso'}
];

function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeSelect(label,id,options){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.selected)op.selected=true;sel.appendChild(op);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function makeField(label,id,value,type,placeholder){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const input=document.createElement('input');input.style.cssText=inputStyle;input.id=id;input.type=type||'text';input.value=value;if(placeholder)input.placeholder=placeholder;wrap.appendChild(lab);wrap.appendChild(input);return {wrap,input};}
function fmtMoney(n,sym){if(!isFinite(n))return sym+'0.00';const sign=n<0?'-':'';const v=Math.abs(n);return sign+sym+v.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});}
function fmtPct(n){if(!isFinite(n))return '0.0%';return n.toFixed(1)+'%';}
function safeNum(v){const n=parseFloat(v);return isFinite(n)?n:0;}
function escCsv(v){const s=String(v==null?'':v);if(/[",\n]/.test(s))return '"'+s.replace(/"/g,'""')+'"';return s;}

export function mount(container){
  container.textContent='';
  const root=document.createElement('div');

  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Restaurant Menu Engineering Profit Matrix Calculator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Analyze your menu like a pro. Enter each dish\'s cost, selling price, and units sold to see contribution margin, food cost %, popularity, and a Star/Plowhorse/Puzzle/Dog classification with clear action recommendations. 100% client-side — your menu data never leaves your browser.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const settings=document.createElement('div'); settings.style.cssText=cardStyle; settings.appendChild(sectionTitle('Settings'));
  const sg=makeGrid('220px');
  const currencyF=makeSelect('Currency','me-currency',CURRENCIES.map(function(c,i){return {value:c.code,label:c.name,selected:i===0};}));
  const periodF=makeSelect('Analysis period label','me-period',[{value:'Weekly',label:'Weekly'},{value:'Monthly',label:'Monthly',selected:true},{value:'Quarterly',label:'Quarterly'},{value:'Custom',label:'Custom period'}]);
  const targetF=makeField('Target food cost % (optional)','me-target','30','number','30');
  targetF.input.min='0'; targetF.input.max='100'; targetF.input.step='0.1';
  sg.appendChild(currencyF.wrap); sg.appendChild(periodF.wrap); sg.appendChild(targetF.wrap); settings.appendChild(sg); root.appendChild(settings);

  const itemsCard=document.createElement('div'); itemsCard.style.cssText=cardStyle; itemsCard.appendChild(sectionTitle('Menu Items'));
  const hint=document.createElement('div'); hint.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:10px;line-height:1.5;'; hint.textContent='Add each menu item with its plate cost, menu price, and number sold in the selected period. Use realistic sold counts for an accurate popularity score.'; itemsCard.appendChild(hint);
  const tableWrap=document.createElement('div'); tableWrap.style.cssText='overflow-x:auto;';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.88rem;min-width:760px;';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['Item name','Category (optional)','Food cost / plate','Menu price','Units sold','Action'].forEach(function(h){const th=document.createElement('th');th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-size:0.78rem;';th.textContent=h;hr.appendChild(th);});
  thead.appendChild(hr); table.appendChild(thead);
  const tbody=document.createElement('tbody'); table.appendChild(tbody); tableWrap.appendChild(table); itemsCard.appendChild(tableWrap);
  const addRowBtn=document.createElement('button'); addRowBtn.type='button'; addRowBtn.style.cssText=btnSecondary+'margin-top:10px;'; addRowBtn.textContent='+ Add Menu Item';
  itemsCard.appendChild(addRowBtn);
  root.appendChild(itemsCard);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Analyze & Export'));
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const analyzeBtn=document.createElement('button'); analyzeBtn.type='button'; analyzeBtn.style.cssText=btnPrimary; analyzeBtn.textContent='Analyze Menu';
  const csvBtn=document.createElement('button'); csvBtn.type='button'; csvBtn.style.cssText=btnSecondary; csvBtn.textContent='Download CSV Report';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset Sample Data';
  actionRow.appendChild(analyzeBtn); actionRow.appendChild(csvBtn); actionRow.appendChild(resetBtn); actionCard.appendChild(actionRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(msg);
  root.appendChild(actionCard);

  const summaryCard=document.createElement('div'); summaryCard.style.cssText=cardStyle; summaryCard.appendChild(sectionTitle('Summary'));
  const summaryGrid=makeGrid('180px'); summaryCard.appendChild(summaryGrid); root.appendChild(summaryCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Menu Engineering Matrix Results'));
  const resultWrap=document.createElement('div'); resultWrap.style.cssText='overflow-x:auto;';
  const resultTable=document.createElement('table'); resultTable.style.cssText='width:100%;border-collapse:collapse;font-size:0.86rem;min-width:980px;';
  const rHead=document.createElement('thead'); const rHr=document.createElement('tr');
  ['Item','Category','Food cost','Price','Food cost %','Contribution margin','Units sold','Menu mix %','Profit contribution','Class','Recommended action'].forEach(function(h){const th=document.createElement('th');th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-size:0.77rem;';th.textContent=h;rHr.appendChild(th);});
  rHead.appendChild(rHr); resultTable.appendChild(rHead);
  const rBody=document.createElement('tbody'); resultTable.appendChild(rBody); resultWrap.appendChild(resultTable); resultCard.appendChild(resultWrap);
  root.appendChild(resultCard);

  const legend=document.createElement('div'); legend.style.cssText=cardStyle; legend.appendChild(sectionTitle('How to Read the Matrix'));
  const legendText=document.createElement('div'); legendText.style.cssText='font-size:0.84rem;color:var(--muted);line-height:1.7;';
  legendText.textContent='Stars (high popularity, high profit): keep visible and promote. Plowhorses (high popularity, low profit): reprice slightly, reduce portion/cost, or bundle. Puzzles (low popularity, high profit): improve visibility, rename, reposition, or upsell. Dogs (low popularity, low profit): rework, replace, or remove. Popularity threshold uses 70% of average units sold (classic menu engineering method).';
  legend.appendChild(legendText); root.appendChild(legend);

  function getSymbol(){const code=currencyF.select.value; const found=CURRENCIES.find(function(c){return c.code===code;}); return found?found.symbol:'$';}

  function makeCellInput(type,value,placeholder,step,min){
    const td=document.createElement('td'); td.style.cssText='padding:8px;border-bottom:1px solid var(--border);vertical-align:middle;';
    const input=document.createElement('input'); input.type=type||'text'; input.value=value; if(placeholder) input.placeholder=placeholder;
    if(step) input.step=step; if(min!=null) input.min=min;
    input.style.cssText=inputStyle+'margin-top:0;min-width:90px;';
    td.appendChild(input); return {td,input};
  }

  const rows=[];
  function addRow(data){
    const d=data||{name:'',category:'',cost:'',price:'',sold:''};
    const tr=document.createElement('tr');
    const nameC=makeCellInput('text',d.name,'e.g. Margherita Pizza');
    nameC.input.style.minWidth='160px';
    const catC=makeCellInput('text',d.category,'e.g. Main');
    catC.input.style.minWidth='120px';
    const costC=makeCellInput('number',d.cost,'0.00','0.01','0'); costC.input.style.minWidth='110px';
    const priceC=makeCellInput('number',d.price,'0.00','0.01','0'); priceC.input.style.minWidth='110px';
    const soldC=makeCellInput('number',d.sold,'0','1','0'); soldC.input.style.minWidth='90px';
    const actionTd=document.createElement('td'); actionTd.style.cssText='padding:8px;border-bottom:1px solid var(--border);vertical-align:middle;';
    const delBtn=document.createElement('button'); delBtn.type='button'; delBtn.style.cssText=btnDanger; delBtn.textContent='Remove';
    actionTd.appendChild(delBtn);
    tr.appendChild(nameC.td); tr.appendChild(catC.td); tr.appendChild(costC.td); tr.appendChild(priceC.td); tr.appendChild(soldC.td); tr.appendChild(actionTd);
    tbody.appendChild(tr);
    const row={tr,name:nameC.input,category:catC.input,cost:costC.input,price:priceC.input,sold:soldC.input};
    rows.push(row);
    delBtn.addEventListener('click',function(){
      const idx=rows.indexOf(row); if(idx>-1) rows.splice(idx,1);
      if(tr.parentNode) tr.parentNode.removeChild(tr);
      analyze();
    });
    [row.name,row.category,row.cost,row.price,row.sold].forEach(function(el){
      el.addEventListener('input', function(){ analyze(); });
      el.addEventListener('change', function(){ analyze(); });
    });
  }

  function clearRows(){ while(rows.length){ const r=rows.pop(); if(r.tr.parentNode) r.tr.parentNode.removeChild(r.tr);} }

  function loadSample(){
    clearRows();
    [
      {name:'Margherita Pizza',category:'Pizza',cost:'3.20',price:'12.00',sold:'180'},
      {name:'Chicken Burger',category:'Burgers',cost:'4.80',price:'11.50',sold:'220'},
      {name:'Caesar Salad',category:'Salads',cost:'2.10',price:'9.00',sold:'70'},
      {name:'Grilled Salmon',category:'Mains',cost:'9.50',price:'21.00',sold:'55'},
      {name:'French Fries',category:'Sides',cost:'0.90',price:'4.50',sold:'300'},
      {name:'Chocolate Lava Cake',category:'Dessert',cost:'2.40',price:'8.50',sold:'65'}
    ].forEach(addRow);
  }

  function getItems(){
    return rows.map(function(r){
      const cost=safeNum(r.cost.value); const price=safeNum(r.price.value); const sold=Math.max(0, Math.floor(safeNum(r.sold.value)));
      const name=(r.name.value||'').trim()||'Untitled item';
      const category=(r.category.value||'').trim()||'-';
      const cm=price-cost;
      const foodCostPct=price>0?(cost/price*100):0;
      const revenue=price*sold;
      const totalCm=cm*sold;
      return {name,category,cost,price,sold,cm,foodCostPct,revenue,totalCm};
    }).filter(function(it){ return it.price>0 || it.cost>0 || it.sold>0 || it.name!=='Untitled item'; });
  }

  function classify(item, avgCm, popularityThresholdPct){
    const highProfit=item.cm >= avgCm;
    const highPop=item.menuMixPct >= popularityThresholdPct;
    if(highProfit && highPop) return {cls:'Star',action:'Promote prominently. Keep quality consistent and protect margin.'};
    if(!highProfit && highPop) return {cls:'Plowhorse',action:'Popular but low margin. Raise price slightly, reduce cost/portion, or bundle smartly.'};
    if(highProfit && !highPop) return {cls:'Puzzle',action:'High margin but low sales. Improve menu placement, rename, add photo, or train staff to upsell.'};
    return {cls:'Dog',action:'Low margin and low sales. Rework recipe/price, replace, or remove from menu.'};
  }

  function renderSummary(items, avgCm, popularityThresholdPct){
    summaryGrid.textContent='';
    const sym=getSymbol();
    const totalSold=items.reduce(function(s,it){return s+it.sold;},0);
    const totalRevenue=items.reduce(function(s,it){return s+it.revenue;},0);
    const totalContrib=items.reduce(function(s,it){return s+it.totalCm;},0);
    const avgFoodCost = (function(){ const priced=items.filter(function(it){return it.price>0;}); if(!priced.length) return 0; return priced.reduce(function(s,it){return s+it.foodCostPct;},0)/priced.length; })();
    const cards=[
      {label:'Menu items analyzed',value:String(items.length)},
      {label:'Total units sold ('+periodF.select.value.toLowerCase()+')',value:totalSold.toLocaleString()},
      {label:'Total sales revenue',value:fmtMoney(totalRevenue,sym)},
      {label:'Total contribution profit',value:fmtMoney(totalContrib,sym)},
      {label:'Avg contribution margin',value:fmtMoney(avgCm,sym)},
      {label:'Popularity threshold',value:fmtPct(popularityThresholdPct)+' menu mix'},
      {label:'Avg food cost %',value:fmtPct(avgFoodCost)},
      {label:'Target food cost %',value:fmtPct(safeNum(targetF.input.value))}
    ];
    cards.forEach(function(c){
      const box=document.createElement('div'); box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';
      const l=document.createElement('div'); l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;line-height:1.4;'; l.textContent=c.label;
      const v=document.createElement('div'); v.style.cssText='font-size:1.1rem;font-weight:800;color:var(--text);word-break:break-word;'; v.textContent=c.value;
      box.appendChild(l); box.appendChild(v); summaryGrid.appendChild(box);
    });
  }

  function badgeStyle(cls){
    if(cls==='Star') return 'display:inline-block;padding:4px 8px;border-radius:999px;background:#dcfce7;color:#166534;font-weight:700;font-size:0.75rem;';
    if(cls==='Plowhorse') return 'display:inline-block;padding:4px 8px;border-radius:999px;background:#fef3c7;color:#92400e;font-weight:700;font-size:0.75rem;';
    if(cls==='Puzzle') return 'display:inline-block;padding:4px 8px;border-radius:999px;background:#dbeafe;color:#1e40af;font-weight:700;font-size:0.75rem;';
    return 'display:inline-block;padding:4px 8px;border-radius:999px;background:#fee2e2;color:#991b1b;font-weight:700;font-size:0.75rem;';
  }

  let lastResult=null;

  function analyze(){
    const sym=getSymbol();
    const items=getItems();
    rBody.textContent='';
    if(!items.length){
      lastResult=null;
      renderSummary([],0,0);
      msg.style.color='#ef4444'; msg.textContent='Add at least one menu item with price/cost/sold values to analyze.';
      return;
    }
    const totalSold=items.reduce(function(s,it){return s+it.sold;},0);
    const totalContrib=items.reduce(function(s,it){return s+it.totalCm;},0);
    const avgCm = totalSold>0 ? (totalContrib/totalSold) : (items.reduce(function(s,it){return s+it.cm;},0)/items.length);
    const popularityThresholdPct = items.length>0 ? ((1/items.length)*100*0.7) : 0;
    const target=safeNum(targetF.input.value);

    const enriched=items.map(function(it){
      const menuMixPct = totalSold>0 ? (it.sold/totalSold*100) : 0;
      const obj=Object.assign({},it,{menuMixPct:menuMixPct});
      const c=classify(obj,avgCm,popularityThresholdPct);
      obj.cls=c.cls; obj.action=c.action;
      // add target hint
      let action=c.action;
      if(target>0 && it.price>0 && it.foodCostPct>target && it.cls!=='Dog'){
        action += ' Food cost is above your target ('+fmtPct(target)+').';
      }
      if(it.cm<0){ action = 'Losing money on each sale. Increase price or reduce food cost immediately.'; }
      obj.action=action;
      return obj;
    });

    enriched.forEach(function(it){
      const tr=document.createElement('tr');
      function td(text,style){const cell=document.createElement('td');cell.style.cssText='padding:8px;border-bottom:1px solid var(--border);color:var(--text);vertical-align:top;'+(style||'');cell.textContent=text;return cell;}
      tr.appendChild(td(it.name,'font-weight:600;min-width:140px;'));
      tr.appendChild(td(it.category,'min-width:90px;'));
      tr.appendChild(td(fmtMoney(it.cost,sym)));
      tr.appendChild(td(fmtMoney(it.price,sym)));
      const foodStyle = (target>0 && it.foodCostPct>target) ? 'color:#dc2626;font-weight:700;' : '';
      tr.appendChild(td(fmtPct(it.foodCostPct),foodStyle));
      const cmStyle = it.cm<0 ? 'color:#dc2626;font-weight:700;' : 'color:#16a34a;font-weight:700;';
      tr.appendChild(td(fmtMoney(it.cm,sym),cmStyle));
      tr.appendChild(td(it.sold.toLocaleString()));
      tr.appendChild(td(fmtPct(it.menuMixPct)));
      tr.appendChild(td(fmtMoney(it.totalCm,sym), it.totalCm<0?'color:#dc2626;font-weight:700;':''));
      const clsTd=document.createElement('td'); clsTd.style.cssText='padding:8px;border-bottom:1px solid var(--border);vertical-align:top;';
      const badge=document.createElement('span'); badge.style.cssText=badgeStyle(it.cls); badge.textContent=it.cls; clsTd.appendChild(badge); tr.appendChild(clsTd);
      tr.appendChild(td(it.action,'min-width:220px;line-height:1.5;color:var(--muted);'));
      rBody.appendChild(tr);
    });

    renderSummary(enriched,avgCm,popularityThresholdPct);
    lastResult={items:enriched,avgCm:avgCm,popularityThresholdPct:popularityThresholdPct,symbol:sym,period:periodF.select.value,target:target};
    msg.style.color='#16a34a'; msg.textContent='Analysis updated for '+enriched.length+' menu item(s).';
  }

  function runProgress(done){
    progressWrap.style.display='block'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%';
    let p=0;
    const t=setInterval(function(){
      p += Math.floor(Math.random()*18)+12;
      if(p>=100) p=100;
      progressBar.style.width=p+'%';
      progressLabel.textContent='Progress: '+p+'%';
      if(p>=100){ clearInterval(t); setTimeout(function(){ if(done) done(); }, 120); }
    },60);
  }

  function downloadCsv(){
    if(!lastResult || !lastResult.items.length){
      analyze();
      if(!lastResult || !lastResult.items.length) return;
    }
    msg.style.color='var(--muted)'; msg.textContent='Preparing CSV report...';
    csvBtn.disabled=true;
    runProgress(function(){
      const r=lastResult;
      const lines=[];
      lines.push(['Restaurant Menu Engineering Profit Matrix Report'].map(escCsv).join(','));
      lines.push(['Period',r.period].map(escCsv).join(','));
      lines.push(['Currency',currencyF.select.value].map(escCsv).join(','));
      lines.push(['Average contribution margin',r.avgCm.toFixed(2)].map(escCsv).join(','));
      lines.push(['Popularity threshold (%)',r.popularityThresholdPct.toFixed(2)].map(escCsv).join(','));
      lines.push(['Target food cost (%)',r.target.toFixed(2)].map(escCsv).join(','));
      lines.push('');
      lines.push(['Item','Category','Food cost','Menu price','Food cost %','Contribution margin','Units sold','Menu mix %','Profit contribution','Class','Recommended action'].map(escCsv).join(','));
      r.items.forEach(function(it){
        lines.push([it.name,it.category,it.cost.toFixed(2),it.price.toFixed(2),it.foodCostPct.toFixed(2),it.cm.toFixed(2),it.sold,it.menuMixPct.toFixed(2),it.totalCm.toFixed(2),it.cls,it.action].map(escCsv).join(','));
      });
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a'); a.href=url; a.download='menu-engineering-profit-matrix.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function(){ URL.revokeObjectURL(url); }, 800);
      csvBtn.disabled=false;
      msg.style.color='#16a34a'; msg.textContent='CSV report downloaded (100%).';
    });
  }

  addRowBtn.addEventListener('click', function(){ addRow({name:'',category:'',cost:'',price:'',sold:''}); });
  analyzeBtn.addEventListener('click', analyze);
  csvBtn.addEventListener('click', downloadCsv);
  resetBtn.addEventListener('click', function(){
    loadSample();
    currencyF.select.value='USD';
    periodF.select.value='Monthly';
    targetF.input.value='30';
    progressWrap.style.display='none';
    progressBar.style.width='0%';
    progressLabel.textContent='Progress: 0%';
    analyze();
    msg.style.color='var(--muted)'; msg.textContent='Sample data restored.';
  });
  [currencyF.select,periodF.select,targetF.input].forEach(function(el){
    el.addEventListener('change', analyze);
    el.addEventListener('input', analyze);
  });

  loadSample();
  analyze();
  container.appendChild(root);
}
