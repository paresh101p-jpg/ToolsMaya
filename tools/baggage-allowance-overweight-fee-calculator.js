export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:1040px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';
  const card = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const label = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const input = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';
  const btn = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';
  const btnPri = 'padding:11px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;';

  const inCard = document.createElement('div'); inCard.style.cssText = card + 'display:grid;gap:14px;';
  const title = document.createElement('div'); title.style.cssText='font-size:1.05rem;font-weight:800;color:var(--text,#f3f4f6);'; title.textContent='Baggage Allowance & Overweight Fee Calculator';
  const sub = document.createElement('p'); sub.style.cssText='margin:0;color:var(--text-muted,#9aa4b2);font-size:0.86rem;line-height:1.5;';
  sub.textContent='Check if your bags are within allowance, see overweight/oversize amounts, and estimate extra fees before you reach the airport. Presets are editable estimates — always confirm with your airline.';

  const topGrid = document.createElement('div'); topGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;';
  function mkField(lblText, el){ const d=document.createElement('div'); const l=document.createElement('label'); l.textContent=lblText; l.style.cssText=label; d.appendChild(l); d.appendChild(el); return d; }
  function mkInput(type,val,attrs={}){ const i=document.createElement('input'); i.type=type; i.value=val; i.style.cssText=input; Object.entries(attrs).forEach(([k,v])=>i.setAttribute(k,v)); return i; }
  function mkSelect(opts,val){ const s=document.createElement('select'); s.style.cssText=input; opts.forEach(([v,t])=>{ const o=document.createElement('option'); o.value=v; o.textContent=t; if(v===val) o.selected=true; s.appendChild(o); }); return s; }

  const units = mkSelect([['metric','Metric (kg, cm)'],['imperial','Imperial (lb, in)']],'metric');
  const currency = mkSelect([['USD','USD ($)'],['EUR','EUR (€)'],['GBP','GBP (£)'],['INR','INR (₹)'],['CAD','CAD (C$)'],['AUD','AUD (A$)'],['JPY','JPY (¥)'],['AED','AED'],['SGD','SGD (S$)'],['CHF','CHF'],['SAR','SAR']], 'USD');
  const preset = mkSelect([
    ['custom','Custom (edit below)'],
    ['economy23','Common Economy (23 kg / 158 cm)'],
    ['premium32','Common Premium (32 kg / 158 cm)'],
    ['carryon7','Common Carry-on (7 kg / 115 cm)'],
    ['usdomestic','US Domestic common (23 kg / 62 in)'],
  ], 'economy23');
  const includedBags = mkInput('number','1',{min:'0',step:'1'});
  const weightLimit = mkInput('number','23',{min:'0',step:'0.5'});
  const sizeLimit = mkInput('number','158',{min:'0',step:'1'});
  const carryWeight = mkInput('number','7',{min:'0',step:'0.5'});
  const carrySize = mkInput('number','115',{min:'0',step:'1'});
  const overPerKg = mkInput('number','15',{min:'0',step:'1'});
  const oversizeFee = mkInput('number','100',{min:'0',step:'1'});
  const extraBagFee = mkInput('number','75',{min:'0',step:'1'});

  topGrid.appendChild(mkField('Units', units));
  topGrid.appendChild(mkField('Currency', currency));
  topGrid.appendChild(mkField('Allowance Preset', preset));
  topGrid.appendChild(mkField('Checked Bags Included', includedBags));
  topGrid.appendChild(mkField('Checked Weight Limit (per bag)', weightLimit));
  topGrid.appendChild(mkField('Checked Size Limit (L+W+H)', sizeLimit));
  topGrid.appendChild(mkField('Carry-on Weight Limit', carryWeight));
  topGrid.appendChild(mkField('Carry-on Size Limit (L+W+H)', carrySize));
  topGrid.appendChild(mkField('Overweight Fee (per kg / per lb)', overPerKg));
  topGrid.appendChild(mkField('Oversize Flat Fee', oversizeFee));
  topGrid.appendChild(mkField('Extra Checked Bag Fee', extraBagFee));

  const notePreset = document.createElement('div');
  notePreset.style.cssText='font-size:0.78rem;color:var(--text-muted,#9aa4b2);background:rgba(99,102,241,0.08);border:1px solid rgba(99,102,241,0.2);padding:10px 12px;border-radius:10px;';
  notePreset.textContent='Presets are common examples only. Airlines change rules by route, fare, and status. Edit the limits/fees to match your ticket.';

  inCard.appendChild(title); inCard.appendChild(sub); inCard.appendChild(topGrid); inCard.appendChild(notePreset);

  // bags editor
  const bagsCard = document.createElement('div'); bagsCard.style.cssText=card+'display:grid;gap:12px;';
  const bagsHead = document.createElement('div'); bagsHead.style.cssText='display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;';
  const bagsTitle = document.createElement('div'); bagsTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; bagsTitle.textContent='Your Bags';
  const addRow = document.createElement('div'); addRow.style.cssText='display:flex;gap:8px;flex-wrap:wrap;';
  const addChecked = document.createElement('button'); addChecked.type='button'; addChecked.textContent='+ Add Checked Bag'; addChecked.style.cssText=btn;
  const addCarry = document.createElement('button'); addCarry.type='button'; addCarry.textContent='+ Add Carry-on'; addCarry.style.cssText=btn;
  addRow.appendChild(addChecked); addRow.appendChild(addCarry);
  bagsHead.appendChild(bagsTitle); bagsHead.appendChild(addRow);

  const bagsWrap = document.createElement('div'); bagsWrap.style.cssText='overflow-x:auto;';
  const bagsTable = document.createElement('table'); bagsTable.style.cssText='width:100%;border-collapse:collapse;font-size:0.86rem;min-width:760px;';
  const thead = document.createElement('thead');
  const headTr = document.createElement('tr');
  ['Type','Weight','Length','Width','Height','Notes',''].forEach((h)=>{
    const th=document.createElement('th'); th.textContent=h; th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));color:var(--text-muted,#9aa4b2);font-size:0.78rem;'; headTr.appendChild(th);
  });
  thead.appendChild(headTr); bagsTable.appendChild(thead);
  const tbody = document.createElement('tbody'); bagsTable.appendChild(tbody);
  bagsWrap.appendChild(bagsTable);
  bagsCard.appendChild(bagsHead); bagsCard.appendChild(bagsWrap);

  // actions
  const actionRow = document.createElement('div'); actionRow.style.cssText='display:flex;gap:10px;flex-wrap:wrap;align-items:center;';
  const calcBtn = document.createElement('button'); calcBtn.type='button'; calcBtn.textContent='Check Bags & Fees'; calcBtn.style.cssText=btnPri;
  const resetBtn = document.createElement('button'); resetBtn.type='button'; resetBtn.textContent='Reset Example'; resetBtn.style.cssText=btn;
  const progWrap = document.createElement('div'); progWrap.style.cssText='flex:1;min-width:160px;display:none;gap:8px;align-items:center;';
  const progBar = document.createElement('div'); progBar.style.cssText='flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progFill = document.createElement('div'); progFill.style.cssText='height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#22c55e);transition:width .12s;'; progBar.appendChild(progFill);
  const progTxt = document.createElement('span'); progTxt.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;'; progTxt.textContent='0%';
  progWrap.appendChild(progBar); progWrap.appendChild(progTxt);
  actionRow.appendChild(calcBtn); actionRow.appendChild(resetBtn); actionRow.appendChild(progWrap);

  // results
  const summaryCard = document.createElement('div'); summaryCard.style.cssText=card;
  const stats = document.createElement('div'); stats.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;';
  summaryCard.appendChild(stats);

  const resultCard = document.createElement('div'); resultCard.style.cssText=card+'display:grid;gap:10px;';
  const rTitle = document.createElement('div'); rTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; rTitle.textContent='Bag-by-Bag Result';
  const rWrap = document.createElement('div'); rWrap.style.cssText='overflow-x:auto;';
  const rTable = document.createElement('table'); rTable.style.cssText='width:100%;border-collapse:collapse;font-size:0.86rem;min-width:820px;';
  rTable.innerHTML = '<thead><tr>'+
    '<th style="text-align:left;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Bag</th>'+
    '<th style="text-align:left;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Type</th>'+
    '<th style="text-align:right;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Weight</th>'+
    '<th style="text-align:right;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Linear Size</th>'+
    '<th style="text-align:left;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Status</th>'+
    '<th style="text-align:right;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Est. Fee</th>'+
    '</tr></thead><tbody></tbody>';
  rWrap.appendChild(rTable);
  const copyBtn = document.createElement('button'); copyBtn.type='button'; copyBtn.textContent='Copy Results'; copyBtn.style.cssText=btn+';justify-self:start;';
  const disclaimer = document.createElement('p'); disclaimer.style.cssText='margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  disclaimer.textContent='Estimate only. Airlines use different rules for routes, fares, cabin class, status, sports gear, and basic economy. This tool does not fetch live airline data. Confirm final allowances and fees with your airline before travel.';
  resultCard.appendChild(rTitle); resultCard.appendChild(rWrap); resultCard.appendChild(copyBtn); resultCard.appendChild(disclaimer);

  wrap.appendChild(inCard); wrap.appendChild(bagsCard); wrap.appendChild(actionRow); wrap.appendChild(summaryCard); wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  const symbols = {USD:'$',EUR:'€',GBP:'£',INR:'₹',CAD:'C$',AUD:'A$',JPY:'¥',AED:'AED ',SGD:'S$',CHF:'CHF ',SAR:'SAR '};
  function money(n){ const c=currency.value; const s=symbols[c]||''; const d=(c==='JPY'?0:2); return s+Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}); }
  function unitW(){ return units.value==='imperial' ? 'lb' : 'kg'; }
  function unitL(){ return units.value==='imperial' ? 'in' : 'cm'; }
  function toKg(v){ return units.value==='imperial' ? v*0.453592 : v; }
  function toCm(v){ return units.value==='imperial' ? v*2.54 : v; }
  function fromKg(kg){ return units.value==='imperial' ? kg/0.453592 : kg; }
  function fromCm(cm){ return units.value==='imperial' ? cm/2.54 : cm; }

  function applyPreset() {
    const p = preset.value;
    const isImp = units.value==='imperial';
    const set = (inc, wlKg, slCm, cwKg, csCm, perKg, over, extra) => {
      includedBags.value=String(inc);
      weightLimit.value = String(isImp ? (wlKg*2.20462).toFixed(1) : wlKg).replace(/\.0$/,'');
      sizeLimit.value = String(isImp ? (slCm/2.54).toFixed(0) : slCm);
      carryWeight.value = String(isImp ? (cwKg*2.20462).toFixed(1) : cwKg).replace(/\.0$/,'');
      carrySize.value = String(isImp ? (csCm/2.54).toFixed(0) : csCm);
      overPerKg.value = String(perKg);
      oversizeFee.value = String(over);
      extraBagFee.value = String(extra);
    };
    if (p==='economy23') set(1,23,158,7,115,15,100,75);
    else if (p==='premium32') set(2,32,158,10,115,15,100,75);
    else if (p==='carryon7') set(0,23,158,7,115,15,100,75);
    else if (p==='usdomestic') set(1,23,158,10,115,20,150,100);
  }
  preset.addEventListener('change', ()=>{ if(preset.value!=='custom') applyPreset(); calculate().catch(()=>{}); });
  units.addEventListener('change', ()=>{ if(preset.value!=='custom') applyPreset(); updateBagPlaceholders(); calculate().catch(()=>{}); });

  function makeBagRow(bag) {
    const tr=document.createElement('tr');
    tr.style.cssText='border-bottom:1px solid rgba(255,255,255,0.06);';
    function td(){ const d=document.createElement('td'); d.style.cssText='padding:8px;vertical-align:middle;'; return d; }
    const typeTd=td();
    const typeSel=mkSelect([['checked','Checked'],['carryon','Carry-on']], bag.type||'checked');
    typeSel.style.padding='8px 10px'; typeSel.dataset.role='type';
    typeTd.appendChild(typeSel);

    function numTd(val, role){
      const t=td(); const i=mkInput('number', String(val), {min:'0',step:'0.1'}); i.style.padding='8px 10px'; i.dataset.role=role; t.appendChild(i); return t;
    }
    const wTd=numTd(bag.weight, 'weight');
    const lTd=numTd(bag.l, 'l');
    const wiTd=numTd(bag.w, 'w');
    const hTd=numTd(bag.h, 'h');
    const noteTd=td(); const note=document.createElement('input'); note.type='text'; note.value=bag.note||''; note.placeholder='optional'; note.style.cssText=input+'padding:8px 10px;'; note.dataset.role='note'; noteTd.appendChild(note);
    const actTd=td(); const del=document.createElement('button'); del.type='button'; del.textContent='Remove'; del.style.cssText='padding:7px 10px;border-radius:8px;border:1px solid rgba(239,68,68,0.35);background:transparent;color:#fca5a5;cursor:pointer;font-size:0.78rem;'; actTd.appendChild(del);

    [typeTd,wTd,lTd,wiTd,hTd,noteTd,actTd].forEach(x=>tr.appendChild(x));
    del.addEventListener('click', ()=>{ tr.remove(); calculate().catch(()=>{}); });
    tr.querySelectorAll('input,select').forEach(el=>el.addEventListener('change', ()=>{ calculate().catch(()=>{}); }));
    return tr;
  }

  function addBag(bag){ tbody.appendChild(makeBagRow(bag)); }
  function getBags(){
    return Array.from(tbody.querySelectorAll('tr')).map((tr, idx)=>{
      const g=(role)=>tr.querySelector(`[data-role="${role}"]`);
      return {
        idx: idx+1,
        type: g('type').value,
        weight: Math.max(0, Number(g('weight').value)||0),
        l: Math.max(0, Number(g('l').value)||0),
        w: Math.max(0, Number(g('w').value)||0),
        h: Math.max(0, Number(g('h').value)||0),
        note: g('note').value || ''
      };
    });
  }
  function updateBagPlaceholders(){
    // just recalc; labels are generic
  }

  addChecked.addEventListener('click', ()=>{ addBag({type:'checked', weight: units.value==='imperial'?50:23, l:units.value==='imperial'?28:70, w:units.value==='imperial'?20:50, h:units.value==='imperial'?12:30, note:''}); calculate().catch(()=>{}); });
  addCarry.addEventListener('click', ()=>{ addBag({type:'carryon', weight: units.value==='imperial'?15:7, l:units.value==='imperial'?22:55, w:units.value==='imperial'?14:35, h:units.value==='imperial'?9:25, note:''}); calculate().catch(()=>{}); });

  let last=null;
  function render(res){
    last=res;
    stats.innerHTML='';
    const items=[
      ['Bags Checked', String(res.bags.length), `${res.checkedCount} checked · ${res.carryCount} carry-on`],
      ['Within Allowance', String(res.okCount), res.okCount===res.bags.length ? 'All clear' : `${res.bags.length-res.okCount} need attention`],
      ['Total Extra Weight', (units.value==='imperial' ? (res.totalOverKg*2.20462).toFixed(1)+' lb' : res.totalOverKg.toFixed(1)+' kg'), 'Over the per-bag limits'],
      ['Estimated Extra Fees', money(res.totalFee), 'Editable estimate'],
    ];
    items.forEach(([k,v,s])=>{
      const d=document.createElement('div'); d.style.cssText='padding:12px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);';
      d.innerHTML=`<div style="font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;">${k}</div><div style="font-size:1.25rem;font-weight:800;color:var(--text,#f3f4f6);">${v}</div><div style="font-size:0.75rem;color:#86efac;margin-top:4px;">${s}</div>`;
      stats.appendChild(d);
    });
    const rtbody=rTable.querySelector('tbody'); rtbody.innerHTML='';
    res.rows.forEach(r=>{
      const tr=document.createElement('tr');
      const statusColor = r.fee>0 || r.status!=='OK' ? '#fca5a5' : '#86efac';
      const cells=[`Bag ${r.idx}`, r.type==='carryon'?'Carry-on':'Checked', r.weightLabel, r.sizeLabel, r.status, money(r.fee)];
      cells.forEach((c,i)=>{
        const td=document.createElement('td');
        td.style.cssText='padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);'+(i>=2&&i!==4?'text-align:right;font-variant-numeric:tabular-nums;':'')+(i===4?`color:${statusColor};font-weight:600;`:'')+(i===5?'font-weight:700;':'');
        td.textContent=c;
        tr.appendChild(td);
      });
      rtbody.appendChild(tr);
    });
  }

  async function calculate(){
    progWrap.style.display='flex'; calcBtn.disabled=true; progFill.style.width='5%'; progTxt.textContent='5%';
    const bags=getBags();
    const inc = Math.max(0, Math.floor(Number(includedBags.value)||0));
    const wLimit = Math.max(0, Number(weightLimit.value)||0);
    const sLimit = Math.max(0, Number(sizeLimit.value)||0);
    const cwLimit = Math.max(0, Number(carryWeight.value)||0);
    const csLimit = Math.max(0, Number(carrySize.value)||0);
    const perKgFee = Math.max(0, Number(overPerKg.value)||0); // per kg or per lb depending on unit
    const osFee = Math.max(0, Number(oversizeFee.value)||0);
    const exBagFee = Math.max(0, Number(extraBagFee.value)||0);

    const rows=[]; let totalFee=0; let totalOverKg=0; let okCount=0; let checkedCount=0; let carryCount=0;
    let checkedSeen=0;
    for(let i=0;i<bags.length;i++){
      const b=bags[i];
      const isCarry=b.type==='carryon';
      if(isCarry) carryCount++; else checkedCount++;
      const limitW = isCarry ? cwLimit : wLimit;
      const limitS = isCarry ? csLimit : sLimit;
      const linear = b.l + b.w + b.h;
      const overW = Math.max(0, b.weight - limitW);
      const overS = Math.max(0, linear - limitS);
      let fee=0;
      const reasons=[];
      if (overW>0) { fee += overW * perKgFee; reasons.push(`Overweight by ${overW.toFixed(1)} ${unitW()}`); totalOverKg += toKg(overW); }
      if (overS>0) { fee += osFee; reasons.push(`Oversize by ${overS.toFixed(1)} ${unitL()}`); }
      if (!isCarry) { checkedSeen++; if (checkedSeen > inc) { fee += exBagFee; reasons.push('Extra checked bag'); } }
      const status = reasons.length ? reasons.join(' · ') : 'OK';
      if (reasons.length===0) okCount++;
      totalFee += fee;
      rows.push({ idx:b.idx, type:b.type, weightLabel:`${b.weight.toFixed(1)} ${unitW()}`, sizeLabel:`${linear.toFixed(1)} ${unitL()}`, status, fee, overW, overS });
      const pct = Math.round(10 + ((i+1)/Math.max(1,bags.length))*85);
      progFill.style.width=pct+'%'; progTxt.textContent=pct+'%';
      if (i % 5 === 0) await new Promise(r=>setTimeout(r,0));
    }
    progFill.style.width='100%'; progTxt.textContent='100%';
    render({bags,rows,totalFee,totalOverKg,okCount,checkedCount,carryCount});
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click', ()=>{ calculate().catch((e)=>{ calcBtn.disabled=false; console.error(e); }); });
  resetBtn.addEventListener('click', ()=>{
    units.value='metric'; currency.value='USD'; preset.value='economy23'; applyPreset();
    tbody.innerHTML='';
    addBag({type:'checked', weight:23, l:70, w:50, h:38, note:'Main suitcase'});
    addBag({type:'checked', weight:26, l:75, w:55, h:40, note:'Heavy bag'});
    addBag({type:'carryon', weight:8, l:55, w:35, h:25, note:'Cabin bag'});
    calculate().catch(()=>{});
  });
  copyBtn.addEventListener('click', async ()=>{
    if(!last) return;
    const lines=[`Baggage Allowance Estimate (${currency.value})`,`Bags: ${last.bags.length} (${last.checkedCount} checked, ${last.carryCount} carry-on)`,`Within allowance: ${last.okCount}/${last.bags.length}`,`Total extra weight: ${last.totalOverKg.toFixed(2)} kg`,`Estimated extra fees: ${money(last.totalFee)}`,'','Bag\tType\tWeight\tLinear Size\tStatus\tFee'];
    last.rows.forEach(r=>lines.push(`Bag ${r.idx}\t${r.type}\t${r.weightLabel}\t${r.sizeLabel}\t${r.status}\t${money(r.fee)}`));
    lines.push('', 'Estimate only. Confirm with your airline.');
    try{ await navigator.clipboard.writeText(lines.join('\n')); copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy Results';},1200);}catch{ copyBtn.textContent='Copy failed'; setTimeout(()=>{copyBtn.textContent='Copy Results';},1200);} 
  });

  // initial
  applyPreset();
  addBag({type:'checked', weight:23, l:70, w:50, h:38, note:'Main suitcase'});
  addBag({type:'checked', weight:26, l:75, w:55, h:40, note:'Heavy bag'});
  addBag({type:'carryon', weight:8, l:55, w:35, h:25, note:'Cabin bag'});
  calculate().catch(()=>{});
}
