// Tools Maya — Package Dimensional Weight Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Calculates volumetric/dimensional weight for shipping and compares with actual weight.

const STORAGE_KEY = 'toolsmaya-pkg-dim-weight';

const CARRIERS = [
  { key: 'dhl', label: 'DHL Express', divisorIn: 139, divisorCm: 5000, note: '139 in³/lb or 5000 cm³/kg' },
  { key: 'fedex', label: 'FedEx', divisorIn: 139, divisorCm: 6000, note: '139 in³/lb or 6000 cm³/kg' },
  { key: 'ups', label: 'UPS', divisorIn: 139, divisorCm: 5000, note: '139 in³/lb or 5000 cm³/kg' },
  { key: 'usps', label: 'USPS (cubic)', divisorIn: 1728, divisorCm: 0, note: '1728 in³/lb (cubic pricing)' },
  { key: 'custom', label: 'Custom divisor', divisorIn: 139, divisorCm: 5000, note: 'Your own divisor' }
];

function loadPrefs(){
  try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r); }catch(e){}
  return { unit: 'cm', carrier: 'dhl', customDivisor: 5000, actualW: 0, actualWUnit: 'kg', L: 30, W: 20, H: 15 };
}
function savePrefs(p){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }catch(e){} }
function clamp(v,a,b){ return Math.min(b, Math.max(a, v)); }
function fmt(n,d=2){ return isFinite(n)?Number(n.toFixed(d)).toLocaleString('en-US'):'—'; }

