// Tools Maya — Cologne Cost Per Spray & Bottle Longevity Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const STORAGE_KEY = 'toolsmaya-cologne-cost-per-spray';

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AED', symbol: 'AED ', name: 'UAE Dirham' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'CHF', symbol: 'CHF ', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'SAR', symbol: 'SAR ', name: 'Saudi Riyal' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand' }
];

function loadPrefs() {
  try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) return JSON.parse(raw); } catch (e) {}
  return { price: 120, currency: 'USD', sizeMl: 100, spraysPerMl: 10, spraysPerDay: 4, daysPerWeek: 7 };
}
function savePrefs(p) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {} }
function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
function fmtMoney(n, code) {
  if (!isFinite(n)) return '—';
  const cur = CURRENCIES.find(c => c.code === code) || CURRENCIES[0];
  const abs = Math.abs(n);
  const digits = abs >= 100 ? 2 : (abs >= 1 ? 2 : 4);
  return cur.symbol + n.toFixed(digits);
}
function fmtNum(n, d=1) { return isFinite(n) ? Number(n.toFixed(d)).toLocaleString('en-US') : '—'; }

export function mount(container) {
  if (!container) return;
  container.innerHTML = '';
  const prefs = loadPrefs();
  const root = document.createElement('div'); root.className = 'col-tool';
  const style = document.createElement('style');
  style.textContent =
    '.col-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:820px;margin:0 auto;padding:16px;color:#111827;}' +
    '.col-tool *{box-sizing:border-box;}' +
    '.col-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}' +
    '.col-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}' +
    '.col-title em{font-weight:400;font-size:.9rem;color:#6b7280;}' +
    '.col-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:14px;}' +
    '.col-field{display:flex;flex-direction:column;gap:6px;min-width:0;}' +
    '.col-field label{font-size:.85rem;color:#374151;font-weight:600;}' +
    '.col-field input,.col-field select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;}' +
    '.col-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}' +
    '.col-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 14px;font-size:.92rem;cursor:pointer;color:#111827;}' +
    '.col-btn.primary{background:#1f2937;color:#fff;border-color:#1f2937;}' +
    '.col-results{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;}' +
    '.col-stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;min-width:0;}' +
    '.col-stat .k{font-size:.75rem;color:#475569;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}' +
    '.col-stat .v{font-size:1.1rem;font-weight:700;margin-top:6px;color:#111827;word-break:break-word;}' +
    '.col-stat .s{font-size:.78rem;color:#6b7280;margin-top:4px;}' +
    '.col-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}' +
    '.col-bar-wrap{margin-top:14px;}' +
    '.col-bar-label{font-size:.82rem;color:#374151;margin-bottom:6px;display:flex;justify-content:space-between;}' +
    '.col-bar{height:10px;background:#e5e7eb;border-radius:999px;overflow:hidden;}' +
    '.col-bar-fill{height:100%;width:0%;background:#1f2937;transition:width .25s ease;}' +
    '@media (max-width:700px){.col-grid{grid-template-columns:1fr;}.col-results{grid-template-columns:1fr;}.col-card{padding:16px;}}';
  root.appendChild(style);

  const card=document.createElement('div'); card.className='col-card';
  const title=document.createElement('h2'); title.className='col-title';
  title.innerHTML='<span aria-hidden="true">🧴</span> Cologne Cost Per Spray & Bottle Longevity <em>— free, private, offline</em>';
  card.appendChild(title);

  const grid=document.createElement('div'); grid.className='col-grid';
  function mk(label, el){ const w=document.createElement('div'); w.className='col-field'; const l=document.createElement('label'); l.textContent=label; w.appendChild(l); w.appendChild(el); return w; }

  const priceInp=document.createElement('input'); priceInp.type='number'; priceInp.min='0'; priceInp.step='0.01'; priceInp.value=String(prefs.price);
  const currencySel=document.createElement('select');
  CURRENCIES.forEach(c=>{ const o=document.createElement('option'); o.value=c.code; o.textContent=c.code+' — '+c.name; if(c.code===prefs.currency) o.selected=true; currencySel.appendChild(o); });
  const sizeInp=document.createElement('input'); sizeInp.type='number'; sizeInp.min='1'; sizeInp.step='1'; sizeInp.value=String(prefs.sizeMl);
  const spmInp=document.createElement('input'); spmInp.type='number'; spmInp.min='1'; spmInp.max='20'; spmInp.step='1'; spmInp.value=String(prefs.spraysPerMl);
  const spdInp=document.createElement('input'); spdInp.type='number'; spdInp.min='0'; spdInp.step='1'; spdInp.value=String(prefs.spraysPerDay);
  const dpwInp=document.createElement('input'); dpwInp.type='number'; dpwInp.min='1'; dpwInp.max='7'; dpwInp.step='1'; dpwInp.value=String(prefs.daysPerWeek);

  grid.appendChild(mk('Bottle price', priceInp));
  grid.appendChild(mk('Currency', currencySel));
  grid.appendChild(mk('Bottle size (ml)', sizeInp));
  grid.appendChild(mk('Sprays per ml (typical 8–12)', spmInp));
  grid.appendChild(mk('Sprays per day', spdInp));
  grid.appendChild(mk('Days used per week', dpwInp));
  card.appendChild(grid);

  const actions=document.createElement('div'); actions.className='col-actions';
  const calcBtn=document.createElement('button'); calcBtn.className='col-btn primary'; calcBtn.textContent='Calculate';
  const resetBtn=document.createElement('button'); calcBtn.type='button'; resetBtn.className='col-btn'; resetBtn.textContent='Reset';
  const copyBtn=document.createElement('button'); copyBtn.className='col-btn'; copyBtn.textContent='Copy result link';
  actions.appendChild(calcBtn); actions.appendChild(resetBtn); actions.appendChild(copyBtn); card.appendChild(actions);
  const note=document.createElement('div'); note.className='col-note'; note.textContent='Typical atomizers give about 8–12 sprays per ml (10 is a common estimate). Actual results vary by bottle and spray style.';
  card.appendChild(note);
  root.appendChild(card);

  const resCard=document.createElement('div'); resCard.className='col-card';
  const resTitle=document.createElement('div'); resTitle.style.fontWeight='700'; resTitle.style.marginBottom='10px'; resTitle.textContent='Your results';
  resCard.appendChild(resTitle);
  const stats=document.createElement('div'); stats.className='col-results';
  function mkStat(k,v,s){ const box=document.createElement('div'); box.className='col-stat'; const kk=document.createElement('div'); kk.className='k'; kk.textContent=k; const vv=document.createElement('div'); vv.className='v'; vv.textContent=v; const ss=document.createElement('div'); ss.className='s'; ss.textContent=s; box.appendChild(kk); box.appendChild(vv); box.appendChild(ss); stats.appendChild(box); return {vv,ss}; }
  const totalSprays=mkStat('Total sprays','—','Estimated sprays in bottle');
  const costSpray=mkStat('Cost per spray','—','Price ÷ total sprays');
  const costDay=mkStat('Cost per day','—','Based on your usage');
  const costMonth=mkStat('Cost per month','—','30-day estimate');
  const costYear=mkStat('Cost per year','—','52-week estimate');
  const lasts=mkStat('Bottle lasts','—','Estimated longevity');
  resCard.appendChild(stats);

  const barWrap=document.createElement('div'); barWrap.className='col-bar-wrap';
  const barLabel=document.createElement('div'); barLabel.className='col-bar-label';
  const barLeft=document.createElement('span'); barLeft.textContent='Bottle usage pace';
  const barRight=document.createElement('span'); barRight.textContent='—';
  barLabel.appendChild(barLeft); barLabel.appendChild(barRight);
  const bar=document.createElement('div'); bar.className='col-bar';
  const fill=document.createElement('div'); fill.className='col-bar-fill';
  bar.appendChild(fill); barWrap.appendChild(barLabel); barWrap.appendChild(bar); resCard.appendChild(barWrap);
  root.appendChild(resCard);
  container.appendChild(root);

  function calculate(){
    const price=Math.max(0, parseFloat(priceInp.value)||0);
    const currency=currencySel.value || 'USD';
    const sizeMl=clamp(parseFloat(sizeInp.value)||0, 1, 1000);
    const spm=clamp(parseFloat(spmInp.value)||10, 1, 30);
    const spd=Math.max(0, parseFloat(spdInp.value)||0);
    const dpw=clamp(parseFloat(dpwInp.value)||7, 1, 7);
    sizeInp.value=String(sizeMl); spmInp.value=String(spm); dpwInp.value=String(dpw);
    prefs.price=price; prefs.currency=currency; prefs.sizeMl=sizeMl; prefs.spraysPerMl=spm; prefs.spraysPerDay=spd; prefs.daysPerWeek=dpw; savePrefs(prefs);

    const total=sizeMl*spm;
    const perSpray= total>0 ? price/total : 0;
    const perDay=perSpray*spd;
    const perWeek=perDay*dpw;
    const perMonth=perDay*30;
    const perYear=perWeek*52;
    const daysLast = spd>0 ? total/(spd*(dpw/7)) : Infinity;

    totalSprays.vv.textContent=fmtNum(total,0)+' sprays';
    totalSprays.ss.textContent=sizeMl+' ml × '+spm+' sprays/ml';
    costSpray.vv.textContent=fmtMoney(perSpray, currency);
    costSpray.ss.textContent='Per single spray';
    costDay.vv.textContent=fmtMoney(perDay, currency);
    costDay.ss.textContent=spd+' sprays/day';
    costMonth.vv.textContent=fmtMoney(perMonth, currency);
    costMonth.ss.textContent='About 30 days';
    costYear.vv.textContent=fmtMoney(perYear, currency);
    costYear.ss.textContent=dpw+' days/week × 52 weeks';

    if(!isFinite(daysLast) || daysLast<=0){
      lasts.vv.textContent='—';
      lasts.ss.textContent='Enter sprays per day';
      barRight.textContent='—';
      fill.style.width='0%';
    } else {
      const months=daysLast/30.44;
      const weeks=daysLast/7;
      lasts.vv.textContent = months>=1 ? fmtNum(months,1)+' months' : fmtNum(weeks,1)+' weeks';
      lasts.ss.textContent = fmtNum(daysLast,0)+' days ('+fmtNum(weeks,1)+' weeks)';
      // progress bar: show how "fast" it is used relative to 1 year (100% = lasts 365 days)
      const pct=Math.max(3, Math.min(100, (365/Math.max(daysLast,1))*100));
      fill.style.width=pct.toFixed(1)+'%';
      barRight.textContent = fmtNum(daysLast,0)+' days per bottle';
    }
  }

  function reset(){
    priceInp.value='120'; currencySel.value='USD'; sizeInp.value='100'; spmInp.value='10'; spdInp.value='4'; dpwInp.value='7';
    Object.assign(prefs,{price:120,currency:'USD',sizeMl:100,spraysPerMl:10,spraysPerDay:4,daysPerWeek:7}); savePrefs(prefs);
    calculate();
  }

  function copyLink(){
    const url=new URL(location.href);
    url.searchParams.set('tool','cologne-cost-per-spray-calculator');
    url.searchParams.set('price', priceInp.value);
    url.searchParams.set('currency', currencySel.value);
    url.searchParams.set('size', sizeInp.value);
    url.searchParams.set('spm', spmInp.value);
    url.searchParams.set('spd', spdInp.value);
    url.searchParams.set('dpw', dpwInp.value);
    const text=url.toString();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(()=>fallback(text,done)); } else fallback(text,done);
  }
  function fallback(text,done){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){} document.body.removeChild(ta); }

  calcBtn.addEventListener('click', calculate);
  resetBtn.addEventListener('click', reset);
  copyBtn.addEventListener('click', copyLink);
  [priceInp,currencySel,sizeInp,spmInp,spdInp,dpwInp].forEach(el=>el.addEventListener('change', calculate));

  try{
    const sp=new URLSearchParams(location.search);
    if(sp.get('price')) priceInp.value=sp.get('price');
    if(sp.get('currency')) currencySel.value=sp.get('currency');
    if(sp.get('size')) sizeInp.value=sp.get('size');
    if(sp.get('spm')) spmInp.value=sp.get('spm');
    if(sp.get('spd')) spdInp.value=sp.get('spd');
    if(sp.get('dpw')) dpwInp.value=sp.get('dpw');
  }catch(e){}
  calculate();
}
