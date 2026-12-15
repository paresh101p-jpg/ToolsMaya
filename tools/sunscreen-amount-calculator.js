// Tools Maya — Sunscreen Amount Calculator (Face & Body)
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const STORAGE_KEY = 'toolsmaya-sunscreen-amount';

const AREAS = [
  { id: 'face', label: 'Face only', ml: 0.8, note: 'About 2 finger lengths for face' },
  { id: 'face_neck', label: 'Face + neck', ml: 1.25, note: 'About 2–3 finger lengths' },
  { id: 'face_neck_ears', label: 'Face + neck + ears', ml: 1.5, note: 'Don’t forget ears and hairline' },
  { id: 'arms', label: 'Both arms', ml: 6, note: 'About 1 teaspoon per arm' },
  { id: 'legs', label: 'Both legs', ml: 12, note: 'About 2 teaspoons per leg' },
  { id: 'torso_front', label: 'Torso front', ml: 7, note: 'Chest and stomach' },
  { id: 'torso_back', label: 'Torso back', ml: 7, note: 'Back and shoulders' },
  { id: 'full_body', label: 'Full body (adult average)', ml: 30, note: 'About a shot glass (30 ml)' }
];

function loadPrefs(){ try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r);}catch(e){} return { selected:['face_neck','arms','legs','torso_front','torso_back'], bottleMl:200 }; }
function savePrefs(p){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }catch(e){} }
function fmt(n,d=1){ return isFinite(n)?Number(n.toFixed(d)).toLocaleString('en-US'):'—'; }

