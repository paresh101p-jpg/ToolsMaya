/*
 * Travel Packing List Generator — 100% client-side, private.
 * Builds a smart packing checklist based on trip type, weather, days,
 * travelers and activities. Check items off, add custom items, copy/export.
 */

const card = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const labelStyle = 'display:block;font-size:0.8rem;font-weight:700;margin-top:10px;';
const btn = 'padding:10px 16px;border-radius:10px;border:none;background:var(--primary,#4f46e5);color:#fff;font-size:0.86rem;font-weight:700;cursor:pointer;';
const ghost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.86rem;font-weight:700;cursor:pointer;';
const smallBtn = 'padding:8px 10px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.78rem;font-weight:700;cursor:pointer;';

function h(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (k === 'style') node.style.cssText = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'class') node.className = v;
    else if (k === 'htmlFor') node.htmlFor = v;
    else if (k === 'checked') node.checked = !!v;
    else if (k === 'value') node.value = v;
    else if (k === 'type') node.type = v;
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
function uid(){ return 'i' + Math.random().toString(36).slice(2,9); }

const BASE = {
  Essentials: ['Wallet / cash / cards', 'Phone', 'Phone charger', 'Keys', 'Medications & prescriptions', 'Water bottle', 'Snacks'],
  Documents: ['ID / driver’s license', 'Travel tickets / boarding pass', 'Hotel / booking confirmations', 'Emergency contacts'],
  Clothes: ['Underwear', 'Socks', 'Sleepwear', 'Comfortable walking shoes'],
  Toiletries: ['Toothbrush & toothpaste', 'Deodorant', 'Hairbrush / comb', 'Personal hygiene items'],
  Electronics: ['Power bank', 'Charging cables'],
  Extras: ['Small day bag / backpack', 'Sunglasses']
};

const TRIP_EXTRAS = {
  beach: { Clothes: ['Swimsuit', 'Flip-flops / sandals', 'Light cover-up'], Extras: ['Beach towel', 'Sunscreen', 'Beach bag'], Toiletries: ['After-sun / aloe gel'] },
  city: { Clothes: ['Casual day outfits', 'One dressier outfit'], Extras: ['City map / offline maps downloaded', 'Reusable shopping bag'] },
  business: { Clothes: ['Business outfits', 'Dress shoes', 'Belt / accessories'], Documents: ['Business cards', 'Meeting notes / laptop docs'], Electronics: ['Laptop & charger', 'Presentation adapter / HDMI'] },
  camping: { Clothes: ['Weatherproof jacket', 'Hiking boots / sturdy shoes', 'Extra warm layers'], Extras: ['Flashlight / headlamp', 'First-aid kit', 'Insect repellent', 'Reusable utensils'], Toiletries: ['Biodegradable soap', 'Quick-dry towel'] },
  roadtrip: { Documents: ['Driver’s license', 'Car insurance / registration'], Extras: ['Car phone mount', 'Roadside emergency kit', 'Pillow / travel blanket', 'Trash bags'], Electronics: ['Car charger'] },
  winter: { Clothes: ['Heavy coat', 'Thermal layers', 'Gloves', 'Scarf', 'Warm hat / beanie', 'Warm socks'] }
};

const WEATHER_EXTRAS = {
  warm: { Clothes: ['Light t-shirts / tops', 'Shorts / breathable pants', 'Hat / cap'], Toiletries: ['Sunscreen', 'Lip balm (SPF)'] },
  mild: { Clothes: ['Light jacket / sweater', 'Mix of short & long sleeves'] },
  cold: { Clothes: ['Warm coat', 'Sweaters / layers', 'Gloves', 'Scarf', 'Warm hat'], Toiletries: ['Moisturizer', 'Lip balm'] },
  mixed: { Clothes: ['Layers (tops + sweater)', 'Light jacket', 'Rain-friendly shoes option'], Extras: ['Compact umbrella'] },
  rainy: { Clothes: ['Rain jacket / waterproof shell', 'Water-resistant shoes'], Extras: ['Umbrella', 'Dry bag / zip pouches'] }
};

