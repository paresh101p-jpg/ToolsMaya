// Tools Maya — Freight Density & Class Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Calculates freight density (lbs/ft³ or kg/m³) and estimates NMFC freight class.

const STORAGE_KEY = 'toolsmaya-freight-density-class';

const CLASS_TIERS = [
  { min: 0, max: 1, cls: '400' },
  { min: 1, max: 2, cls: '300' },
  { min: 2, max: 4, cls: '250' },
  { min: 4, max: 6, cls: '175' },
  { min: 6, max: 8, cls: '125' },
  { min: 8, max: 10, cls: '100' },
  { min: 10, max: 12, cls: '92.5' },
  { min: 12, max: 15, cls: '85' },
  { min: 15, max: 22.5, cls: '70' },
  { min: 22.5, max: 30, cls: '65' },
  { min: 30, max: 35, cls: '60' },
  { min: 35, max: 50, cls: '55' },
  { min: 50, max: Infinity, cls: '50' }
];

function loadPrefs(){
  try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r); }catch(e){}
  return { unit: 'in', weightUnit: 'lb', L: 48, W: 40, H: 48, weight: 100, qty: 1 };
}
function savePrefs(p){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }catch(e){} }
function clamp(v,a,b){ return Math.min(b, Math.max(a, v)); }
function fmt(n,d=2){ return isFinite(n)?Number(n.toFixed(d)).toLocaleString('en-US'):'—'; }

