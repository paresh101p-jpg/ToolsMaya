export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:1080px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const card = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const label = 'display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const input = 'width:100%;box-sizing:border-box;padding:9px 10px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.88rem;';
  const btn = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';
  const btnPri = 'padding:11px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;';
  const secTitle = 'font-size:0.98rem;font-weight:800;color:var(--text,#f3f4f6);margin:0 0 4px;';
  const hint = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;margin:0 0 12px;';

  function el(tag, css, text) { const e=document.createElement(tag); if(css) e.style.cssText=css; if(text!==undefined) e.textContent=text; return e; }
  function field(text, control) { const d=el('div'); const l=el('label',label,text); d.appendChild(l); d.appendChild(control); return d; }
  function inp(type,val,attrs={}) { const i=el('input',input); i.type=type; i.value=String(val); Object.entries(attrs).forEach(([k,v])=>i.setAttribute(k,String(v))); return i; }
  function sel(opts,val) { const s=el('select',input); opts.forEach(([v,t])=>{ const o=document.createElement('option'); o.value=String(v); o.textContent=t; if(String(v)===String(val)) o.selected=true; s.appendChild(o); }); return s; }
  function grid(cols='repeat(auto-fit,minmax(200px,1fr))') { return el('div',`display:grid;grid-template-columns:${cols};gap:10px;`); }

  const PROGRAMS = {
    marriott: {
      name:'Marriott Bonvoy', rollover:true,
      note:'Rollover nights apply mainly to Marriott Bonvoy. Ambassador Elite also has an annual spend requirement beyond 100 nights.',
      tiers:[['Member',0],['Silver Elite',10],['Gold Elite',25],['Platinum Elite',50],['Titanium Elite',75],['Ambassador Elite',100]]
    },
    hilton: {
      name:'Hilton Honors', rollover:false,
      note:'Hilton also lets some tiers qualify by stays or points. This calculator uses nights; verify alternate qualification routes with Hilton.',
      tiers:[['Member',0],['Silver',10],['Gold',40],['Diamond',70]]
    },
    ihg: {
      name:'IHG One Rewards', rollover:false,
      note:'IHG elite nights can also come from eligible credit cards and promotions. Confirm which credits count in your country.',
      tiers:[['Club Member',0],['Silver Elite',10],['Gold Elite',20],['Platinum Elite',40],['Diamond Elite',70]]
    },
    hyatt: {
      name:'World of Hyatt', rollover:false,
      note:'World of Hyatt also offers tier qualification through stays. This tool uses nights only; check stays-based alternatives with Hyatt.',
      tiers:[['Member',0],['Discoverist',10],['Explorist',30],['Globalist',60]]
    },
    choice: {
      name:'Choice Privileges', rollover:false,
      note:'Choice status requirements can differ by region and promotion. Edit the thresholds below to match your account.',
      tiers:[['Member',0],['Silver',5],['Gold',10],['Platinum',20],['Diamond',40]]
    }
  };

  const header = el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','Hotel Elite Night Credit & Status Calculator'));
  header.appendChild(el('p',hint,'Plan your hotel status before the year ends. Add qualifying nights, credit-card credits, rollover nights, and promo bonuses to see your tier progress and exactly how many nights you still need. Rules are editable and everything runs in your browser.'));

  const inputCard = el('div',card+'display:grid;gap:10px;');
  inputCard.appendChild(el('div',secTitle,'A. Your Program & Nights'));

  const topGrid = grid();
  const programSel = sel(Object.entries(PROGRAMS).map(([k,v])=>[k,v.name]),'marriott');
  const targetSel = sel([],'');
  topGrid.appendChild(field('Loyalty program',programSel));
  topGrid.appendChild(field('Target tier',targetSel));
  inputCard.appendChild(topGrid);

  const nightsGrid = grid();
  const baseNights = inp('number','24',{min:'0',step:'1'});
  const multiplier = sel([[1,'1x (standard nights)'],[2,'2x nights promo'],[3,'3x nights promo']],1);
  const ccNights = inp('number','0',{min:'0',step:'1'});
  const rollover = inp('number','0',{min:'0',step:'1'});
  const promoNights = inp('number','0',{min:'0',step:'1'});
  const planned = inp('number','0',{min:'0',step:'1'});
  nightsGrid.appendChild(field('Qualifying nights already stayed',baseNights));
  nightsGrid.appendChild(field('Stay night multiplier',multiplier));
  nightsGrid.appendChild(field('Credit-card elite nights',ccNights));
  nightsGrid.appendChild(field('Rollover nights (Marriott)',rollover));
  nightsGrid.appendChild(field('Other promo bonus nights',promoNights));
  nightsGrid.appendChild(field('Nights still planned this year',planned));
  inputCard.appendChild(nightsGrid);
  inputCard.appendChild(el('p',hint,'Multiplier applies only to nights you stayed. Credit-card, rollover, and promo nights are added as fixed credits.'));

  const details = document.createElement('details');
  details.style.cssText = 'border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;padding:10px 12px;background:rgba(255,255,255,0.02);';
  const summary = el('summary','cursor:pointer;font-weight:700;color:var(--text,#f3f4f6);font-size:0.9rem;','Edit tier thresholds (rules change by year)');
  details.appendChild(summary);
  const thresholdWrap = grid();
  thresholdWrap.style.marginTop = '12px';
  details.appendChild(thresholdWrap);
  inputCard.appendChild(details);
  const programNote = el('p',hint,'');
  inputCard.appendChild(programNote);

  let thresholdInputs = {};
  function rebuildProgram() {
    const p = PROGRAMS[programSel.value];
    const prev = targetSel.value;
    targetSel.replaceChildren();
    p.tiers.forEach(([name,n])=>{
      const o=document.createElement('option'); o.value=name; o.textContent=`${name} (${n} nights)`; targetSel.appendChild(o);
    });
    if(p.tiers.some(t=>t[0]===prev)) targetSel.value=prev;
    else if(p.tiers.some(t=>t[0]==='Platinum Elite')) targetSel.value='Platinum Elite';
    else targetSel.value=p.tiers[Math.min(2,p.tiers.length-1)][0];
    thresholdWrap.replaceChildren();
    thresholdInputs={};
    p.tiers.filter(t=>t[1]>0).forEach(([name,n])=>{
      const i=inp('number',n,{min:'0',step:'1'});
      thresholdInputs[name]=i;
      thresholdWrap.appendChild(field(`${name} nights`,i));
    });
    programNote.textContent = p.note;
    rollover.disabled = !p.rollover;
    if(!p.rollover) rollover.value='0';
  }
  programSel.addEventListener('change',rebuildProgram);
  rebuildProgram();

  const actions = el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',btnPri,'Calculate Status'); calcBtn.type='button';
  const resetBtn=el('button',btn,'Reset Example'); resetBtn.type='button';
  const progWrap=el('div','flex:1;min-width:170px;display:none;gap:8px;align-items:center;');
  const progBar=el('div','flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;');
  const progFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#22c55e);transition:width .12s;');
  progBar.appendChild(progFill);
  const progTxt=el('span','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;','0%');
  progWrap.appendChild(progBar); progWrap.appendChild(progTxt);
  actions.appendChild(calcBtn); actions.appendChild(resetBtn); actions.appendChild(progWrap);

  const resultCard = el('div',card+'display:grid;gap:14px;');
  const hero = el('div','padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(99,102,241,0.18),rgba(34,197,94,0.12));border:1px solid rgba(99,102,241,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;');
  function stat(label){
    const box=el('div'); box.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',label));
    const v=el('div','font-size:1.8rem;font-weight:900;line-height:1.1;color:#f3f4f6;','—'); box.appendChild(v); return {box,v};
  }
  const totalStat=stat('Total qualifying nights');
  const currentStat=stat('Current tier');
  const needStat=stat('Nights to target');
  const projectedStat=stat('After planned nights');
  hero.appendChild(totalStat.box); hero.appendChild(currentStat.box); hero.appendChild(needStat.box); hero.appendChild(projectedStat.box);

  const tableWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.86rem;min-width:620px;');
  const thead=document.createElement('thead'); const htr=document.createElement('tr');
  [['Tier','left'],['Required','right'],['Status','left'],['Progress','left']].forEach(([t,a])=>{
    const th=el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t);
    htr.appendChild(th);
  });
  thead.appendChild(htr); table.appendChild(thead);
  const tbody=document.createElement('tbody'); table.appendChild(tbody); tableWrap.appendChild(table);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','How to Reach Your Target'));
  const tipsList=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tipsList);

  const copyBtn=el('button',btn+';justify-self:start;','Copy Status Summary'); copyBtn.type='button';
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;',
    'Estimate only. Loyalty programs can change qualification rules, and some tiers also require spend, stays, or qualifying points. Thresholds are editable so you can match your program. Nothing you enter is uploaded.');
  resultCard.appendChild(hero); resultCard.appendChild(tableWrap); resultCard.appendChild(tipsCard); resultCard.appendChild(copyBtn); resultCard.appendChild(disclaimer);

  wrap.appendChild(header); wrap.appendChild(inputCard); wrap.appendChild(actions); wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  function addTip(t){ tipsList.appendChild(el('li','',t)); }
  let last=null;

  function getTiers(){
    const p=PROGRAMS[programSel.value];
    return p.tiers.map(([name,def])=>[name,Math.max(0,Number(thresholdInputs[name]?.value ?? def)||0)]);
  }
  function tierFor(tiers,n){
    let cur=tiers[0];
    tiers.forEach(t=>{ if(n>=t[1]) cur=t; });
    return cur;
  }

  function render(r){
    last=r;
    totalStat.v.textContent=String(r.total);
    currentStat.v.textContent=r.current[0];
    currentStat.v.style.fontSize='1.35rem';
    needStat.v.textContent=r.needed===0?'0':String(r.needed);
    needStat.v.style.fontSize='2rem';
    needStat.v.style.color=r.needed===0?'#86efac':'#f3f4f6';
    projectedStat.v.textContent=r.projectedTier[0];
    projectedStat.v.style.fontSize='1.25rem';

    tbody.replaceChildren();
    r.tiers.forEach(([name,req])=>{
      const tr=document.createElement('tr');
      const c1=el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);font-weight:600;',name);
      const c2=el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:var(--text-muted,#9aa4b2);',req===0?'Member':String(req));
      const unlocked=r.total>=req;
      const c3=el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:'+(unlocked?'#86efac':'var(--text-muted,#9aa4b2)')+';',unlocked?'Unlocked':`${req-r.total} to go`);
      const pct=req===0?100:Math.min(100,Math.round(r.total/req*100));
      const c4=el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);');
      const bar=el('div','height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;min-width:120px;');
      bar.appendChild(el('div','height:100%;background:'+(unlocked?'#22c55e':'#6366f1')+';width:'+pct+'%;'));
      const wrapPct=el('div','display:flex;gap:8px;align-items:center;');
      wrapPct.appendChild(bar); wrapPct.appendChild(el('span','font-size:0.75rem;color:var(--text-muted,#9aa4b2);',pct+'%'));
      c4.appendChild(wrapPct);
      tr.appendChild(c1); tr.appendChild(c2); tr.appendChild(c3); tr.appendChild(c4); tbody.appendChild(tr);
    });

    tipsList.replaceChildren();
    const p=PROGRAMS[programSel.value];
    if(r.needed===0) addTip(`You have already reached ${r.target[0]}. Check whether the next tier is worth pursuing.`);
    else if(Number(planned.value||0)>=r.needed) addTip(`Your ${planned.value} planned nights are enough to reach ${r.target[0]}. Keep the bookings qualifying.`);
    else addTip(`You need ${r.needed} more qualifying nights for ${r.target[0]}. Spread them across the qualification year.`);
    if(Number(ccNights.value||0)===0) addTip('Check whether your hotel credit card includes annual elite night credits — they can close a small gap instantly.');
    if(p.rollover && Number(rollover.value||0)===0) addTip('Marriott rollover nights from last year can count toward this year. Add any you carried over.');
    if(Number(multiplier.value)===1 && Number(promoNights.value||0)===0) addTip('Look for double-night or bonus-night promotions before you book; the multiplier field models those offers.');
    if(Number(planned.value||0)>0 && Number(planned.value||0)<r.needed) addTip(`Even after your planned nights you will be ${r.needed-Number(planned.value||0)} nights short. Consider a bonus-night promo or a credit card with elite credits.`);
    if(r.target[0].includes('Ambassador')) addTip('Ambassador Elite also has an annual spend requirement in addition to 100 nights. Confirm the current threshold with Marriott.');
    if(Number(baseNights.value||0)>=70) addTip('You are a frequent guest: ask the hotel to confirm stay credits post before the year ends.');
    if(tipsList.children.length===0) addTip('Your plan looks solid. Save a copy of the summary for your records.');
  }

  async function calculate(){
    progWrap.style.display='flex'; calcBtn.disabled=true;
    progFill.style.width='8%'; progTxt.textContent='8%';
    const tiers=getTiers();
    const p=PROGRAMS[programSel.value];
    const base=Math.max(0,Number(baseNights.value)||0);
    const mult=Number(multiplier.value)||1;
    const cc=Math.max(0,Number(ccNights.value)||0);
    const roll=p.rollover?Math.max(0,Number(rollover.value)||0):0;
    const promo=Math.max(0,Number(promoNights.value)||0);
    const total=base*mult+cc+roll+promo;
    const future=Math.max(0,Number(planned.value)||0);
    const current=tierFor(tiers,total);
    const projectedTier=tierFor(tiers,total+future);
    const target=tiers.find(t=>t[0]===targetSel.value)||tiers[tiers.length-1];
    const needed=Math.max(0,target[1]-total);
    progFill.style.width='45%'; progTxt.textContent='45%'; await new Promise(r=>setTimeout(r,0));
    progFill.style.width='80%'; progTxt.textContent='80%'; await new Promise(r=>setTimeout(r,0));
    progFill.style.width='100%'; progTxt.textContent='100%';
    render({total,current,projectedTier,target,needed,tiers,program:p.name});
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click',()=>{ calculate().catch(e=>{calcBtn.disabled=false;console.error(e);}); });
  resetBtn.addEventListener('click',()=>{
    programSel.value='marriott'; rebuildProgram();
    targetSel.value='Platinum Elite';
    baseNights.value='24'; multiplier.value='1'; ccNights.value='0'; rollover.value='0'; promoNights.value='0'; planned.value='0';
    calculate().catch(()=>{});
  });
  copyBtn.addEventListener('click',async()=>{
    if(!last) return;
    const lines=[`${last.program} Status Estimate`,`Total qualifying nights: ${last.total}`,`Current tier: ${last.current[0]}`,`Target tier: ${last.target[0]} (${last.target[1]} nights)`,`Nights still needed: ${last.needed}`,`Projected tier after planned nights: ${last.projectedTier[0]}`,''];
    last.tiers.forEach(([n,r])=>lines.push(`${n}: ${r===0?'Member':r+' nights'} — ${last.total>=r?'Unlocked':(r-last.total)+' to go'}`));
    lines.push('','Estimate only. Confirm qualification rules with the loyalty program.');
    try{ await navigator.clipboard.writeText(lines.join('\n')); copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy Status Summary';},1200); }
    catch{ copyBtn.textContent='Copy failed'; setTimeout(()=>{copyBtn.textContent='Copy Status Summary';},1200); }
  });

  calculate().catch(()=>{});
}
