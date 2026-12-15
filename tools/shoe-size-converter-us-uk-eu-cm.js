// Tools Maya — Shoe Size Converter (US, UK, EU, CM)
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const STORAGE_KEY = 'toolsmaya-shoe-size-converter';

// [US, UK, EU, CM] approximate common conversions
const DATA = {
  women: [
    [4,2,35,21.0],[4.5,2.5,35.5,21.5],[5,3,36,22.0],[5.5,3.5,36.5,22.5],[6,4,37,23.0],[6.5,4.5,37.5,23.5],[7,5,38,24.0],[7.5,5.5,38.5,24.5],[8,6,39,25.0],[8.5,6.5,39.5,25.5],[9,7,40,26.0],[9.5,7.5,41,26.5],[10,8,42,27.0],[10.5,8.5,42.5,27.5],[11,9,43,28.0],[12,10,44,28.5]
  ],
  men: [
    [6,5.5,39,24.0],[6.5,6,39.5,24.5],[7,6.5,40,25.0],[7.5,7,40.5,25.5],[8,7.5,41,26.0],[8.5,8,42,26.5],[9,8.5,42.5,27.0],[9.5,9,43,27.5],[10,9.5,44,28.0],[10.5,10,44.5,28.5],[11,10.5,45,29.0],[11.5,11,45.5,29.5],[12,11.5,46,30.0],[13,12.5,47,31.0],[14,13.5,48,32.0]
  ],
  kids: [
    [10,9,27,16.5,'Kids'],[11,10,28,17.1,'Kids'],[12,11,30,18.1,'Kids'],[13,12,31,19.1,'Kids'],[1,13,32,20.0,'Youth'],[2,1,33,21.0,'Youth'],[3,2,34,21.6,'Youth'],[4,3,36,22.5,'Youth'],[5,4,37,23.5,'Youth'],[6,5,38,24.1,'Youth'],[7,6,39,24.8,'Youth']
  ]
};

function loadPrefs(){ try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r);}catch(e){} return {group:'women', system:'US', value:'8'}; }
function savePrefs(p){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }catch(e){} }
function n(v){ const x=parseFloat(v); return isFinite(x)?x:NaN; }
function fmt(v){ if(!isFinite(v)) return '—'; return Number.isInteger(v)?String(v):String(Number(v.toFixed(1))); }