export function mount(container){
  if(!container) return;
  container.innerHTML='';
  const prefs=loadPrefs();
  const root=document.createElement('div'); root.className='fdc-tool';

  const style=document.createElement('style');
  style.textContent=
    '.fdc-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}' +
    '.fdc-tool *{box-sizing:border-box;}' +
    '.fdc-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}' +
    '.fdc-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}' +
    '.fdc-title em{font-weight:400;font-size:.9rem;color:#6b7280;}' +
    '.fdc-field{display:flex;flex-direction:column;gap:6px;min-width:0;}' +
    '.fdc-field label{font-size:.85rem;color:#374151;font-weight:600;}' +
    '.fdc-row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;}' +
    '.fdc-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.fdc-input[type=number]{width:120px;}' +
    '.fdc-select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.fdc-chip{display:inline-flex;align-items:center;gap:8px;border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:6px 12px;font-size:.9rem;cursor:pointer;}' +
    '.fdc-chip input{appearance:none;width:16px;height:16px;border:1px solid #d1d5db;border-radius:4px;cursor:pointer;}' +
    '.fdc-chip input:checked{border-color:#2563eb;background:#2563eb;}' +
    '.fdc-chip input:checked::after{content:"✓";color:#fff;font-size:10px;position:absolute;}' +
    '.fdc-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}' +
    '.fdc-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 16px;font-size:.92rem;cursor:pointer;color:#111827;}' +
    '.fdc-btn.primary{background:#2563eb;color:#fff;border-color:#2563eb;}' +
    '.fdc-btn:disabled{opacity:.6;cursor:not-allowed;}' +
    '.fdc-result{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:10px;}' +
    '.fdc-stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;min-width:0;}' +
    '.fdc-stat .k{font-size:.72rem;color:#64748b;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}' +
    '.fdc-stat .v{font-size:1.15rem;font-weight:800;margin-top:4px;color:#111827;}' +
    '.fdc-stat .s{font-size:.78rem;color:#64748b;margin-top:2px;}' +
    '.fdc-class{background:#dcfce7;border-color:#86efac;color:#166534;}' +
    '.fdc-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}' +
    '@media (max-width:640px){.fdc-card{padding:16px;}.fdc-actions{flex-direction:column;}.fdc-result{grid-template-columns:1fr;}}';
  root.appendChild(style);

  // Card 1: inputs
  const inCard=document.createElement('div'); inCard.className='fdc-card';
  const inTitle=document.createElement('h2'); inTitle.className='fdc-title';
  inTitle.innerHTML='<span aria-hidden="true">🚚</span> Freight Density & Class Calculator <em>— free, private, offline</em>';
  inCard.appendChild(inTitle);
  const inNote=document.createElement('div'); inNote.className='fdc-note';
  inNote.textContent='Enter shipment dimensions, weight and quantity to get density (lbs/ft³ or kg/m³) and the estimated NMFC freight class used for LTL shipping quotes.';
  inCard.appendChild(inNote);

  const unitWrap=document.createElement('div'); unitWrap.className='fdc-field';
  const unitLab=document.createElement('label'); unitLab.textContent='Dimensions unit';
  unitWrap.appendChild(unitLab);
  const unitBox=document.createElement('div'); unitBox.style.display='flex'; unitBox.style.gap='8px'; unitBox.style.flexWrap='wrap';
  const unitInputs=[];
  [{key:'in',label:'Inches (in)'},{key:'cm',label:'Centimetres (cm)'}].forEach((u,i)=>{
    const chip=document.createElement('label'); chip.className='fdc-chip';
    const inp=document.createElement('input'); inp.type='radio'; inp.name='fdc-unit'; inp.value=u.key; if(u.key===prefs.unit) inp.checked=true;
    const span=document.createElement('span'); span.textContent=u.label;
    chip.appendChild(inp); chip.appendChild(span); unitBox.appendChild(chip); unitInputs.push(inp);
  });
  unitWrap.appendChild(unitBox);
  inCard.appendChild(unitWrap);

  const row1=document.createElement('div'); row1.className='fdc-row';
  const mkField=(label,id,val,min,step)=>{ const w=document.createElement('div'); w.className='fdc-field'; const l=document.createElement('label'); l.textContent=label; w.appendChild(l); const i=document.createElement('input'); i.type='number'; i.id=id; i.min=min; i.step=step||'0.01'; i.value=String(val); i.className='fdc-input'; w.appendChild(i); return {w,input:i}; };
  const fL=mkField('Length','fdc-L',prefs.L,0);
  const fW=mkField('Width','fdc-W',prefs.W,0);
  const fH=mkField('Height','fdc-H',prefs.H,0);
  row1.appendChild(fL.w); row1.appendChild(fW.w); row1.appendChild(fH.w);
  inCard.appendChild(row1);

  const row2=document.createElement('div'); row2.className='fdc-row';
  const fWT=mkField('Weight per piece','fdc-WT',prefs.weight,0);
  const fWU=document.createElement('div'); fWU.className='fdc-field'; const fWUL=document.createElement('label'); fWUL.textContent='Weight unit'; fWU.appendChild(fWUL); const selW=document.createElement('select'); selW.id='fdc-WU'; selW.className='fdc-select'; [['lb','lb'],['kg','kg']].forEach(([v,l])=>{ const o=document.createElement('option'); o.value=v; o.textContent=l; if(v===prefs.weightUnit) o.selected=true; selW.appendChild(o); }); fWU.appendChild(selW);
  const fQ=mkField('Pieces / pallets','fdc-Q',prefs.qty,1,1);
  row2.appendChild(fWT.w); row2.appendChild(fWU); row2.appendChild(fQ.w);
  inCard.appendChild(row2);

  const actions=document.createElement('div'); actions.className='fdc-actions';
  const copyBtn=document.createElement('button'); copyBtn.className='fdc-btn'; copyBtn.textContent='Copy result link';
  const dlBtn=document.createElement('button'); dlBtn.className='fdc-btn primary'; dlBtn.textContent='Download label (PNG)';
  actions.appendChild(copyBtn); actions.appendChild(dlBtn);
  inCard.appendChild(actions);
  root.appendChild(inCard);

  // Card 2: results
  const resCard=document.createElement('div'); resCard.className='fdc-card';
  const resTitle=document.createElement('div'); resTitle.style.fontWeight='700'; resTitle.style.marginBottom='10px'; resTitle.textContent='Results';
  resCard.appendChild(resTitle);
  const results=document.createElement('div'); results.className='fdc-result';
  const mkStat=(k,v,s,cls)=>{ const box=document.createElement('div'); box.className='fdc-stat'; const kk=document.createElement('div'); kk.className='k'; kk.textContent=k; const vv=document.createElement('div'); vv.className='v'; vv.textContent=v; const ss=document.createElement('div'); ss.className='s'; ss.textContent=s; if(cls){ const bb=document.createElement('span'); bb.className='fdc-class'; bb.textContent='CLASS '+cls; box.appendChild(bb); } box.appendChild(kk); box.appendChild(vv); box.appendChild(ss); return box; };
  const stDen=mkStat('Density','—','Weight ÷ volume');
  const stVol=mkStat('Total volume','—','All pieces combined');
  const stCls=mkStat('Est. freight class','—','NMFC density-based', null);
  results.appendChild(stDen); results.appendChild(stVol); results.appendChild(stCls);
  resCard.appendChild(results);
  root.appendChild(resCard);

  const note=document.createElement('div'); note.className='fdc-note';
  note.textContent='Freight class is estimated from density only. Actual NMFC class also depends on stowability, handling and liability — confirm with your carrier. Density = total weight ÷ total volume.';
  root.appendChild(note);
  container.appendChild(root);

  const allInputs=[fL.input,fW.input,fH.input,fWT.input,fQ.input];

  function getUnit(){ for(const i of unitInputs) if(i.checked) return i.value; return 'in'; }
  function readVals(){
    return {
      unit:getUnit(),
      weightUnit:selW.value,
      L:parseFloat(fL.input.value)||0,
      W:parseFloat(fW.input.value)||0,
      H:parseFloat(fH.input.value)||0,
      weight:parseFloat(fWT.input.value)||0,
      qty:parseInt(fQ.input.value,10)||1
    };
  }

  // density in lbs/ft^3 from inputs
  function densityLbsPerFt3(v){
    // volume in cubic inches per piece, total
    const volIn3Per = v.L*v.W*v.H;
    const volIn3 = volIn3Per * v.qty;
    let weightLbs = v.weight;
    if(v.weightUnit==='kg') weightLbs = v.weight * 2.20462;
    const volFt3 = volIn3 / 1728;
    return volFt3>0 ? weightLbs/volFt3 : 0;
  }
  function densityKgPerM3(v){
    const volCm3Per = v.L*v.W*v.H;
    const volCm3 = volCm3Per * v.qty;
    let weightKg = v.weight;
    if(v.weightUnit==='lb') weightKg = v.weight * 0.453592;
    const volM3 = volCm3 / 1000000;
    return volM3>0 ? weightKg/volM3 : 0;
  }
  function clsFromDensity(d){
    for(const t of CLASS_TIERS){ if(d>=t.min && d<t.max) return t.cls; }
    return '50';
  }

  function update(){
    const v=readVals();
    prefs.unit=v.unit; prefs.weightUnit=v.weightUnit; prefs.L=v.L; prefs.W=v.W; prefs.H=v.H; prefs.weight=v.weight; prefs.qty=v.qty; savePrefs(prefs);

    const denLb = densityLbsPerFt3(v);
    const denKg = densityKgPerM3(v);
    const cls = clsFromDensity(denLb);

    const volIn3 = v.L*v.W*v.H*v.qty;
    const volFt3 = volIn3/1728;
    const volCm3 = v.L*v.W*v.H*v.qty;
    const volM3 = volCm3/1000000;

    stDen.querySelector('.v').textContent = (v.unit==='in'?fmt(denLb,2)+' lbs/ft³':fmt(denKg,2)+' kg/m³');
    stDen.querySelector('.s').textContent = 'Weight ÷ volume';
    stVol.querySelector('.v').textContent = (v.unit==='in'?fmt(volFt3,2)+' ft³':fmt(volM3,2)+' m³');
    stVol.querySelector('.s').textContent = 'Total volume, ' + v.qty + ' piece(s)';
    stCls.querySelector('.v').textContent = 'Class ' + cls;
    stCls.querySelector('.s').textContent = 'NMFC density-based estimate';
    // badge
    const old=stCls.querySelector('.fdc-class'); if(old) old.remove();
    const bb=document.createElement('span'); bb.className='fdc-class'; bb.textContent='CLASS '+cls;
    stCls.insertBefore(bb, stCls.firstChild);
  }

  unitInputs.forEach(i=>i.addEventListener('change',update));
  allInputs.forEach(i=>i.addEventListener('input',update));
  selW.addEventListener('change',update);
  update();

  copyBtn.addEventListener('click',()=>{
    const v=readVals();
    const url=new URL(location.origin+'/?tool=freight-density-class-calculator');
    url.searchParams.set('unit',v.unit); url.searchParams.set('weightUnit',v.weightUnit);
    url.searchParams.set('L',v.L); url.searchParams.set('W',v.W); url.searchParams.set('H',v.H);
    url.searchParams.set('weight',v.weight); url.searchParams.set('qty',v.qty);
    const text=url.toString();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(fb); } else fb();
    function fb(){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); done();}catch(e){} document.body.removeChild(ta); }
  });

  try{
    const sp=new URLSearchParams(location.search);
    if(sp.get('unit')!==null){ for(const i of unitInputs) i.checked=(i.value===sp.get('unit')); }
    if(sp.get('weightUnit')!==null) selW.value=sp.get('weightUnit');
    const set=(id,val)=>{ if(val!==null){ const el=document.getElementById(id); if(el) el.value=val; } };
    set('fdc-L',sp.get('L')); set('fdc-W',sp.get('W')); set('fdc-H',sp.get('H'));
    set('fdc-WT',sp.get('weight')); set('fdc-Q',sp.get('qty'));
    update();
  }catch(e){}

  dlBtn.addEventListener('click',()=>{
    const v=readVals(); const denLb=densityLbsPerFt3(v); const cls=clsFromDensity(denLb);
    const Wd=560, Hd=320;
    const canvas=document.createElement('canvas'); canvas.width=Wd; canvas.height=Hd; const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,Wd,Hd);
    ctx.strokeStyle='#e5e7eb'; ctx.lineWidth=2; ctx.strokeRect(0,0,Wd,Hd);
    ctx.fillStyle='#111'; ctx.font='bold 20px sans-serif'; ctx.fillText('Freight Density & Class',20,36);
    ctx.font='14px sans-serif'; ctx.fillStyle='#6b7280'; ctx.fillText('LTL shipping estimate · density-based NMFC class',20,60);
    const lines=[ 'Dimensions: '+fmt(v.L)+' × '+fmt(v.W)+' × '+fmt(v.H)+' '+v.unit.toUpperCase(),
                  'Weight per piece: '+fmt(v.weight,2)+' '+v.weightUnit.toUpperCase(),
                  'Quantity: '+v.qty+' piece(s)',
                  'Density: '+(v.unit==='in'?fmt(denLb,2)+' lbs/ft³':fmt(densityKgPerM3(v),2)+' kg/m³'),
                  'Estimated freight class: Class '+cls ];
    lines.forEach((t,i)=>{ ctx.fillStyle='#111'; ctx.font='14px sans-serif'; ctx.fillText(t,20,100+i*24); });
    canvas.toBlob(blob=>{
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='freight-density-class.png'; a.click(); URL.revokeObjectURL(url);
    },'image/png');
  });
}
