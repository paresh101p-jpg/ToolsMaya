/*
 * Trip Fuel Cost & Gas Mileage Calculator — 100% client-side, private.
 * Estimates fuel needed, trip cost, cost per distance, round-trip and
 * per-person split. Converts MPG (US/UK), km/L and L/100km.
 */

const CURRENCIES = ['USD','EUR','GBP','INR','CAD','AUD','AED','SGD','CHF','JPY','CNY','BRL','ZAR','NGN'];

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
function money(v, code){
  try { return new Intl.NumberFormat('en-US',{style:'currency',currency:code,maximumFractionDigits:2}).format(v); }
  catch(e){ return code+' '+Number(v||0).toFixed(2); }
}

const MI_TO_KM = 1.609344;
const US_GAL_TO_L = 3.785411784;
const UK_GAL_TO_L = 4.54609;
const L100_TO_MPGUS = 235.214583294756; // 100 km * US gallons/liter? = 235.214583

function toKm(distance, unit){ return unit === 'mi' ? distance * MI_TO_KM : distance; }
function toMiles(distance, unit){ return unit === 'mi' ? distance : distance / MI_TO_KM; }

function efficiencyToLPer100km(value, effUnit){
  const v = Math.max(0.000001, n(value));
  switch(effUnit){
    case 'mpg_us': return L100_TO_MPGUS / v;
    case 'mpg_uk': return (100 * UK_GAL_TO_L) / (v * MI_TO_KM); // L per 100km
    case 'km_l': return 100 / v;
    case 'l_100km': return v;
    default: return L100_TO_MPGUS / v;
  }
}

function calcModel({distance, distanceUnit, tripType, efficiency, effUnit, fuelPrice, priceUnit, passengers, currency}){
  const distInput = Math.max(0, n(distance));
  const oneWayKm = toKm(distInput, distanceUnit);
  const oneWayMi = toMiles(distInput, distanceUnit);
  const multiplier = tripType === 'round' ? 2 : 1;
  const totalKm = oneWayKm * multiplier;
  const totalMi = oneWayMi * multiplier;

  const lPer100 = efficiencyToLPer100km(efficiency, effUnit);
  const kmPerL = lPer100 > 0 ? 100 / lPer100 : 0;
  const mpgUS = lPer100 > 0 ? L100_TO_MPGUS / lPer100 : 0;
  const mpgUK = lPer100 > 0 ? (100 * UK_GAL_TO_L) / (lPer100 * MI_TO_KM) : 0;

  const litersNeeded = (totalKm * lPer100) / 100;
  const usGallonsNeeded = litersNeeded / US_GAL_TO_L;
  const ukGallonsNeeded = litersNeeded / UK_GAL_TO_L;

  const price = Math.max(0, n(fuelPrice));
  let totalCost = 0;
  let pricePerLiter = 0;
  if (priceUnit === 'per_liter') {
    pricePerLiter = price;
    totalCost = litersNeeded * price;
  } else if (priceUnit === 'per_uk_gallon') {
    pricePerLiter = price / UK_GAL_TO_L;
    totalCost = ukGallonsNeeded * price;
  } else { // per_us_gallon
    pricePerLiter = price / US_GAL_TO_L;
    totalCost = usGallonsNeeded * price;
  }

  const costPerKm = totalKm > 0 ? totalCost / totalKm : 0;
  const costPerMile = totalMi > 0 ? totalCost / totalMi : 0;
  const pax = Math.max(1, Math.floor(n(passengers) || 1));
  const costPerPerson = totalCost / pax;

  return {currency, distanceUnit, tripType, distInput, oneWayKm, oneWayMi, totalKm, totalMi,
    lPer100, kmPerL, mpgUS, mpgUK, litersNeeded, usGallonsNeeded, ukGallonsNeeded,
    price, priceUnit, pricePerLiter, totalCost, costPerKm, costPerMile, pax, costPerPerson};
}