export function mount(container){
  if(!container) return;
  container.innerHTML='';
  const prefs=loadPrefs();
  const selected = new Set(Array.isArray(prefs.selected)?prefs.selected:['face_neck']);
  const root=document.createElement('div'); root.className='sun-tool';
  const style=document.createElement('style');
  style.textContent=
    '.sun-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}'+
    '.sun-tool *{box-sizing:border-box;}'+
    '.sun-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}'+
    '.sun-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}'+
    '.sun-title em{font-weight:400;font-size:.9rem;color:#6b7280;}'+
    '.sun-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px;}'+
    '.sun-check{display:flex;gap:10px;align-items:flex-start;border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px;background:#fff;}'+
    '.sun-check input{margin-top:3px;}'+
    '.sun-check .name{font-size:.92rem;font-weight:600;color:#111827;}'+
    '.sun-check .meta{font-size:.78rem;color:#6b7280;margin-top:2px;}'+
    '.sun-row{display:flex;gap:12px;flex-wrap:wrap;margin-top:14px;align-items:end;}'+
    '.sun-field{display:flex;flex-direction:column;gap:6px;min-width:180px;}'+
    '.sun-field label{font-size:.85rem;color:#374151;font-weight:600;}'+
    '.sun-field input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;}'+
    '.sun-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}'+
    '.sun-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 14px;font-size:.92rem;cursor:pointer;color:#111827;}'+
    '.sun-btn.primary{background:#ea580c;color:#fff;border-color:#ea580c;}'+
    '.sun-results{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;}'+
    '.sun-stat{background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:14px;min-width:0;}'+
    '.sun-stat .k{font-size:.75rem;color:#9a3412;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}'+
    '.sun-stat .v{font-size:1.2rem;font-weight:700;margin-top:6px;color:#111827;}'+
    '.sun-stat .s{font-size:.78rem;color:#6b7280;margin-top:4px;}'+
    '.sun-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}'+
    '.sun-list{margin-top:10px;font-size:.88rem;color:#374151;line-height:1.6;}'+
    '@media (max-width:760px){.sun-grid{grid-template-columns:1fr;}.sun-results{grid-template-columns:repeat(2,minmax(0,1fr));}.sun-card{padding:16px;}}';
  root.appendChild(style);

  const card=document.createElement('div'); card.className='sun-card';
  const title=document.createElement('h2'); title.className='sun-title';
  title.innerHTML='<span aria-hidden="true">☀️</span> Sunscreen Amount Calculator <em>— face & body</em>';
  card.appendChild(title);
  const intro=document.createElement('div'); intro.className='sun-note'; intro.style.marginTop='0'; intro.textContent='Select the areas you want to protect. The estimate uses the common 2 mg/cm² guideline (about 30 ml for a full adult body).';
  card.appendChild(intro);

  const grid=document.createElement('div'); grid.className='sun-grid';
  const checks=[];
  AREAS.forEach(a=>{
    const wrap=document.createElement('label'); wrap.className='sun-check';
    const cb=document.createElement('input'); cb.type='checkbox'; cb.checked=selected.has(a.id); cb.dataset.id=a.id;
    const txt=document.createElement('div');
    const name=document.createElement('div'); name.className='name'; name.textContent=a.label;
    const meta=document.createElement('div'); meta.className='meta'; meta.textContent=a.note+' (~'+fmt(a.ml,2)+' ml)';
    txt.appendChild(name); txt.appendChild(meta);
    wrap.appendChild(cb); wrap.appendChild(txt); grid.appendChild(wrap); checks.push(cb);
  });
  card.appendChild(grid);

  const row=document.createElement('div'); row.className='sun-row';
  const bottleField=document.createElement('div'); bottleField.className='sun-field';
  const bottleLab=document.createElement('label'); bottleLab.textContent='Bottle size (ml)';
  const bottleInp=document.createElement('input'); bottleInp.type='number'; bottleInp.min='1'; bottleInp.value=String(prefs.bottleMl||200);
  bottleField.appendChild(bottleLab); bottleField.appendChild(bottleInp); row.appendChild(bottleField);
  card.appendChild(row);

  const actions=document.createElement('div'); actions.className='sun-actions';
  const calcBtn=document.createElement('button'); calcBtn.className='sun-btn primary'; calcBtn.textContent='Calculate amount';
  const copyBtn=document.createElement('button'); copyBtn.className='sun-btn'; copyBtn.textContent='Copy result link';
  actions.appendChild(calcBtn); actions.appendChild(copyBtn); card.appendChild(actions);
  root.appendChild(card);

  const resCard=document.createElement('div'); resCard.className='sun-card';
  const rTitle=document.createElement('div'); rTitle.style.fontWeight='700'; rTitle.style.marginBottom='10px'; rTitle.textContent='Recommended amount';
  resCard.appendChild(rTitle);
  const stats=document.createElement('div'); stats.className='sun-results';
  function mkStat(k,v,s){ const box=document.createElement('div'); box.className='sun-stat'; const kk=document.createElement('div'); kk.className='k'; kk.textContent=k; const vv=document.createElement('div'); vv.className='v'; vv.textContent=v; const ss=document.createElement('div'); ss.className='s'; ss.textContent=s; box.appendChild(kk); box.appendChild(vv); box.appendChild(ss); stats.appendChild(box); return {vv,ss}; }
  const mlOut=mkStat('Amount (ml)','—','Per application');
  const tspOut=mkStat('Teaspoons','—','1 tsp ≈ 5 ml');
  const fingersOut=mkStat('Face finger lengths','—','Two-finger rule (face/neck)');
  const appsOut=mkStat('Applications per bottle','—','Based on bottle size');
  resCard.appendChild(stats);
  const list=document.createElement('div'); list.className='sun-list'; resCard.appendChild(list);
  const note=document.createElement('div'); note.className='sun-note'; note.textContent='General guidance only (2 mg/cm² rule). Reapply every 2 hours and after swimming/sweating. Use a broad-spectrum SPF 30+ and follow product/dermatologist advice.';
  resCard.appendChild(note);
  root.appendChild(resCard);
  container.appendChild(root);

  function calculate(){
    const sel=[]; checks.forEach(cb=>{ if(cb.checked) sel.push(cb.dataset.id); });
    const bottleMl=Math.max(1, parseFloat(bottleInp.value)||200); bottleInp.value=String(bottleMl);
    prefs.selected=sel; prefs.bottleMl=bottleMl; savePrefs(prefs);

    let total=0;
    sel.forEach(id=>{ const a=AREAS.find(x=>x.id===id); if(a) total+=a.ml; });
    if(total===0 && sel.length===0){ total=0; }
    mlOut.vv.textContent=fmt(total,2)+' ml';
    mlOut.ss.textContent=sel.length+' area'+(sel.length===1?'':'s')+' selected';
    tspOut.vv.textContent=fmt(total/5,2)+' tsp';
    tspOut.ss.textContent='1 teaspoon ≈ 5 ml';
    const faceMl = (sel.includes('face_neck')||sel.includes('face_neck_ears')||sel.includes('face')) ? (sel.includes('face_neck_ears')?1.5:(sel.includes('face_neck')?1.25:0.8)) : 0;
    fingersOut.vv.textContent = faceMl>0 ? fmt(faceMl/0.5,1)+' fingers' : '—';
    fingersOut.ss.textContent = faceMl>0 ? 'Approx. for face area selected' : 'Select a face area';
    appsOut.vv.textContent = total>0 ? fmt(bottleMl/total,1) : '—';
    appsOut.ss.textContent = total>0 ? 'Per '+bottleMl+' ml bottle' : 'Select at least one area';

    list.textContent = sel.length ? ('Selected: ' + sel.map(id=>{ const a=AREAS.find(x=>x.id===id); return a? a.label+' ('+fmt(a.ml,2)+' ml)':id; }).join(', ') + '.') : 'Select one or more areas to see the estimate.';
  }

  function copyLink(){
    const url=new URL(location.href);
    url.searchParams.set('tool','sunscreen-amount-calculator');
    const sel=[]; checks.forEach(cb=>{ if(cb.checked) sel.push(cb.dataset.id); });
    url.searchParams.set('areas', sel.join(','));
    url.searchParams.set('bottle', bottleInp.value);
    const text=url.toString();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(()=>fallback(text,done)); } else fallback(text,done);
  }
  function fallback(text,done){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){} document.body.removeChild(ta); }

  calcBtn.addEventListener('click', calculate);
  copyBtn.addEventListener('click', copyLink);
  checks.forEach(cb=>cb.addEventListener('change', calculate));
  bottleInp.addEventListener('change', calculate);

  try{
    const sp=new URLSearchParams(location.search);
    const areas=sp.get('areas');
    if(areas){ const set=new Set(areas.split(',').map(s=>s.trim()).filter(Boolean)); checks.forEach(cb=>{ cb.checked=set.has(cb.dataset.id); }); }
    if(sp.get('bottle')) bottleInp.value=sp.get('bottle');
  }catch(e){}
  calculate();
}
