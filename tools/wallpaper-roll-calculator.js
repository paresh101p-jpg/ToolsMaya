/*
 * Wallpaper Roll Calculator — 100% client-side, private.
 * Estimates wallpaper rolls using a strip/drop method (better for pattern
 * repeats) with an area estimate for reference. No data leaves the browser.
 */

const CURRENCIES = ['USD','EUR','GBP','INR','CAD','AUD','AED','SGD','CHF','JPY','CNY','BRL','ZAR','NGN'];
const card = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const labelStyle = 'display:block;font-size:0.8rem;font-weight:700;margin-top:10px;';
const btn = 'padding:10px 16px;border-radius:10px;border:none;background:var(--primary,#4f46e5);color:#fff;font-size:0.86rem;font-weight:700;cursor:pointer;';
const ghost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.86rem;font-weight:700;cursor:pointer;';
const smallBtn = 'padding:6px 10px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.78rem;font-weight:700;cursor:pointer;';

function h(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (k === 'style') node.style.cssText = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'class') node.className = v;
    else if (k === 'htmlFor') node.htmlFor = v;
    else node.setAttribute(k, v);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    node.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
  }
  return node;
}
function n(v){ const x=parseFloat(v); return Number.isFinite(x)?x:0; }
function clamp(v,min,max){ return Math.min(max, Math.max(min,v)); }
function money(v, code){
  try { return new Intl.NumberFormat('en-US',{style:'currency',currency:code,maximumFractionDigits:2}).format(v); }
  catch(e){ return code+' '+Number(v||0).toFixed(2); }
}
function fmtNum(v, digits=2){
  const x = Math.round(v * Math.pow(10,digits)) / Math.pow(10,digits);
  return x.toFixed(digits).replace(/\.00$/,'').replace(/(\.\d)0$/,'$1');
}

function unitLabel(system){ return system === 'ft' ? 'ft' : 'm'; }
function areaLabel(system){ return system === 'ft' ? 'sq ft' : 'm²'; }
function toMeters(value, system){ return system === 'ft' ? value * 0.3048 : value; }
function fromSqMeters(sqm, system){ return system === 'ft' ? sqm * 10.76391041671 : sqm; }

function calcEstimate({system, walls, openings, rollWidth, rollLength, patternRepeat, trimAllowance, extraWastePct, costPerRoll}){
  const u = system;
  // normalize to meters for area reporting consistency, but strip math uses native units.
  const wallAreaNative = walls.reduce((s,w)=>s + Math.max(0,n(w.width))*Math.max(0,n(w.height)), 0);
  const openingAreaNative = openings.reduce((s,o)=>s + Math.max(0,n(o.width))*Math.max(0,n(o.height))*Math.max(1,Math.round(n(o.qty)||1)), 0);
  const netAreaNative = Math.max(0, wallAreaNative - openingAreaNative);

  const rw = Math.max(0, n(rollWidth));
  const rl = Math.max(0, n(rollLength));
  const repeat = Math.max(0, n(patternRepeat));
  const trim = Math.max(0, n(trimAllowance));
  const waste = clamp(n(extraWastePct), 0, 100);

  let totalDrops = 0;
  let totalStripLength = 0;
  const wallBreakdown = [];

  for (const w of walls) {
    const ww = Math.max(0, n(w.width));
    const wh = Math.max(0, n(w.height));
    if (ww <= 0 || wh <= 0) continue;
    const drops = rw > 0 ? Math.ceil(ww / rw) : 0;
    let dropLength = wh + trim;
    if (repeat > 0) {
      // round up to next repeat so pattern matches
      dropLength = Math.ceil((wh + trim) / repeat) * repeat;
    }
    const stripLength = drops * dropLength;
    totalDrops += drops;
    totalStripLength += stripLength;
    wallBreakdown.push({width:ww,height:wh,drops,dropLength,stripLength});
  }

  const stripsPerRoll = (rl > 0 && wallBreakdown.length > 0)
    ? Math.max(1, Math.floor(rl / Math.max(...wallBreakdown.map(x=>x.dropLength))))
    : 0;

  let rollsByStrips = 0;
  if (rl > 0) {
    // more accurate when walls have different heights: sum length / roll length
    rollsByStrips = Math.ceil(totalStripLength / rl);
  }
  const rollsWithWaste = rollsByStrips > 0 ? Math.ceil(rollsByStrips * (1 + waste/100)) : 0;

  const rollCoverageNative = rw * rl;
  const areaRolls = (rollCoverageNative > 0 && netAreaNative > 0) ? Math.ceil((netAreaNative / rollCoverageNative) * (1 + waste/100)) : 0;

  const chosenRolls = rollsWithWaste; // strip-based is primary
  const cost = Math.max(0, n(costPerRoll));
  const totalCost = chosenRolls * cost;

  // conversions for display
  const wallAreaSqm = fromSqMeters ? (system === 'ft' ? wallAreaNative * 0.09290304 : wallAreaNative) : wallAreaNative;
  const netAreaSqm = system === 'ft' ? netAreaNative * 0.09290304 : netAreaNative;
  const wallAreaDisplay = wallAreaNative;
  const netAreaDisplay = netAreaNative;

  return {
    system,
    wallAreaNative, openingAreaNative, netAreaNative,
    wallAreaSqm, netAreaSqm,
    totalDrops, totalStripLength,
    stripsPerRoll, rollsByStrips, rollsWithWaste, areaRolls, chosenRolls,
    rollCoverageNative, costPerRoll: cost, totalCost,
    wallBreakdown, waste, repeat, trim
  };
}