export function mount(container){
  container.textContent='';

  const currency = h('select',{id:'tf-currency',style:inputStyle}, ...CURRENCIES.map(c=>h('option',{value:c,text:c,selected:c==='USD'?'selected':null})));
  const distanceUnit = h('select',{id:'tf-dist-unit',style:inputStyle},
    h('option',{value:'mi',text:'Miles',selected:'selected'}),
    h('option',{value:'km',text:'Kilometers'})
  );
  const tripType = h('select',{id:'tf-trip',style:inputStyle},
    h('option',{value:'oneway',text:'One-way',selected:'selected'}),
    h('option',{value:'round',text:'Round trip'})
  );
  const effUnit = h('select',{id:'tf-eff-unit',style:inputStyle},
    h('option',{value:'mpg_us',text:'MPG (US)',selected:'selected'}),
    h('option',{value:'mpg_uk',text:'MPG (UK)'}),
    h('option',{value:'km_l',text:'km per liter'}),
    h('option',{value:'l_100km',text:'L per 100 km'})
  );
  const priceUnit = h('select',{id:'tf-price-unit',style:inputStyle},
    h('option',{value:'per_us_gallon',text:'per US gallon',selected:'selected'}),
    h('option',{value:'per_liter',text:'per liter'}),
    h('option',{value:'per_uk_gallon',text:'per UK gallon'})
  );

  function field(id,label,type,value,attrs={}){
    const input = h('input',{id,type,value,style:inputStyle,...attrs});
    return {wrap:h('div',{}, h('label',{style:labelStyle,htmlFor:id,text:label}), input), input};
  }

  const distance = field('tf-distance','Trip distance','number','120',{min:'0',step:'any'});
  const efficiency = field('tf-eff','Fuel efficiency','number','25',{min:'0.000001',step:'any'});
  const fuelPrice = field('tf-price','Fuel price','number','3.50',{min:'0',step:'any'});
  const passengers = field('tf-passengers','Passengers (for split, optional)','number','1',{min:'1',step:'1'});

  const progressBar = h('div',{style:'height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .12s linear;'});
  const progressLabel = h('span',{style:'font-size:0.82rem;color:var(--muted);font-weight:700;',text:'Ready'});
  const results = h('div',{id:'tf-results'});
  function setProgress(p,label){ progressBar.style.width=clamp(p,0,100)+'%'; progressLabel.textContent=label; }

  function syncLabels(){
    const du = distanceUnit.value === 'mi' ? 'miles' : 'km';
    distance.wrap.querySelector('label').textContent = `Trip distance (${du})`;
    const eu = effUnit.value;
    const el = eu==='mpg_us' ? 'MPG (US)' : eu==='mpg_uk' ? 'MPG (UK)' : eu==='km_l' ? 'km per liter' : 'L per 100 km';
    efficiency.wrap.querySelector('label').textContent = `Fuel efficiency (${el})`;
    const pu = priceUnit.value === 'per_liter' ? 'per liter' : (priceUnit.value === 'per_uk_gallon' ? 'per UK gallon' : 'per US gallon');
    fuelPrice.wrap.querySelector('label').textContent = `Fuel price (${pu})`;
  }
  distanceUnit.addEventListener('change', syncLabels);
  effUnit.addEventListener('change', syncLabels);
  priceUnit.addEventListener('change', syncLabels);
  syncLabels();

  function getModel(){
    return calcModel({
      distance: distance.input.value,
      distanceUnit: distanceUnit.value,
      tripType: tripType.value,
      efficiency: efficiency.input.value,
      effUnit: effUnit.value,
      fuelPrice: fuelPrice.input.value,
      priceUnit: priceUnit.value,
      passengers: passengers.input.value,
      currency: currency.value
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
    const tripLabel = t.tripType === 'round' ? 'Round trip' : 'One-way';
    const grid = h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;'},
      metric('Trip fuel cost', money(t.totalCost,t.currency), `${tripLabel} · ${fmt(t.totalMi)} mi (${fmt(t.totalKm)} km)`, 'var(--primary,#4f46e5)'),
      metric('Fuel needed', `${fmt(t.usGallonsNeeded)} US gal`, `${fmt(t.litersNeeded)} liters · ${fmt(t.ukGallonsNeeded)} UK gal`),
      metric('Cost per distance', `${money(t.costPerMile,t.currency)} / mile`, `${money(t.costPerKm,t.currency)} / km`),
      metric('Per person', money(t.costPerPerson,t.currency), t.pax > 1 ? `Split across ${t.pax} passengers` : 'Enter passengers to split cost')
    );

    const lines = [
      ['Trip type', tripLabel],
      ['Distance', `${fmt(t.totalMi)} mi (${fmt(t.totalKm)} km)`],
      ['Fuel efficiency', `${fmt(t.mpgUS,3)} MPG (US) · ${fmt(t.mpgUK,3)} MPG (UK)`],
      ['Fuel efficiency (metric)', `${fmt(t.kmPerL,3)} km/L · ${fmt(t.lPer100,3)} L/100 km`],
      ['Fuel needed', `${fmt(t.usGallonsNeeded,4)} US gal / ${fmt(t.litersNeeded,4)} L`],
      ['Fuel price used', `${money(t.price,t.currency)} ${t.priceUnit.replace('_',' ')}`],
      ['Price per liter', money(t.pricePerLiter,t.currency)],
      ['Total cost', money(t.totalCost,t.currency)],
      ['Cost per mile', money(t.costPerMile,t.currency)],
      ['Cost per km', money(t.costPerKm,t.currency)],
      ['Cost per person', money(t.costPerPerson,t.currency)]
    ];
    const details = h('div',{style:'margin-top:14px;'});
    lines.forEach(([k,v])=>details.appendChild(
      h('div',{style:'display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px dashed var(--border-outer);font-size:0.84rem;'},
        h('span',{style:'color:var(--muted);',text:k}), h('span',{style:'font-weight:700;text-align:right;',text:v})
      )
    ));
    const note = h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:12px;line-height:1.55;',text:'Estimate only. Real fuel use changes with speed, traffic, terrain, load, weather, AC, and vehicle condition. Fuel prices vary by station and region.'});
    results.append(grid, details, note);
  }

  function reportText(t){
    const tripLabel = t.tripType === 'round' ? 'Round trip' : 'One-way';
    return [
      'Trip Fuel Cost Report',
      `Trip type: ${tripLabel}`,
      `Distance: ${fmt(t.totalMi)} mi (${fmt(t.totalKm)} km)`,
      `Efficiency: ${fmt(t.mpgUS,3)} MPG (US) / ${fmt(t.lPer100,3)} L/100km / ${fmt(t.kmPerL,3)} km/L`,
      `Fuel needed: ${fmt(t.usGallonsNeeded,4)} US gal (${fmt(t.litersNeeded,4)} L)`,
      `Fuel price: ${money(t.price,t.currency)} ${t.priceUnit.replace('_',' ')}`,
      `Total fuel cost: ${money(t.totalCost,t.currency)}`,
      `Cost per mile: ${money(t.costPerMile,t.currency)}`,
      `Cost per km: ${money(t.costPerKm,t.currency)}`,
      `Passengers: ${t.pax}`,
      `Cost per person: ${money(t.costPerPerson,t.currency)}`,
      '',
      'Estimate only. Actual fuel use and prices vary.'
    ].join('\n');
  }

  function downloadCsv(t){
    const rows = [
      ['Metric','Value'],
      ['Trip type', t.tripType === 'round' ? 'Round trip' : 'One-way'],
      ['Distance (miles)', t.totalMi.toFixed(6)],
      ['Distance (km)', t.totalKm.toFixed(6)],
      ['Efficiency (MPG US)', t.mpgUS.toFixed(6)],
      ['Efficiency (MPG UK)', t.mpgUK.toFixed(6)],
      ['Efficiency (km/L)', t.kmPerL.toFixed(6)],
      ['Efficiency (L/100km)', t.lPer100.toFixed(6)],
      ['Fuel needed (US gallons)', t.usGallonsNeeded.toFixed(6)],
      ['Fuel needed (liters)', t.litersNeeded.toFixed(6)],
      ['Fuel price', t.price.toFixed(6)],
      ['Price unit', t.priceUnit],
      ['Total cost', t.totalCost.toFixed(6)],
      ['Cost per mile', t.costPerMile.toFixed(6)],
      ['Cost per km', t.costPerKm.toFixed(6)],
      ['Passengers', t.pax],
      ['Cost per person', t.costPerPerson.toFixed(6)],
      ['Currency', t.currency]
    ];
    const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a'); a.href=url; a.download='trip-fuel-cost.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }

  function animate(label, fn){
    let p=0; setProgress(0,'0%');
    const timer=setInterval(()=>{ p+=20; setProgress(p,p+'%'); if(p>=100){ clearInterval(timer); fn(); setProgress(100,label);} },45);
  }

  const calcBtn = h('button',{type:'button',style:btn,id:'tf-calc',text:'Calculate fuel cost'});
  const copyBtn = h('button',{type:'button',style:ghost,id:'tf-copy',text:'Copy report'});
  const csvBtn = h('button',{type:'button',style:ghost,id:'tf-csv',text:'Download CSV'});
  const resetBtn = h('button',{type:'button',style:ghost,text:'Reset'});

  calcBtn.addEventListener('click', ()=>{ const t=getModel(); render(t); animate('100% — done', ()=>{}); });
  copyBtn.addEventListener('click', async ()=>{ const t=getModel(); render(t); try { await navigator.clipboard.writeText(reportText(t)); copyBtn.textContent='Copied!'; setTimeout(()=>copyBtn.textContent='Copy report',1500);} catch(e){ copyBtn.textContent='Select + copy'; } });
  csvBtn.addEventListener('click', ()=>{ const t=getModel(); render(t); animate('CSV ready', ()=>downloadCsv(t)); });
  resetBtn.addEventListener('click', ()=>{
    currency.value='USD'; distanceUnit.value='mi'; tripType.value='oneway'; effUnit.value='mpg_us'; priceUnit.value='per_us_gallon';
    distance.input.value='120'; efficiency.input.value='25'; fuelPrice.input.value='3.50'; passengers.input.value='1';
    syncLabels(); results.textContent=''; setProgress(0,'Ready');
  });

  container.appendChild(h('div',{style:'display:grid;gap:14px;width:100%;min-width:0;'},
    h('section',{style:card},
      h('h3',{style:'margin:0 0 8px;font-size:1.05rem;',text:'Trip Fuel Cost & Gas Mileage Calculator'}),
      h('p',{style:'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;',text:'Estimate fuel needed and trip cost from distance, fuel efficiency, and gas price. Supports round trips, cost split, and MPG/L/100km conversions.'}),
      h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;'},
        h('div',{}, h('label',{style:labelStyle,htmlFor:'tf-currency',text:'Currency'}), currency),
        h('div',{}, h('label',{style:labelStyle,htmlFor:'tf-dist-unit',text:'Distance unit'}), distanceUnit),
        distance.wrap,
        h('div',{}, h('label',{style:labelStyle,htmlFor:'tf-trip',text:'Trip type'}), tripType),
        h('div',{}, h('label',{style:labelStyle,htmlFor:'tf-eff-unit',text:'Efficiency unit'}), effUnit),
        efficiency.wrap,
        h('div',{}, h('label',{style:labelStyle,htmlFor:'tf-price-unit',text:'Fuel price unit'}), priceUnit),
        fuelPrice.wrap,
        passengers.wrap
      ),
      h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;'}, calcBtn, copyBtn, csvBtn, resetBtn, progressLabel),
      h('div',{style:'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;margin-top:10px;'}, progressBar),
      h('p',{style:'font-size:0.76rem;color:var(--muted);margin:10px 0 0;line-height:1.5;',text:'Tip: Use round trip for there-and-back travel. L/100km is common outside the US; lower is better.'})
    ),
    h('section',{style:card},
      h('h3',{style:'margin:0 0 10px;font-size:1rem;',text:'Trip cost result'}),
      results,
      h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:14px;line-height:1.55;',text:'Fuel economy is an estimate. Real results depend on driving style, traffic, speed, weather, tire pressure, and vehicle load.'})
    )
  ));
}
