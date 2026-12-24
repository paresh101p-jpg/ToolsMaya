/*
 * Coupon Stack Savings Calculator (Percent + Flat + Shipping)
 * 100% client-side. No uploads, no sign-up, no ads.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
function toNum(v,f){const n=Number(v);return Number.isFinite(n)?n:f;}
function fmtMoney(n,sym){if(!Number.isFinite(n))return sym+'0.00';const sign=n<0?'-':'';const v=Math.abs(n);return sign+sym+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
function fmt(n){if(!Number.isFinite(n))return '0';const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/\.?0+$/,'');}
function makeField(label,id,value,opts){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const input=document.createElement('input');input.style.cssText=inputStyle;input.id=id;input.type=opts&&opts.type?opts.type:'number';if(opts&&opts.min!=null)input.min=String(opts.min);if(opts&&opts.step!=null)input.step=String(opts.step);input.value=String(value);wrap.appendChild(lab);wrap.appendChild(input);return {wrap,input};}
function makeSelect(label,id,options,selected){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const opt=document.createElement('option');opt.value=o.value;opt.textContent=o.label;if(o.value===selected)opt.selected=true;sel.appendChild(opt);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
const CURRENCIES=[{code:'USD',sym:'$'},{code:'EUR',sym:'€'},{code:'GBP',sym:'£'},{code:'INR',sym:'₹'},{code:'CAD',sym:'C$'},{code:'AUD',sym:'A$'},{code:'JPY',sym:'¥'},{code:'AED',sym:'AED '}];

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle; const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Coupon Stack Savings Calculator'; const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Compare coupon combinations: percent off, flat off, and shipping. See your final price and total savings before checkout. 100% client-side.'; intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const s=document.createElement('div'); s.style.cssText=cardStyle; s.appendChild(sectionTitle('Cart & Coupons'));
  const g=makeGrid('200px');
  const curF=makeSelect('Currency','cp-cur',CURRENCIES.map(function(c){return {value:c.code,label:c.code+' ('+c.sym.trim()+')'};}),'USD');
  const cartF=makeField('Cart total (before discounts)','cp-cart',100,{min:0,step:0.01});
  const pctF=makeField('Percent coupon (%)','cp-pct',15,{min:0,step:0.1});
  const flatF=makeField('Flat coupon amount','cp-flat',10,{min:0,step:0.01});
  const shipF=makeField('Shipping cost','cp-ship',8,{min:0,step:0.01});
  const shipFreeF=makeField('Free shipping threshold (0 = none)','cp-th',75,{min:0,step:0.01});
  g.appendChild(curF.wrap); g.appendChild(cartF.wrap); g.appendChild(pctF.wrap); g.appendChild(flatF.wrap); g.appendChild(shipF.wrap); g.appendChild(shipFreeF.wrap); s.appendChild(g); root.appendChild(s);

  const action=document.createElement('div'); action.style.cssText=cardStyle; action.appendChild(sectionTitle('Calculate & Export'));
  const row=document.createElement('div'); row.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Calculate Savings';
  const copyBtn=document.createElement('button'); copyBtn.type='button'; copyBtn.style.cssText=btnSecondary; copyBtn.textContent='Copy Summary';
  const dlBtn=document.createElement('button'); dlBtn.type='button'; dlBtn.style.cssText=btnSecondary; dlBtn.textContent='Download Report (.txt)';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  row.appendChild(calcBtn); row.appendChild(copyBtn); row.appendChild(dlBtn); row.appendChild(resetBtn); action.appendChild(row);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;'; const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%'; const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;'; const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;'; progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); action.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; action.appendChild(msg); root.appendChild(action);

  const resCard=document.createElement('div'); resCard.style.cssText=cardStyle; resCard.appendChild(sectionTitle('Best Result'));
  const main=document.createElement('div'); main.style.cssText='padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);margin-bottom:12px;';
  const mainLab=document.createElement('div'); mainLab.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:4px;'; mainLab.textContent='Best final price';
  const mainVal=document.createElement('div'); mainVal.style.cssText='font-size:2rem;font-weight:800;color:var(--text);'; mainVal.textContent='$0.00';
  const mainSub=document.createElement('div'); mainSub.style.cssText='font-size:0.8rem;color:var(--muted);margin-top:6px;'; mainSub.textContent='Savings: $0.00';
  main.appendChild(mainLab); main.appendChild(mainVal); main.appendChild(mainSub); resCard.appendChild(main);
  const details=document.createElement('div'); details.style.cssText='font-size:0.9rem;color:var(--text);line-height:1.8;'; resCard.appendChild(details); root.appendChild(resCard);

  function getCur(){ return CURRENCIES.find(function(c){return c.code===curF.select.value;})||CURRENCIES[0]; }
  function scenario(cart,pct,flat,ship,threshold,mode){
    let discounted=cart;
    if(mode==='pct_then_flat'){ discounted = Math.max(0, cart*(1-pct/100) - flat); }
    else if(mode==='flat_then_pct'){ discounted = Math.max(0, (cart-flat) * (1-pct/100)); }
    else if(mode==='pct_only'){ discounted = Math.max(0, cart*(1-pct/100)); }
    else if(mode==='flat_only'){ discounted = Math.max(0, cart-flat); }
    let shipCost = ship;
    const baseForFree = cart; // common rule
    if(threshold>0 && baseForFree>=threshold) shipCost = 0;
    const final = discounted + shipCost;
    return {mode,discounted,shipCost,final};
  }
  function compute(){
    const cur=getCur(); const sym=cur.sym; const cart=Math.max(0,toNum(cartF.input.value,0)); const pct=Math.min(100,Math.max(0,toNum(pctF.input.value,0))); const flat=Math.max(0,toNum(flatF.input.value,0)); const ship=Math.max(0,toNum(shipF.input.value,0)); const th=Math.max(0,toNum(shipFreeF.input.value,0));
    const baseShip = (th>0 && cart>=th)?0:ship;
    const base=cart+baseShip;
    const options=[
      scenario(cart,pct,flat,ship,th,'pct_then_flat'),
      scenario(cart,pct,flat,ship,th,'flat_then_pct'),
      scenario(cart,pct,flat,ship,th,'pct_only'),
      scenario(cart,pct,flat,ship,th,'flat_only')
    ];
    options.forEach(function(o){ o.savings = base - o.final; });
    options.sort(function(a,b){ return a.final-b.final; });
    const best=options[0];
    return {cur,sym,cart,pct,flat,ship,th,base,best,options};
  }
  function name(m){ return ({pct_then_flat:'% coupon then flat coupon',flat_then_pct:'Flat coupon then % coupon',pct_only:'Percent coupon only',flat_only:'Flat coupon only'})[m]||m; }
  function render(r){
    mainVal.textContent=fmtMoney(r.best.final,r.sym);
    mainSub.textContent='You save '+fmtMoney(r.best.savings,r.sym)+' vs no coupon ('+fmtMoney(r.base,r.sym)+')';
    const lines = r.options.map(function(o,i){ return (i===0?'Best: ':'Option: ')+name(o.mode)+' → '+fmtMoney(o.final,r.sym)+' (save '+fmtMoney(o.savings,r.sym)+')'; });
    details.textContent = lines.join(' | ');
  }
  function runProgress(done){ progressWrap.style.display='block'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; let p=0; const t=setInterval(function(){ p+=Math.floor(Math.random()*18)+12; if(p>=100)p=100; progressBar.style.width=p+'%'; progressLabel.textContent='Progress: '+p+'%'; if(p>=100){ clearInterval(t); setTimeout(function(){ if(done) done(); },120);} },60); }
  function calc(){ const r=compute(); render(r); return r; }
  function summary(r){ const lines=['Coupon Stack Savings Calculator - ToolsMaya','Cart: '+fmtMoney(r.cart,r.sym)+' | % coupon: '+fmt(r.pct)+'% | Flat: '+fmtMoney(r.flat,r.sym)+' | Shipping: '+fmtMoney(r.ship,r.sym)+' | Free-ship threshold: '+fmtMoney(r.th,r.sym),'Baseline (no coupon): '+fmtMoney(r.base,r.sym),'----------------------------------------']; r.options.forEach(function(o,i){ lines.push((i===0?'BEST: ':'')+name(o.mode)+': final '+fmtMoney(o.final,r.sym)+' (save '+fmtMoney(o.savings,r.sym)+')'); }); lines.push(''); lines.push('Calculated on toolsmaya.com (100% client-side).'); return lines.join('\n'); }
  calcBtn.addEventListener('click', function(){ msg.textContent=''; calcBtn.disabled=true; runProgress(function(){ calc(); calcBtn.disabled=false; msg.style.color='#16a34a'; msg.textContent='Savings calculated (100%).'; }); });
  copyBtn.addEventListener('click', function(){ const r=calc(); const text=summary(r); if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ msg.style.color='#16a34a'; msg.textContent='Summary copied.'; }); } });
  dlBtn.addEventListener('click', function(){ msg.textContent=''; dlBtn.disabled=true; runProgress(function(){ const r=calc(); const blob=new Blob([summary(r)],{type:'text/plain;charset=utf-8'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='coupon-savings-report.txt'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); dlBtn.disabled=false; msg.style.color='#16a34a'; msg.textContent='Report downloaded (100%).'; }); });
  resetBtn.addEventListener('click', function(){ curF.select.value='USD'; cartF.input.value='100'; pctF.input.value='15'; flatF.input.value='10'; shipF.input.value='8'; shipFreeF.input.value='75'; progressWrap.style.display='none'; msg.style.color='var(--muted)'; msg.textContent='Reset done.'; calc(); });
  [curF.select,cartF.input,pctF.input,flatF.input,shipF.input,shipFreeF.input].forEach(function(el){ el.addEventListener('input', calc); el.addEventListener('change', calc); });
  calc(); container.appendChild(root);
}
