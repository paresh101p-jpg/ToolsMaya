/*
 * Gravel, Sand & Stone Calculator — 100% client-side, private.
 * Estimates volume, weight/tons, bags and optional cost for gravel, sand,
 * crushed stone and similar materials. No data leaves the browser.
 */

const CURRENCIES = ['USD','EUR','GBP','INR','CAD','AUD','AED','SGD','CHF','JPY','CNY','BRL','ZAR','NGN'];

const MATERIALS = [
  { id: 'gravel', label: 'Gravel (typical)', kgm3: 1680 },
  { id: 'crushed_stone', label: 'Crushed stone', kgm3: 1600 },
  { id: 'pea_gravel', label: 'Pea gravel', kgm3: 1620 },
  { id: 'river_rock', label: 'River rock', kgm3: 1520 },
  { id: 'dry_sand', label: 'Dry sand', kgm3: 1600 },
  { id: 'wet_sand', label: 'Wet sand', kgm3: 1920 },
  { id: 'topsoil', label: 'Topsoil (loose)', kgm3: 1200 },
  { id: 'decomposed_granite', label: 'Decomposed granite', kgm3: 1520 },
  { id: 'custom', label: 'Custom density', kgm3: 1600 }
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
function money(v, code){
  try { return new Intl.NumberFormat('en-US',{style:'currency',currency:code,maximumFractionDigits:2}).format(v); }
  catch(e){ return code+' '+Number(v||0).toFixed(2); }
}

function toMeters(value, unit){
  switch(unit){
    case 'ft': return value * 0.3048;
    case 'in': return value * 0.0254;
    case 'cm': return value * 0.01;
    case 'yd': return value * 0.9144;
    case 'm': default: return value;
  }
}
function areaToSqM(value, unit){
  switch(unit){
    case 'sqft': return value * 0.09290304;
    case 'sqyd': return value * 0.83612736;
    case 'sqm': default: return value;
  }
}

export function mount(container){
  container.textContent='';

  const currency = h('select',{id:'gv-currency',style:inputStyle}, ...CURRENCIES.map(c=>h('option',{value:c,text:c,selected:c==='USD'?'selected':null})));
  const unitSystem = h('select',{id:'gv-unit',style:inputStyle},
    h('option',{value:'imperial',text:'Imperial (ft / in)',selected:'selected'}),
    h('option',{value:'metric',text:'Metric (m / cm)'})
  );
  const areaMode = h('select',{id:'gv-area-mode',style:inputStyle},
    h('option',{value:'lw',text:'Length × Width',selected:'selected'}),
    h('option',{value:'total',text:'Total area'})
  );
  const material = h('select',{id:'gv-material',style:inputStyle}, ...MATERIALS.map(m=>h('option',{value:m.id,text:m.label,selected:m.id==='gravel'?'selected':null})));

  function field(id,label,type,value,attrs={}){
    const input = h('input',{id,type,value,style:inputStyle,...attrs});
    return {wrap:h('div',{}, h('label',{style:labelStyle,htmlFor:id,text:label}), input), input};
  }

  const length = field('gv-length','Length','number','10',{min:'0',step:'any'});
  const width = field('gv-width','Width','number','10',{min:'0',step:'any'});
  const totalArea = field('gv-total-area','Total area','number','100',{min:'0',step:'any'});
  const depth = field('gv-depth','Depth','number','3',{min:'0',step:'any'});
  const density = field('gv-density','Material density (kg/m³)','number','1680',{min:'0',step:'any'});
  const waste = field('gv-waste','Extra waste / compaction %','number','10',{min:'0',max:'100',step:'any'});
  const bagWeight = field('gv-bag-weight','Bag weight (kg, optional)','number','25',{min:'0',step:'any'});
  const price = field('gv-price','Price (optional)','number','0',{min:'0',step:'any'});
  const priceUnit = h('select',{id:'gv-price-unit',style:inputStyle},
    h('option',{value:'cuyd',text:'per cubic yard',selected:'selected'}),
    h('option',{value:'cum',text:'per cubic meter'}),
    h('option',{value:'ton',text:'per US ton'}),
    h('option',{value:'tonne',text:'per metric tonne'}),
    h('option',{value:'bag',text:'per bag'})
  );

  const progressBar = h('div',{style:'height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .12s linear;'});
  const progressLabel = h('span',{style:'font-size:0.82rem;color:var(--muted);font-weight:700;',text:'Ready'});
  const results = h('div',{id:'gv-results'});

  function setProgress(p,label){ progressBar.style.width=clamp(p,0,100)+'%'; progressLabel.textContent=label; }

  function syncMaterial(){
    const m = MATERIALS.find(x=>x.id===material.value);
    if (m && m.id !== 'custom') density.input.value = String(m.kgm3);
  }

  function syncUnitLabels(){
    const imp = unitSystem.value === 'imperial';
    length.wrap.querySelector('label').textContent = `Length (${imp?'ft':'m'})`;
    width.wrap.querySelector('label').textContent = `Width (${imp?'ft':'m'})`;
    totalArea.wrap.querySelector('label').textContent = `Total area (${imp?'sq ft':'sq m'})`;
    depth.wrap.querySelector('label').textContent = `Depth (${imp?'inches':'cm'})`;
    bagWeight.wrap.querySelector('label').textContent = `Bag weight (${imp?'lb':'kg'}, optional)`;
    // adjust defaults sensibly
    if (imp) {
      if (length.input.value==='3') length.input.value='10';
      if (width.input.value==='3') width.input.value='10';
      if (totalArea.input.value==='9') totalArea.input.value='100';
      if (depth.input.value==='7.5') depth.input.value='3';
      if (bagWeight.input.value==='25') bagWeight.input.value='50';
      priceUnit.value = priceUnit.value === 'cum' ? 'cuyd' : priceUnit.value;
      if (![...priceUnit.options].some(o=>o.value===priceUnit.value)) priceUnit.value='cuyd';
    } else {
      if (length.input.value==='10') length.input.value='3';
      if (width.input.value==='10') width.input.value='3';
      if (totalArea.input.value==='100') totalArea.input.value='9';
      if (depth.input.value==='3') depth.input.value='7.5';
      if (bagWeight.input.value==='50') bagWeight.input.value='25';
      if (priceUnit.value==='cuyd') priceUnit.value='cum';
    }
  }

  function calc(){
    const imp = unitSystem.value === 'imperial';
    const mode = areaMode.value;
    const L = Math.max(0, n(length.input.value));
    const W = Math.max(0, n(width.input.value));
    const A = Math.max(0, n(totalArea.input.value));
    const D = Math.max(0, n(depth.input.value));
    const dens = Math.max(0, n(density.input.value)); // kg/m3
    const wastePct = clamp(n(waste.input.value),0,100);
    const bagKg = imp ? Math.max(0,n(bagWeight.input.value))*0.45359237 : Math.max(0,n(bagWeight.input.value));
    const priceVal = Math.max(0, n(price.input.value));
    const pUnit = priceUnit.value;
    const code = currency.value;

    let areaSqM = 0;
    if (mode === 'lw') {
      const lm = toMeters(L, imp?'ft':'m');
      const wm = toMeters(W, imp?'ft':'m');
      areaSqM = lm * wm;
    } else {
      areaSqM = areaToSqM(A, imp?'sqft':'sqm');
    }
    const depthM = toMeters(D, imp?'in':'cm');
    const volumeM3 = areaSqM * depthM;
    const volumeWithWasteM3 = volumeM3 * (1 + wastePct/100);

    const cuFt = volumeM3 * 35.3146667;
    const cuYd = volumeM3 * 1.30795062;
    const cuFtW = volumeWithWasteM3 * 35.3146667;
    const cuYdW = volumeWithWasteM3 * 1.30795062;

    const weightKg = volumeM3 * dens;
    const weightKgW = volumeWithWasteM3 * dens;
    const weightLb = weightKg * 2.20462262;
    const weightLbW = weightKgW * 2.20462262;
    const usTons = weightLb / 2000;
    const usTonsW = weightLbW / 2000;
    const tonnes = weightKg / 1000;
    const tonnesW = weightKgW / 1000;

    const bags = bagKg > 0 ? Math.ceil(weightKgW / bagKg) : 0;

    let cost = 0;
    if (priceVal > 0) {
      if (pUnit === 'cuyd') cost = priceVal * cuYdW;
      else if (pUnit === 'cum') cost = priceVal * volumeWithWasteM3;
      else if (pUnit === 'ton') cost = priceVal * usTonsW;
      else if (pUnit === 'tonne') cost = priceVal * tonnesW;
      else if (pUnit === 'bag') cost = priceVal * bags;
    }

    return {code,imp,mode,L,W,A,D,dens,wastePct,bagKg,priceVal,pUnit,
      areaSqM,depthM,volumeM3,volumeWithWasteM3,cuFt,cuYd,cuFtW,cuYdW,
      weightKg,weightKgW,weightLb,weightLbW,usTons,usTonsW,tonnes,tonnesW,bags,cost};
  }

  function metric(label,value,sub,color){
    return h('div',{style:'background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;'},
      h('div',{style:'font-size:0.74rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;',text:label}),
      h('div',{style:`font-size:1.28rem;font-weight:800;margin-top:6px;color:${color||'var(--text)'};`,text:value}),
      sub ? h('div',{style:'font-size:0.76rem;color:var(--muted);margin-top:4px;line-height:1.45;',text:sub}) : null
    );
  }

  function render(t){
    results.textContent='';
    const grid = h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;'},
      metric('Volume needed', `${fmt(t.cuYdW)} cu yd`, `${fmt(t.cuFtW)} cu ft · ${fmt(t.volumeWithWasteM3)} m³ (incl. waste)`, 'var(--primary,#4f46e5)'),
      metric('Weight estimate', `${fmt(t.usTonsW)} US tons`, `${fmt(t.tonnesW)} tonnes · ${fmt(t.weightLbW,0)} lb`),
      metric('Bags needed', t.bags>0 ? String(t.bags) : '—', t.bags>0 ? `Based on ${fmt(t.imp ? t.bagKg/0.45359237 : t.bagKg)} ${t.imp?'lb':'kg'} bags` : 'Enter bag weight to estimate'),
      metric('Estimated cost', t.cost>0 ? money(t.cost,t.code) : '—', t.cost>0 ? `For volume incl. ${fmt(t.wastePct,0)}% waste` : 'Add a price to estimate cost')
    );

    const lines = [
      ['Area', `${fmt(t.areaSqM)} m² (${fmt(t.areaSqM*10.7639104)} sq ft)`],
      ['Depth', `${fmt(t.depthM*100)} cm (${fmt(t.depthM/0.0254,2)} in)`],
      ['Volume (no waste)', `${fmt(t.cuYd)} cu yd / ${fmt(t.cuFt)} cu ft / ${fmt(t.volumeM3)} m³`],
      ['Volume (+ waste)', `${fmt(t.cuYdW)} cu yd / ${fmt(t.cuFtW)} cu ft / ${fmt(t.volumeWithWasteM3)} m³`],
      ['Weight (no waste)', `${fmt(t.usTons)} US tons / ${fmt(t.tonnes)} tonnes`],
      ['Weight (+ waste)', `${fmt(t.usTonsW)} US tons / ${fmt(t.tonnesW)} tonnes`],
      ['Density used', `${fmt(t.dens,0)} kg/m³ (${fmt(t.dens*0.06242796,1)} lb/ft³)`]
    ];
    const details = h('div',{style:'margin-top:14px;'});
    lines.forEach(([k,v])=>details.appendChild(
      h('div',{style:'display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px dashed var(--border-outer);font-size:0.84rem;'},
        h('span',{style:'color:var(--muted);',text:k}), h('span',{style:'font-weight:700;text-align:right;',text:v})
      )
    ));
    const note = h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:12px;line-height:1.55;',text:'Estimates only. Actual weight varies by material, moisture, and compaction. Suppliers may sell by ton or cubic yard — confirm before ordering.'});
    results.append(grid, details, note);
  }

  function reportText(t){
    return [
      'Gravel / Sand / Stone Estimate',
      `Area: ${fmt(t.areaSqM)} m² (${fmt(t.areaSqM*10.7639104)} sq ft)`,
      `Depth: ${fmt(t.depthM*100)} cm (${fmt(t.depthM/0.0254,2)} in)`,
      `Density: ${fmt(t.dens,0)} kg/m³`,
      `Waste/compaction: ${fmt(t.wastePct,0)}%`,
      `Volume (no waste): ${fmt(t.cuYd)} cu yd / ${fmt(t.volumeM3)} m³`,
      `Volume (+ waste): ${fmt(t.cuYdW)} cu yd / ${fmt(t.volumeWithWasteM3)} m³`,
      `Weight (+ waste): ${fmt(t.usTonsW)} US tons / ${fmt(t.tonnesW)} tonnes / ${fmt(t.weightLbW,0)} lb`,
      `Bags: ${t.bags>0 ? t.bags : 'n/a'}`,
      `Estimated cost: ${t.cost>0 ? money(t.cost,t.code) : 'n/a'}`,
      '',
      'Estimate only. Confirm with your supplier.'
    ].join('\n');
  }

  function downloadCsv(t){
    const rows = [
      ['Metric','Value'],
      ['Area (m2)',t.areaSqM.toFixed(4)],
      ['Area (sq ft)',(t.areaSqM*10.7639104).toFixed(4)],
      ['Depth (cm)',(t.depthM*100).toFixed(3)],
      ['Density (kg/m3)',t.dens.toFixed(2)],
      ['Waste %',t.wastePct.toFixed(2)],
      ['Volume no waste (cu yd)',t.cuYd.toFixed(4)],
      ['Volume with waste (cu yd)',t.cuYdW.toFixed(4)],
      ['Volume with waste (m3)',t.volumeWithWasteM3.toFixed(4)],
      ['Weight with waste (US tons)',t.usTonsW.toFixed(4)],
      ['Weight with waste (tonnes)',t.tonnesW.toFixed(4)],
      ['Bags',t.bags],
      ['Estimated cost',t.cost.toFixed(2)],
      ['Currency',t.code]
    ];
    const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a'); a.href=url; a.download='gravel-estimate.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }

  function animate(label, fn){
    let p=0; setProgress(0,'0%');
    const timer=setInterval(()=>{ p+=20; setProgress(p,p+'%'); if(p>=100){ clearInterval(timer); fn(); setProgress(100,label);} },45);
  }

  const calcBtn = h('button',{type:'button',style:btn,id:'gv-calc',text:'Calculate gravel'});
  const copyBtn = h('button',{type:'button',style:ghost,id:'gv-copy',text:'Copy report'});
  const csvBtn = h('button',{type:'button',style:ghost,id:'gv-csv',text:'Download CSV'});
  const resetBtn = h('button',{type:'button',style:ghost,text:'Reset'});

  calcBtn.addEventListener('click', ()=>{ const t=calc(); render(t); animate('100% — done', ()=>{}); });
  copyBtn.addEventListener('click', async ()=>{ const t=calc(); render(t); try { await navigator.clipboard.writeText(reportText(t)); copyBtn.textContent='Copied!'; setTimeout(()=>copyBtn.textContent='Copy report',1500);} catch(e){ copyBtn.textContent='Select + copy'; } });
  csvBtn.addEventListener('click', ()=>{ const t=calc(); render(t); animate('CSV ready', ()=>downloadCsv(t)); });
  resetBtn.addEventListener('click', ()=>{
    unitSystem.value='imperial'; areaMode.value='lw'; material.value='gravel'; currency.value='USD';
    length.input.value='10'; width.input.value='10'; totalArea.input.value='100'; depth.input.value='3';
    density.input.value='1680'; waste.input.value='10'; bagWeight.input.value='50'; price.input.value='0'; priceUnit.value='cuyd';
    results.textContent=''; setProgress(0,'Ready'); syncAreaMode(); syncUnitLabels();
  });

  function syncAreaMode(){
    const lw = areaMode.value === 'lw';
    length.wrap.style.display = lw ? '' : 'none';
    width.wrap.style.display = lw ? '' : 'none';
    totalArea.wrap.style.display = lw ? 'none' : '';
  }

  material.addEventListener('change', syncMaterial);
  unitSystem.addEventListener('change', ()=>{ syncUnitLabels(); });
  areaMode.addEventListener('change', syncAreaMode);
  syncAreaMode();
  syncUnitLabels();

  container.appendChild(h('div',{style:'display:grid;gap:14px;width:100%;min-width:0;'},
    h('section',{style:card},
      h('h3',{style:'margin:0 0 8px;font-size:1.05rem;',text:'Gravel, Sand & Stone Calculator'}),
      h('p',{style:'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;',text:'Estimate how much gravel, sand, crushed stone, or topsoil you need. Get volume, weight, bags, and optional cost — all in your browser.'}),
      h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;'},
        h('div',{}, h('label',{style:labelStyle,htmlFor:'gv-unit',text:'Unit system'}), unitSystem),
        h('div',{}, h('label',{style:labelStyle,htmlFor:'gv-area-mode',text:'Area input'}), areaMode),
        length.wrap, width.wrap, totalArea.wrap, depth.wrap,
        h('div',{}, h('label',{style:labelStyle,htmlFor:'gv-material',text:'Material'}), material),
        density.wrap, waste.wrap, bagWeight.wrap,
        h('div',{}, h('label',{style:labelStyle,htmlFor:'gv-currency',text:'Currency'}), currency),
        price.wrap,
        h('div',{}, h('label',{style:labelStyle,htmlFor:'gv-price-unit',text:'Price unit'}), priceUnit)
      ),
      h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;'}, calcBtn, copyBtn, csvBtn, resetBtn, progressLabel),
      h('div',{style:'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;margin-top:10px;'}, progressBar),
      h('p',{style:'font-size:0.76rem;color:var(--muted);margin:10px 0 0;line-height:1.5;',text:'Tip: For driveways/paths, 2–4 inches (5–10 cm) is common. Add waste for compaction and uneven ground.'})
    ),
    h('section',{style:card},
      h('h3',{style:'margin:0 0 10px;font-size:1rem;',text:'Material estimate'}),
      results,
      h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:14px;line-height:1.55;',text:'Volume and weight are estimates. Real material density varies by moisture, rock type, and compaction. Always confirm supplier units (ton vs cubic yard) before ordering.'})
    )
  ));
}
