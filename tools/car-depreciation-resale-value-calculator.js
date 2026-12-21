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
  title.textContent = 'Car Depreciation & Resale Value Calculator';
  const sub = document.createElement('p');
  sub.style.cssText = 'margin:0;color:var(--text-muted,#9aa4b2);font-size:0.86rem;line-height:1.5;';
  sub.textContent = 'Estimate how much your car will be worth over time. Adjust price, vehicle type, mileage, and ownership years to see year-by-year depreciation.';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;';

  function mkField(lblText, el) {
    const d = document.createElement('div');
    const l = document.createElement('label');
    l.textContent = lblText; l.style.cssText = label;
    d.appendChild(l); d.appendChild(el); return d;
  }
  function mkInput(type, val, attrs={}) {
    const i = document.createElement('input'); i.type = type; i.value = val; i.style.cssText = input;
    Object.entries(attrs).forEach(([k,v])=>i.setAttribute(k,v)); return i;
  }
  function mkSelect(opts, val) {
    const s = document.createElement('select'); s.style.cssText = input;
    opts.forEach(([v,t])=>{ const o=document.createElement('option'); o.value=v; o.textContent=t; if(v===val) o.selected=true; s.appendChild(o); });
    return s;
  }

  const currency = mkSelect([['USD','USD ($)'],['EUR','EUR (€)'],['GBP','GBP (£)'],['INR','INR (₹)'],['CAD','CAD (C$)'],['AUD','AUD (A$)'],['JPY','JPY (¥)'],['AED','AED'],['SGD','SGD (S$)'],['CHF','CHF'],['CNY','CNY (¥)'],['SAR','SAR']], 'USD');
  const price = mkInput('number','35000',{min:'0',step:'500'});
  const vehicleType = mkSelect([['sedan','Sedan'],['suv','SUV / Crossover'],['truck','Pickup Truck'],['luxury','Luxury / Premium'],['ev','Electric Vehicle (EV)'],['hybrid','Hybrid'],['sports','Sports / Coupe']], 'sedan');
  const age = mkInput('number','0',{min:'0',max:'30',step:'1'});
  const mileage = mkInput('number','12000',{min:'0',step:'500'});
  const years = mkInput('number','7',{min:'1',max:'20',step:'1'});
  const condition = mkSelect([['excellent','Excellent'],['good','Good'],['fair','Fair'],['poor','Poor']], 'good');

  grid.appendChild(mkField('Currency', currency));
  grid.appendChild(mkField('Purchase / Current Price', price));
  grid.appendChild(mkField('Vehicle Type', vehicleType));
  grid.appendChild(mkField('Current Age (years)', age));
  grid.appendChild(mkField('Annual Mileage (miles/year)', mileage));
  grid.appendChild(mkField('Years to Project', years));
  grid.appendChild(mkField('Condition', condition));

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';
  const calcBtn = document.createElement('button');
  calcBtn.type='button'; calcBtn.textContent='Calculate Depreciation';
  calcBtn.style.cssText='padding:11px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;';
  const resetBtn = document.createElement('button');
  resetBtn.type='button'; resetBtn.textContent='Reset';
  resetBtn.style.cssText='padding:11px 18px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';
  const progWrap = document.createElement('div');
  progWrap.style.cssText='flex:1;min-width:160px;display:none;gap:8px;align-items:center;';
  const progBar = document.createElement('div'); progBar.style.cssText='flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progFill = document.createElement('div'); progFill.style.cssText='height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#22c55e);transition:width .12s;';
  progBar.appendChild(progFill);
  const progTxt = document.createElement('span'); progTxt.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;'; progTxt.textContent='0%';
  progWrap.appendChild(progBar); progWrap.appendChild(progTxt);
  btnRow.appendChild(calcBtn); btnRow.appendChild(resetBtn); btnRow.appendChild(progWrap);

  inCard.appendChild(title); inCard.appendChild(sub); inCard.appendChild(grid); inCard.appendChild(btnRow);

  const summaryCard = document.createElement('div');
  summaryCard.style.cssText = card;
  const stats = document.createElement('div');
  stats.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;';
  summaryCard.appendChild(stats);

  const chartCard = document.createElement('div');
  chartCard.style.cssText = card + 'display:grid;gap:10px;';
  const chartTitle = document.createElement('div'); chartTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; chartTitle.textContent='Resale Value Over Time';
  const chart = document.createElement('div'); chart.style.cssText='display:grid;gap:8px;';
  chartCard.appendChild(chartTitle); chartCard.appendChild(chart);

  const tableCard = document.createElement('div');
  tableCard.style.cssText = card + 'display:grid;gap:10px;';
  const tTitle = document.createElement('div'); tTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; tTitle.textContent='Year-by-Year Breakdown';
  const tWrap = document.createElement('div'); tWrap.style.cssText='overflow-x:auto;';
  const table = document.createElement('table');
  table.style.cssText='width:100%;border-collapse:collapse;font-size:0.86rem;min-width:620px;';
  table.innerHTML = '<thead><tr>'+
    '<th style="text-align:left;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Year</th>'+
    '<th style="text-align:right;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Est. Value</th>'+
    '<th style="text-align:right;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Yearly Loss</th>'+
    '<th style="text-align:right;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Total Depreciation</th>'+
    '<th style="text-align:right;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Value Retained</th>'+
    '</tr></thead><tbody></tbody>';
  tWrap.appendChild(table);
  const copyBtn = document.createElement('button');
  copyBtn.type='button'; copyBtn.textContent='Copy Results';
  copyBtn.style.cssText='padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:start;';
  const note = document.createElement('p');
  note.style.cssText='margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  note.textContent='Estimate only. Real resale value depends on brand, trim, accidents, maintenance, local demand, and market conditions. This tool runs 100% in your browser.';
  tableCard.appendChild(tTitle); tableCard.appendChild(tWrap); tableCard.appendChild(copyBtn); tableCard.appendChild(note);

  wrap.appendChild(inCard); wrap.appendChild(summaryCard); wrap.appendChild(chartCard); wrap.appendChild(tableCard);
  container.replaceChildren(wrap);

  const symbols = {USD:'$',EUR:'€',GBP:'£',INR:'₹',CAD:'C$',AUD:'A$',JPY:'¥',AED:'AED ',SGD:'S$',CHF:'CHF ',CNY:'¥',SAR:'SAR '};
  function fmt(n) {
    const cur = currency.value;
    const sym = symbols[cur] || '';
    const abs = Math.abs(n);
    const opts = {maximumFractionDigits: (cur==='JPY'?0:0), minimumFractionDigits:0};
    return (n<0?'-':'') + sym + abs.toLocaleString('en-US', opts);
  }
  function fmtPct(n){ return (n*100).toFixed(1)+'%'; }

  // Depreciation curves: year 1 drop, then annual rates (approximate market patterns)
  const curves = {
    sedan:   [0.20,0.15,0.12,0.10,0.09,0.08,0.07,0.07,0.06,0.06,0.05,0.05,0.05,0.04,0.04,0.04,0.03,0.03,0.03,0.03],
    suv:     [0.18,0.14,0.11,0.10,0.09,0.08,0.07,0.06,0.06,0.06,0.05,0.05,0.04,0.04,0.04,0.03,0.03,0.03,0.03,0.03],
    truck:   [0.15,0.12,0.10,0.09,0.08,0.07,0.07,0.06,0.06,0.05,0.05,0.04,0.04,0.04,0.03,0.03,0.03,0.03,0.03,0.03],
    luxury:  [0.24,0.17,0.14,0.12,0.10,0.09,0.08,0.07,0.06,0.06,0.05,0.05,0.04,0.04,0.04,0.03,0.03,0.03,0.03,0.03],
    ev:      [0.28,0.16,0.13,0.11,0.10,0.09,0.08,0.07,0.06,0.06,0.05,0.05,0.04,0.04,0.04,0.03,0.03,0.03,0.03,0.03],
    hybrid:  [0.18,0.13,0.11,0.10,0.09,0.08,0.07,0.06,0.06,0.05,0.05,0.05,0.04,0.04,0.04,0.03,0.03,0.03,0.03,0.03],
    sports:  [0.22,0.15,0.12,0.10,0.09,0.08,0.07,0.07,0.06,0.06,0.05,0.05,0.04,0.04,0.04,0.03,0.03,0.03,0.03,0.03],
  };
  const condMult = {excellent:0.97, good:1.0, fair:1.08, poor:1.18};
  const mileageBase = 12000;

  function rateFor(type, yearIndex, annualMiles, cond) {
    const arr = curves[type] || curves.sedan;
    const base = arr[Math.min(yearIndex, arr.length-1)];
    const mileFactor = 1 + ((annualMiles - mileageBase) / 10000) * 0.03; // +/- 3% per 10k miles
    const condFactor = condMult[cond] || 1;
    const r = base * Math.max(0.7, Math.min(1.5, mileFactor)) * condFactor;
    return Math.max(0.02, Math.min(0.35, r));
  }

  let lastResult = null;

  function render(result) {
    lastResult = result;
    // summary
    stats.innerHTML = '';
    const items = [
      ['Starting Value', fmt(result.startPrice), 'Your input price'],
      ['Value After ' + result.years + ' Year(s)', fmt(result.endValue), fmtPct(result.endValue / result.startPrice) + ' retained'],
      ['Total Depreciation', fmt(result.startPrice - result.endValue), fmtPct((result.startPrice - result.endValue)/result.startPrice) + ' lost'],
      ['Avg. Loss Per Year', fmt((result.startPrice - result.endValue)/result.years), 'Over projection period'],
    ];
    items.forEach(([k,v,s])=>{
      const d=document.createElement('div');
      d.style.cssText='padding:12px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);';
      d.innerHTML=`<div style="font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;">${k}</div><div style="font-size:1.25rem;font-weight:800;color:var(--text,#f3f4f6);">${v}</div><div style="font-size:0.75rem;color:#86efac;margin-top:4px;">${s}</div>`;
      stats.appendChild(d);
    });

    // chart
    chart.innerHTML='';
    const max = result.startPrice || 1;
    result.rows.forEach((r)=>{
      const row=document.createElement('div'); row.style.cssText='display:grid;grid-template-columns:56px 1fr 90px;gap:8px;align-items:center;';
      const yr=document.createElement('div'); yr.style.cssText='font-size:0.78rem;color:var(--text-muted,#9aa4b2);'; yr.textContent=r.label;
      const barWrap=document.createElement('div'); barWrap.style.cssText='height:14px;background:rgba(255,255,255,0.06);border-radius:999px;overflow:hidden;';
      const bar=document.createElement('div'); bar.style.cssText=`height:100%;width:${Math.max(2,(r.value/max)*100)}%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;`;
      barWrap.appendChild(bar);
      const val=document.createElement('div'); val.style.cssText='font-size:0.78rem;color:var(--text,#f3f4f6);text-align:right;font-variant-numeric:tabular-nums;'; val.textContent=fmt(r.value);
      row.appendChild(yr); row.appendChild(barWrap); row.appendChild(val); chart.appendChild(row);
    });

    // table
    const tbody = table.querySelector('tbody'); tbody.innerHTML='';
    result.rows.forEach((r)=>{
      const tr=document.createElement('tr');
      tr.innerHTML = `<td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);">${r.label}</td>`+
        `<td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;font-variant-numeric:tabular-nums;">${fmt(r.value)}</td>`+
        `<td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#fca5a5;">${r.loss===0?'—':'- '+fmt(r.loss)}</td>`+
        `<td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#fca5a5;">${fmt(result.startPrice-r.value)}</td>`+
        `<td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#86efac;font-weight:600;">${fmtPct(r.value/result.startPrice)}</td>`;
      tbody.appendChild(tr);
    });
  }

  async function calculate() {
    const p = Math.max(0, Number(price.value)||0);
    const t = vehicleType.value;
    const startAge = Math.max(0, Math.min(30, Math.floor(Number(age.value)||0)));
    const miles = Math.max(0, Number(mileage.value)||0);
    const yrs = Math.max(1, Math.min(20, Math.floor(Number(years.value)||1)));
    const cond = condition.value;
    if (p <= 0) { summaryCard.querySelector('div').innerHTML = '<div style="color:#fca5a5;">Please enter a valid price.</div>'; return; }
    progWrap.style.display='flex'; calcBtn.disabled=true;
    const rows=[];
    // If car already has age, we need to back-calc implied original? No - user gave current price as starting point.
    // So year 0 = now (current age), project forward.
    let current = p;
    rows.push({label:`Now (Year ${startAge})`, value:current, loss:0});
    for (let i=1;i<=yrs;i++){
      const yearIndex = startAge + i - 1; // depreciation year of life
      const rate = rateFor(t, yearIndex, miles, cond);
      const loss = current * rate;
      current = Math.max(0, current - loss);
      rows.push({label:`Year ${startAge + i}`, value:current, loss});
      const pct = Math.round((i/yrs)*100);
      progFill.style.width=pct+'%'; progTxt.textContent=pct+'%';
      if (i % 3 === 0) await new Promise(res=>setTimeout(res,0));
    }
    progFill.style.width='100%'; progTxt.textContent='100%';
    render({startPrice:p, endValue:current, years:yrs, rows, type:t, startAge, miles, cond});
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click', ()=>{ calculate().catch((e)=>{ calcBtn.disabled=false; progTxt.textContent='Err'; console.error(e); }); });
  resetBtn.addEventListener('click', ()=>{
    currency.value='USD'; price.value='35000'; vehicleType.value='sedan'; age.value='0'; mileage.value='12000'; years.value='7'; condition.value='good';
    calculate().catch(()=>{});
  });
  copyBtn.addEventListener('click', async ()=>{
    if (!lastResult) return;
    const lines = [`Car Depreciation Estimate (${lastResult.type}, ${lastResult.cond})`, `Start: ${fmt(lastResult.startPrice)} | After ${lastResult.years}y: ${fmt(lastResult.endValue)} | Lost: ${fmt(lastResult.startPrice-lastResult.endValue)}`, '', 'Year\tValue\tYearly Loss\tTotal Depreciation\tRetained'];
    lastResult.rows.forEach(r=>{ lines.push(`${r.label}\t${fmt(r.value)}\t${r.loss?'-'+fmt(r.loss):'-'}\t${fmt(lastResult.startPrice-r.value)}\t${fmtPct(r.value/lastResult.startPrice)}`); });
    try { await navigator.clipboard.writeText(lines.join('\n')); copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy Results';},1200); }
    catch { copyBtn.textContent='Copy failed'; setTimeout(()=>{copyBtn.textContent='Copy Results';},1200); }
  });

  // auto calc
  calculate().catch(()=>{});
}