export function mount(container){
  if(!container) return;
  container.innerHTML='';
  const prefs=loadPrefs();
  const root=document.createElement('div'); root.className='shoe-tool';
  const style=document.createElement('style');
  style.textContent=
    '.shoe-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}'+
    '.shoe-tool *{box-sizing:border-box;}'+
    '.shoe-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}'+
    '.shoe-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}'+
    '.shoe-title em{font-weight:400;font-size:.9rem;color:#6b7280;}'+
    '.shoe-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px;}'+
    '.shoe-field{display:flex;flex-direction:column;gap:6px;min-width:0;}'+
    '.shoe-field label{font-size:.85rem;color:#374151;font-weight:600;}'+
    '.shoe-field input,.shoe-field select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;}'+
    '.shoe-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}'+
    '.shoe-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 14px;font-size:.92rem;cursor:pointer;color:#111827;}'+
    '.shoe-btn.primary{background:#0f766e;color:#fff;border-color:#0f766e;}'+
    '.shoe-results{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;}'+
    '.shoe-stat{background:#f0fdfa;border:1px solid #99f6e4;border-radius:12px;padding:14px;min-width:0;}'+
    '.shoe-stat .k{font-size:.75rem;color:#115e59;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}'+
    '.shoe-stat .v{font-size:1.2rem;font-weight:700;margin-top:6px;color:#111827;}'+
    '.shoe-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}'+
    '.shoe-table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:10px;}'+
    '.shoe-table{width:100%;border-collapse:collapse;min-width:520px;font-size:.9rem;}'+
    '.shoe-table th,.shoe-table td{padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:left;white-space:nowrap;}'+
    '.shoe-table th{font-size:.75rem;color:#6b7280;text-transform:uppercase;letter-spacing:.04em;}'+
    '.shoe-row-active{background:#f0fdfa;font-weight:700;}'+
    '@media (max-width:760px){.shoe-grid{grid-template-columns:1fr;}.shoe-results{grid-template-columns:repeat(2,minmax(0,1fr));}.shoe-card{padding:16px;}}';
  root.appendChild(style);

  const card=document.createElement('div'); card.className='shoe-card';
  const title=document.createElement('h2'); title.className='shoe-title';
  title.innerHTML='<span aria-hidden="true">👟</span> Shoe Size Converter <em>— US, UK, EU & CM</em>';
  card.appendChild(title);

  const grid=document.createElement('div'); grid.className='shoe-grid';
  function mk(label, el){ const w=document.createElement('div'); w.className='shoe-field'; const l=document.createElement('label'); l.textContent=label; w.appendChild(l); w.appendChild(el); return w; }
  const groupSel=document.createElement('select');
  [['women',"Women's"],['men',"Men's"],['kids',"Kids / Youth"]].forEach(([v,t])=>{ const o=document.createElement('option'); o.value=v; o.textContent=t; if(v===prefs.group) o.selected=true; groupSel.appendChild(o); });
  const sysSel=document.createElement('select');
  [['US','US'],['UK','UK'],['EU','EU'],['CM','CM (foot length)']].forEach(([v,t])=>{ const o=document.createElement('option'); o.value=v; o.textContent=t; if(v===prefs.system) o.selected=true; sysSel.appendChild(o); });
  const valInp=document.createElement('input'); valInp.type='number'; valInp.step='0.5'; valInp.value=String(prefs.value ?? '8');
  grid.appendChild(mk('Category', groupSel));
  grid.appendChild(mk('I know my size in', sysSel));
  grid.appendChild(mk('Size value', valInp));
  card.appendChild(grid);

  const actions=document.createElement('div'); actions.className='shoe-actions';
  const calcBtn=document.createElement('button'); calcBtn.className='shoe-btn primary'; calcBtn.textContent='Convert size';
  const copyBtn=document.createElement('button'); copyBtn.className='shoe-btn'; copyBtn.textContent='Copy result link';
  actions.appendChild(calcBtn); actions.appendChild(copyBtn); card.appendChild(actions);
  const note=document.createElement('div'); note.className='shoe-note'; note.textContent='Sizes vary by brand and style. Use this as a general guide and check the brand chart when possible.';
  card.appendChild(note);
  root.appendChild(card);

  const resCard=document.createElement('div'); resCard.className='shoe-card';
  const rTitle=document.createElement('div'); rTitle.style.fontWeight='700'; rTitle.style.marginBottom='10px'; rTitle.textContent='Converted size';
  resCard.appendChild(rTitle);
  const stats=document.createElement('div'); stats.className='shoe-results';
  function mkStat(k){ const box=document.createElement('div'); box.className='shoe-stat'; const kk=document.createElement('div'); kk.className='k'; kk.textContent=k; const vv=document.createElement('div'); vv.className='v'; vv.textContent='—'; box.appendChild(kk); box.appendChild(vv); stats.appendChild(box); return vv; }
  const usOut=mkStat('US'); const ukOut=mkStat('UK'); const euOut=mkStat('EU'); const cmOut=mkStat('CM');
  resCard.appendChild(stats); root.appendChild(resCard);

  const tableCard=document.createElement('div'); tableCard.className='shoe-card';
  const tTitle=document.createElement('div'); tTitle.style.fontWeight='700'; tTitle.textContent='Size chart';
  tableCard.appendChild(tTitle);
  const tWrap=document.createElement('div'); tWrap.className='shoe-table-wrap';
  const table=document.createElement('table'); table.className='shoe-table';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['US','UK','EU','CM (foot length)'].forEach(h=>{ const th=document.createElement('th'); th.textContent=h; hr.appendChild(th); });
  thead.appendChild(hr); table.appendChild(thead);
  const tbody=document.createElement('tbody'); table.appendChild(tbody); tWrap.appendChild(table); tableCard.appendChild(tWrap);
  root.appendChild(tableCard);
  container.appendChild(root);

  function idxFor(sys){ return ({US:0,UK:1,EU:2,CM:3})[sys] ?? 0; }

  function renderTable(group, activeRow){
    while(tbody.firstChild) tbody.removeChild(tbody.firstChild);
    (DATA[group]||[]).forEach(row=>{
      const tr=document.createElement('tr');
      if(activeRow && row[0]===activeRow[0] && row[1]===activeRow[1] && row[2]===activeRow[2]) tr.className='shoe-row-active';
      [row[0],row[1],row[2],row[3]].forEach(v=>{ const td=document.createElement('td'); td.textContent=fmt(v); tr.appendChild(td); });
      tbody.appendChild(tr);
    });
  }

  function calculate(){
    const group=groupSel.value;
    const sys=sysSel.value;
    const val=n(valInp.value);
    prefs.group=group; prefs.system=sys; prefs.value=valInp.value; savePrefs(prefs);
    const rows=DATA[group]||[];
    renderTable(group, null);
    if(!isFinite(val)){ usOut.textContent=ukOut.textContent=euOut.textContent=cmOut.textContent='—'; return; }
    const i=idxFor(sys);
    // find closest row
    let best=null; let bestD=Infinity;
    rows.forEach(r=>{ const d=Math.abs(r[i]-val); if(d<bestD){ bestD=d; best=r; } });
    if(!best){ usOut.textContent=ukOut.textContent=euOut.textContent=cmOut.textContent='—'; return; }
    usOut.textContent=fmt(best[0]); ukOut.textContent=fmt(best[1]); euOut.textContent=fmt(best[2]); cmOut.textContent=fmt(best[3]);
    renderTable(group, best);
  }

  function copyLink(){
    const url=new URL(location.href);
    url.searchParams.set('tool','shoe-size-converter-us-uk-eu-cm');
    url.searchParams.set('group', groupSel.value);
    url.searchParams.set('system', sysSel.value);
    url.searchParams.set('value', valInp.value);
    const text=url.toString();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(()=>fallback(text,done)); } else fallback(text,done);
  }
  function fallback(text,done){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){} document.body.removeChild(ta); }

  calcBtn.addEventListener('click', calculate);
  copyBtn.addEventListener('click', copyLink);
  [groupSel,sysSel,valInp].forEach(el=>el.addEventListener('change', calculate));

  try{ const sp=new URLSearchParams(location.search); if(sp.get('group')) groupSel.value=sp.get('group'); if(sp.get('system')) sysSel.value=sp.get('system'); if(sp.get('value')) valInp.value=sp.get('value'); }catch(e){}
  calculate();
}
