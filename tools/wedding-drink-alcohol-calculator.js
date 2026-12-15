// Tools Maya — Wedding Drink & Alcohol Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const STORAGE_KEY = 'toolsmaya-wedding-drink-calculator';

function loadPrefs(){ try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r);}catch(e){} return {guests:100,drinkers:80,hours:4,beer:40,wine:35,cocktail:20,nonalc:5}; }
function savePrefs(p){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }catch(e){} }
function clamp(n,min,max){ return Math.min(max, Math.max(min,n)); }
function fmt(n,d=0){ return isFinite(n)?Number(n.toFixed(d)).toLocaleString('en-US'):'—'; }

export function mount(container){
  if(!container) return; container.innerHTML='';
  const prefs=loadPrefs();
  const root=document.createElement('div'); root.className='wd-tool';
  const style=document.createElement('style');
  style.textContent=
    '.wd-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}'+
    '.wd-tool *{box-sizing:border-box;}'+
    '.wd-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}'+
    '.wd-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}'+
    '.wd-title em{font-weight:400;font-size:.9rem;color:#6b7280;}'+
    '.wd-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:14px;}'+
    '.wd-field{display:flex;flex-direction:column;gap:6px;min-width:0;}'+
    '.wd-field label{font-size:.85rem;color:#374151;font-weight:600;}'+
    '.wd-field input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;}'+
    '.wd-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}'+
    '.wd-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 14px;font-size:.92rem;cursor:pointer;color:#111827;}'+
    '.wd-btn.primary{background:#7c2d12;color:#fff;border-color:#7c2d12;}'+
    '.wd-results{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;}'+
    '.wd-stat{background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:14px;min-width:0;}'+
    '.wd-stat .k{font-size:.75rem;color:#9a3412;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}'+
    '.wd-stat .v{font-size:1.15rem;font-weight:700;margin-top:6px;color:#111827;}'+
    '.wd-stat .s{font-size:.78rem;color:#6b7280;margin-top:4px;}'+
    '.wd-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}'+
    '.wd-warn{font-size:.82rem;color:#92400e;margin-top:10px;line-height:1.5;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:10px 12px;}'+
    '@media (max-width:700px){.wd-grid,.wd-results{grid-template-columns:1fr;}.wd-card{padding:16px;}}';
  root.appendChild(style);

  const card=document.createElement('div'); card.className='wd-card';
  const title=document.createElement('h2'); title.className='wd-title';
  title.innerHTML='<span aria-hidden="true">🥂</span> Wedding Drink & Alcohol Calculator <em>— free, private, offline</em>';
  card.appendChild(title);
  const grid=document.createElement('div'); grid.className='wd-grid';
  function mk(label, el){ const w=document.createElement('div'); w.className='wd-field'; const l=document.createElement('label'); l.textContent=label; w.appendChild(l); w.appendChild(el); return w; }
  const guestsInp=document.createElement('input'); guestsInp.type='number'; guestsInp.min='1'; guestsInp.value=String(prefs.guests);
  const drinkersInp=document.createElement('input'); drinkersInp.type='number'; drinkersInp.min='0'; drinkersInp.max='100'; drinkersInp.value=String(prefs.drinkers);
  const hoursInp=document.createElement('input'); hoursInp.type='number'; hoursInp.min='1'; hoursInp.max='24'; hoursInp.step='0.5'; hoursInp.value=String(prefs.hours);
  const beerInp=document.createElement('input'); beerInp.type='number'; beerInp.min='0'; beerInp.max='100'; beerInp.value=String(prefs.beer);
  const wineInp=document.createElement('input'); wineInp.type='number'; wineInp.min='0'; wineInp.max='100'; wineInp.value=String(prefs.wine);
  const cocktailInp=document.createElement('input'); cocktailInp.type='number'; cocktailInp.min='0'; cocktailInp.max='100'; cocktailInp.value=String(prefs.cocktail);
  const nonalcInp=document.createElement('input'); nonalcInp.type='number'; nonalcInp.min='0'; nonalcInp.max='100'; nonalcInp.value=String(prefs.nonalc);
  grid.appendChild(mk('Number of guests', guestsInp));
  grid.appendChild(mk('% who will drink alcohol', drinkersInp));
  grid.appendChild(mk('Event duration (hours)', hoursInp));
  grid.appendChild(mk('Beer preference (%)', beerInp));
  grid.appendChild(mk('Wine preference (%)', wineInp));
  grid.appendChild(mk('Cocktail/spirits preference (%)', cocktailInp));
  grid.appendChild(mk('Non-alcoholic preference (%)', nonalcInp));
  card.appendChild(grid);
  const actions=document.createElement('div'); actions.className='wd-actions';
  const calcBtn=document.createElement('button'); calcBtn.className='wd-btn primary'; calcBtn.textContent='Calculate drinks';
  const copyBtn=document.createElement('button'); copyBtn.className='wd-btn'; copyBtn.textContent='Copy result link';
  actions.appendChild(calcBtn); actions.appendChild(copyBtn); card.appendChild(actions);
  const note=document.createElement('div'); note.className='wd-note'; note.textContent='Rule of thumb: 1 drink per person per hour, plus a little buffer. Adjust the mix to match your crowd.';
  card.appendChild(note);
  const warn=document.createElement('div'); warn.className='wd-warn'; warn.textContent='Plan for responsible serving. Offer plenty of water and non-alcoholic options, and arrange safe transportation.';
  card.appendChild(warn);
  root.appendChild(card);

  const resCard=document.createElement('div'); resCard.className='wd-card';
  const rTitle=document.createElement('div'); rTitle.style.fontWeight='700'; rTitle.style.marginBottom='10px'; rTitle.textContent='Estimated quantities';
  resCard.appendChild(rTitle);
  const stats=document.createElement('div'); stats.className='wd-results';
  function mkStat(k,v,s){ const box=document.createElement('div'); box.className='wd-stat'; const kk=document.createElement('div'); kk.className='k'; kk.textContent=k; const vv=document.createElement('div'); vv.className='v'; vv.textContent=v; const ss=document.createElement('div'); ss.className='s'; ss.textContent=s; box.appendChild(kk); box.appendChild(vv); box.appendChild(ss); stats.appendChild(box); return {vv,ss}; }
  const totalOut=mkStat('Total drinks','—','All drinks including buffer');
  const beerOut=mkStat('Beer','—','Bottles/cans');
  const wineOut=mkStat('Wine','—','750 ml bottles');
  const spiritsOut=mkStat('Spirits','—','750 ml bottles (≈16 drinks)');
  const mixersOut=mkStat('Mixers / soft drinks','—','Liters (estimate)');
  const waterOut=mkStat('Water','—','Bottles or ~500 ml servings');
  resCard.appendChild(stats); root.appendChild(resCard);
  container.appendChild(root);

  function calculate(){
    const guests=clamp(parseInt(guestsInp.value,10)||0,1,10000);
    const drinkersPct=clamp(parseFloat(drinkersInp.value)||0,0,100);
    const hours=clamp(parseFloat(hoursInp.value)||0,0.5,24);
    let beer=clamp(parseFloat(beerInp.value)||0,0,100);
    let wine=clamp(parseFloat(wineInp.value)||0,0,100);
    let cocktail=clamp(parseFloat(cocktailInp.value)||0,0,100);
    let nonalc=clamp(parseFloat(nonalcInp.value)||0,0,100);
    const sum=beer+wine+cocktail+nonalc || 1;
    beer=beer/sum*100; wine=wine/sum*100; cocktail=cocktail/sum*100; nonalc=nonalc/sum*100;
    guestsInp.value=String(guests); drinkersInp.value=String(drinkersPct); hoursInp.value=String(hours);
    prefs.guests=guests; prefs.drinkers=drinkersPct; prefs.hours=hours; prefs.beer=beer; prefs.wine=wine; prefs.cocktail=cocktail; prefs.nonalc=nonalc; savePrefs(prefs);

    const drinkingGuests = guests * (drinkersPct/100);
    const alcoholicDrinks = drinkingGuests * hours; // 1 per hour
    const totalAll = Math.ceil(guests * hours * 1.1); // includes everyone + 10% buffer
    const beerDrinks = Math.ceil(alcoholicDrinks * (beer/100));
    const wineDrinks = Math.ceil(alcoholicDrinks * (wine/100));
    const cocktailDrinks = Math.ceil(alcoholicDrinks * (cocktail/100));
    const nonalcDrinks = Math.ceil(totalAll * (nonalc/100)) + Math.ceil(guests * hours * 0.2); // non-drinkers + extra
    const wineBottles = Math.ceil(wineDrinks / 5); // 5 glasses per 750ml
    const spiritBottles = Math.ceil(cocktailDrinks / 16); // ~16 drinks per 750ml
    const mixerLiters = Math.ceil(cocktailDrinks * 0.15); // ~150ml mixer per drink
    const waterServings = Math.ceil(guests * hours * 0.5);

    totalOut.vv.textContent = fmt(totalAll);
    totalOut.ss.textContent = guests+' guests × '+hours+' hrs (+buffer)';
    beerOut.vv.textContent = fmt(beerDrinks);
    beerOut.ss.textContent = fmt(beer,0)+'% of alcoholic drinks';
    wineOut.vv.textContent = fmt(wineBottles)+' bottles';
    wineOut.ss.textContent = fmt(wineDrinks)+' glasses ('+fmt(wine,0)+'%)';
    spiritsOut.vv.textContent = fmt(spiritBottles)+' bottles';
    spiritsOut.ss.textContent = fmt(cocktailDrinks)+' cocktails ('+fmt(cocktail,0)+'%)';
    mixersOut.vv.textContent = fmt(mixerLiters)+' L';
    mixersOut.ss.textContent = 'For cocktails + soft drinks';
    waterOut.vv.textContent = fmt(waterServings);
    waterOut.ss.textContent = 'Water/soft servings recommended';
  }

  function copyLink(){
    const url=new URL(location.href);
    url.searchParams.set('tool','wedding-drink-alcohol-calculator');
    url.searchParams.set('guests',guestsInp.value); url.searchParams.set('drinkers',drinkersInp.value); url.searchParams.set('hours',hoursInp.value);
    url.searchParams.set('beer',beerInp.value); url.searchParams.set('wine',wineInp.value); url.searchParams.set('cocktail',cocktailInp.value); url.searchParams.set('nonalc',nonalcInp.value);
    const text=url.toString();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(()=>fallback(text,done)); } else fallback(text,done);
  }
  function fallback(text,done){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){} document.body.removeChild(ta); }

  calcBtn.addEventListener('click', calculate);
  copyBtn.addEventListener('click', copyLink);
  [guestsInp,drinkersInp,hoursInp,beerInp,wineInp,cocktailInp,nonalcInp].forEach(el=>el.addEventListener('change', calculate));
  try{ const sp=new URLSearchParams(location.search); ['guests','drinkers','hours','beer','wine','cocktail','nonalc'].forEach(k=>{ if(sp.get(k)) ({guests:guestsInp,drinkers:drinkersInp,hours:hoursInp,beer:beerInp,wine:wineInp,cocktail:cocktailInp,nonalc:nonalcInp}[k].value=sp.get(k)); }); }catch(e){}
  calculate();
}
