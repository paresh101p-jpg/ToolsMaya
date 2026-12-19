/*
 * Roof Pitch Calculator — 100% client-side, private.
 * Converts between rise/run, pitch (x:12), angle, and slope %.
 * Estimates common/hip rafter length and roof surface area.
 */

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
function fmtLen(v,unit){
  if (unit === 'ft') {
    const totalIn = v * 12;
    const feet = Math.floor(Math.abs(totalIn)/12);
    const inches = Math.abs(totalIn) - feet*12;
    const sign = totalIn < 0 ? '-' : '';
    return `${fmt(v,3)} ft (${sign}${feet}' ${fmt(inches,2)}\")`;
  }
  return `${fmt(v,3)} m (${fmt(v*100,1)} cm)`;
}

function calc({mode, rise, run, pitch12, angleDeg, slopePct, runLen, roofLen, eaveOverhang, rakeOverhang, unit}){
  let rRise = 0, rRun = 1; // ratio
  if (mode === 'rise_run') {
    rRise = Math.max(0, n(rise));
    rRun = Math.max(0.000001, n(run));
  } else if (mode === 'pitch') {
    rRise = Math.max(0, n(pitch12));
    rRun = 12;
  } else if (mode === 'angle') {
    const a = clamp(n(angleDeg), 0, 89.999);
    rRise = Math.tan(a * Math.PI / 180);
    rRun = 1;
  } else if (mode === 'slope') {
    rRise = Math.max(0, n(slopePct));
    rRun = 100;
  }

  const pitch = (rRise / rRun) * 12; // x in 12
  const angle = Math.atan2(rRise, rRun) * 180 / Math.PI;
  const slope = (rRise / rRun) * 100;
  const factor = Math.sqrt(1 + Math.pow(rRise/rRun, 2)); // rafter/run multiplier
  const risePerUnitRun = rRise / rRun;

  const R = Math.max(0, n(runLen)); // horizontal run (half span)
  const L = Math.max(0, n(roofLen)); // ridge/length
  const E = Math.max(0, n(eaveOverhang)); // horizontal eave overhang
  const G = Math.max(0, n(rakeOverhang)); // gable/rake overhang

  const riseForRun = R * risePerUnitRun;
  const commonRafter = R * factor;
  const commonRafterWithOverhang = (R + E) * factor;
  const hipRafter = Math.sqrt(2*R*R + (R*risePerUnitRun)*(R*risePerUnitRun));
  const hipFactor = Math.sqrt(2 + Math.pow(risePerUnitRun,2));
  const hipRafterWithOverhang = (R + E) * hipFactor; // approximation along 45deg plan

  const planArea = R * L; // one side plan
  const roofAreaOneSide = commonRafterWithOverhang * (L + 2*G);
  const roofAreaBothSides = roofAreaOneSide * 2;
  const planAreaBothSides = (R + E) * (L + 2*G) * 2;

  return {mode,rRise,rRun,pitch,angle,slope,factor,risePerUnitRun,R,L,E,G,
    riseForRun,commonRafter,commonRafterWithOverhang,hipRafter,hipRafterWithOverhang,hipFactor,
    planArea,roofAreaOneSide,roofAreaBothSides,planAreaBothSides,unit};
}

