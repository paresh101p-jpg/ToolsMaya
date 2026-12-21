export function mount(container) {
  container.replaceChildren();

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:860px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;display:grid;gap:12px;';
  const labelStyle = 'display:block;font-size:0.84rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:9px 11px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.93rem;';
  const btnStyle = 'padding:9px 14px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--accent,#10b981);color:#04120c;font-weight:700;cursor:pointer;font-size:0.9rem;';

  // ---- 1. Inputs & Presets ----
  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle;

  const topRow = document.createElement('div');
  topRow.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;';
  const h1 = document.createElement('div');
  h1.textContent = '1. Weather Conditions';
  h1.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const unitSel = document.createElement('select');
  unitSel.style.cssText = inputStyle + 'width:auto;min-width:170px;';
  [['imperial', 'Imperial (°F, mph)'], ['metric', 'Metric (°C, km/h)']].forEach(([v, t]) => {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = t;
    unitSel.appendChild(o);
  });
  topRow.append(h1, unitSel);
  inCard.appendChild(topRow);

  const grid1 = document.createElement('div');
  grid1.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;';

  const makeField = (label, val, min, max, step = '1') => {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = label;
    lbl.style.cssText = labelStyle;
    const inp = document.createElement('input');
    inp.type = 'number';
    if (min !== null) inp.min = min;
    if (max !== null) inp.max = max;
    inp.step = step;
    inp.value = val;
    inp.style.cssText = inputStyle;
    box.append(lbl, inp);
    return { box, lbl, inp };
  };

  const fTemp = makeField('Air Temperature (°F)', '88', -80, 140, '0.5');
  const fHum = makeField('Relative Humidity (%)', '65', 0, 100, '1');
  const fWind = makeField('Wind Speed (mph)', '8', 0, 200, '0.5');
  grid1.append(fTemp.box, fHum.box, fWind.box);
  inCard.appendChild(grid1);

  const presetRow = document.createElement('div');
  presetRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;';
  const pLbl = document.createElement('span');
  pLbl.textContent = 'Presets:';
  pLbl.style.cssText = 'font-size:0.82rem;color:var(--text-muted,#9aa4b2);';
  presetRow.appendChild(pLbl);

  const PRESETS = [
    { name: 'Summer Heatwave', f: 96, h: 68, w: 5 },
    { name: 'Humid Monsoon', f: 86, h: 88, w: 7 },
    { name: 'Winter Blizzard', f: 14, h: 55, w: 25 },
    { name: 'Crisp Spring', f: 68, h: 45, w: 6 }
  ];
  PRESETS.forEach(p => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.name;
    b.style.cssText = 'padding:6px 10px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.8rem;cursor:pointer;';
    b.addEventListener('click', () => {
      const isMetric = unitSel.value === 'metric';
      fTemp.inp.value = isMetric ? ((p.f - 32) * 5 / 9).toFixed(1) : String(p.f);
      fHum.inp.value = String(p.h);
      fWind.inp.value = isMetric ? (p.w * 1.60934).toFixed(1) : String(p.w);
      render();
    });
    presetRow.appendChild(b);
  });
  inCard.appendChild(presetRow);
  wrap.appendChild(inCard);

  // ---- 2. Results Dashboard ----
  const resCard = document.createElement('div');
  resCard.style.cssText = cardStyle;
  const resTitle = document.createElement('div');
  resTitle.textContent = '2. Feels-Like & Comfort Metrics';
  resTitle.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const statsGrid = document.createElement('div');
  statsGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';

  const advisoryBox = document.createElement('div');
  advisoryBox.style.cssText = 'padding:12px;border-radius:10px;font-size:0.9rem;line-height:1.5;color:var(--text,#f3f4f6);';

  resCard.append(resTitle, statsGrid, advisoryBox);
  wrap.appendChild(resCard);

  // ---- 3. Export ----
  const actCard = document.createElement('div');
  actCard.style.cssText = cardStyle;
  const actRow = document.createElement('div');
  actRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Weather Report';
  copyBtn.style.cssText = btnStyle;
  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = 'Download TXT Report';
  dlBtn.style.cssText = btnStyle + 'background:transparent;color:var(--text,#f3f4f6);';
  const progTxt = document.createElement('span');
  progTxt.style.cssText = 'font-size:0.85rem;color:var(--accent,#10b981);font-weight:600;';
  actRow.append(copyBtn, dlBtn, progTxt);
  actCard.appendChild(actRow);
  wrap.appendChild(actCard);

  container.appendChild(wrap);

  let lastReport = '';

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

  function calcHeatIndexF(T, RH) {
    if (T < 80) return T;
    let hi = -42.379 + 2.04901523 * T + 10.14333127 * RH - 0.22475541 * T * RH
      - 0.00683783 * T * T - 0.05481717 * RH * RH + 0.00122874 * T * T * RH
      + 0.00085282 * T * RH * RH - 0.00000199 * T * T * RH * RH;
    if (RH < 13 && T >= 80 && T <= 112) {
      hi -= ((13 - RH) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17);
    } else if (RH > 85 && T >= 80 && T <= 87) {
      hi += ((RH - 85) / 10) * ((87 - T) / 5);
    }
    return hi;
  }

  function calcWindChillF(T, V) {
    if (T > 50 || V < 3) return T;
    return 35.74 + 0.6215 * T - 35.75 * Math.pow(V, 0.16) + 0.4275 * T * Math.pow(V, 0.16);
  }

  function fmtTemp(f, isMetric) {
    const c = (f - 32) * 5 / 9;
    return isMetric ? `${c.toFixed(1)} °C` : `${f.toFixed(1)} °F`;
  }

  function fmtAlt(f, isMetric) {
    const c = (f - 32) * 5 / 9;
    return isMetric ? `${f.toFixed(1)} °F` : `${c.toFixed(1)} °C`;
  }

  function render() {
    const isMetric = unitSel.value === 'metric';
    const rawT = parseFloat(fTemp.inp.value) || 0;
    const rh = Math.min(100, Math.max(1, parseFloat(fHum.inp.value) || 1));
    const rawW = Math.max(0, parseFloat(fWind.inp.value) || 0);

    const tempF = isMetric ? rawT * 9 / 5 + 32 : rawT;
    const tempC = (tempF - 32) * 5 / 9;
    const windMph = isMetric ? rawW / 1.60934 : rawW;

    const hiF = calcHeatIndexF(tempF, rh);
    const wcF = calcWindChillF(tempF, windMph);
    const feelsF = tempF >= 80 ? hiF : tempF <= 50 && windMph >= 3 ? wcF : tempF;

    // Dew Point (Magnus)
    const a = 17.625, b = 243.04;
    const alpha = Math.log(rh / 100) + (a * tempC) / (b + tempC);
    const dewC = (b * alpha) / (a - alpha);
    const dewF = dewC * 9 / 5 + 32;

    // Wet-Bulb (Stull)
    const wbC = tempC * Math.atan(0.151977 * Math.sqrt(rh + 8.313659))
      + Math.atan(tempC + rh) - Math.atan(rh - 1.676331)
      + 0.00391838 * Math.pow(rh, 1.5) * Math.atan(0.023101 * rh) - 4.686035;
    const wbF = wbC * 9 / 5 + 32;

    const dewComfort = dewF < 55 ? 'Dry & Crisp' : dewF < 65 ? 'Comfortable' : dewF < 70 ? 'Sticky / Humid' : 'Oppressive';

    statsGrid.replaceChildren(
      makeStat('Feels Like', fmtTemp(feelsF, isMetric), fmtAlt(feelsF, isMetric)),
      makeStat('Heat Index', fmtTemp(hiF, isMetric), tempF < 80 ? 'Applies at ≥ 80°F (27°C)' : fmtAlt(hiF, isMetric)),
      makeStat('Wind Chill', fmtTemp(wcF, isMetric), tempF > 50 || windMph < 3 ? 'Applies at ≤ 50°F & ≥ 3 mph' : fmtAlt(wcF, isMetric)),
      makeStat('Dew Point', fmtTemp(dewF, isMetric), `${dewComfort} (${fmtAlt(dewF, isMetric)})`),
      makeStat('Wet-Bulb Temp', fmtTemp(wbF, isMetric), fmtAlt(wbF, isMetric))
    );

    let adv = 'Safe / Comfortable: Normal outdoor conditions. Stay hydrated during exercise.';
    let bg = 'rgba(16,185,129,0.12)';
    let bd = 'rgba(16,185,129,0.35)';
    if (hiF >= 103) {
      adv = 'Danger (Extreme Heat): Heat cramps and heat exhaustion likely. Limit strenuous outdoor activity.';
      bg = 'rgba(239,68,68,0.14)'; bd = 'rgba(239,68,68,0.4)';
    } else if (hiF >= 90) {
      adv = 'Extreme Caution (Heat): Heat exhaustion possible with prolonged exposure. Drink water frequently.';
      bg = 'rgba(249,115,22,0.14)'; bd = 'rgba(249,115,22,0.4)';
    } else if (wcF <= 0) {
      adv = 'Danger (Severe Wind Chill): Exposed skin can develop frostbite within 15–30 minutes. Wear insulated layers.';
      bg = 'rgba(59,130,246,0.16)'; bd = 'rgba(59,130,246,0.4)';
    } else if (wcF <= 25) {
      adv = 'Cold Advisory: Dress in windproof layers, hat, and gloves for outdoor time.';
      bg = 'rgba(59,130,246,0.12)'; bd = 'rgba(59,130,246,0.3)';
    }
    advisoryBox.style.background = bg;
    advisoryBox.style.border = `1px solid ${bd}`;
    advisoryBox.textContent = `Outdoor Safety Advisory: ${adv}`;

    lastReport = [
      'Tools Maya — Weather & Comfort Report',
      `Air Temp: ${fmtTemp(tempF, isMetric)} | Humidity: ${rh}% | Wind: ${rawW} ${isMetric ? 'km/h' : 'mph'}`,
      `Feels Like: ${fmtTemp(feelsF, isMetric)} (${fmtAlt(feelsF, isMetric)})`,
      `Heat Index: ${fmtTemp(hiF, isMetric)} | Wind Chill: ${fmtTemp(wcF, isMetric)}`,
      `Dew Point: ${fmtTemp(dewF, isMetric)} (${dewComfort}) | Wet-Bulb: ${fmtTemp(wbF, isMetric)}`,
      `Advisory: ${adv}`
    ].join('\n');
  }

  unitSel.addEventListener('change', () => {
    const isMetric = unitSel.value === 'metric';
    const curT = parseFloat(fTemp.inp.value) || 0;
    const curW = parseFloat(fWind.inp.value) || 0;
    fTemp.lbl.textContent = isMetric ? 'Air Temperature (°C)' : 'Air Temperature (°F)';
    fWind.lbl.textContent = isMetric ? 'Wind Speed (km/h)' : 'Wind Speed (mph)';
    fTemp.inp.value = isMetric ? ((curT - 32) * 5 / 9).toFixed(1) : (curT * 9 / 5 + 32).toFixed(1);
    fWind.inp.value = isMetric ? (curW * 1.60934).toFixed(1) : (curW / 1.60934).toFixed(1);
    render();
  });

  [fTemp.inp, fHum.inp, fWind.inp].forEach(el => {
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
      if (navigator.clipboard) navigator.clipboard.writeText(lastReport).catch(() => {});
      progTxt.textContent = 'Copied 100%';
    });
  });

  dlBtn.addEventListener('click', () => {
    runProgress('Exporting...', () => {
      const blob = new Blob([lastReport], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'weather-comfort-report.txt';
      a.click();
      URL.revokeObjectURL(url);
      progTxt.textContent = 'Downloaded 100%';
    });
  });

  render();
}
