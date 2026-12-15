// Tools Maya — Print Bleed & Safe Area Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Calculates print bleed, trim size and safe area. Canvas preview with optional PNG download.

const STORAGE_KEY = 'toolsmaya-print-bleed-calc';

const UNITS = [
  { key: 'in', label: 'Inches (in)', mmPerUnit: 25.4 },
  { key: 'mm', label: 'Millimetres (mm)', mmPerUnit: 1 },
  { key: 'px', label: 'Pixels (px)', mmPerUnit: null } // handled via DPI
];

function loadPrefs(){
  try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r); }catch(e){}
  return { unit: 'in', trimW: 8.5, trimH: 11, bleed: 0.125, safe: 0.125, dpi: 300 };
}
function savePrefs(p){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }catch(e){} }
function clamp(v,a,b){ return Math.min(b, Math.max(a, v)); }
function fmt(n,d=2){ return isFinite(n)?Number(n.toFixed(d)).toLocaleString('en-US'):'—'; }
function mmFrom(val,unit,dpi){
  if(unit==='in') return val*25.4;
  if(unit==='mm') return val;
  if(unit==='px') return dpi>0?(val/dpi)*25.4:0;
  return 0;
}
function unitFromMM(mm,unit,dpi){
  if(unit==='in') return mm/25.4;
  if(unit==='mm') return mm;
  if(unit==='px') return dpi>0?(mm/25.4)*dpi:0;
  return 0;
}