const ACTIVITY_EXTRAS = {
  swimming: { Clothes: ['Swimsuit', 'Sandals'], Extras: ['Goggles (optional)', 'Sunscreen'] },
  hiking: { Clothes: ['Hiking shoes/boots', 'Moisture-wicking clothes'], Extras: ['Daypack', 'Water bottle / hydration', 'Trail snacks', 'Small first-aid kit'] },
  gym: { Clothes: ['Workout clothes', 'Training shoes'], Toiletries: ['Gym towel', 'Extra deodorant'] },
  work: { Electronics: ['Laptop & charger', 'Mouse / accessories'], Documents: ['Work documents / files'] },
  photography: { Electronics: ['Camera', 'Extra batteries / memory cards', 'Tripod (optional)'] },
  baby: { Essentials: ['Baby food / snacks', 'Diapers & wipes', 'Baby medications'], Extras: ['Stroller / carrier', 'Toys / comfort item', 'Changing mat'] },
  international: { Documents: ['Passport', 'Visa / entry documents (if needed)', 'Travel insurance details', 'Copies of important documents'], Electronics: ['Universal travel adapter'], Extras: ['Foreign currency / travel card'] }
};

function makeItem(name, category, checked=false){ return { id: uid(), name, category, checked, custom:false }; }

function addUnique(list, name, category) {
  const norm = name.trim().toLowerCase();
  if (!norm) return;
  if (list.some(i => i.category === category && i.name.trim().toLowerCase() === norm)) return;
  list.push(makeItem(name, category, false));
}
function addMany(list, obj) {
  for (const [cat, items] of Object.entries(obj || {})) {
    for (const name of items) addUnique(list, name, cat);
  }
}

function buildList(opts){
  const days = Math.max(1, Math.round(n(opts.days) || 1));
  const travelers = Math.max(1, Math.round(n(opts.travelers) || 1));
  const list = [];
  for (const [cat, items] of Object.entries(BASE)) for (const name of items) addUnique(list, name, cat);

  // trip type
  addMany(list, TRIP_EXTRAS[opts.tripType] || {});
  // weather
  addMany(list, WEATHER_EXTRAS[opts.weather] || {});
  // activities
  for (const act of (opts.activities || [])) addMany(list, ACTIVITY_EXTRAS[act] || {});

  // quantity hints
  addUnique(list, `T-shirts / tops (${Math.min(days, 7)}${days>7?'+':''})`, 'Clothes');
  addUnique(list, `Pants/shorts/skirts (${Math.max(1, Math.ceil(days/2))}${days>6?'+':''})`, 'Clothes');
  if (days > 3) addUnique(list, 'Laundry bag / plastic bag for dirty clothes', 'Extras');
  if (days > 7) addUnique(list, 'Laundry detergent/travel wash (optional)', 'Toiletries');
  if (travelers > 1) addUnique(list, `Shared toiletries check (for ${travelers} travelers)`, 'Toiletries');
  if (opts.weather === 'cold' || opts.tripType === 'camping') addUnique(list, 'Hand warmers (optional)', 'Extras');
  if (opts.tripType === 'beach' || opts.weather === 'warm') addUnique(list, 'Refillable water bottle (extra)', 'Essentials');

  return list;
}

