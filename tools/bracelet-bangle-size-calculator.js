// Tools Maya — Bracelet & Bangle Size Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const STORAGE_KEY = 'toolsmaya-bracelet-bangle-size';

function loadPrefs(){ try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r);}catch(e){} return { wrist:15.5, unit:'cm', fit:'comfort', type:'bracelet' }; }
function savePrefs(p){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }catch(e){} }
function cmToIn(cm){ return cm/2.54; }
function inToCm(inch){ return inch*2.54; }
function fmt(n,d=2){ return isFinite(n)?Number(n.toFixed(d)).toLocaleString('en-US'):'—'; }

function braceletSize(cm){
  // common US bracelet sizes by inch length
  const inch = cmToIn(cm);
  const table = [
    {label:'XS', inch:6.5},{label:'S', inch:7},{label:'M', inch:7.5},{label:'L', inch:8},{label:'XL', inch:8.5},{label:'XXL', inch:9}
  ];
  let best=table[0], bd=Infinity;
  table.forEach(t=>{ const d=Math.abs(t.inch-inch); if(d<bd){bd=d; best=t;} });
  return best.label;
}
function bangleSize(diameterCm){
  // common bangle sizes (India/intl mix approximation)
  const table = [
    {size:'2-2', diaIn:2.125},{size:'2-4', diaIn:2.25},{size:'2-6', diaIn:2.375},{size:'2-8', diaIn:2.5},{size:'2-10', diaIn:2.625},{size:'2-12', diaIn:2.75},{size:'2-14', diaIn:2.875},{size:'3-0', diaIn:3.0}
  ];
  const diaIn=cmToIn(diameterCm);
  let best=table[0], bd=Infinity;
  table.forEach(t=>{ const d=Math.abs(t.diaIn-diaIn); if(d<bd){bd=d; best=t;} });
  return best.size;
}

