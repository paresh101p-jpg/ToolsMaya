/*
 * Unit Converter — 70+ Units across 12 Categories
 * 100% client-side, offline-ready, no ads, no sign-up.
 */

const CATEGORIES = {
  length: {
    label: 'Length & Distance',
    base: 'm',
    units: {
      m: { name: 'Meter (m)', f: 1 },
      km: { name: 'Kilometer (km)', f: 1000 },
      cm: { name: 'Centimeter (cm)', f: 0.01 },
      mm: { name: 'Millimeter (mm)', f: 0.001 },
      um: { name: 'Micrometer (µm)', f: 1e-6 },
      nm: { name: 'Nanometer (nm)', f: 1e-9 },
      mi: { name: 'Mile (mi)', f: 1609.344 },
      yd: { name: 'Yard (yd)', f: 0.9144 },
      ft: { name: 'Foot (ft)', f: 0.3048 },
      in: { name: 'Inch (in)', f: 0.0254 },
      nmi: { name: 'Nautical Mile (nmi)', f: 1852 },
    },
  },
  weight: {
    label: 'Weight & Mass',
    base: 'kg',
    units: {
      kg: { name: 'Kilogram (kg)', f: 1 },
      g: { name: 'Gram (g)', f: 0.001 },
      mg: { name: 'Milligram (mg)', f: 1e-6 },
      ug: { name: 'Microgram (µg)', f: 1e-9 },
      t: { name: 'Metric Tonne (t)', f: 1000 },
      lb: { name: 'Pound (lb)', f: 0.45359237 },
      oz: { name: 'Ounce (oz)', f: 0.028349523125 },
      st: { name: 'Stone (st)', f: 6.35029318 },
    },
  },
  temperature: {
    label: 'Temperature',
    special: true,
    units: {
      c: { name: 'Celsius (°C)' },
      f: { name: 'Fahrenheit (°F)' },
      k: { name: 'Kelvin (K)' },
      r: { name: 'Rankine (°R)' },
    },
  },
  volume: {
    label: 'Volume & Capacity',
    base: 'l',
    units: {
      l: { name: 'Liter (L)', f: 1 },
      ml: { name: 'Milliliter (mL)', f: 0.001 },
      m3: { name: 'Cubic Meter (m³)', f: 1000 },
      cm3: { name: 'Cubic Centimeter (cm³)', f: 0.001 },
      gal: { name: 'US Gallon (gal)', f: 3.785411784 },
      qt: { name: 'US Quart (qt)', f: 0.946352946 },
      pt: { name: 'US Pint (pt)', f: 0.473176473 },
      cup: { name: 'US Cup', f: 0.2365882365 },
      floz: { name: 'US Fluid Ounce (fl oz)', f: 0.0295735295625 },
      tbsp: { name: 'Tablespoon (tbsp)', f: 0.01478676478125 },
      tsp: { name: 'Teaspoon (tsp)', f: 0.00492892159375 },
    },
  },
  area: {
    label: 'Area',
    base: 'm2',
    units: {
      m2: { name: 'Square Meter (m²)', f: 1 },
      km2: { name: 'Square Kilometer (km²)', f: 1e6 },
      cm2: { name: 'Square Centimeter (cm²)', f: 1e-4 },
      mm2: { name: 'Square Millimeter (mm²)', f: 1e-6 },
      ha: { name: 'Hectare (ha)', f: 10000 },
      acre: { name: 'Acre', f: 4046.8564224 },
      ft2: { name: 'Square Foot (ft²)', f: 0.09290304 },
      in2: { name: 'Square Inch (in²)', f: 0.00064516 },
      yd2: { name: 'Square Yard (yd²)', f: 0.83612736 },
      mi2: { name: 'Square Mile (mi²)', f: 2589988.110336 },
    },
  },
  speed: {
    label: 'Speed & Velocity',
    base: 'ms',
    units: {
      ms: { name: 'Meter/sec (m/s)', f: 1 },
      kmh: { name: 'Kilometer/hour (km/h)', f: 1 / 3.6 },
      mph: { name: 'Mile/hour (mph)', f: 0.44704 },
      knot: { name: 'Knot (kn)', f: 0.5144444444 },
      fts: { name: 'Foot/sec (ft/s)', f: 0.3048 },
      mach: { name: 'Mach (at sea level)', f: 340.29 },
    },
  },
  data: {
    label: 'Data & Digital Storage',
    base: 'b',
    units: {
      bit: { name: 'Bit (b)', f: 0.125 },
      b: { name: 'Byte (B)', f: 1 },
      kb: { name: 'Kilobyte (KB, 1000)', f: 1e3 },
      mb: { name: 'Megabyte (MB, 1000²)', f: 1e6 },
      gb: { name: 'Gigabyte (GB, 1000³)', f: 1e9 },
      tb: { name: 'Terabyte (TB, 1000⁴)', f: 1e12 },
      pb: { name: 'Petabyte (PB, 1000⁵)', f: 1e15 },
      kib: { name: 'Kibibyte (KiB, 1024)', f: 1024 },
      mib: { name: 'Mebibyte (MiB, 1024²)', f: 1048576 },
      gib: { name: 'Gibibyte (GiB, 1024³)', f: 1073741824 },
    },
  },
  time: {
    label: 'Time',
    base: 's',
    units: {
      s: { name: 'Second (s)', f: 1 },
      ms: { name: 'Millisecond (ms)', f: 0.001 },
      us: { name: 'Microsecond (µs)', f: 1e-6 },
      min: { name: 'Minute (min)', f: 60 },
      h: { name: 'Hour (h)', f: 3600 },
      d: { name: 'Day (d)', f: 86400 },
      wk: { name: 'Week (wk)', f: 604800 },
      mo: { name: 'Month (avg 30.44d)', f: 2629746 },
      yr: { name: 'Year (365.25d)', f: 31557600 },
    },
  },
  pressure: {
    label: 'Pressure',
    base: 'pa',
    units: {
      pa: { name: 'Pascal (Pa)', f: 1 },
      kpa: { name: 'Kilopascal (kPa)', f: 1000 },
      mpa: { name: 'Megapascal (MPa)', f: 1e6 },
      bar: { name: 'Bar', f: 100000 },
      mbar: { name: 'Millibar (mbar)', f: 100 },
      psi: { name: 'PSI (lb/in²)', f: 6894.757293168 },
      atm: { name: 'Atmosphere (atm)', f: 101325 },
      torr: { name: 'Torr (mmHg)', f: 133.322368421 },
    },
  },
  energy: {
    label: 'Energy',
    base: 'j',
    units: {
      j: { name: 'Joule (J)', f: 1 },
      kj: { name: 'Kilojoule (kJ)', f: 1000 },
      mj: { name: 'Megajoule (MJ)', f: 1e6 },
      cal: { name: 'Calorie (cal)', f: 4.184 },
      kcal: { name: 'Kilocalorie (kcal)', f: 4184 },
      wh: { name: 'Watt-hour (Wh)', f: 3600 },
      kwh: { name: 'Kilowatt-hour (kWh)', f: 3600000 },
      btu: { name: 'BTU', f: 1055.05585262 },
    },
  },
  power: {
    label: 'Power',
    base: 'w',
    units: {
      w: { name: 'Watt (W)', f: 1 },
      kw: { name: 'Kilowatt (kW)', f: 1000 },
      mw: { name: 'Megawatt (MW)', f: 1e6 },
      hp: { name: 'Horsepower (hp)', f: 745.699871582 },
      btuh: { name: 'BTU/hour', f: 0.29307107 },
    },
  },
  angle: {
    label: 'Angle',
    base: 'deg',
    units: {
      deg: { name: 'Degree (°)', f: 1 },
      rad: { name: 'Radian (rad)', f: 180 / Math.PI },
      grad: { name: 'Gradian (grad)', f: 0.9 },
      arcmin: { name: 'Arcminute (′)', f: 1 / 60 },
      arcsec: { name: 'Arcsecond (″)', f: 1 / 3600 },
      turn: { name: 'Turn / Revolution', f: 360 },
    },
  },
};

