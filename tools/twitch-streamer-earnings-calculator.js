/*
 * Twitch Streamer Earnings Calculator (Subs, Bits & Ads)
 * 100% client-side. No uploads, no sign-up, no ads.
 * Estimates Twitch earnings from subscriptions, bits, and ads with editable splits.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';

function toNum(v, fallback) { const n = Number(v); return Number.isFinite(n) ? n : fallback; }
function money(n, sym) { if(!Number.isFinite(n)) return sym+'0.00'; const sign=n<0?'-':''; const v=Math.abs(n); return sign+sym+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}); }
function fmt(n){ if(!Number.isFinite(n)) return '0'; const r=Math.round(n*100)/100; return Number.isInteger(r)?String(r):r.toFixed(2).replace(/\.?0+$/,''); }

const CURRENCIES = [
  {code:'USD', sym:'$', rate:1},
  {code:'EUR', sym:'€', rate:0.92},
  {code:'GBP', sym:'£', rate:0.79},
  {code:'CAD', sym:'C$', rate:1.36},
  {code:'AUD', sym:'A$', rate:1.52},
  {code:'INR', sym:'₹', rate:83.5},
  {code:'JPY', sym:'¥', rate:149},
  {code:'BRL', sym:'R$', rate:5.1},
  {code:'MXN', sym:'MX$', rate:16.8},
  {code:'PHP', sym:'₱', rate:56.5}
];

function makeField(label,id,value,opts){
  const wrap=document.createElement('div');
  const lab=document.createElement('label'); lab.style.cssText=labelStyle; lab.setAttribute('for',id); lab.textContent=label;
  const input=document.createElement('input'); input.style.cssText=inputStyle; input.id=id; input.type=opts&&opts.type?opts.type:'number';
  input.min = opts&&opts.min!=null?String(opts.min):'0'; if(opts&&opts.max!=null) input.max=String(opts.max); if(opts&&opts.step!=null) input.step=String(opts.step);
  input.value=String(value); input.inputMode=opts&&opts.inputMode?opts.inputMode:'decimal';
  wrap.appendChild(lab); wrap.appendChild(input); return {wrap,input};
}
function makeSelect(label,id,options,selected){
  const wrap=document.createElement('div');
  const lab=document.createElement('label'); lab.style.cssText=labelStyle; lab.setAttribute('for',id); lab.textContent=label;
  const sel=document.createElement('select'); sel.style.cssText=inputStyle; sel.id=id;
  options.forEach(function(o){ const opt=document.createElement('option'); opt.value=o.value; opt.textContent=o.label; if(o.value===selected) opt.selected=true; sel.appendChild(opt); });
  wrap.appendChild(lab); wrap.appendChild(sel); return {wrap,select:sel};
}
function makeGrid(minPx){ const g=document.createElement('div'); g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;'; return g; }
function sectionTitle(text){ const t=document.createElement('div'); t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;'; t.textContent=text; return t; }
function smallNote(text){ const p=document.createElement('div'); p.style.cssText='font-size:0.78rem;color:var(--muted);margin-top:8px;line-height:1.5;'; p.textContent=text; return p; }

export function mount(container){
  container.textContent='';
  const root=document.createElement('div');

  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const title=document.createElement('div'); title.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; title.textContent='Twitch Streamer Earnings Calculator';
  const desc=document.createElement('div'); desc.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; desc.textContent='Estimate Twitch earnings from subscriptions (Tier 1/2/3 + Prime), Bits, and ads. Adjust your revenue split, CPM, and currency to match your deal. Everything runs in your browser — no sign-up, no data upload.';
  intro.appendChild(title); intro.appendChild(desc); root.appendChild(intro);

  const settings=document.createElement('div'); settings.style.cssText=cardStyle; settings.appendChild(sectionTitle('Currency & Revenue Split'));
  const sgrid=makeGrid('200px');
  const curF=makeSelect('Display currency','tw-cur', CURRENCIES.map(function(c){ return {value:c.code,label:c.code+' ('+c.sym+')'}; }), 'USD');
  const splitF=makeSelect('Sub revenue split (your share)','tw-split', [
    {value:'50',label:'50% (standard)'},{value:'60',label:'60%'},{value:'70',label:'70% (Partner Plus / custom)'},{value:'100',label:'100% (custom/manual)'}
  ], '50');
  const primeF=makeField('Prime sub payout to you (USD equivalent)','tw-prime', 2.50, {min:0,step:0.01});
  sgrid.appendChild(curF.wrap); sgrid.appendChild(splitF.wrap); sgrid.appendChild(primeF.wrap);
  settings.appendChild(sgrid);
  settings.appendChild(smallNote('Twitch sub prices vary by country. This calculator uses USD base prices ($4.99/$9.99/$24.99) and your selected split. You can edit Prime payout if your region differs.'));
  root.appendChild(settings);

  const subsCard=document.createElement('div'); subsCard.style.cssText=cardStyle; subsCard.appendChild(sectionTitle('Subscriptions (Monthly)'));
  const subGrid=makeGrid('180px');
  const t1F=makeField('Tier 1 subs ($4.99)','tw-t1', 100, {min:0,step:1});
  const t2F=makeField('Tier 2 subs ($9.99)','tw-t2', 5, {min:0,step:1});
  const t3F=makeField('Tier 3 subs ($24.99)','tw-t3', 2, {min:0,step:1});
  const primeCountF=makeField('Prime Gaming subs','tw-prime-count', 20, {min:0,step:1});
  const giftedF=makeField('Gifted subs (total)','tw-gifted', 10, {min:0,step:1});
  subGrid.appendChild(t1F.wrap); subGrid.appendChild(t2F.wrap); subGrid.appendChild(t3F.wrap); subGrid.appendChild(primeCountF.wrap); subGrid.appendChild(giftedF.wrap);
  subsCard.appendChild(subGrid); root.appendChild(subsCard);

  const bitsCard=document.createElement('div'); bitsCard.style.cssText=cardStyle; bitsCard.appendChild(sectionTitle('Bits & Ads'));
  const bGrid=makeGrid('180px');
  const bitsF=makeField('Bits received (monthly)','tw-bits', 2000, {min:0,step:1});
  const viewersF=makeField('Average viewers per stream','tw-viewers', 50, {min:0,step:1});
  const adMinF=makeField('Ad minutes per hour','tw-adm', 3, {min:0,max:30,step:0.5});
  const hoursF=makeField('Hours streamed per month','tw-hours', 60, {min:0,step:1});
  const cpmF=makeField('Ad CPM (USD per 1,000 views)','tw-cpm', 3.50, {min:0,step:0.1});
  bGrid.appendChild(bitsF.wrap); bGrid.appendChild(viewersF.wrap); bGrid.appendChild(adMinF.wrap); bGrid.appendChild(hoursF.wrap); bGrid.appendChild(cpmF.wrap);
  bitsCard.appendChild(bGrid);
  bitsCard.appendChild(smallNote('Ad revenue varies a lot by region, season, and audience. Use your own CPM if you know it.'));
  root.appendChild(bitsCard);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Calculate & Export'));
  const btnRow=document.createElement('div'); btnRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Calculate Earnings';
  const copyBtn=document.createElement('button'); copyBtn.type='button'; copyBtn.style.cssText=btnSecondary; copyBtn.textContent='Copy Summary';
  const dlBtn=document.createElement('button'); dlBtn.type='button'; dlBtn.style.cssText=btnSecondary; dlBtn.textContent='Download Report (.txt)';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  btnRow.appendChild(calcBtn); btnRow.appendChild(copyBtn); btnRow.appendChild(dlBtn); btnRow.appendChild(resetBtn); actionCard.appendChild(btnRow);

  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const actionMsg=document.createElement('div'); actionMsg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(actionMsg);
  root.appendChild(actionCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Earnings Breakdown'));
  const totalBox=document.createElement('div'); totalBox.style.cssText='display:flex;flex-wrap:wrap;gap:12px;align-items:stretch;margin-bottom:12px;';
  const totalMain=document.createElement('div'); totalMain.style.cssText='flex:1;min-width:200px;padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);';
  const totalLabel=document.createElement('div'); totalLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:4px;'; totalLabel.textContent='Estimated Monthly Earnings';
  const totalValue=document.createElement('div'); totalValue.style.cssText='font-size:2rem;font-weight:800;color:var(--text);line-height:1.1;'; totalValue.textContent='$0.00';
  const totalSub=document.createElement('div'); totalSub.style.cssText='font-size:0.8rem;color:var(--muted);margin-top:6px;'; totalSub.textContent='Yearly: $0.00';
  totalMain.appendChild(totalLabel); totalMain.appendChild(totalValue); totalMain.appendChild(totalSub);
  const mini=document.createElement('div'); mini.style.cssText='flex:2;min-width:220px;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;';
  function miniStat(label){ const box=document.createElement('div'); box.style.cssText='padding:12px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);min-width:0;'; const l=document.createElement('div'); l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:4px;'; l.textContent=label; const v=document.createElement('div'); v.style.cssText='font-size:1.05rem;font-weight:700;color:var(--text);'; v.textContent='$0.00'; box.appendChild(l); box.appendChild(v); return {box,v}; }
  const subStat=miniStat('Subs'); const bitsStat=miniStat('Bits'); const adsStat=miniStat('Ads');
  mini.appendChild(subStat.box); mini.appendChild(bitsStat.box); mini.appendChild(adsStat.box);
  totalBox.appendChild(totalMain); totalBox.appendChild(mini); resultCard.appendChild(totalBox);

  const tableWrap=document.createElement('div'); tableWrap.style.cssText='overflow-x:auto;';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.85rem;min-width:420px;';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['Source','Details','Monthly (USD)','Monthly (Selected)'].forEach(function(h){ const th=document.createElement('th'); th.style.cssText='text-align:left;padding:10px 8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-weight:700;'; th.textContent=h; hr.appendChild(th); });
  thead.appendChild(hr); table.appendChild(thead); const tbody=document.createElement('tbody'); table.appendChild(tbody); tableWrap.appendChild(table); resultCard.appendChild(tableWrap);
  resultCard.appendChild(smallNote('Estimate only. Actual Twitch payouts depend on local sub pricing, taxes, fees, contracts, and ad fill. This tool is independent and not affiliated with Twitch.'));
  root.appendChild(resultCard);

  function getCur(){ return CURRENCIES.find(function(c){return c.code===curF.select.value;}) || CURRENCIES[0]; }

  function compute(){
    const cur=getCur();
    const split = Math.max(0, Math.min(100, toNum(splitF.select.value,50))) / 100;
    const primePayoutUSD = Math.max(0, toNum(primeF.input.value,2.5));
    const t1=Math.max(0,toNum(t1F.input.value,0));
    const t2=Math.max(0,toNum(t2F.input.value,0));
    const t3=Math.max(0,toNum(t3F.input.value,0));
    const primes=Math.max(0,toNum(primeCountF.input.value,0));
    const gifted=Math.max(0,toNum(giftedF.input.value,0));
    const bits=Math.max(0,toNum(bitsF.input.value,0));
    const viewers=Math.max(0,toNum(viewersF.input.value,0));
    const adMin=Math.max(0,toNum(adMinF.input.value,0));
    const hours=Math.max(0,toNum(hoursF.input.value,0));
    const cpm=Math.max(0,toNum(cpmF.input.value,0));

    // Sub gross (USD base prices)
    const t1Gross=t1*4.99; const t2Gross=t2*9.99; const t3Gross=t3*24.99; const giftedGross=gifted*4.99;
    const t1Net=t1Gross*split; const t2Net=t2Gross*split; const t3Net=t3Gross*split; const giftedNet=giftedGross*split;
    const primeNet=primes*primePayoutUSD;
    const subsNet=t1Net+t2Net+t3Net+giftedNet+primeNet;

    const bitsNet=bits*0.01; // $0.01 per bit
    const adImpressions = viewers * (adMin) * hours; // rough: viewers * ad-minutes per hour * hours
    const adsNet = (adImpressions / 1000) * cpm;

    const totalUSD=subsNet+bitsNet+adsNet;
    const totalCur=totalUSD*cur.rate;

    return {cur,split:split*100,primePayoutUSD,t1,t2,t3,primes,gifted,bits,viewers,adMin,hours,cpm,
      t1Net,t2Net,t3Net,giftedNet,primeNet,subsNet,bitsNet,adsNet,totalUSD,totalCur};
  }

  function render(res){
    const sym=res.cur.sym;
    totalValue.textContent = money(res.totalCur, sym);
    totalSub.textContent = 'Yearly: ' + money(res.totalCur*12, sym) + ' | USD monthly: ' + money(res.totalUSD,'$');
    subStat.v.textContent = money(res.subsNet*res.cur.rate, sym);
    bitsStat.v.textContent = money(res.bitsNet*res.cur.rate, sym);
    adsStat.v.textContent = money(res.adsNet*res.cur.rate, sym);
    tbody.textContent='';
    const rows=[
      ['Subscriptions','Tier 1 ('+fmt(res.t1)+' × $4.99 × '+fmt(res.split)+'%)',res.t1Net,res.t1Net*res.cur.rate],
      ['Subscriptions','Tier 2 ('+fmt(res.t2)+' × $9.99 × '+fmt(res.split)+'%)',res.t2Net,res.t2Net*res.cur.rate],
      ['Subscriptions','Tier 3 ('+fmt(res.t3)+' × $24.99 × '+fmt(res.split)+'%)',res.t3Net,res.t3Net*res.cur.rate],
      ['Subscriptions','Gifted subs ('+fmt(res.gifted)+' × $4.99 × '+fmt(res.split)+'%)',res.giftedNet,res.giftedNet*res.cur.rate],
      ['Subscriptions','Prime subs ('+fmt(res.primes)+' × $'+fmt(res.primePayoutUSD)+')',res.primeNet,res.primeNet*res.cur.rate],
      ['Bits','Bits ('+fmt(res.bits)+' × $0.01)',res.bitsNet,res.bitsNet*res.cur.rate],
      ['Ads','Ads ('+fmt(res.viewers)+' viewers × '+fmt(res.adMin)+' ad-min/hr × '+fmt(res.hours)+' hrs, CPM $'+fmt(res.cpm)+')',res.adsNet,res.adsNet*res.cur.rate]
    ];
    rows.forEach(function(r){
      const tr=document.createElement('tr');
      [r[0],r[1],money(r[2],'$'),money(r[3],sym)].forEach(function(val,i){
        const td=document.createElement('td'); td.style.cssText='padding:9px 8px;border-bottom:1px solid var(--border);color:'+(i===1?'var(--text)':'var(--muted)')+';'+(i>=2?'font-weight:700;color:'+(r[2]>0?'#16a34a':'var(--text)')+';':''); td.textContent=val; tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    const tr=document.createElement('tr');
    ['Total','All sources (monthly)',money(res.totalUSD,'$'),money(res.totalCur,sym)].forEach(function(val,i){
      const td=document.createElement('td'); td.style.cssText='padding:10px 8px;border-top:1px solid var(--border-outer);font-weight:800;color:'+(i===1?'var(--muted)':'var(--text)')+';'; td.textContent=val; tr.appendChild(td);
    });
    tbody.appendChild(tr);
  }

  function runProgress(done){ progressWrap.style.display='block'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; let p=0; const t=setInterval(function(){ p+=Math.floor(Math.random()*18)+12; if(p>=100)p=100; progressBar.style.width=p+'%'; progressLabel.textContent='Progress: '+p+'%'; if(p>=100){ clearInterval(t); setTimeout(function(){ if(done) done(); },120);} },60); }
  function calculateAndRender(){ const res=compute(); render(res); return res; }

  function buildSummary(res){
    const sym=res.cur.sym; const lines=[];
    lines.push('Twitch Streamer Earnings Calculator - ToolsMaya');
    lines.push('Currency: '+res.cur.code+' | Sub split: '+fmt(res.split)+'%');
    lines.push('----------------------------------------');
    lines.push('Tier 1 subs: '+fmt(res.t1)+' | Tier 2: '+fmt(res.t2)+' | Tier 3: '+fmt(res.t3)+' | Prime: '+fmt(res.primes)+' | Gifted: '+fmt(res.gifted));
    lines.push('Bits: '+fmt(res.bits)+' | Avg viewers: '+fmt(res.viewers)+' | Ad min/hr: '+fmt(res.adMin)+' | Hours/month: '+fmt(res.hours)+' | CPM: $'+fmt(res.cpm));
    lines.push('----------------------------------------');
    lines.push('Subs (monthly): '+money(res.subsNet*res.cur.rate, sym)+' ('+money(res.subsNet,'$')+')');
    lines.push('Bits (monthly): '+money(res.bitsNet*res.cur.rate, sym)+' ('+money(res.bitsNet,'$')+')');
    lines.push('Ads (monthly): '+money(res.adsNet*res.cur.rate, sym)+' ('+money(res.adsNet,'$')+')');
    lines.push('TOTAL monthly: '+money(res.totalCur, sym)+' ('+money(res.totalUSD,'$')+')');
    lines.push('TOTAL yearly: '+money(res.totalCur*12, sym));
    lines.push('');
    lines.push('Estimate only. Independent tool, not affiliated with Twitch.');
    lines.push('Calculated on toolsmaya.com (100% client-side).');
    return lines.join('\n');
  }

  calcBtn.addEventListener('click', function(){ actionMsg.textContent=''; calcBtn.disabled=true; runProgress(function(){ calculateAndRender(); calcBtn.disabled=false; actionMsg.style.color='#16a34a'; actionMsg.textContent='Earnings calculated successfully (100%).'; }); });
  copyBtn.addEventListener('click', function(){ const res=calculateAndRender(); const text=buildSummary(res); if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ actionMsg.style.color='#16a34a'; actionMsg.textContent='Summary copied to clipboard.'; }, function(){ actionMsg.style.color='#dc2626'; actionMsg.textContent='Could not copy automatically.'; }); } else { const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); actionMsg.style.color='#16a34a'; actionMsg.textContent='Summary copied to clipboard.';} catch(e){ actionMsg.style.color='#dc2626'; actionMsg.textContent='Could not copy automatically.';} document.body.removeChild(ta);} });
  dlBtn.addEventListener('click', function(){ actionMsg.textContent=''; dlBtn.disabled=true; runProgress(function(){ const res=calculateAndRender(); const blob=new Blob([buildSummary(res)],{type:'text/plain;charset=utf-8'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='twitch-earnings-report.txt'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); dlBtn.disabled=false; actionMsg.style.color='#16a34a'; actionMsg.textContent='Report downloaded (100%).'; }); });
  resetBtn.addEventListener('click', function(){ curF.select.value='USD'; splitF.select.value='50'; primeF.input.value='2.50'; t1F.input.value='100'; t2F.input.value='5'; t3F.input.value='2'; primeCountF.input.value='20'; giftedF.input.value='10'; bitsF.input.value='2000'; viewersF.input.value='50'; adMinF.input.value='3'; hoursF.input.value='60'; cpmF.input.value='3.50'; progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; actionMsg.style.color='var(--muted)'; actionMsg.textContent='Reset done.'; calculateAndRender(); });

  const all=[curF.select,splitF.select,primeF.input,t1F.input,t2F.input,t3F.input,primeCountF.input,giftedF.input,bitsF.input,viewersF.input,adMinF.input,hoursF.input,cpmF.input];
  all.forEach(function(el){ el.addEventListener('input', calculateAndRender); el.addEventListener('change', calculateAndRender); });
  calculateAndRender();
  container.appendChild(root);
}