export function mount(container){
  if(!container) return;
  container.innerHTML='';
  const prefs=loadPrefs();
  const root=document.createElement('div'); root.className='bb-tool';
  const style=document.createElement('style');
  style.textContent=
    '.bb-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:820px;margin:0 auto;padding:16px;color:#111827;}'+
    '.bb-tool *{box-sizing:border-box;}'+
    '.bb-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}'+
    '.bb-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}'+
    '.bb-title em{font-weight:400;font-size:.9rem;color:#6b7280;}'+
    '.bb-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:14px;}'+
    '.bb-field{display:flex;flex-direction:column;gap:6px;min-width:0;}'+
    '.bb-field label{font-size:.85rem;color:#374151;font-weight:600;}'+
    '.bb-field input,.bb-field select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;}'+
    '.bb-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}'+
    '.bb-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 14px;font-size:.92rem;cursor:pointer;color:#111827;}'+
    '.bb-btn.primary{background:#a16207;color:#fff;border-color:#a16207;}'+
    '.bb-results{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;}'+
    '.bb-stat{background:#fefce8;border:1px solid #fde68a;border-radius:12px;padding:14px;min-width:0;}'+
    '.bb-stat .k{font-size:.75rem;color:#854d0e;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}'+
    '.bb-stat .v{font-size:1.15rem;font-weight:700;margin-top:6px;color:#111827;word-break:break-word;}'+
    '.bb-stat .s{font-size:.78rem;color:#6b7280;margin-top:4px;}'+
    '.bb-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}'+
    '.bb-table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:10px;}'+
    '.bb-table{width:100%;border-collapse:collapse;min-width:420px;font-size:.9rem;}'+
    '.bb-table th,.bb-table td{padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:left;}'+
    '.bb-table th{font-size:.75rem;color:#6b7280;text-transform:uppercase;letter-spacing:.04em;}'+
    '@media (max-width:640px){.bb-grid,.bb-results{grid-template-columns:1fr;}.bb-card{padding:16px;}}';
  root.appendChild(style);

  const card=document.createElement('div'); card.className='bb-card';
  const title=document.createElement('h2'); title.className='bb-title';
  title.innerHTML='<span aria-hidden="true">💍</span> Bracelet & Bangle Size Calculator <em>— free, private, offline</em>';
  card.appendChild(title);

  const grid=document.createElement('div'); grid.className='bb-grid';
  function mk(label, el){ const w=document.createElement('div'); w.className='bb-field'; const l=document.createElement('label'); l.textContent=label; w.appendChild(l); w.appendChild(el); return w; }
  const wristInp=document.createElement('input'); wristInp.type='number'; wristInp.min='10'; wristInp.step='0.1'; wristInp.value=String(prefs.wrist);
  const unitSel=document.createElement('select'); [['cm','Centimeters (cm)'],['in','Inches (in)']].forEach(([v,t])=>{ const o=document.createElement('option'); o.value=v; o.textContent=t; if(v===prefs.unit) o.selected=true; unitSel.appendChild(o); });
  const fitSel=document.createElement('select'); [['snug','Snug (+1 cm / 0.4 in)'],['comfort','Comfort (+2 cm / 0.8 in)'],['loose','Loose (+3 cm / 1.2 in)']].forEach(([v,t])=>{ const o=document.createElement('option'); o.value=v; o.textContent=t; if(v===prefs.fit) o.selected=true; fitSel.appendChild(o); });
  const typeSel=document.createElement('select'); [['bracelet','Bracelet (chain/strap)'],['bangle','Bangle (rigid)']].forEach(([v,t])=>{ const o=document.createElement('option'); o.value=v; o.textContent=t; if(v===prefs.type) o.selected=true; typeSel.appendChild(o); });
  grid.appendChild(mk('Wrist measurement', wristInp));
  grid.appendChild(mk('Unit', unitSel));
  grid.appendChild(mk('Fit', fitSel));
  grid.appendChild(mk('Jewelry type', typeSel));
  card.appendChild(grid);

  const actions=document.createElement('div'); actions.className='bb-actions';
  const calcBtn=document.createElement('button'); calcBtn.className='bb-btn primary'; calcBtn.textContent='Calculate size';
  const copyBtn=document.createElement('button'); copyBtn.className='bb-btn'; copyBtn.textContent='Copy result link';
  actions.appendChild(calcBtn); actions.appendChild(copyBtn); card.appendChild(actions);
  const note=document.createElement('div'); note.className='bb-note'; note.textContent='Measure around the wrist bone with a soft tape. For bangles, measure the widest part of your hand when thumb touches pinky. Sizes vary by brand.';
  card.appendChild(note);
  root.appendChild(card);

  const resCard=document.createElement('div'); resCard.className='bb-card';
  const rTitle=document.createElement('div'); rTitle.style.fontWeight='700'; rTitle.style.marginBottom='10px'; rTitle.textContent='Recommended size';
  resCard.appendChild(rTitle);
  const stats=document.createElement('div'); stats.className='bb-results';
  function mkStat(k,v,s){ const box=document.createElement('div'); box.className='bb-stat'; const kk=document.createElement('div'); kk.className='k'; kk.textContent=k; const vv=document.createElement('div'); vv.className='v'; vv.textContent=v; const ss=document.createElement('div'); ss.className='s'; ss.textContent=s; box.appendChild(kk); box.appendChild(vv); box.appendChild(ss); stats.appendChild(box); return {vv,ss}; }
  const sizeOut=mkStat('Recommended size','—','Best match');
  const lenOut=mkStat('Bracelet length / circumference','—','Including fit allowance');
  const diaOut=mkStat('Bangle diameter','—','Inner diameter estimate');
  const wristOut=mkStat('Your wrist','—','As entered');
  resCard.appendChild(stats); root.appendChild(resCard);

  const tableCard=document.createElement('div'); tableCard.className='bb-card';
  const tTitle=document.createElement('div'); tTitle.style.fontWeight='700'; tTitle.textContent='Quick size reference';
  tableCard.appendChild(tTitle);
  const tWrap=document.createElement('div'); tWrap.className='bb-table-wrap';
  const table=document.createElement('table'); table.className='bb-table';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['Wrist (cm)','Wrist (in)','Bracelet size','Bangle size (approx)'].forEach(h=>{ const th=document.createElement('th'); th.textContent=h; hr.appendChild(th); });
  thead.appendChild(hr); table.appendChild(thead); const tbody=document.createElement('tbody'); table.appendChild(tbody); tWrap.appendChild(table); tableCard.appendChild(tWrap);
  root.appendChild(tableCard);
  container.appendChild(root);

  function renderTable(){
    while(tbody.firstChild) tbody.removeChild(tbody.firstChild);
    [14,15,16,17,18,19,20].forEach(cm=>{
      const tr=document.createElement('tr');
      const braceletCm = cm + 2;
      const bangleDia = cm / Math.PI + 1.5; // rough: hand circumference larger than wrist
      [fmt(cm,1), fmt(cmToIn(cm),2), braceletSize(braceletCm), bangleSize(bangleDia)].forEach(v=>{ const td=document.createElement('td'); td.textContent=v; tr.appendChild(td); });
      tbody.appendChild(tr);
    });
  }

  function calculate(){
    const raw=parseFloat(wristInp.value);
    const unit=unitSel.value;
    const fit=fitSel.value;
    const type=typeSel.value;
    prefs.wrist=wristInp.value; prefs.unit=unit; prefs.fit=fit; prefs.type=type; savePrefs(prefs);
    if(!isFinite(raw) || raw<=0){ return; }
    const wristCm = unit==='in' ? inToCm(raw) : raw;
    const wristIn = cmToIn(wristCm);
    const allowanceCm = fit==='snug'?1: fit==='loose'?3:2;
    const braceletCm = wristCm + allowanceCm;
    const braceletIn = cmToIn(braceletCm);
    const bangleDiaCm = (wristCm + 2.5) / Math.PI + 0.8; // rough estimate for hand pass-through
    const bangleDiaIn = cmToIn(bangleDiaCm);

    wristOut.vv.textContent = fmt(wristCm,1)+' cm ('+fmt(wristIn,2)+' in)';
    wristOut.ss.textContent = 'Measured wrist';
    lenOut.vv.textContent = fmt(braceletCm,1)+' cm ('+fmt(braceletIn,2)+' in)';
    lenOut.ss.textContent = 'Fit: '+fit+' (+'+allowanceCm+' cm)';
    diaOut.vv.textContent = fmt(bangleDiaCm,2)+' cm ('+fmt(bangleDiaIn,2)+' in)';
    diaOut.ss.textContent = 'Estimated inner diameter';
    sizeOut.vv.textContent = type==='bangle' ? ('Bangle '+bangleSize(bangleDiaCm)) : ('Bracelet '+braceletSize(braceletCm));
    sizeOut.ss.textContent = type==='bangle' ? 'Approximate bangle size' : 'Approximate bracelet size';
    renderTable();
  }

  function copyLink(){
    const url=new URL(location.href);
    url.searchParams.set('tool','bracelet-bangle-size-calculator');
    url.searchParams.set('wrist', wristInp.value);
    url.searchParams.set('unit', unitSel.value);
    url.searchParams.set('fit', fitSel.value);
    url.searchParams.set('type', typeSel.value);
    const text=url.toString();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(()=>fallback(text,done)); } else fallback(text,done);
  }
  function fallback(text,done){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){} document.body.removeChild(ta); }

  calcBtn.addEventListener('click', calculate);
  copyBtn.addEventListener('click', copyLink);
  [wristInp,unitSel,fitSel,typeSel].forEach(el=>el.addEventListener('change', calculate));
  try{ const sp=new URLSearchParams(location.search); if(sp.get('wrist')) wristInp.value=sp.get('wrist'); if(sp.get('unit')) unitSel.value=sp.get('unit'); if(sp.get('fit')) fitSel.value=sp.get('fit'); if(sp.get('type')) typeSel.value=sp.get('type'); }catch(e){}
  renderTable();
  calculate();
}
