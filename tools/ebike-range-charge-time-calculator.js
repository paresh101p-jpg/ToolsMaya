export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:980px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';
  const card = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const label = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const input = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  const inCard = document.createElement('div');
  inCard.style.cssText = card + 'display:grid;gap:14px;';
  const title = document.createElement('div');
  title.style.cssText = 'font-size:1.05rem;font-weight:800;color:var(--text,#f3f4f6);';
  title.textContent = 'E-Bike Range & Charge Time Calculator';
  const sub = document.createElement('p');
  sub.style.cssText = 'margin:0;color:var(--text-muted,#9aa4b2);font-size:0.86rem;line-height:1.5;';
  sub.textContent = 'Estimate your e-bike range, battery consumption, charge time, and charge cost. Compare assist modes and plan rides with realistic inputs.';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;';

  function mkField(lblText, el) { const d=document.createElement('div'); const l=document.createElement('label'); l.textContent=lblText; l.style.cssText=label; d.appendChild(l); d.appendChild(el); return d; }
  function mkInput(type,val,attrs={}){ const i=document.createElement('input'); i.type=type; i.value=val; i.style.cssText=input; Object.entries(attrs).forEach(([k,v])=>i.setAttribute(k,v)); return i; }
  function mkSelect(opts,val){ const s=document.createElement('select'); s.style.cssText=input; opts.forEach(([v,t])=>{ const o=document.createElement('option'); o.value=v; o.textContent=t; if(v===val) o.selected=true; s.appendChild(o); }); return s; }

  const units = mkSelect([['metric','Metric (km, kg)'],['imperial','Imperial (mi, lb)']], 'metric');
  const voltage = mkInput('number','48',{min:'12',step:'1'});
  const ah = mkInput('number','14',{min:'1',step:'0.1'});
  const whManual = mkInput('number','672',{min:'1',step:'1'});
  const rider = mkInput('number','75',{min:'20',step:'1'});
  const bike = mkInput('number','24',{min:'5',step:'0.5'});
  const cargo = mkInput('number','2',{min:'0',step:'0.5'});
  const speed = mkInput('number','25',{min:'5',step:'1'});
  const terrain = mkSelect([['flat','Flat / City'],['rolling','Rolling Hills'],['hilly','Hilly / Steep'],['offroad','Off-road / Trail']], 'flat');
  const temp = mkSelect([['cold','Cold (< 5°C / 41°F)'],['cool','Cool (5-15°C)'],['mild','Mild (15-30°C)'],['hot','Hot (> 30°C / 86°F)']], 'mild');
  const tires = mkSelect([['road','Road / Slick'],['commuter','Commuter / Hybrid'],['mtb','Mountain / Knobby'],['fat','Fat Tires']], 'commuter');
  const assist = mkSelect([['eco','Eco (low assist)'],['tour','Tour (medium)'],['sport','Sport (high)'],['turbo','Turbo (max)'],['custom','Custom %']], 'tour');
  const customPct = mkInput('number','60',{min:'10',max:'100',step:'5'});
  const chargerW = mkInput('number','120',{min:'10',step:'10'});
  const elecCost = mkInput('number','0.15',{min:'0',step:'0.01'});
  const currency = mkSelect([['USD','USD ($)'],['EUR','EUR (€)'],['GBP','GBP (£)'],['INR','INR (₹)'],['CAD','CAD (C$)'],['AUD','AUD (A$)'],['JPY','JPY (¥)'],['AED','AED'],['SGD','SGD (S$)']], 'USD');

  grid.appendChild(mkField('Units', units));
  grid.appendChild(mkField('Battery Voltage (V)', voltage));
  grid.appendChild(mkField('Battery Capacity (Ah)', ah));
  grid.appendChild(mkField('Battery Energy (Wh) (auto/manual)', whManual));
  grid.appendChild(mkField('Rider Weight', rider));
  grid.appendChild(mkField('E-Bike Weight', bike));
  grid.appendChild(mkField('Cargo / Bag Weight', cargo));
  grid.appendChild(mkField('Average Speed', speed));
  grid.appendChild(mkField('Terrain', terrain));
  grid.appendChild(mkField('Temperature', temp));
  grid.appendChild(mkField('Tire Type', tires));
  grid.appendChild(mkField('Assist Mode', assist));
  grid.appendChild(mkField('Custom Assist % (if custom)', customPct));
  grid.appendChild(mkField('Charger Power (W)', chargerW));
  grid.appendChild(mkField('Electricity Cost (per kWh)', elecCost));
  grid.appendChild(mkField('Currency', currency));

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';
  const calcBtn = document.createElement('button'); calcBtn.type='button'; calcBtn.textContent='Calculate Range';
  calcBtn.style.cssText='padding:11px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;';
  const resetBtn = document.createElement('button'); resetBtn.type='button'; resetBtn.textContent='Reset';
  resetBtn.style.cssText='padding:11px 18px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';
  const progWrap = document.createElement('div'); progWrap.style.cssText='flex:1;min-width:160px;display:none;gap:8px;align-items:center;';
  const progBar = document.createElement('div'); progBar.style.cssText='flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progFill = document.createElement('div'); progFill.style.cssText='height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#22c55e);transition:width .12s;';
  progBar.appendChild(progFill);
  const progTxt = document.createElement('span'); progTxt.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;'; progTxt.textContent='0%';
  progWrap.appendChild(progBar); progWrap.appendChild(progTxt);
  btnRow.appendChild(calcBtn); btnRow.appendChild(resetBtn); btnRow.appendChild(progWrap);
  inCard.appendChild(title); inCard.appendChild(sub); inCard.appendChild(grid); inCard.appendChild(btnRow);

  const summaryCard = document.createElement('div'); summaryCard.style.cssText=card;
  const stats = document.createElement('div'); stats.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;';
  summaryCard.appendChild(stats);

  const chartCard = document.createElement('div'); chartCard.style.cssText=card+'display:grid;gap:10px;';
  const chartTitle = document.createElement('div'); chartTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; chartTitle.textContent='Range by Assist Mode';
  const chart = document.createElement('div'); chart.style.cssText='display:grid;gap:8px;';
  chartCard.appendChild(chartTitle); chartCard.appendChild(chart);

  const tableCard = document.createElement('div'); tableCard.style.cssText=card+'display:grid;gap:10px;';
  const tTitle = document.createElement('div'); tTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; tTitle.textContent='Assist Mode Comparison';
  const tWrap = document.createElement('div'); tWrap.style.cssText='overflow-x:auto;';
  const table = document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.86rem;min-width:620px;';
  tWrap.appendChild(table);
  const copyBtn = document.createElement('button'); copyBtn.type='button'; copyBtn.textContent='Copy Results';
  copyBtn.style.cssText='padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:start;';
  const note = document.createElement('p'); note.style.cssText='margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  note.textContent='Estimate only. Real e-bike range varies with wind, stops, tire pressure, rider effort, battery age, and controller settings. Calculations run 100% in your browser.';
  tableCard.appendChild(tTitle); tableCard.appendChild(tWrap); tableCard.appendChild(copyBtn); tableCard.appendChild(note);

  wrap.appendChild(inCard); wrap.appendChild(summaryCard); wrap.appendChild(chartCard); wrap.appendChild(tableCard);
  container.replaceChildren(wrap);

  const symbols = {USD:'$',EUR:'€',GBP:'£',INR:'₹',CAD:'C$',AUD:'A$',JPY:'¥',AED:'AED ',SGD:'S$'};
  function money(n){ const c=currency.value; const s=symbols[c]||''; const d=(c==='JPY'?0:2); return s + Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}); }

  // keep Wh synced
  function syncWhFromVA(){ const v=Number(voltage.value)||0; const a=Number(ah.value)||0; if(v>0&&a>0) whManual.value = (v*a).toFixed(0); }
  voltage.addEventListener('input', syncWhFromVA);
  ah.addEventListener('input', syncWhFromVA);

  const assistFactors = { eco:0.55, tour:0.8, sport:1.05, turbo:1.35 };
  function getAssistFactor(mode){
    if(mode==='custom'){ const p=Math.max(10,Math.min(100,Number(customPct.value)||60)); return 0.35 + (p/100)*1.1; }
    return assistFactors[mode] || 0.8;
  }

  let last = null;

  function calcConsumptionWhPerKm(totalKg, speedKmh, terrainKey, tempKey, tireKey, assistFactor) {
    // baseline: ~12 Wh/km at 20km/h, 90kg, flat, mild, commuter, tour-ish
    const base = 11.5;
    const speedFactor = Math.pow(speedKmh / 20, 1.55);
    const weightFactor = Math.pow(totalKg / 90, 0.85);
    const terrainFactor = {flat:1, rolling:1.22, hilly:1.55, offroad:1.85}[terrainKey] || 1;
    const tempFactor = {cold:1.22, cool:1.1, mild:1.0, hot:1.06}[tempKey] || 1;
    const tireFactor = {road:0.93, commuter:1.0, mtb:1.18, fat:1.35}[tireKey] || 1;
    // assist affects battery draw (more assist = more motor energy)
    const assistDraw = assistFactor;
    const whPerKm = base * speedFactor * weightFactor * terrainFactor * tempFactor * tireFactor * assistDraw;
    return Math.max(3, whPerKm);
  }

  function fmtDist(km){ const imp = units.value==='imperial'; return imp ? (km*0.621371).toFixed(1)+' mi' : km.toFixed(1)+' km'; }
  function fmtPerDist(whPerKm){ const imp = units.value==='imperial'; return imp ? (whPerKm*1.60934).toFixed(1)+' Wh/mi' : whPerKm.toFixed(1)+' Wh/km'; }
  function fmtSpeed(kmh){ const imp = units.value==='imperial'; return imp ? (kmh*0.621371).toFixed(1)+' mph' : kmh.toFixed(1)+' km/h'; }
  function fmtWeight(kg){ const imp = units.value==='imperial'; return imp ? (kg*2.20462).toFixed(1)+' lb' : kg.toFixed(1)+' kg'; }

  function render(res){
    last=res;
    stats.innerHTML='';
    const items=[
      ['Estimated Range ('+res.modeLabel+')', fmtDist(res.selectedRangeKm), fmtPerDist(res.selectedWhPerKm)],
      ['Usable Battery', res.usableWh.toFixed(0)+' Wh', res.batteryWh.toFixed(0)+' Wh nominal (90% usable)'],
      ['Charge Time (0-100%)', res.chargeFullHrs.toFixed(1)+' hrs', '20-80%: '+res.charge2080Hrs.toFixed(1)+' hrs'],
      ['Cost Per Full Charge', money(res.costPerCharge), money(res.costPerKm) + (units.value==='imperial'?'/mi':'/km')],
    ];
    items.forEach(([k,v,s])=>{
      const d=document.createElement('div'); d.style.cssText='padding:12px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);';
      d.innerHTML=`<div style="font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;">${k}</div><div style="font-size:1.25rem;font-weight:800;color:var(--text,#f3f4f6);">${v}</div><div style="font-size:0.75rem;color:#86efac;margin-top:4px;">${s}</div>`;
      stats.appendChild(d);
    });

    chart.innerHTML='';
    const maxRange=Math.max(...res.modes.map(m=>m.rangeKm),1);
    res.modes.forEach(m=>{
      const row=document.createElement('div'); row.style.cssText='display:grid;grid-template-columns:72px 1fr 90px;gap:8px;align-items:center;';
      const name=document.createElement('div'); name.style.cssText='font-size:0.78rem;color:var(--text-muted,#9aa4b2);'; name.textContent=m.label;
      const barWrap=document.createElement('div'); barWrap.style.cssText='height:14px;background:rgba(255,255,255,0.06);border-radius:999px;overflow:hidden;';
      const bar=document.createElement('div'); const hi = m.key===res.modeKey; bar.style.cssText=`height:100%;width:${Math.max(2,(m.rangeKm/maxRange)*100)}%;background:${hi?'linear-gradient(90deg,#22c55e,#6366f1)':'linear-gradient(90deg,#6366f1,#8b5cf6)'};border-radius:999px;`;
      barWrap.appendChild(bar);
      const val=document.createElement('div'); val.style.cssText='font-size:0.78rem;color:var(--text,#f3f4f6);text-align:right;font-variant-numeric:tabular-nums;'; val.textContent=fmtDist(m.rangeKm);
      row.appendChild(name); row.appendChild(barWrap); row.appendChild(val); chart.appendChild(row);
    });

    table.innerHTML='<thead><tr>'+
      '<th style="text-align:left;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Assist Mode</th>'+
      '<th style="text-align:right;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Consumption</th>'+
      '<th style="text-align:right;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Estimated Range</th>'+
      '<th style="text-align:right;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Cost / Full Charge</th>'+
      '</tr></thead><tbody></tbody>';
    const tbody=table.querySelector('tbody');
    res.modes.forEach(m=>{
      const tr=document.createElement('tr');
      const hi=m.key===res.modeKey;
      tr.innerHTML=`<td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);${hi?'color:#86efac;font-weight:700;':''}">${m.label}${hi?' (selected)':''}</td>`+
        `<td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;">${fmtPerDist(m.whPerKm)}</td>`+
        `<td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;font-weight:600;">${fmtDist(m.rangeKm)}</td>`+
        `<td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;">${money(res.costPerCharge)}</td>`;
      tbody.appendChild(tr);
    });
  }

  async function calculate(){
    progWrap.style.display='flex'; calcBtn.disabled=true; progFill.style.width='5%'; progTxt.textContent='5%';
    const v=Number(voltage.value)||0; const a=Number(ah.value)||0;
    let batteryWh = Number(whManual.value)||0;
    if (v>0 && a>0) batteryWh = v*a;
    if (batteryWh<=0){ stats.innerHTML='<div style="color:#fca5a5;">Enter a valid battery voltage and Ah (or Wh).</div>'; calcBtn.disabled=false; progWrap.style.display='none'; return; }
    const riderKg = units.value==='imperial' ? (Number(rider.value)||0)*0.453592 : (Number(rider.value)||0);
    const bikeKg = units.value==='imperial' ? (Number(bike.value)||0)*0.453592 : (Number(bike.value)||0);
    const cargoKg = units.value==='imperial' ? (Number(cargo.value)||0)*0.453592 : (Number(cargo.value)||0);
    const speedKmh = units.value==='imperial' ? (Number(speed.value)||0)*1.60934 : (Number(speed.value)||0);
    const totalKg = Math.max(30, riderKg + bikeKg + cargoKg);
    const spd = Math.max(5, speedKmh);
    const terrainKey=terrain.value; const tempKey=temp.value; const tireKey=tires.value;
    const modeKey=assist.value;
    const modeLabel = assist.options[assist.selectedIndex].text;

    const usableWh = batteryWh * 0.90; // don't drain to 0
    const modeDefs = [
      {key:'eco', label:'Eco', factor:assistFactors.eco},
      {key:'tour', label:'Tour', factor:assistFactors.tour},
      {key:'sport', label:'Sport', factor:assistFactors.sport},
      {key:'turbo', label:'Turbo', factor:assistFactors.turbo},
    ];
    if (modeKey==='custom') {
      modeDefs.push({key:'custom', label:'Custom ('+(Number(customPct.value)||60)+'%)', factor:getAssistFactor('custom')});
    }
    const modes=[];
    for (let i=0;i<modeDefs.length;i++){
      const m=modeDefs[i];
      const whPerKm = calcConsumptionWhPerKm(totalKg, spd, terrainKey, tempKey, tireKey, m.factor);
      const rangeKm = usableWh / whPerKm;
      modes.push({ ...m, whPerKm, rangeKm });
      const pct = Math.round(10 + ((i+1)/modeDefs.length)*70);
      progFill.style.width=pct+'%'; progTxt.textContent=pct+'%';
      await new Promise(r=>setTimeout(r,0));
    }
    const selected = modes.find(m=>m.key===modeKey) || modes[1];
    const charger = Math.max(10, Number(chargerW.value)||120);
    const chargeFullHrs = (batteryWh / charger) * 1.15; // losses
    const charge2080Hrs = chargeFullHrs * 0.60;
    const costKwh = Math.max(0, Number(elecCost.value)||0);
    const costPerCharge = (batteryWh/1000) * costKwh;
    const selectedRangeKm = selected.rangeKm;
    const costPerKm = selectedRangeKm>0 ? costPerCharge/selectedRangeKm : 0;
    progFill.style.width='100%'; progTxt.textContent='100%';

    render({
      batteryWh, usableWh, selectedRangeKm, selectedWhPerKm:selected.whPerKm,
      chargeFullHrs, charge2080Hrs, costPerCharge,
      costPerKm: units.value==='imperial' ? costPerKm*1.60934 : costPerKm,
      modes, modeKey:selected.key, modeLabel:selected.label,
      totalKg, spd
    });
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click', ()=>{ calculate().catch((e)=>{ calcBtn.disabled=false; console.error(e); }); });
  resetBtn.addEventListener('click', ()=>{
    units.value='metric'; voltage.value='48'; ah.value='14'; whManual.value='672'; rider.value='75'; bike.value='24'; cargo.value='2'; speed.value='25';
    terrain.value='flat'; temp.value='mild'; tires.value='commuter'; assist.value='tour'; customPct.value='60'; chargerW.value='120'; elecCost.value='0.15'; currency.value='USD';
    calculate().catch(()=>{});
  });
  copyBtn.addEventListener('click', async ()=>{
    if(!last) return;
    const lines=[`E-Bike Range Estimate (${last.modeLabel})`,`Battery: ${last.batteryWh.toFixed(0)} Wh (usable ${last.usableWh.toFixed(0)} Wh)`,`Range: ${fmtDist(last.selectedRangeKm)} | Consumption: ${fmtPerDist(last.selectedWhPerKm)}`,`Charge 0-100%: ${last.chargeFullHrs.toFixed(1)} hrs | 20-80%: ${last.charge2080Hrs.toFixed(1)} hrs`,`Cost/full charge: ${money(last.costPerCharge)}`,'','Assist\tConsumption\tRange'];
    last.modes.forEach(m=>lines.push(`${m.label}\t${fmtPerDist(m.whPerKm)}\t${fmtDist(m.rangeKm)}`));
    try{ await navigator.clipboard.writeText(lines.join('\n')); copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy Results';},1200);}catch{ copyBtn.textContent='Copy failed'; setTimeout(()=>{copyBtn.textContent='Copy Results';},1200);} 
  });

  calculate().catch(()=>{});
}
