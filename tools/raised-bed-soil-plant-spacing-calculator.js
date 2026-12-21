export function mount(container) {
  container.replaceChildren();

  const CURRENCIES = [
    { code: 'USD', sym: '$', rate: 1, bagPrice: 8.5 },
    { code: 'EUR', sym: '€', rate: 0.92, bagPrice: 7.8 },
    { code: 'GBP', sym: '£', rate: 0.79, bagPrice: 6.7 },
    { code: 'INR', sym: '₹', rate: 84, bagPrice: 350 },
    { code: 'CAD', sym: 'C$', rate: 1.38, bagPrice: 11.5 },
    { code: 'AUD', sym: 'A$', rate: 1.53, bagPrice: 12.5 },
    { code: 'JPY', sym: '¥', rate: 152, bagPrice: 980 },
    { code: 'AED', sym: 'AED ', rate: 3.67, bagPrice: 30 },
    { code: 'SGD', sym: 'S$', rate: 1.34, bagPrice: 11 },
    { code: 'CHF', sym: 'CHF ', rate: 0.88, bagPrice: 7.5 },
    { code: 'BRL', sym: 'R$', rate: 5.7, bagPrice: 42 },
    { code: 'IDR', sym: 'Rp', rate: 15800, bagPrice: 95000 }
  ];

  const MIXES = {
    mels: { name: "Mel's Mix (1/3 Compost, 1/3 Coco Coir/Peat, 1/3 Vermiculite)", parts: [33.3, 33.3, 33.4] },
    standard: { name: 'Standard Raised Bed (60% Topsoil, 30% Compost, 10% Perlite)', parts: [60, 30, 10] },
    mulch: { name: 'Mulch Top-Up Only (100% Bark/Straw Mulch)', parts: [100, 0, 0] },
    herb: { name: 'Mediterranean / Herb Mix (50% Potting Soil, 30% Sand/Grit, 20% Compost)', parts: [50, 30, 20] }
  };

  const CROPS = [
    { id: 'tomato', name: 'Tomato', spacingIn: 24, good: ['Basil', 'Marigold', 'Carrot', 'Onion'], avoid: ['Cabbage', 'Potato', 'Fennel'], color: '#ef4444' },
    { id: 'pepper', name: 'Bell Pepper', spacingIn: 18, good: ['Basil', 'Onion', 'Spinach', 'Marigold'], avoid: ['Fennel', 'Apricot'], color: '#f97316' },
    { id: 'lettuce', name: 'Lettuce', spacingIn: 8, good: ['Carrot', 'Radish', 'Strawberry', 'Onion'], avoid: ['Celery', 'Parsley'], color: '#22c55e' },
    { id: 'carrot', name: 'Carrot', spacingIn: 3, good: ['Tomato', 'Lettuce', 'Onion', 'Rosemary'], avoid: ['Dill', 'Parsnip'], color: '#fb923c' },
    { id: 'basil', name: 'Basil', spacingIn: 10, good: ['Tomato', 'Pepper', 'Marigold'], avoid: ['Rue', 'Sage'], color: '#10b981' },
    { id: 'spinach', name: 'Spinach', spacingIn: 6, good: ['Strawberry', 'Peas', 'Lettuce'], avoid: ['Potato'], color: '#16a34a' },
    { id: 'strawberry', name: 'Strawberry', spacingIn: 12, good: ['Spinach', 'Lettuce', 'Borage'], avoid: ['Cabbage', 'Broccoli'], color: '#ec4899' },
    { id: 'cucumber', name: 'Cucumber', spacingIn: 12, good: ['Marigold', 'Peas', 'Radish', 'Sunflower'], avoid: ['Potato', 'Sage'], color: '#84cc16' },
    { id: 'marigold', name: 'Marigold (Pest Guard)', spacingIn: 8, good: ['Tomato', 'Pepper', 'Cucumber'], avoid: ['Beans'], color: '#eab308' },
    { id: 'garlic', name: 'Garlic', spacingIn: 6, good: ['Tomato', 'Pepper', 'Spinach'], avoid: ['Peas', 'Beans'], color: '#a855f7' }
  ];

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:880px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;display:grid;gap:12px;';
  const labelStyle = 'display:block;font-size:0.84rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:9px 11px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.93rem;';
  const btnStyle = 'padding:9px 14px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--accent,#10b981);color:#04120c;font-weight:700;cursor:pointer;font-size:0.9rem;';

  // ---- 1. Bed Dimensions & Currency ----
  const dimCard = document.createElement('div');
  dimCard.style.cssText = cardStyle;

  const topRow = document.createElement('div');
  topRow.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;';
  const h1 = document.createElement('div');
  h1.textContent = '1. Raised Bed Dimensions & Soil Mix';
  h1.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const unitSel = document.createElement('select');
  unitSel.style.cssText = inputStyle + 'width:auto;min-width:150px;';
  [['imperial', 'Imperial (ft / in)'], ['metric', 'Metric (m / cm)']].forEach(([val, txt]) => {
    const o = document.createElement('option');
    o.value = val;
    o.textContent = txt;
    unitSel.appendChild(o);
  });
  topRow.append(h1, unitSel);
  dimCard.appendChild(topRow);

  const grid1 = document.createElement('div');
  grid1.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;';

  const makeNum = (label, val, step = '0.5') => {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = label;
    lbl.style.cssText = labelStyle;
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.min = '0.1';
    inp.step = step;
    inp.value = val;
    inp.style.cssText = inputStyle;
    box.append(lbl, inp);
    return { box, lbl, inp };
  };

  const fLen = makeNum('Length (ft)', '8');
  const fWid = makeNum('Width (ft)', '4');
  const fDep = makeNum('Depth (in)', '12', '1');
  const fBeds = makeNum('Number of Beds', '1', '1');
  grid1.append(fLen.box, fWid.box, fDep.box, fBeds.box);
  dimCard.appendChild(grid1);

  const grid2 = document.createElement('div');
  grid2.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;';

  const mixBox = document.createElement('div');
  const mixLbl = document.createElement('label');
  mixLbl.textContent = 'Soil / Mulch Mix';
  mixLbl.style.cssText = labelStyle;
  const mixSel = document.createElement('select');
  mixSel.style.cssText = inputStyle;
  Object.entries(MIXES).forEach(([k, v]) => {
    const o = document.createElement('option');
    o.value = k;
    o.textContent = v.name;
    mixSel.appendChild(o);
  });
  mixBox.append(mixLbl, mixSel);

  const bagBox = document.createElement('div');
  const bagLbl = document.createElement('label');
  bagLbl.textContent = 'Bag Size';
  bagLbl.style.cssText = labelStyle;
  const bagSel = document.createElement('select');
  bagSel.style.cssText = inputStyle;
  [
    ['2', '2 cu ft (56.6 L)'],
    ['1.5', '1.5 cu ft (42.5 L)'],
    ['1', '1 cu ft (28.3 L)'],
    ['1.765', '50 L Bag (1.77 cu ft)']
  ].forEach(([v, t]) => {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = t;
    bagSel.appendChild(o);
  });
  bagBox.append(bagLbl, bagSel);

  const curBox = document.createElement('div');
  const curLbl = document.createElement('label');
  curLbl.textContent = 'Currency & Bag Price';
  curLbl.style.cssText = labelStyle;
  const curRow = document.createElement('div');
  curRow.style.cssText = 'display:flex;gap:6px;';
  const curSel = document.createElement('select');
  curSel.style.cssText = inputStyle + 'width:95px;flex-shrink:0;';
  CURRENCIES.forEach(c => {
    const o = document.createElement('option');
    o.value = c.code;
    o.textContent = c.code;
    curSel.appendChild(o);
  });
  const priceInp = document.createElement('input');
  priceInp.type = 'number';
  priceInp.min = '0';
  priceInp.step = '0.5';
  priceInp.value = '8.5';
  priceInp.style.cssText = inputStyle;
  curRow.append(curSel, priceInp);
  curBox.append(curLbl, curRow);

  grid2.append(mixBox, bagBox, curBox);
  dimCard.appendChild(grid2);
  wrap.appendChild(dimCard);

  // ---- 2. Soil & Cost Results ----
  const resCard = document.createElement('div');
  resCard.style.cssText = cardStyle;
  const resTitle = document.createElement('div');
  resTitle.textContent = 'Soil Volume & Cost Estimate';
  resTitle.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';
  const statsGrid = document.createElement('div');
  statsGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;';
  const mixBreakdown = document.createElement('div');
  mixBreakdown.style.cssText = 'font-size:0.88rem;color:var(--text-muted,#9aa4b2);line-height:1.5;padding:10px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
  resCard.append(resTitle, statsGrid, mixBreakdown);
  wrap.appendChild(resCard);

  // ---- 3. Plant Spacing & Companion Grid ----
  const plantCard = document.createElement('div');
  plantCard.style.cssText = cardStyle;
  const pHeader = document.createElement('div');
  pHeader.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;';
  const pTitle = document.createElement('div');
  pTitle.textContent = '2. Plant Spacing & Companion Planner';
  pTitle.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const pControls = document.createElement('div');
  pControls.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;';
  const cropSel = document.createElement('select');
  cropSel.style.cssText = inputStyle + 'width:auto;min-width:170px;';
  CROPS.forEach(c => {
    const o = document.createElement('option');
    o.value = c.id;
    o.textContent = `${c.name} (${c.spacingIn}" spacing)`;
    cropSel.appendChild(o);
  });

  const patternSel = document.createElement('select');
  patternSel.style.cssText = inputStyle + 'width:auto;min-width:170px;';
  [['square', 'Square Grid'], ['hex', 'Triangular / Offset (+15%)']].forEach(([v, t]) => {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = t;
    patternSel.appendChild(o);
  });
  pControls.append(cropSel, patternSel);
  pHeader.append(pTitle, pControls);

  const plantStats = document.createElement('div');
  plantStats.style.cssText = 'font-size:0.92rem;color:var(--text,#f3f4f6);line-height:1.5;';

  const companionBox = document.createElement('div');
  companionBox.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;';

  const bedVisualWrap = document.createElement('div');
  bedVisualWrap.style.cssText = 'overflow-x:auto;padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
  const bedVisual = document.createElement('div');
  bedVisualWrap.appendChild(bedVisual);

  plantCard.append(pHeader, plantStats, companionBox, bedVisualWrap);
  wrap.appendChild(plantCard);

  // ---- 4. Export & Progress ----
  const actCard = document.createElement('div');
  actCard.style.cssText = cardStyle;
  const actRow = document.createElement('div');
  actRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Plan Summary';
  copyBtn.style.cssText = btnStyle;
  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = 'Download TXT Plan';
  dlBtn.style.cssText = btnStyle + 'background:transparent;color:var(--text,#f3f4f6);';
  const progTxt = document.createElement('span');
  progTxt.style.cssText = 'font-size:0.85rem;color:var(--accent,#10b981);font-weight:600;';
  actRow.append(copyBtn, dlBtn, progTxt);
  actCard.appendChild(actRow);
  wrap.appendChild(actCard);

  container.appendChild(wrap);

  let lastSummaryText = '';

  const makeStat = (title, value, sub) => {
    const b = document.createElement('div');
    b.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.textContent = value;
    v.style.cssText = 'font-size:1.25rem;font-weight:800;color:var(--text,#f3f4f6);';
    const s = document.createElement('div');
    s.textContent = sub;
    s.style.cssText = 'font-size:0.76rem;color:var(--text-muted,#9aa4b2);margin-top:2px;';
    b.append(t, v, s);
    return b;
  };

  function render() {
    const isMetric = unitSel.value === 'metric';
    const rawL = Math.max(0.1, parseFloat(fLen.inp.value) || 0.1);
    const rawW = Math.max(0.1, parseFloat(fWid.inp.value) || 0.1);
    const rawD = Math.max(1, parseFloat(fDep.inp.value) || 1);
    const beds = Math.max(1, Math.round(parseFloat(fBeds.inp.value) || 1));

    const lenFt = isMetric ? rawL * 3.28084 : rawL;
    const widFt = isMetric ? rawW * 3.28084 : rawW;
    const depFt = isMetric ? (rawD / 100) * 3.28084 : rawD / 12;

    const cuFt = lenFt * widFt * depFt * beds;
    const cuYd = cuFt / 27;
    const liters = cuFt * 28.3168;
    const cuM = liters / 1000;

    const bagCuFt = parseFloat(bagSel.value) || 2;
    const bags = Math.ceil(cuFt / bagCuFt);
    const cur = CURRENCIES.find(c => c.code === curSel.value) || CURRENCIES[0];
    const bagPrice = Math.max(0, parseFloat(priceInp.value) || 0);
    const totalCost = bags * bagPrice;

    statsGrid.replaceChildren(
      makeStat('Total Volume', `${cuFt.toFixed(1)} cu ft`, `${cuYd.toFixed(2)} cu yd / ${cuM.toFixed(2)} m³`),
      makeStat('Liters Needed', `${Math.round(liters).toLocaleString()} L`, `${beds} bed(s)`),
      makeStat('Bags Required', `${bags} bags`, `@ ${bagCuFt} cu ft/bag`),
      makeStat('Est. Soil Cost', `${cur.sym}${totalCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}`, `${cur.code} (${cur.sym}${bagPrice}/bag)`)
    );

    const mix = MIXES[mixSel.value] || MIXES.mels;
    const partLabels = mixSel.value === 'mels'
      ? ['Compost', 'Coco Coir / Peat', 'Vermiculite']
      : mixSel.value === 'standard'
        ? ['Topsoil', 'Compost', 'Perlite']
        : mixSel.value === 'herb'
          ? ['Potting Soil', 'Coarse Sand/Grit', 'Compost']
          : ['Bark/Straw Mulch', '', ''];

    const partsText = mix.parts
      .map((pct, i) => pct > 0 ? `${partLabels[i]}: ${((cuFt * pct) / 100).toFixed(1)} cu ft (${Math.round((liters * pct) / 100)} L)` : null)
      .filter(Boolean)
      .join('  •  ');
    mixBreakdown.textContent = `${mix.name} — ${partsText}`;

    // Plant spacing
    const crop = CROPS.find(c => c.id === cropSel.value) || CROPS[0];
    const lenIn = lenFt * 12;
    const widIn = widFt * 12;
    const sp = crop.spacingIn;
    const cols = Math.max(1, Math.floor(lenIn / sp));
    const rows = Math.max(1, Math.floor(widIn / sp));
    let perBed = cols * rows;
    if (patternSel.value === 'hex' && rows > 1) {
      const hexRows = Math.max(1, Math.floor(widIn / (sp * 0.866)));
      perBed = Math.round(cols * hexRows - Math.floor(hexRows / 2));
    }
    const totalPlants = perBed * beds;

    plantStats.textContent = `${crop.name} (${sp}" / ${(sp * 2.54).toFixed(0)} cm spacing): ${perBed} plants per bed (${cols} × ${rows} ${patternSel.value === 'hex' ? 'offset' : 'grid'}) → ${totalPlants} total plants across ${beds} bed(s).`;

    const goodCard = document.createElement('div');
    goodCard.style.cssText = 'padding:10px;border-radius:10px;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);font-size:0.85rem;color:var(--text,#f3f4f6);';
    goodCard.textContent = `Good Companions: ${crop.good.join(', ')}`;

    const badCard = document.createElement('div');
    badCard.style.cssText = 'padding:10px;border-radius:10px;background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);font-size:0.85rem;color:var(--text,#f3f4f6);';
    badCard.textContent = `Avoid Planting Near: ${crop.avoid.join(', ')}`;
    companionBox.replaceChildren(goodCard, badCard);

    // Visual grid (capped at 16x10 dots for clean mobile rendering)
    const showCols = Math.min(cols, 16);
    const showRows = Math.min(rows, 10);
    bedVisual.style.cssText = `display:grid;grid-template-columns:repeat(${showCols},minmax(18px,1fr));gap:6px;max-width:520px;margin:0 auto;`;
    const dots = [];
    for (let r = 0; r < showRows; r++) {
      for (let c = 0; c < showCols; c++) {
        const dot = document.createElement('div');
        dot.style.cssText = `width:18px;height:18px;border-radius:50%;background:${crop.color};margin:auto;opacity:0.9;`;
        dot.title = `${crop.name} #${r * showCols + c + 1}`;
        dots.push(dot);
      }
    }
    bedVisual.replaceChildren(...dots);

    lastSummaryText = [
      'Tools Maya — Raised Bed Soil & Plant Spacing Plan',
      `Bed: ${rawL} x ${rawW} (${isMetric ? 'm' : 'ft'}), Depth: ${rawD} ${isMetric ? 'cm' : 'in'}, Beds: ${beds}`,
      `Volume: ${cuFt.toFixed(1)} cu ft (${cuYd.toFixed(2)} cu yd / ${Math.round(liters)} L)`,
      `Bags (${bagCuFt} cu ft): ${bags} | Est. Cost: ${cur.sym}${totalCost.toFixed(2)} (${cur.code})`,
      `Mix: ${partsText}`,
      `Crop: ${crop.name} (${sp}" spacing) -> ${perBed}/bed (${totalPlants} total)`,
      `Good Companions: ${crop.good.join(', ')} | Avoid: ${crop.avoid.join(', ')}`
    ].join('\n');
  }

  unitSel.addEventListener('change', () => {
    const isMetric = unitSel.value === 'metric';
    fLen.lbl.textContent = isMetric ? 'Length (m)' : 'Length (ft)';
    fWid.lbl.textContent = isMetric ? 'Width (m)' : 'Width (ft)';
    fDep.lbl.textContent = isMetric ? 'Depth (cm)' : 'Depth (in)';
    fLen.inp.value = isMetric ? '2.4' : '8';
    fWid.inp.value = isMetric ? '1.2' : '4';
    fDep.inp.value = isMetric ? '30' : '12';
    render();
  });

  curSel.addEventListener('change', () => {
    const cur = CURRENCIES.find(c => c.code === curSel.value);
    if (cur) priceInp.value = String(cur.bagPrice);
    render();
  });

  [fLen.inp, fWid.inp, fDep.inp, fBeds.inp, mixSel, bagSel, priceInp, cropSel, patternSel].forEach(el => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  function runProgress(label, cb) {
    let p = 0;
    progTxt.textContent = `${label} 0%`;
    const timer = setInterval(() => {
      p += 25;
      progTxt.textContent = `${label} ${Math.min(100, p)}%`;
      if (p >= 100) {
        clearInterval(timer);
        cb();
        setTimeout(() => { progTxt.textContent = ''; }, 2000);
      }
    }, 60);
  }

  copyBtn.addEventListener('click', () => {
    runProgress('Copying...', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(lastSummaryText).catch(() => {});
      progTxt.textContent = 'Copied 100%';
    });
  });

  dlBtn.addEventListener('click', () => {
    runProgress('Exporting...', () => {
      const blob = new Blob([lastSummaryText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'raised-bed-garden-plan.txt';
      a.click();
      URL.revokeObjectURL(url);
      progTxt.textContent = 'Downloaded 100%';
    });
  });

  render();
}