export function mount(container){
  if(!container) return;
  container.innerHTML='';
  const prefs=loadPrefs();
  const root=document.createElement('div'); root.className='pbs-tool';

  const style=document.createElement('style');
  style.textContent=
    '.pbs-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}'+
    '.pbs-tool *{box-sizing:border-box;}'+
    '.pbs-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}'+
    '.pbs-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}'+
    '.pbs-title em{font-weight:400;font-size:.9rem;color:#6b7280;}'+
    '.pbs-field{display:flex;flex-direction:column;gap:6px;min-width:0;}'+
    '.pbs-field label{font-size:.85rem;color:#374151;font-weight:600;}'+
    '.pbs-row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;}'+
    '.pbs-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}'+
    '.pbs-input[type=number]{width:120px;}'+
    '.pbs-select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}'+
    '.pbs-chip{display:inline-flex;align-items:center;gap:8px;border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:6px 12px;font-size:.9rem;cursor:pointer;}'+
    '.pbs-chip input{appearance:none;width:16px;height:16px;border:1px solid #d1d5db;border-radius:4px;cursor:pointer;}'+
    '.pbs-chip input:checked{border-color:#2563eb;background:#2563eb;}'+
    '.pbs-chip input:checked::after{content:\"✓\";color:#fff;font-size:10px;position:absolute;}'+
    '.pbs-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}'+
    '.pbs-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 16px;font-size:.92rem;cursor:pointer;color:#111827;}'+
    '.pbs-btn.primary{background:#2563eb;color:#fff;border-color:#2563eb;}'+
    '.pbs-btn:disabled{opacity:.6;cursor:not-allowed;}'+
    '.pbs-preview{border:2px solid #d1d5db;border-radius:12px;background:#fff;position:relative;overflow:hidden;margin-top:12px;min-height:260px;display:flex;align-items:center;justify-content:center;}'+
    '.pbs-diagram{position:relative;width:min(420px,100%);height:min(560px,75vh);background:#f3f4f6;overflow:hidden;}'+
    '.pbs-layer{position:absolute;box-sizing:border-box;transition:all .2s;}'+
    '.pbs-bleed{background:#fee2e2;border:2px dashed #ef4444;opacity:.6;}'+
    '.pbs-trim{background:#fff;border:2px solid #111827;opacity:.9;}'+
    '.pbs-safe{background:#dbeafe;border:2px dashed #2563eb;opacity:.7;}'+
    '.pbs-label{position:absolute;font-size:.72rem;font-weight:700;padding:2px 6px;border-radius:4px;pointer-events:none;}'+
    '.pbs-l-bleed{background:#ef4444;color:#fff;top:6px;left:6px;}'+
    '.pbs-l-trim{background:#111827;color:#fff;bottom:6px;right:6px;}'+
    '.pbs-l-safe{background:#2563eb;color:#fff;top:6px;right:6px;}'+
    '.pbs-empty{text-align:center;color:#9ca3af;padding:24px;font-size:.9rem;}'+
    '.pbs-progress{width:100%;background:#e5e7eb;border-radius:8px;height:8px;overflow:hidden;margin:10px 0 6px;display:none;}'+
    '.pbs-progress-bar{height:100%;background:#2563eb;width:0%;transition:width .15s;}'+
    '.pbs-status{font-size:.85rem;color:#6b7280;min-height:1.2em;}'+
    '.pbs-result{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:10px;}'+
    '.pbs-stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;min-width:0;}'+
    '.pbs-stat .k{font-size:.72rem;color:#64748b;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}'+
    '.pbs-stat .v{font-size:1.05rem;font-weight:700;margin-top:4px;color:#111827;}'+
    '.pbs-stat .s{font-size:.78rem;color:#64748b;margin-top:2px;}'+
    '.pbs-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}'+
    '@media (max-width:640px){.pbs-card{padding:16px;}.pbs-actions{flex-direction:column;}.pbs-result{grid-template-columns:1fr;}}';
  root.appendChild(style);

  // Card 1: inputs
  const inCard=document.createElement('div'); inCard.className='pbs-card';
  const inTitle=document.createElement('h2'); inTitle.className='pbs-title';
  inTitle.innerHTML='<span aria-hidden="true">🖨️</span> Print Bleed & Safe Area Calculator <em>— free, private, offline</em>';
  inCard.appendChild(inTitle);
  const inNote=document.createElement('div'); inNote.className='pbs-note';
  inNote.textContent='Enter your trim size, bleed and safe-area margins. Get total canvas size, safe-area size and pixel dimensions at your chosen DPI. Works offline.';
  inCard.appendChild(inNote);

  const unitWrap=document.createElement('div'); unitWrap.className='pbs-field';
  const unitLab=document.createElement('label'); unitLab.textContent='Unit';
  unitWrap.appendChild(unitLab);
  const unitBox=document.createElement('div'); unitBox.style.display='flex'; unitBox.style.gap='8px'; unitBox.style.flexWrap='wrap';
  const unitInputs=[];
  UNITS.forEach((u,i)=>{
    const chip=document.createElement('label'); chip.className='pbs-chip';
    const inp=document.createElement('input'); inp.type='radio'; inp.name='pbs-unit'; inp.value=u.key; if(u.key===prefs.unit) inp.checked=true;
    const span=document.createElement('span'); span.textContent=u.label;
    chip.appendChild(inp); chip.appendChild(span); unitBox.appendChild(chip); unitInputs.push(inp);
  });
  unitWrap.appendChild(unitBox);
  inCard.appendChild(unitWrap);

  const row1=document.createElement('div'); row1.className='pbs-row';
  const mkField=(label,id,val,min,step)=>{
    const w=document.createElement('div'); w.className='pbs-field';
    const l=document.createElement('label'); l.textContent=label; w.appendChild(l);
    const i=document.createElement('input'); i.type='number'; i.id=id; i.min=min; i.step=step||'0.01'; i.value=String(val); i.className='pbs-input'; w.appendChild(i);
    return {w,input:i};
  };
  const fW=mkField('Trim width','pbs-trimW',prefs.trimW,0);
  const fH=mkField('Trim height','pbs-trimH',prefs.trimH,0);
  row1.appendChild(fW.w); row1.appendChild(fH.w);
  inCard.appendChild(row1);

  const row2=document.createElement('div'); row2.className='pbs-row';
  const fBleed=mkField('Bleed (each side)','pbs-bleed',prefs.bleed,0);
  const fSafe=mkField('Safe area (each side)','pbs-safe',prefs.safe,0);
  const fDPI=mkField('DPI (for pixels)','pbs-dpi',prefs.dpi,50,1);
  row2.appendChild(fBleed.w); row2.appendChild(fSafe.w); row2.appendChild(fDPI.w);
  inCard.appendChild(row2);

  const actions=document.createElement('div'); actions.className='pbs-actions';
  const copyBtn=document.createElement('button'); copyBtn.className='pbs-btn'; copyBtn.textContent='Copy result link';
  const dlBtn=document.createElement('button'); dlBtn.className='pbs-btn primary'; dlBtn.textContent='Download diagram (PNG)';
  actions.appendChild(copyBtn); actions.appendChild(dlBtn);
  inCard.appendChild(actions);
  root.appendChild(inCard);

  // Card 2: results
  const resCard=document.createElement('div'); resCard.className='pbs-card';
  const resTitle=document.createElement('div'); resTitle.style.fontWeight='700'; resTitle.style.marginBottom='10px'; resTitle.textContent='Results';
  resCard.appendChild(resTitle);
  const results=document.createElement('div'); results.className='pbs-result';
  const mkStat=(k,v,s)=>{ const box=document.createElement('div'); box.className='pbs-stat'; const kk=document.createElement('div'); kk.className='k'; kk.textContent=k; const vv=document.createElement('div'); vv.className='v'; vv.textContent=v; const ss=document.createElement('div'); ss.className='s'; ss.textContent=s; box.appendChild(kk); box.appendChild(vv); box.appendChild(ss); return box; };
  const stCanvas=mkStat('Total canvas','—','Trim + bleed (all sides)');
  const stSafe=mkStat('Safe area','—','Trim − safe margin (all sides)');
  const stPixels=mkStat('Pixel dimensions','—','At selected DPI');
  results.appendChild(stCanvas); results.appendChild(stSafe); results.appendChild(stPixels);
  resCard.appendChild(results);
  root.appendChild(resCard);

  // Preview
  const prevCard=document.createElement('div'); prevCard.className='pbs-card';
  const prevTitle=document.createElement('div'); prevTitle.style.fontWeight='700'; prevTitle.style.marginBottom='10px'; prevTitle.textContent='Visual preview';
  prevCard.appendChild(prevTitle);
  const preview=document.createElement('div'); preview.className='pbs-preview';
  const diagram=document.createElement('div'); diagram.className='pbs-diagram';
  const bleedLayer=document.createElement('div'); bleedLayer.className='pbs-layer pbs-bleed';
  const trimLayer=document.createElement('div'); trimLayer.className='pbs-layer pbs-trim';
  const safeLayer=document.createElement('div'); safeLayer.className='pbs-layer pbs-safe';
  const labBleed=document.createElement('div'); labBleed.className='pbs-label pbs-l-bleed'; labBleed.textContent='Bleed';
  const labTrim=document.createElement('div'); labTrim.className='pbs-label pbs-l-trim'; labTrim.textContent='Trim';
  const labSafe=document.createElement('div'); labSafe.className='pbs-label pbs-l-safe'; labSafe.textContent='Safe area';
  bleedLayer.appendChild(labBleed); trimLayer.appendChild(labTrim); safeLayer.appendChild(labSafe);
  diagram.appendChild(bleedLayer); diagram.appendChild(trimLayer); diagram.appendChild(safeLayer);
  preview.appendChild(diagram);
  const empty=document.createElement('div'); empty.className='pbs-empty'; empty.textContent='Set your values to see the preview';
  preview.appendChild(empty);
  prevCard.appendChild(preview);
  root.appendChild(prevCard);

  // Progress (for PNG download)
  const progWrap=document.createElement('div');
  const progress=document.createElement('div'); progress.className='pbs-progress';
  const bar=document.createElement('div'); bar.className='pbs-progress-bar';
  progress.appendChild(bar);
  const status=document.createElement('div'); status.className='pbs-status';
  progWrap.appendChild(progress); progWrap.appendChild(status);
  root.appendChild(progWrap);

  const note=document.createElement('div'); note.className='pbs-note';
  note.textContent='Bleed is added outside the trim on all sides. Safe area is kept inside the trim on all sides so important content is not cut off during trimming.';
  root.appendChild(note);
  container.appendChild(root);

  // State
  let state={};

  function getUnit(){ for(const i of unitInputs) if(i.checked) return i.value; return 'in'; }
  function readVals(){
    return {
      unit:getUnit(),
      trimW:parseFloat(fW.input.value)||0,
      trimH:parseFloat(fH.input.value)||0,
      bleed:parseFloat(fBleed.input.value)||0,
      safe:parseFloat(fSafe.input.value)||0,
      dpi:parseFloat(fDPI.input.value)||300
    };
  }

  function calc(v){
    const tWmm=mmFrom(v.trimW,v.unit,v.dpi);
    const tHmm=mmFrom(v.trimH,v.unit,v.dpi);
    const bMm=mmFrom(v.bleed,v.unit,v.dpi);
    const sMm=mmFrom(v.safe,v.unit,v.dpi);
    const canvasWmm=tWmm+2*bMm;
    const canvasHmm=tHmm+2*bMm;
    const safeWmm=Math.max(0,tWmm-2*sMm);
    const safeHmm=Math.max(0,tHmm-2*sMm);
    const pxW=v.unit==='px'?v.trimW:Math.round((canvasWmm/25.4)*v.dpi);
    const pxH=v.unit==='px'?v.trimH:Math.round((canvasHmm/25.4)*v.dpi);
    const safePxW=v.unit==='px'?Math.max(0,v.trimW-2*v.safe):Math.round((safeWmm/25.4)*v.dpi);
    const safePxH=v.unit==='px'?Math.max(0,v.trimH-2*v.safe):Math.round((safeHmm/25.4)*v.dpi);
    return {tWmm,tHmm,bMm,sMm,canvasWmm,canvasHmm,safeWmm,safeHmm,pxW,pxH,safePxW,safePxH};
  }

  function update(){
    const v=readVals();
    prefs.unit=v.unit; prefs.trimW=v.trimW; prefs.trimH=v.trimH; prefs.bleed=v.bleed; prefs.safe=v.safe; prefs.dpi=v.dpi; savePrefs(prefs);
    const c=calc(v);
    stCanvas.querySelector('.v').textContent=fmt(v.unit==='px'?c.pxW:unitFromMM(c.canvasWmm,v.unit,v.dpi), v.unit==='px'?0:2)+' × '+fmt(v.unit==='px'?c.pxH:unitFromMM(c.canvasHmm,v.unit,v.dpi), v.unit==='px'?0:2)+' '+v.unit.toUpperCase();
    stCanvas.querySelector('.s').textContent='Trim + 2× bleed';
    stSafe.querySelector('.v').textContent=fmt(v.unit==='px'?c.safePxW:unitFromMM(c.safeWmm,v.unit,v.dpi), v.unit==='px'?0:2)+' × '+fmt(v.unit==='px'?c.safePxH:unitFromMM(c.safeHmm,v.unit,v.dpi), v.unit==='px'?0:2)+' '+v.unit.toUpperCase();
    stSafe.querySelector('.s').textContent='Trim − 2× safe margin';
    stPixels.querySelector('.v').textContent=c.pxW+' × '+c.pxH+' px';
    stPixels.querySelector('.s').textContent='Canvas at '+v.dpi+' DPI';
    // diagram
    const scale=Math.min(400/c.canvasWmm,520/c.canvasHmm,1);
    const cx=diagram.clientWidth>0?diagram.clientWidth:400;
    const cy=diagram.clientHeight>0?diagram.clientHeight:520;
    const cw=c.canvasWmm*scale, ch=c.canvasHmm*scale;
    const tw=tWmm(c)*scale, th=tHmm(c)*scale;
    const sw=c.safeWmm*scale, sh=c.safeHmm*scale;
    const dx=(cx-cw)/2, dy=(cy-ch)/2;
    const tx=dx+bMm(c)*scale, ty=dy+bMm(c)*scale;
    const sx=tx+sMm(c)*scale, sy=ty+sMm(c)*scale;
    bleedLayer.style.left=dx+'px'; bleedLayer.style.top=dy+'px'; bleedLayer.style.width=cw+'px'; bleedLayer.style.height=ch+'px';
    trimLayer.style.left=tx+'px'; trimLayer.style.top=ty+'px'; trimLayer.style.width=tw+'px'; trimLayer.style.height=th+'px';
    safeLayer.style.left=sx+'px'; safeLayer.style.top=sy+'px'; safeLayer.style.width=sw+'px'; safeLayer.style.height=sh+'px';
    empty.style.display='none';
    diagram.style.display='block';
  }
  function tWmm(c){return c.tWmm;}
  function tHmm(c){return c.tHmm;}
  function bMm(c){return c.bMm;}
  function sMm(c){return c.sMm;}

  const allInputs=[fW.input,fH.input,fBleed.input,fSafe.input,fDPI.input];
  unitInputs.forEach(i=>i.addEventListener('change',update));
  allInputs.forEach(i=>i.addEventListener('input',update));
  update();

  copyBtn.addEventListener('click',()=>{
    const v=readVals();
    const url=new URL(location.origin+'/?tool=print-bleed-safe-area-calculator');
    url.searchParams.set('unit',v.unit); url.searchParams.set('trimW',v.trimW); url.searchParams.set('trimH',v.trimH);
    url.searchParams.set('bleed',v.bleed); url.searchParams.set('safe',v.safe); url.searchParams.set('dpi',v.dpi);
    const text=url.toString();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(fb); } else fb();
    function fb(){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); done();}catch(e){} document.body.removeChild(ta); }
  });

  // query params on load
  try{
    const sp=new URLSearchParams(location.search);
    if(sp.get('unit')!==null){ for(const i of unitInputs) i.checked=(i.value===sp.get('unit')); }
    if(sp.get('trimW')!==null) fW.input.value=sp.get('trimW');
    if(sp.get('trimH')!==null) fH.input.value=sp.get('trimH');
    if(sp.get('bleed')!==null) fBleed.input.value=sp.get('bleed');
    if(sp.get('safe')!==null) fSafe.input.value=sp.get('safe');
    if(sp.get('dpi')!==null) fDPI.input.value=sp.get('dpi');
    update();
  }catch(e){}

  dlBtn.addEventListener('click',()=>{
    const v=readVals(); const c=calc(v);
    setBusy(true); showProgress(true); setProgress(0,'Rendering diagram…');
    status.textContent='Generating PNG…';
    const scale=2;
    const cw=Math.ceil(c.canvasWmm/25.4*v.dpi*scale);
    const ch=Math.ceil(c.canvasHmm/25.4*v.dpi*scale);
    const canvas=document.createElement('canvas'); canvas.width=cw; canvas.height=ch;
    const ctx=canvas.getContext('2d');
    // bleed
    ctx.fillStyle='#fee2e2'; ctx.fillRect(0,0,cw,ch);
    ctx.strokeStyle='#ef4444'; ctx.lineWidth=4*scale; ctx.strokeRect(0,0,cw,ch);
    // trim
    const tx=Math.ceil(c.bMm/25.4*v.dpi*scale), ty=tx;
    const tw=Math.ceil(c.tWmm/25.4*v.dpi*scale), th=Math.ceil(c.tHmm/25.4*v.dpi*scale);
    ctx.fillStyle='#fff'; ctx.fillRect(tx,ty,tw,th);
    ctx.strokeStyle='#111'; ctx.lineWidth=4*scale; ctx.strokeRect(tx,ty,tw,th);
    // safe
    const sx=tx+Math.ceil(c.sMm/25.4*v.dpi*scale), sy=sx;
    const sw=Math.max(0,tw-2*(sx-tx)), sh=Math.max(0,th-2*(sy-ty));
    ctx.fillStyle='#dbeafe'; ctx.fillRect(sx,sy,sw,sh);
    ctx.strokeStyle='#2563eb'; ctx.lineWidth=3*scale; ctx.strokeRect(sx,sy,sw,sh);
    // labels
    ctx.fillStyle='#ef4444'; ctx.font='bold '+(14*scale)+'px sans-serif'; ctx.fillText('Bleed',10*scale,24*scale);
    ctx.fillStyle='#111'; ctx.fillText('Trim',tx+10*scale,ty+tw-10*scale);
    ctx.fillStyle='#2563eb'; ctx.fillText('Safe area',sx+10*scale,sy+24*scale);
    setProgress(60,'Encoding PNG…');
    canvas.toBlob(blob=>{
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a'); a.href=url; a.download='print-bleed-diagram.png'; a.click();
      URL.revokeObjectURL(url);
      setProgress(100,'Done.'); status.textContent='PNG downloaded.';
      setBusy(false); showProgress(false);
    },'image/png');
  });

  function setBusy(b){ dlBtn.disabled=b; copyBtn.disabled=b; allInputs.forEach(i=>i.disabled=b); unitInputs.forEach(i=>{ i.disabled=b; }); }
  function showProgress(s){ progress.style.display=s?'block':'none'; bar.style.width='0%'; }
  function setProgress(p,m){ bar.style.width=Math.round(clamp(p,0,100))+'%'; if(m) status.textContent=m; }
}