function convertTemp(val, from, to) {
  let c;
  if (from === 'c') c = val;
  else if (from === 'f') c = (val - 32) * (5 / 9);
  else if (from === 'k') c = val - 273.15;
  else if (from === 'r') c = (val - 491.67) * (5 / 9);
  else c = val;

  if (to === 'c') return c;
  if (to === 'f') return c * (9 / 5) + 32;
  if (to === 'k') return c + 273.15;
  if (to === 'r') return (c + 273.15) * (9 / 5);
  return c;
}

function convertValue(catKey, val, from, to) {
  const cat = CATEGORIES[catKey];
  if (!cat || !Number.isFinite(val)) return 0;
  if (cat.special) return convertTemp(val, from, to);
  const fromF = cat.units[from]?.f ?? 1;
  const toF = cat.units[to]?.f ?? 1;
  return (val * fromF) / toF;
}

function formatNum(n, precision) {
  if (!Number.isFinite(n)) return '0';
  if (precision !== 'auto') {
    const p = Number(precision);
    return Number(n.toFixed(p)).toString();
  }
  if (Math.abs(n) !== 0 && (Math.abs(n) < 1e-5 || Math.abs(n) >= 1e9)) {
    return n.toExponential(6);
  }
  return Number(n.toPrecision(8)).toString();
}

