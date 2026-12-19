/*
 * Bike Gear Ratio & Speed Calculator — 100% client-side, private.
 * Calculates gear ratio, gear inches, development and speed at cadence.
 * Includes multi-cog comparison and fixed-gear skid patch count.
 */

const TIRE_PRESETS = [
  { id: '700x25', label: '700x25c (road)', diameterMm: 672 },
  { id: '700x28', label: '700x28c (road)', diameterMm: 678 },
  { id: '700x32', label: '700x32c (gravel)', diameterMm: 686 },
  { id: '700x35', label: '700x35c (gravel)', diameterMm: 692 },
  { id: '700x38', label: '700x38c (touring)', diameterMm: 698 },
  { id: '700x40', label: '700x40c (gravel)', diameterMm: 702 },
  { id: '650bx47', label: '650b x 47 (27.5")', diameterMm: 609 },
  { id: '29x2.1', label: '29 x 2.1" (MTB)', diameterMm: 711 },
  { id: '29x2.4', label: '29 x 2.4" (MTB)', diameterMm: 726 },
  { id: '27.5x2.2', label: '27.5 x 2.2" (MTB)', diameterMm: 680 },
  { id: '26x2.1', label: '26 x 2.1" (MTB)', diameterMm: 660 },
  { id: '20x1.75', label: '20 x 1.75" (BMX/folder)', diameterMm: 406 },
  { id: 'custom', label: 'Custom diameter', diameterMm: 672 }
];

const card = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const labelStyle = 'display:block;font-size:0.8rem;font-weight:700;margin-top:10px;';
const btn = 'padding:10px 16px;border-radius:10px;border:none;background:var(--primary,#4f46e5);color:#fff;font-size:0.86rem;font-weight:700;cursor:pointer;';
const ghost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.86rem;font-weight:700;cursor:pointer;';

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
function fmt(v,d=2){ const x=Math.round(v*Math.pow(10,d))/Math.pow(10,d); return x.toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:d}); }

function gcd(a,b){ a=Math.abs(Math.round(a)); b=Math.abs(Math.round(b)); while(b){ const t=a%b; a=b; b=t; } return a||1; }

function calcGear(chainring, cog, diameterMm, cadenceRpm){
  const cr = Math.max(1, n(chainring));
  const cg = Math.max(1, n(cog));
  const dia = Math.max(1, n(diameterMm));
  const cad = Math.max(0, n(cadenceRpm));
  const ratio = cr / cg;
  const diameterIn = dia / 25.4;
  const gearInches = ratio * diameterIn;
  const circumferenceM = (dia * Math.PI) / 1000;
  const developmentM = ratio * circumferenceM;
  const speedKmh = (developmentM * cad * 60) / 1000;
  const speedMph = speedKmh / 1.609344;
  const g = gcd(cr, cg);
  const redNum = Math.round(cr / g);
  const redDen = Math.round(cg / g);
  const skidPatches = redDen;
  const ambidextrous = (redNum % 2 === 1) ? (redDen * 2) : redDen;
  return {cr, cg, ratio, gearInches, developmentM, speedKmh, speedMph, skidPatches, ambidextrous, redNum, redDen};
}

function parseCogs(primary, extraText){
  const out = [];
  const seen = new Set();
  const add = (v) => {
    const x = Math.round(n(v));
    if (x > 0 && !seen.has(x)) { seen.add(x); out.push(x); }
  };
  add(primary);
  const parts = String(extraText || '').split(/[\s,;]+/).map(s=>s.trim()).filter(Boolean);
  for (const p of parts) add(p);
  // sort descending for typical cassette view but keep primary first? better sort desc
  return out.sort((a,b)=>b-a);
}