export function mount(container){
  if(!container) return;
  container.innerHTML='';
  const prefs=loadPrefs();
  const root=document.createElement('div'); root.className='pdw-tool';

  const style=document.createElement('style');
  style.textContent=
    '.pdw-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}' +
    '.pdw-tool *{box-sizing:border-box;}' +
    '.pdw-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}' +
    '.pdw-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}' +
    '.pdw-title em{font-weight:400;font-size:.9rem;color:#6b7280;}' +
    '.pdw-field{display:flex;flex-direction:column;gap:6px;min-width:0;}' +
    '.pdw-field label{font-size:.85rem;color:#374151;font-weight:600;}' +
    '.pdw-row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;}' +
    '.pdw-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.pdw-input[type=number]{width:120px;}' +
    '.pdw-select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.pdw-chip{display:inline-flex;align-items:center;gap:8px;border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:6px 12px;font-size:.9rem;cursor:pointer;}' +
    '.pdw-chip input{appearance:none;width:16px;height:16px;border:1px solid #d1d5db;border-radius:4px;cursor:pointer;}' +
    '.pdw-chip input:checked{border-color:#2563eb;background:#2563eb;}' +
    '.pdw-chip input:checked::after{content:"✓";color:#fff;font-size:10px;position:absolute;}' +
    '.pdw-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}' +
    '.pdw-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 16px;font-size:.92rem;cursor:pointer;color:#111827;}' +
    '.pdw-btn.primary{background:#2563eb;color:#fff;border-color:#2563eb;}' +
    '.pdw-btn:disabled{opacity:.6;cursor:not-allowed;}' +
    '.pdw-result{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:10px;}' +
    '.pdw-stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;min-width:0;}' +
    '.pdw-stat .k{font-size:.72rem;color:#64748b;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}' +
    '.pdw-stat .v{font-size:1.05rem;font-weight:700;margin-top:4px;color:#111827;}' +
    '.pdw-stat .s{font-size:.78rem;color:#64748b;margin-top:2px;}' +
    '.pdw-badge{display:inline-flex;align-items:center;gap:6px;border-radius:6px;padding:2px 8px;font-size:.75rem;font-weight:700;}' +
    '.pdw-badge.chargeable{background:#dcfce7;color:#166534;}' +
    '.pdw-badge.actual{background:#dbeafe;color:#1e40af;}' +
    '.pdw-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}' +
    '.pdw-divisor-note{font-size:.8rem;color:#6b7280;margin-top:6px;}' +
    '@media (max-width:640px){.pdw-card{padding:16px;}.pdw-actions{flex-direction:column;}.pdw-result{grid-template-columns:1fr;}}';
  root.appendChild(style);

  // Card 1: inputs
  const inCard=document.createElement('div'); inCard.className='pdw-card';
  const inTitle=document.createElement('h2'); inTitle.className='pdw-title';
  inTitle.innerHTML='<span aria-hidden="true">📦</span> Package Dimensional Weight Calculator <em>— free, private, offline</em>';
  inCard.appendChild(inTitle);
  const inNote=document.createElement('div'); inNote.className='pdw-note';
  inNote.textContent='Enter parcel dimensions and actual weight to get the dimensional (volumetric) weight and the chargeable weight — the higher of the two, which carriers use for billing.';
  inCard.appendChild(inNote);

  const unitWrap=document.createElement('div'); unitWrap.className='pdw-field';
  const unitLab=document.createElement('label'); unitLab.textContent='Unit';
  unitWrap.appendChild(unitLab);
  const unitBox=document.createElement('div'); unitBox.style.display='flex'; unitBox.style.gap='8px'; unitBox.style.flexWrap='wrap';
  const unitInputs=[];
  [{key:'cm',label:'Centimetres (cm)'},{key:'in',label:'Inches (in)'}].forEach((u,i)=>{
    const chip=document.createElement('label'); chip.className='pdw-chip';
    const inp=document.createElement('input'); inp.type='radio'; inp.name='pdw-unit'; inp.value=u.key; if(u.key===prefs.unit) inp.checked=true;
    const span=document.createElement('span'); span.textContent=u.label;
    chip.appendChild(inp); chip.appendChild(span); unitBox.appendChild(chip); unitInputs.push(inp);
  });
  unitWrap.appendChild(unitBox);
  inCard.appendChild(unitWrap);

  const row1=document.createElement('div'); row1.className='pdw-row';
  const mkField=(label,id,val,min,step)=>{ const w=document.createElement('div'); w.className='pdw-field'; const l=document.createElement('label'); l.textContent=label; w.appendChild(l); const i=document.createElement('input'); i.type='number'; i.id=id; i.min=min; i.step=step||'0.01'; i.value=String(val); i.className='pdw-input'; w.appendChild(i); return {w,input:i}; };
  const fL=mkField('Length','pdw-L',prefs.L,0);
  const fW=mkField('Width','pdw-W',prefs.W,0);
  const fH=mkField('Height','pdw-H',prefs.H,0);
  row1.appendChild(fL.w); row1.appendChild(fW.w); row1.appendChild(fH.w);
  inCard.appendChild(row1);

  const row2=document.createElement('div'); row2.className='pdw-row';
  const fAW=mkField('Actual weight','pdw-AW',prefs.actualW,0);
  const fAWU=document.createElement('div'); fAWU.className='pdw-field'; const fAWUL=document.createElement('label'); fAWUL.textContent='Weight unit'; fAWU.appendChild(fAWUL); const sel=document.createElement('select'); sel.id='pdw-AWU'; sel.className='pdw-select'; [['kg','kg'],['lb','lb']].forEach(([v,l])=>{ const o=document.createElement('option'); o.value=v; o.textContent=l; if(v===prefs.actualWUnit) o.selected=true; sel.appendChild(o); }); fAWU.appendChild(sel);
  row2.appendChild(fAW.w); row2.appendChild(fAWU);
  inCard.appendChild(row2);

  const carrierWrap=document.createElement('div'); carrierWrap.className='pdw-field'; const cLab=document.createElement('label'); cLab.textContent='Courier / divisor'; carrierWrap.appendChild(cLab);
  const carrierSel=document.createElement('select'); carrierSel.id='pdw-carrier'; carrierSel.className='pdw-select';
  CARRIERS.forEach(c=>{ const o=document.createElement('option'); o.value=c.key; o.textContent=c.label; if(c.key===prefs.carrier) o.selected=true; carrierSel.appendChild(o); });
  carrierWrap.appendChild(carrierSel);
  inCard.appendChild(carrierWrap);

  const customWrap=document.createElement('div'); customWrap.className='pdw-field'; customWrap.style.display='none'; customWrap.id='pdw-custom-wrap';
  const cLab2=document.createElement('label'); cLab2.textContent='Custom divisor'; customWrap.appendChild(cLab2);
  const cInp=document.createElement('input'); cInp.type='number'; cInp.id='pdw-custom-divisor'; cInp.min='1'; cInp.step='1'; cInp.value=String(prefs.customDivisor); cInp.className='pdw-input'; customWrap.appendChild(cInp);
  inCard.appendChild(customWrap);

  const actions=document.createElement('div'); actions.className='pdw-actions';
  const copyBtn=document.createElement('button'); copyBtn.className='pdw-btn'; copyBtn.textContent='Copy result link';
  const dlBtn=document.createElement('button'); dlBtn.className='pdw-btn primary'; dlBtn.textContent='Download label (PNG)';
  actions.appendChild(copyBtn); actions.appendChild(dlBtn);
  inCard.appendChild(actions);
  root.appendChild(inCard);

  // Card 2: results
  const resCard=document.createElement('div'); resCard.className='pdw-card';
  const resTitle=document.createElement('div'); resTitle.style.fontWeight='700'; resTitle.style.marginBottom='10px'; resTitle.textContent='Results';
  resCard.appendChild(resTitle);
  const results=document.createElement('div'); results.className='pdw-result';
  const mkStat=(k,v,s)=>{ const box=document.createElement('div'); box.className='pdw-stat'; const kk=document.createElement('div'); kk.className='k'; kk.textContent=k; const vv=document.createElement('div'); vv.className='v'; vv.textContent=v; const ss=document.createElement('div'); ss.className='s'; ss.textContent=s; box.appendChild(kk); box.appendChild(vv); box.appendChild(ss); return box; };
  const stDim=mkStat('Dimensional weight','—','Volumetric weight from dimensions');
  const stCharge=mkStat('Chargeable weight','—','Higher of dimensional vs actual');
  const stVol=mkStat('Package volume','—','L × W × H');
  results.appendChild(stDim); results.appendChild(stCharge); results.appendChild(stVol);
  resCard.appendChild(results);
  root.appendChild(resCard);

  const note=document.createElement('div'); note.className='pdw-note';
  note.textContent='Dimensional weight = (L × W × H) ÷ carrier divisor. Chargeable weight is the greater of dimensional weight and actual weight. Check your carrier’s current divisor — rates and rules change.';
  root.appendChild(note);
  container.appendChild(root);

  // State
  const allInputs=[fL.input,fW.input,fH.input,fAW.input];

  function getUnit(){ for(const i of unitInputs) if(i.checked) return i.value; return 'cm'; }
  function getCarrier(){ return carrierSel.value; }
  function readVals(){
    return {
      unit:getUnit(),
      carrier:getCarrier(),
      customDivisor:parseFloat(cInp.value)||5000,
      L:parseFloat(fL.input.value)||0,
      W:parseFloat(fW.input.value)||0,
      H:parseFloat(fH.input.value)||0,
      actualW:parseFloat(fAW.input.value)||0,
      actualWUnit:sel.value
    };
  }

  function getDivisor(v){
    if(v.carrier==='custom') return v.customDivisor;
    const c=CARRIERS.find(x=>x.key===v.carrier);
    return v.unit==='cm'?c.divisorCm:c.divisorIn;
  }

  function update(){
    const v=readVals();
    prefs.unit=v.unit; prefs.carrier=v.carrier; prefs.customDivisor=v.customDivisor;
    prefs.L=v.L; prefs.W=v.W; prefs.H=v.H; prefs.actualW=v.actualW; prefs.actualWUnit=v.actualWUnit; savePrefs(prefs);

    customWrap.style.display=(v.carrier==='custom')?'block':'none';

    const div=getDivisor(v);
    const vol=v.L*v.W*v.H;
    const dimW=vol/div;
    const charge=Math.max(dimW, v.actualW);
    const heavier=charge===v.actualW && v.actualW>0?'actual':'dimensional';

    const wUnit=v.actualWUnit;
    const conv=wUnit==='kg'?2.20462:0.453592; // kg<->lb
    const actualInWUnit=v.actualW;
    const dimInWUnit=v.unit==='cm'?(wUnit==='kg'?dimW:dimW*conv):(wUnit==='lb'?dimW:dimW/conv);
    const chargeInWUnit=Math.max(dimInWUnit, actualInWUnit);

    stDim.querySelector('.v').textContent=fmt(dimInWUnit,2)+' '+wUnit;
    stDim.querySelector('.s').textContent='(L × W × H) ÷ '+fmt(div,0);
    stCharge.querySelector('.v').textContent=fmt(chargeInWUnit,2)+' '+wUnit+' <span class="pdw-badge '+heavier+'">'+(heavier==='actual'?'Actual weight':'Dimensional weight')+' is chargeable</span>';
    stCharge.querySelector('.s').textContent='Carrier bills on the higher weight';
    stVol.querySelector('.v').textContent=fmt(vol,0)+' '+(v.unit==='cm'?'cm³':'in³');
    stVol.querySelector('.s').textContent='Package volume';
  }

  unitInputs.forEach(i=>i.addEventListener('change',update));
  allInputs.forEach(i=>i.addEventListener('input',update));
  carrierSel.addEventListener('change',update);
  cInp.addEventListener('input',update);
  sel.addEventListener('change',update);
  update();

  copyBtn.addEventListener('click',()=>{
    const v=readVals();
    const url=new URL(location.origin+'/?tool=package-dimensional-weight-calculator');
    url.searchParams.set('unit',v.unit); url.searchParams.set('carrier',v.carrier); url.searchParams.set('customDivisor',v.customDivisor);
    url.searchParams.set('L',v.L); url.searchParams.set('W',v.W); url.searchParams.set('H',v.H);
    url.searchParams.set('actualW',v.actualW); url.searchParams.set('actualWUnit',v.actualWUnit);
    const text=url.toString();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(fb); } else fb();
    function fb(){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); done();}catch(e){} document.body.removeChild(ta); }
  });

  try{
    const sp=new URLSearchParams(location.search);
    const set=(id,val)=>{ if(val!==null){ const el=document.getElementById(id); if(el) el.value=val; } };
    if(sp.get('unit')!==null){ for(const i of unitInputs) i.checked=(i.value===sp.get('unit')); }
    if(sp.get('carrier')!==null) carrierSel.value=sp.get('carrier');
    if(sp.get('customDivisor')!==null) cInp.value=sp.get('customDivisor');
    set('pdw-L',sp.get('L')); set('pdw-W',sp.get('W')); set('pdw-H',sp.get('H'));
    set('pdw-AW',sp.get('actualW')); if(sp.get('actualWUnit')!==null) sel.value=sp.get('actualWUnit');
    update();
  }catch(e){}

  dlBtn.addEventListener('click',()=>{
    const v=readVals(); const div=getDivisor(v); const vol=v.L*v.W*v.H; const dimW=vol/div; const charge=Math.max(dimW,v.actualW);
    const conv=v.actualWUnit==='kg'?2.20462:0.453592;
    const dimInWUnit=v.unit==='cm'?(v.actualWUnit==='kg'?dimW:dimW*conv):(v.actualWUnit==='lb'?dimW:dimW/conv);
    const Wd=560, Hd=320;
    const canvas=document.createElement('canvas'); canvas.width=Wd; canvas.height=Hd; const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,Wd,Hd);
    ctx.strokeStyle='#e5e7eb'; ctx.lineWidth=2; ctx.strokeRect(0,0,Wd,Hd);
    ctx.fillStyle='#111'; ctx.font='bold 20px sans-serif'; ctx.fillText('Package Dimensional Weight',20,36);
    ctx.font='14px sans-serif'; ctx.fillStyle='#6b7280'; ctx.fillText('Carrier: '+(CARRIERS.find(c=>c.key===v.carrier)||{label:'Custom'}).label+'  ·  Divisor: '+fmt(div,0),20,60);
    const lines=[ 'Dimensions: '+fmt(v.L)+' × '+fmt(v.W)+' × '+fmt(v.H)+' '+v.unit.toUpperCase(),
                  'Volume: '+fmt(vol,0)+' '+(v.unit==='cm'?'cm³':'in³'),
                  'Dimensional weight: '+fmt(dimInWUnit,2)+' '+v.actualWUnit,
                  'Actual weight: '+fmt(v.actualW,2)+' '+v.actualWUnit,
                  'Chargeable weight: '+fmt(charge===v.actualW && v.actualW>0 ? v.actualW : dimW,2)+' '+v.actualWUnit ];
    lines.forEach((t,i)=>{ ctx.fillStyle='#111'; ctx.font='14px sans-serif'; ctx.fillText(t,20,100+i*24); });
    canvas.toBlob(blob=>{
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='package-dimensional-weight.png'; a.click(); URL.revokeObjectURL(url);
    },'image/png');
  });
}