export function mount(container) {
  container.textContent = '';

  const styleEl = document.createElement('style');
  styleEl.textContent = `
    .uc-wrap { max-width: 960px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; }
    .uc-card { background: var(--surface); border: 1px solid var(--border-outer); border-radius: 14px; padding: 18px; }
    .uc-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
    .uc-tab { padding: 7px 12px; border-radius: 999px; border: 1px solid var(--border-outer); background: var(--bg); color: var(--text); font-size: 0.82rem; font-weight: 600; cursor: pointer; }
    .uc-tab.active { background: var(--accent, #2563eb); color: #fff; border-color: transparent; }
    .uc-row { display: grid; grid-template-columns: 1fr auto 1fr; gap: 12px; align-items: end; }
    @media (max-width: 680px) { .uc-row { grid-template-columns: 1fr; } }
    .uc-label { display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 6px; color: var(--text); }
    .uc-input, .uc-select { width: 100%; padding: 10px 12px; border: 1px solid var(--border-outer); border-radius: 8px; background: var(--bg); color: var(--text); font-size: 0.95rem; box-sizing: border-box; }
    .uc-btn { padding: 10px 14px; border-radius: 8px; border: 1px solid var(--border-outer); background: var(--surface); color: var(--text); font-weight: 600; font-size: 0.85rem; cursor: pointer; }
    .uc-btn-primary { background: var(--accent, #2563eb); color: #fff; border-color: transparent; }
    .uc-table-wrap { overflow-x: auto; }
    .uc-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
    .uc-table th, .uc-table td { padding: 9px 8px; border-bottom: 1px solid var(--border-outer); text-align: left; }
  `;
  container.appendChild(styleEl);

  const wrap = document.createElement('div');
  wrap.className = 'uc-wrap';
  container.appendChild(wrap);

  // Category Tabs Card
  const tabCard = document.createElement('div');
  tabCard.className = 'uc-card';
  const tabsDiv = document.createElement('div');
  tabsDiv.className = 'uc-tabs';
  tabCard.appendChild(tabsDiv);
  wrap.appendChild(tabCard);

  // Converter Card
  const convCard = document.createElement('div');
  convCard.className = 'uc-card';
  wrap.appendChild(convCard);

  const row = document.createElement('div');
  row.className = 'uc-row';
  convCard.appendChild(row);

  // From Box
  const fromBox = document.createElement('div');
  const fromLbl = document.createElement('label');
  fromLbl.className = 'uc-label';
  fromLbl.textContent = 'From';
  const fromSel = document.createElement('select');
  fromSel.className = 'uc-select';
  fromSel.style.marginBottom = '8px';
  const fromInp = document.createElement('input');
  fromInp.type = 'number';
  fromInp.step = 'any';
  fromInp.value = '1';
  fromInp.className = 'uc-input';
  fromBox.append(fromLbl, fromSel, fromInp);

  // Swap Button
  const swapBtn = document.createElement('button');
  swapBtn.className = 'uc-btn';
  swapBtn.textContent = '⇄ Swap';
  swapBtn.style.height = '42px';

  // To Box
  const toBox = document.createElement('div');
  const toLbl = document.createElement('label');
  toLbl.className = 'uc-label';
  toLbl.textContent = 'To';
  const toSel = document.createElement('select');
  toSel.className = 'uc-select';
  toSel.style.marginBottom = '8px';
  const toInp = document.createElement('input');
  toInp.type = 'text';
  toInp.readOnly = true;
  toInp.className = 'uc-input';
  toInp.style.fontWeight = '700';
  toBox.append(toLbl, toSel, toInp);

  row.append(fromBox, swapBtn, toBox);

  // Controls Bar
  const ctrlBar = document.createElement('div');
  ctrlBar.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:14px;';
  const leftCtrl = document.createElement('div');
  leftCtrl.style.cssText = 'display:flex;align-items:center;gap:8px;';
  const precLbl = document.createElement('span');
  precLbl.style.fontSize = '0.84rem';
  precLbl.textContent = 'Precision:';
  const precSel = document.createElement('select');
  precSel.className = 'uc-select';
  precSel.style.width = 'auto';
  ['auto', '2', '4', '6', '8'].forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p;
    opt.textContent = p === 'auto' ? 'Auto' : `${p} decimals`;
    precSel.appendChild(opt);
  });
  leftCtrl.append(precLbl, precSel);

  const rightCtrl = document.createElement('div');
  rightCtrl.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';
  const copyBtn = document.createElement('button');
  copyBtn.className = 'uc-btn uc-btn-primary';
  copyBtn.textContent = 'Copy Result';
  const csvBtn = document.createElement('button');
  csvBtn.className = 'uc-btn';
  csvBtn.textContent = 'Export All (CSV)';
  rightCtrl.append(copyBtn, csvBtn);

  ctrlBar.append(leftCtrl, rightCtrl);
  convCard.appendChild(ctrlBar);

  // All Units Comparison Table Card
  const allCard = document.createElement('div');
  allCard.className = 'uc-card';
  const allTitle = document.createElement('div');
  allTitle.style.cssText = 'font-weight:700;font-size:0.98rem;margin-bottom:10px;';
  allTitle.textContent = 'All Units at a Glance';
  const tableWrap = document.createElement('div');
  tableWrap.className = 'uc-table-wrap';
  allCard.append(allTitle, tableWrap);
  wrap.appendChild(allCard);

  let activeCat = 'length';
  const tabBtns = {};

  function populateUnits(catKey) {
    activeCat = catKey;
    Object.keys(tabBtns).forEach((k) => {
      tabBtns[k].classList.toggle('active', k === catKey);
    });
    const units = CATEGORIES[catKey].units;
    const keys = Object.keys(units);
    fromSel.textContent = '';
    toSel.textContent = '';
    keys.forEach((k) => {
      const o1 = document.createElement('option');
      o1.value = k;
      o1.textContent = units[k].name;
      fromSel.appendChild(o1);

      const o2 = document.createElement('option');
      o2.value = k;
      o2.textContent = units[k].name;
      toSel.appendChild(o2);
    });
    fromSel.value = keys[0];
    toSel.value = keys[1] || keys[0];
    updateConversion();
  }

  function updateConversion() {
    const val = Number(fromInp.value);
    const prec = precSel.value;
    const out = convertValue(activeCat, val, fromSel.value, toSel.value);
    toInp.value = formatNum(out, prec);

    // Update All Units Table
    tableWrap.textContent = '';
    const tbl = document.createElement('table');
    tbl.className = 'uc-table';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    ['Unit', 'Converted Value'].forEach((h) => {
      const th = document.createElement('th');
      th.textContent = h;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    tbl.appendChild(thead);

    const tbody = document.createElement('tbody');
    const units = CATEGORIES[activeCat].units;
    Object.keys(units).forEach((k) => {
      const tr = document.createElement('tr');
      const td1 = document.createElement('td');
      td1.textContent = units[k].name;
      const td2 = document.createElement('td');
      td2.style.fontWeight = k === toSel.value ? '700' : '400';
      td2.textContent = formatNum(convertValue(activeCat, val, fromSel.value, k), prec);
      tr.append(td1, td2);
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    tableWrap.appendChild(tbl);
  }

  Object.keys(CATEGORIES).forEach((k) => {
    const btn = document.createElement('button');
    btn.className = 'uc-tab';
    btn.textContent = CATEGORIES[k].label;
    btn.addEventListener('click', () => populateUnits(k));
    tabBtns[k] = btn;
    tabsDiv.appendChild(btn);
  });

  fromInp.addEventListener('input', updateConversion);
  fromSel.addEventListener('change', updateConversion);
  toSel.addEventListener('change', updateConversion);
  precSel.addEventListener('change', updateConversion);

  swapBtn.addEventListener('click', () => {
    const tmp = fromSel.value;
    fromSel.value = toSel.value;
    toSel.value = tmp;
    updateConversion();
  });

  copyBtn.addEventListener('click', async () => {
    const text = `${fromInp.value} ${CATEGORIES[activeCat].units[fromSel.value].name} = ${toInp.value} ${CATEGORIES[activeCat].units[toSel.value].name}`;
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Result'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy failed';
    }
  });

  csvBtn.addEventListener('click', () => {
    const val = Number(fromInp.value);
    const prec = precSel.value;
    const units = CATEGORIES[activeCat].units;
    const rows = [['Unit', 'Value']];
    Object.keys(units).forEach((k) => {
      rows.push([`"${units[k].name}"`, formatNum(convertValue(activeCat, val, fromSel.value, k), prec)]);
    });
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `unit-converter-${activeCat}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  populateUnits('length');
}