export function mount(container){
  container.textContent='';

  const tire = h('select',{id:'bg-tire',style:inputStyle}, ...TIRE_PRESETS.map(t=>h('option',{value:t.id,text:t.label,selected:t.id==='700x25'?'selected':null})));

  function field(id,label,type,value,attrs={}){
    const input = h('input',{id,type,value,style:inputStyle,...attrs});
    return {wrap:h('div',{}, h('label',{style:labelStyle,htmlFor:id,text:label}), input), input};
  }

  const chainring = field('bg-chainring','Chainring teeth','number','50',{min:'1',step:'1'});
  const cog = field('bg-cog','Cog teeth (primary)','number','17',{min:'1',step:'1'});
  const extraCogs = field('bg-extra-cogs','Compare cogs (comma/space separated, optional)','text','11 13 15 17 19 21 24 28');
  const diameter = field('bg-diameter','Tire diameter (mm)','number','672',{min:'1',step:'any'});
  const cadence = field('bg-cadence','Cadence (RPM)','number','90',{min:'0',step:'any'});

  const progressBar = h('div',{style:'height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .12s linear;'});
  const progressLabel = h('span',{style:'font-size:0.82rem;color:var(--muted);font-weight:700;',text:'Ready'});
  const results = h('div',{id:'bg-results'});
  function setProgress(p,label){ progressBar.style.width=clamp(p,0,100)+'%'; progressLabel.textContent=label; }

  tire.addEventListener('change', ()=>{
    const p = TIRE_PRESETS.find(x=>x.id===tire.value);
    if (p && p.id !== 'custom') diameter.input.value = String(p.diameterMm);
  });

  function getPrimary(){ return calcGear(chainring.input.value, cog.input.value, diameter.input.value, cadence.input.value); }

  function metric(label,value,sub,color){
    return h('div',{style:'background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;'},
      h('div',{style:'font-size:0.74rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;',text:label}),
      h('div',{style:`font-size:1.28rem;font-weight:800;margin-top:6px;color:${color||'var(--text)'};`,text:value}),
      sub ? h('div',{style:'font-size:0.76rem;color:var(--muted);margin-top:4px;line-height:1.45;',text:sub}) : null
    );
  }

  function render(){
    const p = getPrimary();
    results.textContent='';
    const grid = h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;'},
      metric('Gear ratio', `${fmt(p.ratio,3)} : 1`, `${Math.round(p.cr)} / ${Math.round(p.cg)} teeth`, 'var(--primary,#4f46e5)'),
      metric('Gear inches', fmt(p.gearInches,2), `Diameter ${fmt(n(diameter.input.value),1)} mm (${fmt(n(diameter.input.value)/25.4,2)} in)`),
      metric('Development', `${fmt(p.developmentM,2)} m`, 'Distance per pedal revolution'),
      metric('Speed at cadence', `${fmt(p.speedKmh,2)} km/h`, `${fmt(p.speedMph,2)} mph at ${fmt(n(cadence.input.value),0)} RPM`)
    );

    const cogs = parseCogs(cog.input.value, extraCogs.input.value);
    const tableWrap = h('div',{style:'overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:14px;'});
    const tbl = h('table',{style:'width:100%;border-collapse:collapse;min-width:620px;font-size:0.82rem;'});
    tbl.appendChild(h('thead',{}, h('tr',{}, ...['Cog','Ratio','Gear inches','Development','Speed','Skid patches*'].map(x=>h('th',{style:'text-align:left;padding:8px 6px;border-bottom:1px solid var(--border-outer);font-size:0.74rem;color:var(--muted);',text:x})))));
    const tb = h('tbody');
    cogs.forEach(cg=>{
      const r = calcGear(chainring.input.value, cg, diameter.input.value, cadence.input.value);
      const isPrimary = Math.round(cg) === Math.round(p.cg);
      tb.appendChild(h('tr',{style: isPrimary ? 'background:rgba(99,102,241,0.08);' : ''},
        h('td',{style:'padding:7px 6px;border-bottom:1px solid var(--border-outer);font-weight:700;',text:`${Math.round(p.cr)} / ${cg}${isPrimary?' (selected)':''}`}),
        h('td',{style:'padding:7px 6px;border-bottom:1px solid var(--border-outer);',text:`${fmt(r.ratio,3)}`}),
        h('td',{style:'padding:7px 6px;border-bottom:1px solid var(--border-outer);',text:`${fmt(r.gearInches,2)} in`}),
        h('td',{style:'padding:7px 6px;border-bottom:1px solid var(--border-outer);',text:`${fmt(r.developmentM,2)} m`}),
        h('td',{style:'padding:7px 6px;border-bottom:1px solid var(--border-outer);',text:`${fmt(r.speedKmh,2)} km/h (${fmt(r.speedMph,2)} mph)`}),
        h('td',{style:'padding:7px 6px;border-bottom:1px solid var(--border-outer);',text:`${r.skidPatches} / ${r.ambidextrous} ambi`})
      ));
    });
    tbl.appendChild(tb);
    tableWrap.appendChild(tbl);

    const note = h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:12px;line-height:1.55;',text:'*Skid patches shown for fixed-gear reference (single-sided / ambidextrous). Speed assumes no tire slip and constant cadence. Gear inches uses actual tire diameter you entered.'});
    results.append(grid, tableWrap, note);
  }

  function reportText(){
    const p = getPrimary();
    const cogs = parseCogs(cog.input.value, extraCogs.input.value);
    const lines = [
      'Bike Gear Ratio & Speed Report',
      `Chainring: ${Math.round(p.cr)}T`,
      `Primary cog: ${Math.round(p.cg)}T`,
      `Tire diameter: ${fmt(n(diameter.input.value),1)} mm`,
      `Cadence: ${fmt(n(cadence.input.value),0)} RPM`,
      `Gear ratio: ${fmt(p.ratio,4)} : 1`,
      `Gear inches: ${fmt(p.gearInches,3)} in`,
      `Development: ${fmt(p.developmentM,4)} m`,
      `Speed: ${fmt(p.speedKmh,3)} km/h (${fmt(p.speedMph,3)} mph)`,
      `Skid patches (fixed gear): ${p.skidPatches} single-sided / ${p.ambidextrous} ambidextrous`,
      '',
      'Cog comparison:'
    ];
    cogs.forEach(cg=>{
      const r = calcGear(chainring.input.value, cg, diameter.input.value, cadence.input.value);
      lines.push(`${Math.round(p.cr)}/${cg}T | ratio ${fmt(r.ratio,3)} | ${fmt(r.gearInches,2)} in | ${fmt(r.developmentM,2)} m | ${fmt(r.speedKmh,2)} km/h | ${fmt(r.speedMph,2)} mph | skid ${r.skidPatches}/${r.ambidextrous}`);
    });
    return lines.join('\n');
  }

  function downloadCsv(){
    const p = getPrimary();
    const cogs = parseCogs(cog.input.value, extraCogs.input.value);
    const rows = [['Chainring','Cog','Ratio','Gear inches','Development (m)','Speed km/h','Speed mph','Skid patches','Ambidextrous skid patches']];
    cogs.forEach(cg=>{
      const r = calcGear(chainring.input.value, cg, diameter.input.value, cadence.input.value);
      rows.push([Math.round(p.cr), cg, r.ratio.toFixed(6), r.gearInches.toFixed(4), r.developmentM.toFixed(4), r.speedKmh.toFixed(4), r.speedMph.toFixed(4), r.skidPatches, r.ambidextrous]);
    });
    const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a'); a.href=url; a.download='bike-gear-ratio.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }

  function animate(label, fn){
    let p=0; setProgress(0,'0%');
    const timer=setInterval(()=>{ p+=20; setProgress(p,p+'%'); if(p>=100){ clearInterval(timer); fn(); setProgress(100,label);} },45);
  }

  const calcBtn = h('button',{type:'button',style:btn,id:'bg-calc',text:'Calculate gear'});
  const copyBtn = h('button',{type:'button',style:ghost,id:'bg-copy',text:'Copy report'});
  const csvBtn = h('button',{type:'button',style:ghost,id:'bg-csv',text:'Download CSV'});
  const resetBtn = h('button',{type:'button',style:ghost,text:'Reset'});

  calcBtn.addEventListener('click', ()=>{ render(); animate('100% — done', ()=>{}); });
  copyBtn.addEventListener('click', async ()=>{ render(); try { await navigator.clipboard.writeText(reportText()); copyBtn.textContent='Copied!'; setTimeout(()=>copyBtn.textContent='Copy report',1500);} catch(e){ copyBtn.textContent='Select + copy'; } });
  csvBtn.addEventListener('click', ()=>{ render(); animate('CSV ready', ()=>downloadCsv()); });
  resetBtn.addEventListener('click', ()=>{
    chainring.input.value='50'; cog.input.value='17'; extraCogs.input.value='11 13 15 17 19 21 24 28';
    tire.value='700x25'; diameter.input.value='672'; cadence.input.value='90';
    results.textContent=''; setProgress(0,'Ready');
  });

  container.appendChild(h('div',{style:'display:grid;gap:14px;width:100%;min-width:0;'},
    h('section',{style:card},
      h('h3',{style:'margin:0 0 8px;font-size:1.05rem;',text:'Bike Gear Ratio & Speed Calculator'}),
      h('p',{style:'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;',text:'Calculate gear ratio, gear inches, development, and speed at your cadence. Compare multiple cogs and see fixed-gear skid patches — all in your browser.'}),
      h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;'},
        chainring.wrap, cog.wrap, extraCogs.wrap,
        h('div',{}, h('label',{style:labelStyle,htmlFor:'bg-tire',text:'Tire preset'}), tire),
        diameter.wrap, cadence.wrap
      ),
      h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;'}, calcBtn, copyBtn, csvBtn, resetBtn, progressLabel),
      h('div',{style:'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;margin-top:10px;'}, progressBar),
      h('p',{style:'font-size:0.76rem;color:var(--muted);margin:10px 0 0;line-height:1.5;',text:'Tip: Gear inches uses your tire diameter. For speed, enter your usual cadence (many road riders cruise around 80–95 RPM).'})
    ),
    h('section',{style:card},
      h('h3',{style:'margin:0 0 10px;font-size:1rem;',text:'Gear results'}), 
      results,
      h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:14px;line-height:1.55;',text:'Estimates only. Real speed varies with wind, grade, tire pressure, and drivetrain losses. Development is distance traveled per one pedal revolution.'})
    )
  ));
}
