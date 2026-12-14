// Tools Maya — Period Calculator & Next Period Predictor
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const STORAGE_KEY = 'toolsmaya-period-calculator';

function loadPrefs() {
  try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) return JSON.parse(raw); } catch (e) {}
  return { lmp: '', cycle: 28, period: 5, cycles: 6 };
}
function savePrefs(p) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {} }
function fmtDate(d) {
  if (!d || !(d instanceof Date) || isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function addDays(date, days) { const d = new Date(date.getTime()); d.setDate(d.getDate() + days); return d; }
function parseDate(val) { if (!val) return null; const d = new Date(val + 'T00:00:00'); return isNaN(d.getTime()) ? null : d; }
function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
function daysBetween(a, b) { return Math.round((b - a) / 86400000); }

export function mount(container) {
  if (!container) return;
  container.innerHTML = '';
  const prefs = loadPrefs();
  const root = document.createElement('div');
  root.className = 'per-tool';
  const style = document.createElement('style');
  style.textContent =
    '.per-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:800px;margin:0 auto;padding:16px;color:#111827;}' +
    '.per-tool *{box-sizing:border-box;}' +
    '.per-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}' +
    '.per-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}' +
    '.per-title em{font-weight:400;font-size:.9rem;color:#6b7280;}' +
    '.per-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:14px;}' +
    '.per-field{display:flex;flex-direction:column;gap:6px;min-width:0;}' +
    '.per-field label{font-size:.85rem;color:#374151;font-weight:600;}' +
    '.per-field input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;}' +
    '.per-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}' +
    '.per-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 14px;font-size:.92rem;cursor:pointer;color:#111827;}' +
    '.per-btn.primary{background:#be185d;color:#fff;border-color:#be185d;}' +
    '.per-results{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;}' +
    '.per-stat{background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;padding:14px;min-width:0;}' +
    '.per-stat .k{font-size:.75rem;color:#9f1239;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}' +
    '.per-stat .v{font-size:1.1rem;font-weight:700;margin-top:6px;color:#111827;word-break:break-word;}' +
    '.per-stat .s{font-size:.8rem;color:#6b7280;margin-top:4px;}' +
    '.per-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}' +
    '.per-warn{background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;border-radius:10px;padding:10px 12px;font-size:.85rem;margin-top:10px;display:none;}' +
    '.per-table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:10px;}' +
    '.per-table{width:100%;border-collapse:collapse;min-width:560px;font-size:.9rem;}' +
    '.per-table th,.per-table td{padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:left;white-space:nowrap;}' +
    '.per-table th{font-size:.75rem;color:#6b7280;text-transform:uppercase;letter-spacing:.04em;}' +
    '.per-badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:.75rem;font-weight:700;background:#ffe4e6;color:#9f1239;}' +
    '@media (max-width:640px){.per-grid,.per-results{grid-template-columns:1fr;}.per-card{padding:16px;}}';
  root.appendChild(style);

  const card = document.createElement('div'); card.className='per-card';
  const title = document.createElement('h2'); title.className='per-title';
  title.innerHTML = '<span aria-hidden="true">🩸</span> Period Calculator & Next Period Predictor <em>— free, private, offline</em>';
  card.appendChild(title);

  const grid = document.createElement('div'); grid.className='per-grid';
  function mkField(label, input){ const w=document.createElement('div'); w.className='per-field'; const l=document.createElement('label'); l.textContent=label; w.appendChild(l); w.appendChild(input); return w; }
  const lmpInp=document.createElement('input'); lmpInp.type='date'; lmpInp.value=prefs.lmp||'';
  const cycleInp=document.createElement('input'); cycleInp.type='number'; cycleInp.min='20'; cycleInp.max='45'; cycleInp.value=String(prefs.cycle||28);
  const periodInp=document.createElement('input'); periodInp.type='number'; periodInp.min='1'; periodInp.max='10'; periodInp.value=String(prefs.period||5);
  const cyclesInp=document.createElement('input'); cyclesInp.type='number'; cyclesInp.min='1'; cyclesInp.max='12'; cyclesInp.value=String(prefs.cycles||6);
  grid.appendChild(mkField('First day of last period', lmpInp));
  grid.appendChild(mkField('Average cycle length (days)', cycleInp));
  grid.appendChild(mkField('Period length (days)', periodInp));
  grid.appendChild(mkField('Cycles to predict', cyclesInp));
  card.appendChild(grid);

  const actions=document.createElement('div'); actions.className='per-actions';
  const calcBtn=document.createElement('button'); calcBtn.className='per-btn primary'; calcBtn.textContent='Calculate';
  const resetBtn=document.createElement('button'); resetBtn.className='per-btn'; resetBtn.textContent='Reset';
  const copyBtn=document.createElement('button'); copyBtn.className='per-btn'; copyBtn.textContent='Copy result link';
  actions.appendChild(calcBtn); actions.appendChild(resetBtn); actions.appendChild(copyBtn); card.appendChild(actions);
  const warn=document.createElement('div'); warn.className='per-warn'; card.appendChild(warn);
  const note=document.createElement('div'); note.className='per-note'; note.textContent='Estimates only. Cycles can vary due to stress, illness, travel, or hormonal changes. Not for contraception or medical diagnosis.'; card.appendChild(note);
  root.appendChild(card);

  const resCard=document.createElement('div'); resCard.className='per-card';
  const resTitle=document.createElement('div'); resTitle.style.fontWeight='700'; resTitle.style.marginBottom='10px'; resTitle.textContent='Your cycle estimate';
  resCard.appendChild(resTitle);
  const stats=document.createElement('div'); stats.className='per-results';
  function mkStat(k,v,s){ const box=document.createElement('div'); box.className='per-stat'; const kk=document.createElement('div'); kk.className='k'; kk.textContent=k; const vv=document.createElement('div'); vv.className='v'; vv.textContent=v; const ss=document.createElement('div'); ss.className='s'; ss.textContent=s; box.appendChild(kk); box.appendChild(vv); box.appendChild(ss); stats.appendChild(box); return {vv,ss}; }
  const nextStart=mkStat('Next period starts','—','Estimated start date');
  const nextEnd=mkStat('Next period ends','—','Estimated end date');
  const dayStat=mkStat('Current cycle day','—','Based on today');
  const untilStat=mkStat('Days until next period','—','From today');
  resCard.appendChild(stats); root.appendChild(resCard);

  const tableCard=document.createElement('div'); tableCard.className='per-card';
  const tTitle=document.createElement('div'); tTitle.style.fontWeight='700'; tTitle.textContent='Upcoming periods';
  tableCard.appendChild(tTitle);
  const tWrap=document.createElement('div'); tWrap.className='per-table-wrap';
  const table=document.createElement('table'); table.className='per-table';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['Cycle','Period starts','Period ends','Ovulation (est.)','Fertile window'].forEach(h=>{ const th=document.createElement('th'); th.textContent=h; hr.appendChild(th); });
  thead.appendChild(hr); table.appendChild(thead);
  const tbody=document.createElement('tbody'); table.appendChild(tbody); tWrap.appendChild(table); tableCard.appendChild(tWrap);
  root.appendChild(tableCard);
  container.appendChild(root);

  function showWarn(msg){ warn.textContent=msg; warn.style.display=msg?'block':'none'; }

  function calculate(){
    const lmp=parseDate(lmpInp.value);
    const cycle=clamp(parseInt(cycleInp.value,10)||28,20,45);
    const period=clamp(parseInt(periodInp.value,10)||5,1,10);
    const cycles=clamp(parseInt(cyclesInp.value,10)||6,1,12);
    cycleInp.value=String(cycle); periodInp.value=String(period); cyclesInp.value=String(cycles);
    if(!lmp){ showWarn('Please select the first day of your last period.'); return; }
    showWarn('');
    prefs.lmp=lmpInp.value; prefs.cycle=cycle; prefs.period=period; prefs.cycles=cycles; savePrefs(prefs);

    const today=new Date(); today.setHours(0,0,0,0);
    // find next period start on/after today
    let next=lmp;
    let guard=0;
    while(next < today && guard < 500){ next=addDays(next, cycle); guard++; }
    if(next < today) next=addDays(today, cycle - (daysBetween(lmp,today)%cycle));
    const nextE=addDays(next, Math.max(0, period-1));
    nextStart.vv.textContent=fmtDate(next); nextStart.ss.textContent='Cycle length: '+cycle+' days';
    nextEnd.vv.textContent=fmtDate(nextE); nextEnd.ss.textContent=period+' day period';
    const sinceLmp=daysBetween(lmp, today);
    const cycleDay=((sinceLmp % cycle)+cycle)%cycle + 1;
    dayStat.vv.textContent='Day '+cycleDay; dayStat.ss.textContent='of a '+cycle+'-day cycle';
    const until=daysBetween(today, next);
    untilStat.vv.textContent = until === 0 ? 'Today' : (until + ' day' + (until===1?'':'s'));
    untilStat.ss.textContent = until < 0 ? 'In progress or recalculating' : 'Until estimated start';

    while(tbody.firstChild) tbody.removeChild(tbody.firstChild);
    let base=lmp;
    // start table from the cycle that contains next
    let startIndex=0;
    let tmp=lmp; let gi=0;
    while(addDays(tmp, cycle) <= next && gi<500){ tmp=addDays(tmp,cycle); startIndex++; gi++; }
    base=tmp;
    for(let i=0;i<cycles;i++){
      const ps=addDays(base, i*cycle);
      const pe=addDays(ps, Math.max(0, period-1));
      const ov=addDays(ps, cycle-14);
      const fwS=addDays(ov,-5); const fwE=addDays(ov,1);
      const tr=document.createElement('tr');
      const vals=[String(startIndex+i+1), fmtDate(ps), fmtDate(pe), fmtDate(ov), fmtDate(fwS)+' – '+fmtDate(fwE)];
      vals.forEach((v,idx)=>{ const td=document.createElement('td'); if(idx===1){ const b=document.createElement('span'); b.className='per-badge'; b.textContent=v; td.appendChild(b);} else td.textContent=v; tr.appendChild(td); });
      tbody.appendChild(tr);
    }
  }

  function reset(){
    lmpInp.value=''; cycleInp.value='28'; periodInp.value='5'; cyclesInp.value='6';
    prefs.lmp=''; prefs.cycle=28; prefs.period=5; prefs.cycles=6; savePrefs(prefs);
    showWarn(''); nextStart.vv.textContent='—'; nextEnd.vv.textContent='—'; dayStat.vv.textContent='—'; untilStat.vv.textContent='—';
    while(tbody.firstChild) tbody.removeChild(tbody.firstChild);
  }

  function copyLink(){
    const url=new URL(location.href);
    url.searchParams.set('tool','period-calculator-next-period-predictor');
    if(lmpInp.value) url.searchParams.set('lmp', lmpInp.value);
    url.searchParams.set('cycle', String(cycleInp.value||28));
    url.searchParams.set('period', String(periodInp.value||5));
    url.searchParams.set('cycles', String(cyclesInp.value||6));
    const text=url.toString();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(()=>fallback(text,done)); } else fallback(text,done);
  }
  function fallback(text,done){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){} document.body.removeChild(ta); }

  calcBtn.addEventListener('click', calculate);
  resetBtn.addEventListener('click', reset);
  copyBtn.addEventListener('click', copyLink);
  [lmpInp,cycleInp,periodInp,cyclesInp].forEach(el=>el.addEventListener('change', ()=>{ if(lmpInp.value) calculate(); }));

  try{ const sp=new URLSearchParams(location.search); if(sp.get('lmp')) lmpInp.value=sp.get('lmp'); if(sp.get('cycle')) cycleInp.value=sp.get('cycle'); if(sp.get('period')) periodInp.value=sp.get('period'); if(sp.get('cycles')) cyclesInp.value=sp.get('cycles'); }catch(e){}
  if(lmpInp.value) calculate();
}