export function mount(container){
  container.textContent='';

  function field(id,label,type,value,attrs={}){
    const input = h('input',{id,type,value,style:inputStyle,...attrs});
    return {wrap:h('div',{}, h('label',{style:labelStyle,htmlFor:id,text:label}), input), input};
  }

  const tripName = field('pk-name','Trip name (optional)','text','Weekend trip');
  const tripType = h('select',{id:'pk-type',style:inputStyle},
    h('option',{value:'city',text:'City break',selected:'selected'}),
    h('option',{value:'beach',text:'Beach / tropical'}),
    h('option',{value:'business',text:'Business'}),
    h('option',{value:'camping',text:'Camping / outdoors'}),
    h('option',{value:'roadtrip',text:'Road trip'}),
    h('option',{value:'winter',text:'Winter / snow'})
  );
  const weather = h('select',{id:'pk-weather',style:inputStyle},
    h('option',{value:'mild',text:'Mild',selected:'selected'}),
    h('option',{value:'warm',text:'Warm / hot'}),
    h('option',{value:'cold',text:'Cold'}),
    h('option',{value:'mixed',text:'Mixed'}),
    h('option',{value:'rainy',text:'Rainy'})
  );
  const days = field('pk-days','Number of days','number','3',{min:'1',max:'90',step:'1'});
  const travelers = field('pk-travelers','Travelers','number','1',{min:'1',max:'20',step:'1'});

  const activities = [
    ['swimming','Swimming'], ['hiking','Hiking'], ['gym','Gym'], ['work','Work/laptop'], ['photography','Photography'], ['baby','Baby/kids'], ['international','International']
  ];
  const actChecks = activities.map(([val,lab])=>{
    const cb = h('input',{type:'checkbox',value:val});
    cb.style.width='16px'; cb.style.height='16px';
    return {val,lab,cb,wrap:h('label',{style:'display:flex;gap:8px;align-items:center;font-size:0.82rem;padding:4px 0;cursor:pointer;'}, cb, h('span',{text:lab}))};
  });

  const progressBar = h('div',{style:'height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .12s linear;'});
  const progressLabel = h('span',{id:'pk-progress-label',style:'font-size:0.82rem;color:var(--muted);font-weight:700;',text:'0% packed'});
  const results = h('div',{id:'pk-results'});
  let items = [];

  function selectedActivities(){ return actChecks.filter(a=>a.cb.checked).map(a=>a.val); }

  function setProgress(){
    const total = items.length;
    const done = items.filter(i=>i.checked).length;
    const pct = total ? Math.round((done/total)*100) : 0;
    progressBar.style.width = pct + '%';
    progressLabel.textContent = `${pct}% packed (${done}/${total})`;
  }

  function renderList(){
    results.textContent='';
    const cats = [];
    for (const it of items) if (!cats.includes(it.category)) cats.push(it.category);
    const grid = h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;'});
    cats.forEach(cat=>{
      const catItems = items.filter(i=>i.category===cat);
      const done = catItems.filter(i=>i.checked).length;
      const box = h('div',{style:'background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;'});
      box.appendChild(h('div',{style:'display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:8px;'},
        h('div',{style:'font-weight:800;font-size:0.92rem;',text:cat}),
        h('div',{style:'font-size:0.74rem;color:var(--muted);font-weight:700;',text:`${done}/${catItems.length}`})
      ));
      catItems.forEach(item=>{
        const cb = h('input',{type:'checkbox',checked:item.checked});
        cb.style.width='16px'; cb.style.height='16px'; cb.style.flex='0 0 auto';
        cb.addEventListener('change', ()=>{ item.checked = cb.checked; setProgress(); renderListCountsOnly(); });
        const row = h('label',{style:'display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px dashed var(--border-outer);cursor:pointer;font-size:0.84rem;line-height:1.4;'});
        const txt = h('span',{text:item.name});
        if (item.checked) { txt.style.textDecoration='line-through'; txt.style.color='var(--muted)'; }
        const del = h('button',{type:'button',text:'×',style:'margin-left:auto;border:none;background:transparent;color:var(--muted);cursor:pointer;font-size:1rem;line-height:1;padding:0 2px;flex:0 0 auto;'});
        del.addEventListener('click', (e)=>{ e.preventDefault(); e.stopPropagation(); items = items.filter(x=>x.id!==item.id); renderList(); setProgress(); });
        row.append(cb, txt, del);
        box.appendChild(row);
      });
      const addWrap = h('div',{style:'display:flex;gap:6px;margin-top:10px;'});
      const addIn = h('input',{type:'text',placeholder:'Add item...',style:'flex:1;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.8rem;'});
      const addBtn = h('button',{type:'button',style:smallBtn,text:'Add'});
      const doAdd = ()=>{ const v=(addIn.value||'').trim(); if(!v) return; addUnique(items, v, cat); const added = items.find(i=>i.category===cat && i.name.toLowerCase()===v.toLowerCase()); if(added) added.custom=true; addIn.value=''; renderList(); setProgress(); };
      addBtn.addEventListener('click', doAdd);
      addIn.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ e.preventDefault(); doAdd(); } });
      addWrap.append(addIn, addBtn);
      box.appendChild(addWrap);
      grid.appendChild(box);
    });
    results.appendChild(grid);
    renderListCountsOnly();
  }

  function renderListCountsOnly(){
    // update category counts and progress text without full rebuild for checkbox toggles? simple: keep full rebuild small; but we called it.
    // this function only updates progress; full rebuild already done when needed
    setProgress();
  }

  function generate(){
    const base = buildList({tripType:tripType.value, weather:weather.value, days:days.input.value, travelers:travelers.input.value, activities:selectedActivities()});
    // preserve checked state for same category+name
    const checkedKeys = new Set(items.filter(i=>i.checked).map(i=>i.category+'||'+i.name.toLowerCase()));
    const customOld = items.filter(i=>i.custom);
    items = base;
    for (const c of customOld) addUnique(items, c.name, c.category);
    items.forEach(i=>{ if (checkedKeys.has(i.category+'||'+i.name.toLowerCase())) i.checked=true; const old=customOld.find(c=>c.category===i.category && c.name.toLowerCase()===i.name.toLowerCase()); if(old && old.checked) i.checked=true; });
    renderList(); setProgress();
  }

  function reportText(){
    const name = (tripName.input.value || 'Trip').trim() || 'Trip';
    const total = items.length; const done = items.filter(i=>i.checked).length;
    const lines = [
      `${name} — Packing List`,
      `Type: ${tripType.options[tripType.selectedIndex].text} | Weather: ${weather.options[weather.selectedIndex].text} | Days: ${days.input.value} | Travelers: ${travelers.input.value}`,
      `Packed: ${done}/${total}`,
      ''
    ];
    const cats = [];
    for (const it of items) if (!cats.includes(it.category)) cats.push(it.category);
    cats.forEach(cat=>{
      lines.push(cat+':');
      items.filter(i=>i.category===cat).forEach(i=>lines.push(`- [${i.checked?'x':' '}] ${i.name}`));
      lines.push('');
    });
    return lines.join('\n');
  }

  function downloadCsv(){
    const rows = [['Category','Item','Packed','Custom']];
    items.forEach(i=>rows.push([i.category,i.name,i.checked?'Yes':'No',i.custom?'Yes':'No']));
    const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a'); a.href=url; a.download='packing-list.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }

  function printList(){
    const name = (tripName.input.value || 'Trip').trim() || 'Trip';
    const total = items.length; const done = items.filter(i=>i.checked).length;
    const cats = [];
    for (const it of items) if (!cats.includes(it.category)) cats.push(it.category);
    let win = null;
    try { win = window.open('', '_blank'); } catch (e) { win = null; }
    if (!win || !win.document) {
      try { if (typeof window.alert === 'function') window.alert('Popup blocked. Please allow popups to print/save PDF.'); } catch (e) {}
      return;
    }
    const esc = (s)=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const body = cats.map(cat=>{
      const lis = items.filter(i=>i.category===cat).map(i=>`<li style="margin:6px 0;"><span style="display:inline-block;width:14px;height:14px;border:1px solid #555;border-radius:3px;margin-right:8px;vertical-align:middle;${i.checked?'background:#4f46e5;':''}"></span><span style="${i.checked?'text-decoration:line-through;color:#666;':''}">${esc(i.name)}</span></li>`).join('');
      return `<section style="break-inside:avoid;margin:0 0 16px;"><h2 style="font-size:16px;margin:0 0 8px;border-bottom:1px solid #ddd;padding-bottom:4px;">${esc(cat)}</h2><ul style="list-style:none;padding:0;margin:0;">${lis}</ul></section>`;
    }).join('');
    const printHtml = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(name)} - Packing List</title>
      <style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px;color:#111;max-width:900px;margin:0 auto;} .meta{color:#444;margin-bottom:16px;font-size:14px;} @media print{button{display:none}}</style></head>
      <body><button onclick="window.print()" style="padding:10px 14px;border-radius:8px;border:1px solid #ccc;background:#fff;cursor:pointer;margin-bottom:16px;">Print / Save as PDF</button>
      <h1 style="margin:0 0 6px;font-size:28px;">${esc(name)} — Packing List</h1>
      <div class="meta">${esc(tripType.options[tripType.selectedIndex].text)} · ${esc(weather.options[weather.selectedIndex].text)} weather · ${esc(days.input.value)} day(s) · ${esc(travelers.input.value)} traveler(s) · Packed ${done}/${total}</div>
      <div style="column-gap:24px;columns:2 320px;">${body}</div>
      <p style="margin-top:20px;font-size:12px;color:#666;">Generated with Tools Maya — https://toolsmaya.com</p></body></html>`;
    const blob = new Blob([printHtml], { type: 'text/html' });
    win.location = URL.createObjectURL(blob);
  }

  const genBtn = h('button',{type:'button',style:btn,id:'pk-generate',text:'Generate packing list'});
  const copyBtn = h('button',{type:'button',style:ghost,id:'pk-copy',text:'Copy list'});
  const csvBtn = h('button',{type:'button',style:ghost,id:'pk-csv',text:'Download CSV'});
  const printBtn = h('button',{type:'button',style:ghost,id:'pk-print',text:'Print / Save PDF'});
  const resetBtn = h('button',{type:'button',style:ghost,id:'pk-reset',text:'Reset'});
  const clearChecksBtn = h('button',{type:'button',style:ghost,id:'pk-clear-checks',text:'Uncheck all'});

  genBtn.addEventListener('click', generate);
  copyBtn.addEventListener('click', async ()=>{ try { await navigator.clipboard.writeText(reportText()); copyBtn.textContent='Copied!'; setTimeout(()=>copyBtn.textContent='Copy list',1500);} catch(e){ copyBtn.textContent='Select + copy'; } });
  csvBtn.addEventListener('click', downloadCsv);
  printBtn.addEventListener('click', printList);
  clearChecksBtn.addEventListener('click', ()=>{ items.forEach(i=>i.checked=false); renderList(); setProgress(); });
  resetBtn.addEventListener('click', ()=>{
    tripName.input.value='Weekend trip'; tripType.value='city'; weather.value='mild'; days.input.value='3'; travelers.input.value='1';
    actChecks.forEach(a=>{ a.cb.checked=false; }); items = []; results.textContent=''; progressBar.style.width='0%'; progressLabel.textContent='0% packed';
  });

  container.appendChild(h('div',{style:'display:grid;gap:14px;width:100%;min-width:0;'},
    h('section',{style:card},
      h('h3',{style:'margin:0 0 8px;font-size:1.05rem;',text:'Travel Packing List Generator'}),
      h('p',{style:'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;',text:'Build a smart packing checklist for your trip. Pick your trip type, weather, and activities — then check items off as you pack. Everything stays in your browser.'}),
      h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;'},
        tripName.wrap,
        h('div',{}, h('label',{style:labelStyle,htmlFor:'pk-type',text:'Trip type'}), tripType),
        h('div',{}, h('label',{style:labelStyle,htmlFor:'pk-weather',text:'Weather'}), weather),
        days.wrap, travelers.wrap
      ),
      h('div',{style:'margin-top:12px;'},
        h('div',{style:'font-size:0.8rem;font-weight:700;margin-bottom:6px;',text:'Activities / extras'}),
        h('div',{style:'display:flex;flex-wrap:wrap;gap:8px 16px;'}, ...actChecks.map(a=>a.wrap))
      ),
      h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;'}, genBtn, copyBtn, csvBtn, printBtn, clearChecksBtn, resetBtn, progressLabel),
      h('div',{style:'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;margin-top:10px;'}, progressBar)
    ),
    h('section',{style:card},
      h('h3',{style:'margin:0 0 10px;font-size:1rem;',text:'Your packing checklist'}),
      results,
      h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:14px;line-height:1.55;',text:'Tip: Generate a list, add your own items, and check things off as you pack. Use Print / Save PDF for a printable checklist.'})
    )
  ));

  generate();
}
