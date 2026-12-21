export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:1020px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const card = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const label = 'display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const input = 'width:100%;box-sizing:border-box;padding:9px 10px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.88rem;';
  const btn = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';
  const btnPri = 'padding:11px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;';
  const secTitle = 'font-size:0.98rem;font-weight:800;color:var(--text,#f3f4f6);margin:0 0 4px;';
  const hint = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;margin:0 0 12px;';

  function el(tag,css,text){ const e=document.createElement(tag); if(css)e.style.cssText=css; if(text!==undefined)e.textContent=text; return e; }
  function field(text,control){ const d=el('div'); d.appendChild(el('label',label,text)); d.appendChild(control); return d; }
  function inp(type,val,attrs={}){ const i=el('input',input); i.type=type; i.value=String(val); Object.entries(attrs).forEach(([k,v])=>i.setAttribute(k,String(v))); return i; }
  function sel(opts,val){ const s=el('select',input); opts.forEach(([v,t])=>{ const o=document.createElement('option'); o.value=String(v); o.textContent=t; if(String(v)===String(val))o.selected=true; s.appendChild(o); }); return s; }
  function grid(cols='repeat(auto-fit,minmax(200px,1fr))'){ return el('div',`display:grid;grid-template-columns:${cols};gap:10px;`); }

  const PRESETS = {
    general:    { name:'General / mixed food', dropF:25, time:0.75, note:'A good starting point when you are converting a recipe from a full-size oven.' },
    chicken:    { name:'Chicken pieces / breast', dropF:25, time:0.80, note:'Bone-in pieces take longer. Check the thickest part reaches 165°F / 74°C.' },
    wings:      { name:'Chicken wings', dropF:25, time:0.70, note:'Pat wings dry and shake the basket twice for crisp skin.' },
    fries:      { name:'Frozen fries / chips', dropF:25, time:0.75, note:'Do not thaw. Spread in a single layer and shake every 5 minutes.' },
    veggies:    { name:'Roasted vegetables', dropF:20, time:0.70, note:'Cut pieces evenly and toss with a little oil for best browning.' },
    fish:       { name:'Fish fillets', dropF:20, time:0.65, note:'Fish cooks fast. Check for 145°F / 63°C at the thickest point.' },
    baked:      { name:'Cookies / baked goods', dropF:25, time:0.80, note:'Work in batches and keep pieces apart; air flow matters more than tray space.' },
    steak:      { name:'Steak / chops', dropF:25, time:0.60, note:'Sear hot and rest for 5 minutes. Use a thermometer for doneness.' },
    leftovers:  { name:'Reheat leftovers', dropF:20, time:0.80, note:'Reheat to 165°F / 74°C. Add a splash of water to avoid drying out.' }
  };
  const SAFE_TEMPS = [
    ['Chicken & turkey','165°F / 74°C'],
    ['Ground meats','160°F / 71°C'],
    ['Fish & seafood','145°F / 63°C'],
    ['Beef, pork, lamb (steaks)','145°F / 63°C + 3 min rest'],
    ['Leftovers & casseroles','165°F / 74°C']
  ];

  const header = el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','Air Fryer Oven Conversion Calculator'));
  header.appendChild(el('p',hint,'Turn any oven recipe into air-fryer settings. The usual rule is 25°F / 14°C lower and about 25% less time, but food type and basket load change the result. Adjust every field to match your model and verify with a food thermometer.'));

  const inputCard = el('div',card+'display:grid;gap:10px;');
  inputCard.appendChild(el('div',secTitle,'Your Oven Recipe'));
  const g1=grid();
  const unit=sel([['F','°F (Fahrenheit)'],['C','°C (Celsius)']],'F');
  const ovenTemp=inp('number','375',{min:'150',max:'500',step:'5'});
  const ovenTime=inp('number','30',{min:'1',max:'480',step:'1'});
  g1.appendChild(field('Temperature unit',unit));
  g1.appendChild(field('Oven temperature',ovenTemp));
  g1.appendChild(field('Oven time (minutes)',ovenTime));
  inputCard.appendChild(g1);

  inputCard.appendChild(el('div',secTitle,'Air Fryer Settings'));
  const g2=grid();
  const preset=sel(Object.entries(PRESETS).map(([k,v])=>[k,v.name]),'general');
  const batch=sel([[1,'Single layer / 1 batch'],[1.15,'Two batches / fuller basket'],[1.3,'Crowded basket / 3+ batches']],1);
  const done=sel([[0.9,'Slightly under (gentle)'],[1,'Standard doneness'],[1.1,'Well done / extra crisp']],1);
  g2.appendChild(field('Food type',preset));
  g2.appendChild(field('Basket load',batch));
  g2.appendChild(field('Doneness',done));
  inputCard.appendChild(g2);
  inputCard.appendChild(el('p',hint,'The preset changes both the temperature drop and the time factor. Basket load and doneness then fine-tune the time.'));

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',btnPri,'Convert to Air Fryer'); calcBtn.type='button';
  const resetBtn=el('button',btn,'Reset Example'); resetBtn.type='button';
  const progWrap=el('div','flex:1;min-width:170px;display:none;gap:8px;align-items:center;');
  const progBar=el('div','flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;');
  const progFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#f59e0b,#22c55e);transition:width .12s;');
  progBar.appendChild(progFill);
  const progTxt=el('span','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;','0%');
  progWrap.appendChild(progBar); progWrap.appendChild(progTxt);
  actions.appendChild(calcBtn); actions.appendChild(resetBtn); actions.appendChild(progWrap);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:20px;border-radius:14px;background:linear-gradient(135deg,rgba(245,158,11,0.18),rgba(34,197,94,0.12));border:1px solid rgba(245,158,11,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px;');
  function big(labelText,color){ const box=el('div'); box.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',labelText)); const v=el('div','font-size:2.1rem;font-weight:900;line-height:1.1;color:'+color+';','—'); box.appendChild(v); return {box,v}; }
  const tempStat=big('Air fryer temperature','#f3f4f6');
  const timeStat=big('Air fryer time','#86efac');
  const changeStat=big('Change from oven','#fcd34d');
  changeStat.v.style.fontSize='1.2rem';
  hero.appendChild(tempStat.box); hero.appendChild(timeStat.box); hero.appendChild(changeStat.box);

  const noteBox=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  noteBox.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Cooking Card'));
  const noteText=el('p','margin:0;font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.6;','');
  noteBox.appendChild(noteText);
  const warnText=el('p','margin:0;font-size:0.82rem;color:#fca5a5;line-height:1.5;','');
  noteBox.appendChild(warnText);

  const safetyWrap=el('div','overflow-x:auto;');
  const safeTable=el('table','width:100%;border-collapse:collapse;font-size:0.84rem;min-width:420px;');
  const sh=document.createElement('thead'); const shr=document.createElement('tr');
  [['Food','left'],['Safe minimum internal temperature','left']].forEach(([t,a])=>shr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  sh.appendChild(shr); safeTable.appendChild(sh);
  const sb=document.createElement('tbody');
  SAFE_TEMPS.forEach(([food,temp])=>{
    const tr=document.createElement('tr');
    tr.appendChild(el('td','padding:7px 8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);',food));
    tr.appendChild(el('td','padding:7px 8px;border-bottom:1px solid rgba(255,255,255,0.06);color:#86efac;',temp));
    sb.appendChild(tr);
  });
  safeTable.appendChild(sb); safetyWrap.appendChild(safeTable);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Air Fryer Tips'));
  const tipsList=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tipsList);

  const copyBtn=el('button',btn+';justify-self:start;','Copy Cooking Card'); copyBtn.type='button';
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;',
    'Air fryers vary by wattage and basket size. These numbers are a practical estimate, not a guarantee. Always check food safety with a thermometer. Everything runs in your browser and nothing is uploaded.');
  resultCard.appendChild(hero); resultCard.appendChild(noteBox); resultCard.appendChild(safetyWrap); resultCard.appendChild(tipsCard); resultCard.appendChild(copyBtn); resultCard.appendChild(disclaimer);

  wrap.appendChild(header); wrap.appendChild(inputCard); wrap.appendChild(actions); wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  let last=null;
  const fToC=(f)=>(f-32)*5/9;
  const cToF=(c)=>c*9/5+32;

  function render(r){
    last=r;
    tempStat.v.textContent = r.unit==='F' ? `${r.airF}°F` : `${r.airC}°C`;
    timeStat.v.textContent = `${r.time} min`;
    changeStat.v.textContent = `${r.dropText} · ${r.timeChangeText}`;
    noteText.textContent = `${r.presetName}. Oven ${r.ovenLabel} for ${r.ovenTime} min → air fryer ${r.airLabel} for ${r.time} min. ${r.presetNote}`;
    warnText.textContent = r.warning;
    tipsList.replaceChildren();
    [ 'Preheat the air fryer for 3–5 minutes unless your model says otherwise.',
      'Keep food in a single layer. Cook in batches rather than crowding the basket.',
      'Shake or flip halfway through for even browning.',
      'Check the thickest piece with a food thermometer before serving.',
      'Air fryer output is usually smaller than a full oven, so convert time by food type, not blindly by percentage.'
    ].forEach(t=>tipsList.appendChild(el('li','',t)));
  }

  async function calculate(){
    progWrap.style.display='flex'; calcBtn.disabled=true;
    progFill.style.width='12%'; progTxt.textContent='12%';
    const u=unit.value;
    const t=Number(ovenTemp.value)||0;
    const mins=Math.max(1,Number(ovenTime.value)||1);
    const p=PRESETS[preset.value];
    const batchFactor=Number(batch.value)||1;
    const doneFactor=Number(done.value)||1;
    let ovenF, ovenC, airF, airC;
    if(u==='F'){ ovenF=t; ovenC=fToC(t); airF=t-p.dropF; airC=fToC(airF); }
    else { ovenC=t; ovenF=cToF(t); airC=t-p.dropF*5/9; airF=cToF(airC); }
    let warning='';
    if(airF<180){ airF=180; airC=fToC(180); warning='Your oven temperature is low for an air fryer. Settings were raised to a minimum of 180°F / 82°C — check the food carefully.'; }
    if(airF>400){ airF=400; airC=fToC(400); warning='Most air fryers cap around 400°F / 204°C. Settings were capped there; the food may take a little longer.'; }
    let rawTime=mins*p.time*batchFactor*doneFactor;
    if(airF<200) rawTime*=1.1;
    const time=Math.max(1,Math.round(rawTime));
    progFill.style.width='55%'; progTxt.textContent='55%'; await new Promise(r=>setTimeout(r,0));
    progFill.style.width='90%'; progTxt.textContent='90%'; await new Promise(r=>setTimeout(r,0));
    const dropText=u==='F'?`−${Math.round(ovenF-airF)}°F`:`−${Math.round(ovenC-airC)}°C`;
    const pct=Math.round((1-rawTime/mins)*100);
    const timeChangeText=pct>=0?`${pct}% less time`:`${Math.abs(pct)}% more time`;
    progFill.style.width='100%'; progTxt.textContent='100%';
    render({
      unit:u, airF:Math.round(airF), airC:Math.round(airC), time,
      ovenLabel:u==='F'?`${Math.round(ovenF)}°F`:`${Math.round(ovenC)}°C`,
      airLabel:u==='F'?`${Math.round(airF)}°F`:`${Math.round(airC)}°C`,
      ovenTime:mins, presetName:p.name, presetNote:p.note,
      dropText, timeChangeText, warning
    });
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click',()=>{ calculate().catch(e=>{calcBtn.disabled=false;console.error(e);}); });
  resetBtn.addEventListener('click',()=>{
    unit.value='F'; ovenTemp.value='375'; ovenTime.value='30'; preset.value='general'; batch.value='1'; done.value='1';
    calculate().catch(()=>{});
  });
  copyBtn.addEventListener('click',async()=>{
    if(!last) return;
    const lines=['Air Fryer Conversion Card',`Food: ${last.presetName}`,`Oven: ${last.ovenLabel} for ${last.ovenTime} min`,`Air fryer: ${last.airLabel} for ${last.time} min`,`Change: ${last.dropText}, ${last.timeChangeText}`,'','Tips: preheat, single layer, shake halfway, check internal temperature.','Estimate only — air fryers vary.',''];
    if(last.warning) lines.splice(5,0,`Note: ${last.warning}`);
    try{ await navigator.clipboard.writeText(lines.join('\n')); copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy Cooking Card';},1200); }
    catch{ copyBtn.textContent='Copy failed'; setTimeout(()=>{copyBtn.textContent='Copy Cooking Card';},1200); }
  });

  calculate().catch(()=>{});
}