export function mount(container){
  container.textContent='';

  const currency = h('select',{id:'wp-currency',style:inputStyle}, ...CURRENCIES.map(c=>h('option',{value:c,text:c,selected:c==='USD'?'selected':null})));
  const unitSystem = h('select',{id:'wp-unit',style:inputStyle},
    h('option',{value:'m',text:'Meters (m)',selected:'selected'}),
    h('option',{value:'ft',text:'Feet (ft)'})
  );

  function field(id,label,type,value,attrs={}){
    const input = h('input',{id,type,value,style:inputStyle,...attrs});
    return {wrap:h('div',{}, h('label',{style:labelStyle,htmlFor:id,text:label}), input), input};
  }

  const rollWidth = field('wp-roll-width','Roll width','number','0.53',{min:'0',step:'any'});
  const rollLength = field('wp-roll-length','Roll length','number','10.05',{min:'0',step:'any'});
  const patternRepeat = field('wp-repeat','Pattern repeat (0 for plain)','number','0',{min:'0',step:'any'});
  const trimAllowance = field('wp-trim','Extra trim per drop','number','0.10',{min:'0',step:'any'});
  const wastePct = field('wp-waste','Extra waste %','number','10',{min:'0',max:'100',step:'any'});
  const costPerRoll = field('wp-cost','Cost per roll (optional)','number','0',{min:'0',step:'any'});

  const wallsBody = h('tbody');
  const openingsBody = h('tbody');
  const results = h('div',{id:'wp-results'});
  const progressBar = h('div',{style:'height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .12s linear;'});
  const progressLabel = h('span',{style:'font-size:0.82rem;color:var(--muted);font-weight:700;',text:'Ready'});

  function setProgress(p,label){ progressBar.style.width=clamp(p,0,100)+'%'; progressLabel.textContent=label; }

  function makeWallRow(width='4', height='2.7'){
    const tr = h('tr');
    const wIn = h('input',{type:'number',min:'0',step:'any',value:width,class:'tm-row-input',style:'width:100%;padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;'});
    const hIn = h('input',{type:'number',min:'0',step:'any',value:height,class:'tm-row-input',style:'width:100%;padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;'});
    const remove = h('button',{type:'button',style:smallBtn,text:'Remove'});
    remove.addEventListener('click', ()=>{ tr.remove(); if(!wallsBody.querySelector('tr')) addWallRow(); });
    tr._refs = {wIn,hIn};
    tr.append(h('td',{},wIn), h('td',{},hIn), h('td',{class:'tm-no-print'},remove));
    wallsBody.appendChild(tr);
    return tr;
  }
  function addWallRow(w,h){ makeWallRow(w,h); }

  function makeOpeningRow(width='0.9', height='2.1', qty='1'){
    const tr = h('tr');
    const wIn = h('input',{type:'number',min:'0',step:'any',value:width,style:'width:100%;padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;'});
    const hIn = h('input',{type:'number',min:'0',step:'any',value:height,style:'width:100%;padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;'});
    const qIn = h('input',{type:'number',min:'0',step:'1',value:qty,style:'width:100%;padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;'});
    const remove = h('button',{type:'button',style:smallBtn,text:'Remove'});
    remove.addEventListener('click', ()=>tr.remove());
    tr._refs = {wIn,hIn,qIn};
    tr.append(h('td',{},wIn), h('td',{},hIn), h('td',{},qIn), h('td',{class:'tm-no-print'},remove));
    openingsBody.appendChild(tr);
    return tr;
  }

  function getWalls(){ return Array.from(wallsBody.querySelectorAll('tr')).map(tr=>({width:tr._refs.wIn.value,height:tr._refs.hIn.value})); }
  function getOpenings(){ return Array.from(openingsBody.querySelectorAll('tr')).map(tr=>({width:tr._refs.wIn.value,height:tr._refs.hIn.value,qty:tr._refs.qIn.value})); }

  function calc(){
    return calcEstimate({
      system: unitSystem.value,
      walls: getWalls(),
      openings: getOpenings(),
      rollWidth: rollWidth.input.value,
      rollLength: rollLength.input.value,
      patternRepeat: patternRepeat.input.value,
      trimAllowance: trimAllowance.input.value,
      extraWastePct: wastePct.input.value,
      costPerRoll: costPerRoll.input.value
    });
  }

  function metric(label,value,sub,color){
    return h('div',{style:'background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;'},
      h('div',{style:'font-size:0.74rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;',text:label}),
      h('div',{style:`font-size:1.35rem;font-weight:800;margin-top:6px;color:${color||'var(--text)'};`,text:value}),
      sub ? h('div',{style:'font-size:0.76rem;color:var(--muted);margin-top:4px;line-height:1.45;',text:sub}) : null
    );
  }

  function render(t){
    results.textContent='';
    const u = unitLabel(t.system);
    const a = areaLabel(t.system);
    const grid = h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;'},
      metric('Rolls needed', String(t.chosenRolls), `Strip-based estimate incl. ${fmtNum(t.waste,0)}% waste`, 'var(--primary,#4f46e5)'),
      metric('Net wall area', `${fmtNum(t.netAreaNative)} ${a}`, `Wall ${fmtNum(t.wallAreaNative)} ${a} minus openings ${fmtNum(t.openingAreaNative)} ${a}`),
      metric('Total drops', String(t.totalDrops), `Across ${t.wallBreakdown.length} wall(s)`),
      metric('Total cost', t.totalCost>0 ? money(t.totalCost, currency.value) : '—', t.totalCost>0 ? `${t.chosenRolls} roll(s) × ${money(t.costPerRoll, currency.value)}` : 'Add cost per roll to estimate')
    );

    const details = h('div',{style:'margin-top:14px;display:grid;gap:8px;'});
    const line = (k,v)=>h('div',{style:'display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px dashed var(--border-outer);font-size:0.84rem;'},
      h('span',{style:'color:var(--muted);',text:k}), h('span',{style:'font-weight:700;text-align:right;',text:v})
    );
    details.append(
      line('Roll coverage (one roll)', `${fmtNum(t.rollCoverageNative)} ${a}`),
      line('Strip-based rolls (before waste)', String(t.rollsByStrips)),
      line('Strip-based rolls (with waste)', String(t.rollsWithWaste)),
      line('Area-based rolls (reference)', String(t.areaRolls)),
      line('Pattern repeat / trim', `${fmtNum(t.repeat)} ${u} repeat, ${fmtNum(t.trim)} ${u} trim per drop`)
    );

    if (t.wallBreakdown.length) {
      const tableWrap = h('div',{style:'overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:14px;'});
      const tbl = h('table',{style:'width:100%;border-collapse:collapse;min-width:520px;font-size:0.82rem;'},
        h('thead',{}, h('tr',{},
          ...['Wall (W×H)','Drops','Drop length','Total strip length'].map(x=>h('th',{style:'text-align:left;padding:8px 6px;border-bottom:1px solid var(--border-outer);font-size:0.74rem;color:var(--muted);',text:x}))
        )),
        h('tbody',{}, ...t.wallBreakdown.map((w,i)=>h('tr',{},
          h('td',{style:'padding:7px 6px;border-bottom:1px solid var(--border-outer);',text:`Wall ${i+1}: ${fmtNum(w.width)} × ${fmtNum(w.height)} ${u}`}),
          h('td',{style:'padding:7px 6px;border-bottom:1px solid var(--border-outer);',text:String(w.drops)}),
          h('td',{style:'padding:7px 6px;border-bottom:1px solid var(--border-outer);',text:`${fmtNum(w.dropLength)} ${u}`}),
          h('td',{style:'padding:7px 6px;border-bottom:1px solid var(--border-outer);',text:`${fmtNum(w.stripLength)} ${u}`})
        )))
      );
      tableWrap.appendChild(tbl);
      details.appendChild(tableWrap);
    }

    const note = h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:12px;line-height:1.55;',text:'Estimate only. Real roll count depends on pattern match, windows/doors placement, obstacles, and installer practice. Buy a little extra from the same batch.'});
    results.append(grid, details, note);
  }

  function reportText(t){
    const u = unitLabel(t.system); const a = areaLabel(t.system);
    const lines = [
      'Wallpaper Roll Calculator Report',
      `Unit: ${u}`,
      `Wall area: ${fmtNum(t.wallAreaNative)} ${a}`,
      `Openings area: ${fmtNum(t.openingAreaNative)} ${a}`,
      `Net area: ${fmtNum(t.netAreaNative)} ${a}`,
      `Roll size: ${fmtNum(n(rollWidth.input.value))} × ${fmtNum(n(rollLength.input.value))} ${u}`,
      `Pattern repeat: ${fmtNum(t.repeat)} ${u}`,
      `Trim allowance per drop: ${fmtNum(t.trim)} ${u}`,
      `Extra waste: ${fmtNum(t.waste,0)}%`,
      `Total drops: ${t.totalDrops}`,
      `Total strip length: ${fmtNum(t.totalStripLength)} ${u}`,
      `Strip-based rolls (before waste): ${t.rollsByStrips}`,
      `Strip-based rolls (with waste): ${t.rollsWithWaste}`,
      `Area-based rolls (reference): ${t.areaRolls}`,
      `Recommended rolls to buy: ${t.chosenRolls}`
    ];
    if (t.totalCost>0) lines.push(`Estimated cost: ${money(t.totalCost, currency.value)}`);
    lines.push('', 'Wall breakdown:');
    t.wallBreakdown.forEach((w,i)=>lines.push(`Wall ${i+1}: ${fmtNum(w.width)}x${fmtNum(w.height)} ${u}, drops ${w.drops}, drop length ${fmtNum(w.dropLength)} ${u}, strip length ${fmtNum(w.stripLength)} ${u}`));
    lines.push('', 'Estimate only. Confirm with your installer and roll batch.');
    return lines.join('\n');
  }

  function downloadCsv(t){
    const u = unitLabel(t.system); const a = areaLabel(t.system);
    const rows = [
      ['Metric','Value'],
      ['Unit',u],
      ['Wall area ('+a+')',t.wallAreaNative.toFixed(4)],
      ['Openings area ('+a+')',t.openingAreaNative.toFixed(4)],
      ['Net area ('+a+')',t.netAreaNative.toFixed(4)],
      ['Total drops',t.totalDrops],
      ['Total strip length ('+u+')',t.totalStripLength.toFixed(4)],
      ['Strip-based rolls before waste',t.rollsByStrips],
      ['Strip-based rolls with waste',t.rollsWithWaste],
      ['Area-based rolls reference',t.areaRolls],
      ['Recommended rolls',t.chosenRolls],
      ['Estimated cost',t.totalCost.toFixed(2)],
      [],
      ['Wall','Width','Height','Drops','Drop length','Strip length']
    ];
    t.wallBreakdown.forEach((w,i)=>rows.push([`Wall ${i+1}`,w.width,w.height,w.drops,w.dropLength.toFixed(4),w.stripLength.toFixed(4)]));
    const csv = rows.map(r=>r.map(c=>'"'+String(c??'').replace(/"/g,'""')+'"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const aEl=document.createElement('a'); aEl.href=url; aEl.download='wallpaper-roll-estimate.csv';
    document.body.appendChild(aEl); aEl.click(); document.body.removeChild(aEl);
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }

  function animate(label, fn){
    let p=0; setProgress(0,'0%');
    const timer=setInterval(()=>{ p+=20; setProgress(p,p+'%'); if(p>=100){ clearInterval(timer); fn(); setProgress(100,label);} },45);
  }

  function syncUnitDefaults(){
    const sys = unitSystem.value;
    if (sys === 'ft') {
      if (rollWidth.input.value === '0.53') rollWidth.input.value = '1.73';
      if (rollLength.input.value === '10.05') rollLength.input.value = '33';
      if (trimAllowance.input.value === '0.10') trimAllowance.input.value = '0.33';
      if (patternRepeat.input.value === '0.53') patternRepeat.input.value = '1.74';
      // walls
      Array.from(wallsBody.querySelectorAll('tr')).forEach((tr, i)=>{
        if (i===0 && tr._refs.wIn.value==='4' && tr._refs.hIn.value==='2.7'){ tr._refs.wIn.value='13'; tr._refs.hIn.value='9'; }
      });
    } else {
      if (rollWidth.input.value === '1.73') rollWidth.input.value = '0.53';
      if (rollLength.input.value === '33') rollLength.input.value = '10.05';
      if (trimAllowance.input.value === '0.33') trimAllowance.input.value = '0.10';
      Array.from(wallsBody.querySelectorAll('tr')).forEach((tr, i)=>{
        if (i===0 && tr._refs.wIn.value==='13' && tr._refs.hIn.value==='9'){ tr._refs.wIn.value='4'; tr._refs.hIn.value='2.7'; }
      });
    }
  }

  const calcBtn = h('button',{type:'button',style:btn,id:'wp-calc',text:'Calculate rolls'});
  const copyBtn = h('button',{type:'button',style:ghost,id:'wp-copy',text:'Copy report'});
  const csvBtn = h('button',{type:'button',style:ghost,id:'wp-csv',text:'Download CSV'});
  const resetBtn = h('button',{type:'button',style:ghost,text:'Reset'});
  const addWallBtn = h('button',{type:'button',style:ghost,id:'wp-add-wall',text:'Add wall'});
  const addOpeningBtn = h('button',{type:'button',style:ghost,id:'wp-add-opening',text:'Add opening'});

  calcBtn.addEventListener('click', ()=>{ const t=calc(); render(t); animate('100% — done', ()=>{}); });
  copyBtn.addEventListener('click', async ()=>{
    const t=calc(); render(t);
    try { await navigator.clipboard.writeText(reportText(t)); copyBtn.textContent='Copied!'; setTimeout(()=>copyBtn.textContent='Copy report',1500); }
    catch(e){ copyBtn.textContent='Select + copy'; }
  });
  csvBtn.addEventListener('click', ()=>{ const t=calc(); render(t); animate('CSV ready', ()=>downloadCsv(t)); });
  resetBtn.addEventListener('click', ()=>{
    unitSystem.value='m'; currency.value='USD';
    rollWidth.input.value='0.53'; rollLength.input.value='10.05'; patternRepeat.input.value='0'; trimAllowance.input.value='0.10'; wastePct.input.value='10'; costPerRoll.input.value='0';
    wallsBody.textContent=''; openingsBody.textContent='';
    addWallRow('4','2.7'); addWallRow('3','2.7');
    makeOpeningRow('0.9','2.1','1'); makeOpeningRow('1.2','1.2','1');
    results.textContent=''; setProgress(0,'Ready');
  });
  addWallBtn.addEventListener('click', ()=>addWallRow('3','2.7'));
  addOpeningBtn.addEventListener('click', ()=>makeOpeningRow('0.9','2.1','1'));
  unitSystem.addEventListener('change', syncUnitDefaults);

  const tableStyle = 'width:100%;border-collapse:collapse;min-width:420px;font-size:0.84rem;';
  const thStyle = 'text-align:left;padding:8px 6px;border-bottom:1px solid var(--border-outer);font-size:0.74rem;color:var(--muted);';

  const wallsTable = h('div',{style:'overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:8px;'},
    h('table',{style:tableStyle},
      h('thead',{}, h('tr',{}, h('th',{style:thStyle,text:'Width'}), h('th',{style:thStyle,text:'Height'}), h('th',{style:thStyle,class:'tm-no-print',text:''}))),
      wallsBody
    )
  );
  const openingsTable = h('div',{style:'overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:8px;'},
    h('table',{style:tableStyle},
      h('thead',{}, h('tr',{}, h('th',{style:thStyle,text:'Width'}), h('th',{style:thStyle,text:'Height'}), h('th',{style:thStyle,text:'Qty'}), h('th',{style:thStyle,class:'tm-no-print',text:''}))),
      openingsBody
    )
  );

  container.appendChild(h('div',{style:'display:grid;gap:14px;width:100%;min-width:0;'},
    h('section',{style:card},
      h('h3',{style:'margin:0 0 8px;font-size:1.05rem;',text:'Wallpaper Roll Calculator'}),
      h('p',{style:'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;',text:'Estimate how many wallpaper rolls you need. Add walls, subtract doors/windows, and account for pattern repeat — all in your browser.'}),
      h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;'},
        h('div',{}, h('label',{style:labelStyle,htmlFor:'wp-unit',text:'Measurement unit'}), unitSystem),
        h('div',{}, h('label',{style:labelStyle,htmlFor:'wp-currency',text:'Currency'}), currency),
        rollWidth.wrap, rollLength.wrap, patternRepeat.wrap, trimAllowance.wrap, wastePct.wrap, costPerRoll.wrap
      ),
      h('p',{style:'font-size:0.76rem;color:var(--muted);margin:10px 0 0;line-height:1.5;',text:'Common roll: 0.53 m × 10.05 m (EU) or 1.73 ft × 33 ft (US). Use pattern repeat for patterned wallpaper.'})
    ),
    h('section',{style:card},
      h('div',{style:'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;'}, h('h3',{style:'margin:0;font-size:1rem;',text:'Walls'}), addWallBtn),
      wallsTable
    ),
    h('section',{style:card},
      h('div',{style:'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;'}, h('h3',{style:'margin:0;font-size:1rem;',text:'Openings (doors/windows)'}), addOpeningBtn),
      openingsTable,
      h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;'}, calcBtn, copyBtn, csvBtn, resetBtn, progressLabel),
      h('div',{style:'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;margin-top:10px;'}, progressBar)
    ),
    h('section',{style:card},
      h('h3',{style:'margin:0 0 10px;font-size:1rem;',text:'Roll estimate'}),
      results,
      h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:14px;line-height:1.55;',text:'The strip-based estimate is usually more accurate than area-only math, especially with pattern repeats. Real needs vary by room shape and installer method.'})
    )
  ));

  // defaults
  addWallRow('4','2.7');
  addWallRow('3','2.7');
  makeOpeningRow('0.9','2.1','1');
  makeOpeningRow('1.2','1.2','1');
}