export function mount(container){
  container.textContent='';

  const unit = h('select',{id:'rp-unit',style:inputStyle},
    h('option',{value:'ft',text:'Feet (ft)',selected:'selected'}),
    h('option',{value:'m',text:'Meters (m)'})
  );
  const mode = h('select',{id:'rp-mode',style:inputStyle},
    h('option',{value:'pitch',text:'Pitch (rise in 12)',selected:'selected'}),
    h('option',{value:'rise_run',text:'Rise and run'}),
    h('option',{value:'angle',text:'Roof angle (degrees)'}),
    h('option',{value:'slope',text:'Slope (%)'})
  );

  function field(id,label,type,value,attrs={}){
    const input = h('input',{id,type,value,style:inputStyle,...attrs});
    return {wrap:h('div',{}, h('label',{style:labelStyle,htmlFor:id,text:label}), input), input};
  }

  const pitch12 = field('rp-pitch','Pitch (rise per 12 run)','number','6',{min:'0',step:'any'});
  const rise = field('rp-rise','Rise','number','6',{min:'0',step:'any'});
  const run = field('rp-run','Run','number','12',{min:'0.000001',step:'any'});
  const angleDeg = field('rp-angle','Angle (degrees)','number','26.565',{min:'0',max:'89.99',step:'any'});
  const slopePct = field('rp-slope','Slope (%)','number','50',{min:'0',step:'any'});

  const runLen = field('rp-run-len','Roof run / half span (horizontal)','number','10',{min:'0',step:'any'});
  const roofLen = field('rp-roof-len','Roof length / ridge length','number','30',{min:'0',step:'any'});
  const eaveOverhang = field('rp-eave','Eave overhang (horizontal, optional)','number','1',{min:'0',step:'any'});
  const rakeOverhang = field('rp-rake','Rake/gable overhang (optional)','number','0.5',{min:'0',step:'any'});

  const progressBar = h('div',{style:'height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .12s linear;'});
  const progressLabel = h('span',{style:'font-size:0.82rem;color:var(--muted);font-weight:700;',text:'Ready'});
  const results = h('div',{id:'rp-results'});
  function setProgress(p,label){ progressBar.style.width=clamp(p,0,100)+'%'; progressLabel.textContent=label; }

  function syncMode(){
    const m = mode.value;
    pitch12.wrap.style.display = m==='pitch' ? '' : 'none';
    rise.wrap.style.display = m==='rise_run' ? '' : 'none';
    run.wrap.style.display = m==='rise_run' ? '' : 'none';
    angleDeg.wrap.style.display = m==='angle' ? '' : 'none';
    slopePct.wrap.style.display = m==='slope' ? '' : 'none';
  }
  function syncUnitLabels(){
    const u = unit.value === 'ft' ? 'ft' : 'm';
    runLen.wrap.querySelector('label').textContent = `Roof run / half span (horizontal, ${u})`;
    roofLen.wrap.querySelector('label').textContent = `Roof length / ridge length (${u})`;
    eaveOverhang.wrap.querySelector('label').textContent = `Eave overhang (horizontal, ${u}, optional)`;
    rakeOverhang.wrap.querySelector('label').textContent = `Rake/gable overhang (${u}, optional)`;
  }
  mode.addEventListener('change', syncMode);
  unit.addEventListener('change', syncUnitLabels);
  syncMode(); syncUnitLabels();

  function getCalc(){
    return calc({
      mode: mode.value,
      rise: rise.input.value,
      run: run.input.value,
      pitch12: pitch12.input.value,
      angleDeg: angleDeg.input.value,
      slopePct: slopePct.input.value,
      runLen: runLen.input.value,
      roofLen: roofLen.input.value,
      eaveOverhang: eaveOverhang.input.value,
      rakeOverhang: rakeOverhang.input.value,
      unit: unit.value
    });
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
    const u = t.unit === 'ft' ? 'ft' : 'm';
    const areaUnit = t.unit === 'ft' ? 'sq ft' : 'm²';
    const grid = h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;'},
      metric('Roof pitch', `${fmt(t.pitch,3)} : 12`, `${fmt(t.angle,3)}° · ${fmt(t.slope,3)}% slope`, 'var(--primary,#4f46e5)'),
      metric('Common rafter', fmtLen(t.commonRafter,t.unit), `For run ${fmt(t.R,3)} ${u} (no overhang)`),
      metric('Roof rise', fmtLen(t.riseForRun,t.unit), `Vertical rise for run ${fmt(t.R,3)} ${u}`),
      metric('Roof area (2 sides)', `${fmt(t.roofAreaBothSides,2)} ${areaUnit}`, `Includes eave/rake overhangs you entered`)
    );

    const lines = [
      ['Pitch', `${fmt(t.pitch,4)} : 12`],
      ['Angle', `${fmt(t.angle,4)}°`],
      ['Slope', `${fmt(t.slope,4)}%`],
      ['Rise/run ratio', `${fmt(t.risePerUnitRun,6)} (${fmt(t.rRise,4)} : ${fmt(t.rRun,4)})`],
      ['Rafter multiplier', `${fmt(t.factor,6)} (rafter = run × multiplier)`],
      ['Common rafter (no overhang)', fmtLen(t.commonRafter,t.unit)],
      ['Common rafter (with eave overhang)', fmtLen(t.commonRafterWithOverhang,t.unit)],
      ['Hip/valley rafter (no overhang)', fmtLen(t.hipRafter,t.unit)],
      ['Hip/valley rafter (with eave overhang)', fmtLen(t.hipRafterWithOverhang,t.unit)],
      ['Hip/valley multiplier', fmtLen(t.hipFactor,t.unit) ? fmt(t.hipFactor,6) : fmt(t.hipFactor,6)],
      ['Roof surface area (1 side)', `${fmt(t.roofAreaOneSide,3)} ${areaUnit}`],
      ['Roof surface area (both sides)', `${fmt(t.roofAreaBothSides,3)} ${areaUnit}`],
      ['Plan/footprint area used', `${fmt(t.planAreaBothSides,3)} ${areaUnit} (incl. overhang footprint)`]
    ];
    const details = h('div',{style:'margin-top:14px;'});
    lines.forEach(([k,v])=>details.appendChild(
      h('div',{style:'display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px dashed var(--border-outer);font-size:0.84rem;'},
        h('span',{style:'color:var(--muted);',text:k}), h('span',{style:'font-weight:700;text-align:right;',text:v})
      )
    ));
    const note = h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:12px;line-height:1.55;',text:'Estimates for a simple gable roof. Real roofs also depend on ridge/hip layout, framing method, thickness, waste, and local building code. Confirm with a qualified builder/engineer.'});
    results.append(grid, details, note);
  }

  function reportText(t){
    const u = t.unit === 'ft' ? 'ft' : 'm';
    const areaUnit = t.unit === 'ft' ? 'sq ft' : 'm²';
    return [
      'Roof Pitch Calculator Report',
      `Pitch: ${fmt(t.pitch,4)} : 12`,
      `Angle: ${fmt(t.angle,4)} degrees`,
      `Slope: ${fmt(t.slope,4)}%`,
      `Run (half span): ${fmt(t.R,4)} ${u}`,
      `Roof length: ${fmt(t.L,4)} ${u}`,
      `Eave overhang: ${fmt(t.E,4)} ${u}`,
      `Rake overhang: ${fmt(t.G,4)} ${u}`,
      `Rise for run: ${fmt(t.riseForRun,4)} ${u}`,
      `Common rafter (no overhang): ${fmt(t.commonRafter,4)} ${u}`,
      `Common rafter (with eave overhang): ${fmt(t.commonRafterWithOverhang,4)} ${u}`,
      `Hip/valley rafter (no overhang): ${fmt(t.hipRafter,4)} ${u}`,
      `Roof area (one side): ${fmt(t.roofAreaOneSide,4)} ${areaUnit}`,
      `Roof area (both sides): ${fmt(t.roofAreaBothSides,4)} ${areaUnit}`,
      '',
      'Estimate for a simple gable roof. Confirm with a qualified builder/engineer.'
    ].join('\n');
  }

  function downloadCsv(t){
    const u = t.unit === 'ft' ? 'ft' : 'm';
    const areaUnit = t.unit === 'ft' ? 'sq ft' : 'm2';
    const rows = [
      ['Metric','Value','Unit'],
      ['Pitch (rise in 12)', t.pitch.toFixed(6), 'x:12'],
      ['Angle', t.angle.toFixed(6), 'degrees'],
      ['Slope', t.slope.toFixed(6), '%'],
      ['Run (half span)', t.R.toFixed(6), u],
      ['Roof length', t.L.toFixed(6), u],
      ['Eave overhang', t.E.toFixed(6), u],
      ['Rake overhang', t.G.toFixed(6), u],
      ['Rise for run', t.riseForRun.toFixed(6), u],
      ['Common rafter (no overhang)', t.commonRafter.toFixed(6), u],
      ['Common rafter (with eave overhang)', t.commonRafterWithOverhang.toFixed(6), u],
      ['Hip/valley rafter (no overhang)', t.hipRafter.toFixed(6), u],
      ['Hip/valley rafter (with eave overhang)', t.hipRafterWithOverhang.toFixed(6), u],
      ['Roof area one side', t.roofAreaOneSide.toFixed(6), areaUnit],
      ['Roof area both sides', t.roofAreaBothSides.toFixed(6), areaUnit]
    ];
    const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a'); a.href=url; a.download='roof-pitch-estimate.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }

  function animate(label, fn){
    let p=0; setProgress(0,'0%');
    const timer=setInterval(()=>{ p+=20; setProgress(p,p+'%'); if(p>=100){ clearInterval(timer); fn(); setProgress(100,label);} },45);
  }

  const calcBtn = h('button',{type:'button',style:btn,id:'rp-calc',text:'Calculate roof pitch'});
  const copyBtn = h('button',{type:'button',style:ghost,id:'rp-copy',text:'Copy report'});
  const csvBtn = h('button',{type:'button',style:ghost,id:'rp-csv',text:'Download CSV'});
  const resetBtn = h('button',{type:'button',style:ghost,text:'Reset'});

  calcBtn.addEventListener('click', ()=>{ const t=getCalc(); render(t); animate('100% — done', ()=>{}); });
  copyBtn.addEventListener('click', async ()=>{ const t=getCalc(); render(t); try { await navigator.clipboard.writeText(reportText(t)); copyBtn.textContent='Copied!'; setTimeout(()=>copyBtn.textContent='Copy report',1500);} catch(e){ copyBtn.textContent='Select + copy'; } });
  csvBtn.addEventListener('click', ()=>{ const t=getCalc(); render(t); animate('CSV ready', ()=>downloadCsv(t)); });
  resetBtn.addEventListener('click', ()=>{
    unit.value='ft'; mode.value='pitch'; pitch12.input.value='6'; rise.input.value='6'; run.input.value='12'; angleDeg.input.value='26.565'; slopePct.input.value='50';
    runLen.input.value='10'; roofLen.input.value='30'; eaveOverhang.input.value='1'; rakeOverhang.input.value='0.5';
    syncMode(); syncUnitLabels(); results.textContent=''; setProgress(0,'Ready');
  });

  container.appendChild(h('div',{style:'display:grid;gap:14px;width:100%;min-width:0;'},
    h('section',{style:card},
      h('h3',{style:'margin:0 0 8px;font-size:1.05rem;',text:'Roof Pitch Calculator'}),
      h('p',{style:'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;',text:'Convert roof pitch, angle, and slope. Estimate rafter length and roof area for a simple gable roof — all in your browser.'}),
      h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;'},
        h('div',{}, h('label',{style:labelStyle,htmlFor:'rp-unit',text:'Unit'}), unit),
        h('div',{}, h('label',{style:labelStyle,htmlFor:'rp-mode',text:'What do you know?'}), mode),
        pitch12.wrap, rise.wrap, run.wrap, angleDeg.wrap, slopePct.wrap,
        runLen.wrap, roofLen.wrap, eaveOverhang.wrap, rakeOverhang.wrap
      ),
      h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;'}, calcBtn, copyBtn, csvBtn, resetBtn, progressLabel),
      h('div',{style:'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;margin-top:10px;'}, progressBar),
      h('p',{style:'font-size:0.76rem;color:var(--muted);margin:10px 0 0;line-height:1.5;',text:'Pitch is shown as rise per 12 (for example 6:12). Run is the horizontal distance from wall to ridge (half span).'})
    ),
    h('section',{style:card},
      h('h3',{style:'margin:0 0 10px;font-size:1rem;',text:'Roof results'}),
      results,
      h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:14px;line-height:1.55;',text:'For planning only. Roof framing depends on local code, loads, materials, and structure. Use a qualified professional for construction decisions.'})
    )
  ));
}
