/*
 * US Cash Change & Coin/Bill Breakdown Converter
 * 100% client-side. No uploads, no sign-up, no ads.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
const DENOMS=[
  {cents:10000,label:'$100 bill'},{cents:5000,label:'$50 bill'},{cents:2000,label:'$20 bill'},
  {cents:1000,label:'$10 bill'},{cents:500,label:'$5 bill'},{cents:100,label:'$1 bill'},
  {cents:25,label:'Quarter (25¢)'},{cents:10,label:'Dime (10¢)'},{cents:5,label:'Nickel (5¢)'},{cents:1,label:'Penny (1¢)'}
];
const ROLLS=[
  {cents:25,perRoll:40,label:'Quarter roll (40 × 25¢ = $10)'},
  {cents:10,perRoll:50,label:'Dime roll (50 × 10¢ = $5)'},
  {cents:5,perRoll:40,label:'Nickel roll (40 × 5¢ = $2)'},
  {cents:1,perRoll:50,label:'Penny roll (50 × 1¢ = $0.50)'}
];
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeField(label,id,value){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const input=document.createElement('input');input.style.cssText=inputStyle;input.id=id;input.type='number';input.step='0.01';input.min='0';input.value=value;wrap.appendChild(lab);wrap.appendChild(input);return {wrap,input};}
function centsToMoney(c){const sign=c<0?'-':'';const v=Math.abs(c);return sign+'$'+(v/100).toFixed(2);}
function toCents(v){const n=parseFloat(v);return isFinite(n)?Math.round(n*100):0;}
function escCsv(v){const s=String(v==null?'':v);if(/[",\n]/.test(s))return '"'+s.replace(/"/g,'""')+'"';return s;}

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='US Cash Change & Coin/Bill Breakdown Converter';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Give the exact fewest bills and coins for any cash change amount. Enter the purchase total and cash received, or tap a preset bill, to see the full denomination breakdown and coin-roll counts. 100% client-side and private.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const entry=document.createElement('div'); entry.style.cssText=cardStyle; entry.appendChild(sectionTitle('Transaction Amounts'));
  const eg=makeGrid('210px');
  const due=makeField('Amount due ($)','chg-due','18.37');
  const paid=makeField('Cash paid ($)','chg-paid','20.00');
  eg.appendChild(due.wrap); eg.appendChild(paid.wrap); entry.appendChild(eg);
  const presetTitle=document.createElement('div'); presetTitle.style.cssText='font-size:0.8rem;color:var(--muted);margin-top:12px;margin-bottom:6px;font-weight:600;'; presetTitle.textContent='Quick cash paid presets';
  entry.appendChild(presetTitle);
  const presetRow=document.createElement('div'); presetRow.style.cssText='display:flex;flex-wrap:wrap;gap:8px;';
  [10,20,50,100].forEach(function(v){const b=document.createElement('button');b.type='button';b.style.cssText=btnSecondary;b.textContent='$'+v;b.addEventListener('click',function(){paid.input.value=v.toFixed(2);render();});presetRow.appendChild(b);});
  entry.appendChild(presetRow); root.appendChild(entry);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Break Down & Export'));
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Calculate Change';
  const csvBtn=document.createElement('button'); csvBtn.type='button'; csvBtn.style.cssText=btnSecondary; csvBtn.textContent='Download CSV Breakdown';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  actionRow.appendChild(calcBtn); actionRow.appendChild(csvBtn); actionRow.appendChild(resetBtn); actionCard.appendChild(actionRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(msg);
  root.appendChild(actionCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Change Breakdown'));
  const summaryGrid=makeGrid('180px'); resultCard.appendChild(summaryGrid);
  const wrap=document.createElement('div'); wrap.style.cssText='overflow-x:auto;margin-top:14px;';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.88rem;min-width:460px;';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['Denomination','Count','Subtotal'].forEach(function(h){const th=document.createElement('th');th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);';th.textContent=h;hr.appendChild(th);});
  thead.appendChild(hr); table.appendChild(thead); const tbody=document.createElement('tbody'); table.appendChild(tbody); wrap.appendChild(table); resultCard.appendChild(wrap);
  const rollTitle=document.createElement('div'); rollTitle.style.cssText='font-size:0.95rem;font-weight:700;color:var(--text);margin:14px 0 8px;'; rollTitle.textContent='Coin Roll Equivalents'; resultCard.appendChild(rollTitle);
  const rollList=document.createElement('div'); rollList.style.cssText='font-size:0.86rem;color:var(--text);line-height:1.7;'; resultCard.appendChild(rollList);
  root.appendChild(resultCard);

  let last=null;
  function render(){
    const dueC=toCents(due.input.value), paidC=toCents(paid.input.value);
    const change=paidC-dueC;
    const positive=Math.max(0,change);
    let rem=positive;
    const rows=DENOMS.map(function(d){
      const count=Math.floor(rem/d.cents);
      rem-=count*d.cents;
      return {label:d.label,cents:d.cents,count,subtotal:count*d.cents};
    });
    const billTotal=rows.filter(function(r){return r.cents>=100;}).reduce(function(s,r){return s+r.subtotal;},0);
    const coinTotal=positive-billTotal;
    const pieces=rows.reduce(function(s,r){return s+r.count;},0);
    const shortfall=change<0?-change:0;
    tbody.textContent='';
    rows.forEach(function(r){
      const tr=document.createElement('tr');
      function td(text,style){const c=document.createElement('td');c.style.cssText='padding:9px 8px;border-bottom:1px solid var(--border);color:'+(r.count===0?'var(--muted)':'var(--text)')+';'+(style||'');c.textContent=text;return c;}
      tr.appendChild(td(r.label,'font-weight:600;min-width:150px;'));
      tr.appendChild(td(String(r.count),'font-weight:800;'));
      tr.appendChild(td(centsToMoney(r.subtotal)));
      tbody.appendChild(tr);
    });
    rollList.textContent='';
    ROLLS.forEach(function(rl){
      const entry=rows.find(function(r){return r.cents===rl.cents;});
      const count=entry?entry.count:0;
      const fullRolls=Math.floor(count/rl.perRoll);
      const leftover=count%rl.perRoll;
      const line=document.createElement('div');
      line.textContent=rl.label+': '+fullRolls+' full roll'+(fullRolls===1?'':'s')+(leftover>0?' + '+leftover+' loose coin'+(leftover===1?'':'s'):'');
      rollList.appendChild(line);
    });
    summaryGrid.textContent='';
    const cards=[
      {label:'Amount due',value:centsToMoney(dueC)},
      {label:'Cash paid',value:centsToMoney(paidC)},
      {label:shortfall>0?'Shortfall (more needed)':'Change due',value:centsToMoney(shortfall>0?shortfall:positive),color:shortfall>0?'#dc2626':'#16a34a'},
      {label:'Bills total',value:centsToMoney(billTotal)},
      {label:'Coins total',value:centsToMoney(coinTotal)},
      {label:'Total bills + coins',value:String(pieces)}
    ];
    cards.forEach(function(c){const box=document.createElement('div');box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';const l=document.createElement('div');l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;';l.textContent=c.label;const v=document.createElement('div');v.style.cssText='font-size:1.1rem;font-weight:800;color:'+(c.color||'var(--text)')+';word-break:break-word;';v.textContent=c.value;box.appendChild(l);box.appendChild(v);summaryGrid.appendChild(box);});
    last={dueC,paidC,change,positive,shortfall,rows,billTotal,coinTotal,pieces};
    msg.style.color=shortfall>0?'#dc2626':'#16a34a';
    msg.textContent=shortfall>0?('Paid is '+centsToMoney(shortfall)+' short of the amount due.'):('Fewest-pieces change: '+pieces+' bill(s)/coin(s).');
  }
  function runProgress(done){progressWrap.style.display='block';progressBar.style.width='0%';progressLabel.textContent='Progress: 0%';let p=0;const t=setInterval(function(){p+=Math.floor(Math.random()*18)+12;if(p>=100)p=100;progressBar.style.width=p+'%';progressLabel.textContent='Progress: '+p+'%';if(p>=100){clearInterval(t);setTimeout(function(){if(done)done();},120);}},60);}
  function downloadCsv(){
    if(!last) render();
    runProgress(function(){
      const r=last, lines=[];
      lines.push(['US Cash Change & Coin/Bill Breakdown'].map(escCsv).join(','));
      lines.push(['Amount due',(r.dueC/100).toFixed(2)].map(escCsv).join(','));
      lines.push(['Cash paid',(r.paidC/100).toFixed(2)].map(escCsv).join(','));
      lines.push(['Change due',(r.positive/100).toFixed(2)].map(escCsv).join(','));
      lines.push(['Shortfall',(r.shortfall/100).toFixed(2)].map(escCsv).join(','));
      lines.push('');
      lines.push(['Denomination','Count','Subtotal'].map(escCsv).join(','));
      r.rows.forEach(function(x){lines.push([x.label,x.count,(x.subtotal/100).toFixed(2)].map(escCsv).join(','));});
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='us-cash-change-breakdown.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){URL.revokeObjectURL(url);},800);
      msg.style.color='#16a34a'; msg.textContent='CSV breakdown downloaded (100%).';
    });
  }
  function reset(){
    due.input.value='18.37'; paid.input.value='20.00';
    progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; render();
    msg.style.color='var(--muted)'; msg.textContent='Sample transaction restored.';
  }
  calcBtn.addEventListener('click',render);
  csvBtn.addEventListener('click',downloadCsv);
  resetBtn.addEventListener('click',reset);
  due.input.addEventListener('input',render); due.input.addEventListener('change',render);
  paid.input.addEventListener('input',render); paid.input.addEventListener('change',render);
  render();
  container.appendChild(root);
}
