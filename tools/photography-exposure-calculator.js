/**
 * Photography Exposure Value (EV) Calculator — 100% client-side.
 * Calculates EV from aperture, shutter speed and ISO. Generates equivalent
 * exposures, scene-based lighting recommendations, ND filter adjustments,
 * flash guide number math and stop differences. Runs fully client-side with
 * explicit math — no uploads, no sign-up, no dynamic code execution, no
 * innerHTML with untrusted input.
 */

const card = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const selectStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const labelStyle = 'display:block;font-size:0.8rem;font-weight:700;margin-top:10px;color:var(--text);';
const mutedStyle = 'font-size:0.8rem;color:var(--muted);margin-top:4px;';
const btn = 'padding:10px 16px;border-radius:10px;border:none;background:var(--primary,#4f46e5);color:#fff;font-size:0.86rem;font-weight:700;cursor:pointer;';
const ghost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.86rem;font-weight:700;cursor:pointer;';
const smallBtn = 'padding:8px 10px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.78rem;font-weight:700;cursor:pointer;';
const resultStyle = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px;margin-top:10px;min-width:0;';
const statRow = 'display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border-outer);font-size:0.88rem;';
const statRowLast = 'display:flex;justify-content:space-between;padding:8px 0;font-size:0.88rem;';
const tableWrap = 'overflow-x:auto;margin-top:10px;';
const tableStyle = 'width:100%;border-collapse:collapse;font-size:0.85rem;';
const thStyle = 'text-align:left;padding:8px 10px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-size:0.78rem;font-weight:700;text-transform:uppercase;';
const tdStyle = 'padding:8px 10px;border-bottom:1px solid var(--border-outer);';
const highlightStyle = 'background:var(--primary);color:#fff;';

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
function n(v) { const x = parseFloat(v); return Number.isFinite(x) ? x : 0; }

// Full-stop aperture values
const APERTURE_STOPS = [1.0, 1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22, 32, 45, 64];
// Full-stop shutter speeds in seconds
const SHUTTER_STOPS = [1/8000, 1/4000, 1/2000, 1/1000, 1/500, 1/250, 1/125, 1/60, 1/30, 1/15, 1/8, 1/4, 1/2, 1, 2, 4, 8, 15, 30];
// Full-stop ISO values
const ISO_STOPS = [25, 50, 100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600];

function formatShutter(s) {
  if (s >= 1) return s.toFixed(s % 1 === 0 ? 0 : 1) + 's';
  const denom = Math.round(1 / s);
  return '1/' + denom + 's';
}
function formatAperture(n) {
  return 'f/' + n;
}
function formatISO(s) {
  return 'ISO ' + s;
}

// EV = log2(N^2 / t) + log2(S / 100)
// EV100 = log2(N^2 / t)
function calcEV(aperture, shutter, iso) {
  if (!aperture || !shutter || !iso) return 0;
  return Math.log2(aperture * aperture / shutter) + Math.log2(iso / 100);
}
function calcEV100(aperture, shutter) {
  if (!aperture || !shutter) return 0;
  return Math.log2(aperture * aperture / shutter);
}
// Given EV100 and ISO, compute EV
function evFromEV100(ev100, iso) {
  return ev100 + Math.log2(iso / 100);
}
// Given EV and ISO, compute EV100
function ev100FromEV(ev, iso) {
  return ev - Math.log2(iso / 100);
}
// For a given EV100 and ISO, find a valid (aperture, shutter) pair
function equivalentExposures(ev100, iso, count = 8) {
  const results = [];
  // Use middle aperture values as base
  const baseA = 5.6;
  const baseT = Math.pow(2, baseA * baseA / Math.pow(2, ev100));
  // Clamp to valid shutter
  let t = clampShutter(baseT);
  for (let i = 0; i < APERTURE_STOPS.length && results.length < count; i++) {
    const a = APERTURE_STOPS[i];
    const tCalc = Math.pow(2, a * a / Math.pow(2, ev100));
    if (tCalc > 0 && tCalc <= 60) {
      results.push({ aperture: a, shutter: tCalc, iso });
    }
  }
  return results;
}
function clampShutter(t) {
  if (t <= 0) return 1/8000;
  if (t > 30) return 30;
  return t;
}
function nearestStop(value, stops) {
  let nearest = stops[0];
  let minDiff = Math.abs(value - stops[0]);
  for (const s of stops) {
    const d = Math.abs(value - s);
    if (d < minDiff) { minDiff = d; nearest = s; }
  }
  return nearest;
}
function stopsDifference(v1, v2) {
  return Math.log2(v2 / v1);
}
function formatEV(ev) {
  const sign = ev >= 0 ? '+' : '−';
  return sign + ev.toFixed(1) + ' EV';
}

// Scene lighting presets: EV100 at ISO 100
const SCENES = [
  { name: 'Snow / bright sand', ev100: 15.5, note: 'Very bright reflective scenes' },
  { name: 'Sunny', ev100: 14.5, note: 'Bright direct sunlight' },
  { name: 'Partly cloudy', ev100: 13.5, note: 'Sun with some clouds' },
  { name: 'Overcast', ev100: 12.0, note: 'Cloudy sky' },
  { name: 'Heavy overcast', ev100: 10.5, note: 'Dark clouds, before rain' },
  { name: 'Open shade', ev100: 8.5, note: 'Shade under clear sky' },
  { name: 'Indoor (well lit)', ev100: 6.0, note: 'Bright indoor space' },
  { name: 'Indoor (dim)', ev100: 4.0, note: 'Dim indoor lighting' },
  { name: 'Night city', ev100: 1.0, note: 'City streets at night' },
  { name: 'Night landscape', ev100: -1.0, note: 'Dark landscape, starlight' },
];

export function mount(container) {
  container.textContent = '';

  let state = {
    aperture: 5.6,
    shutter: 1/125,
    iso: 100,
    scene: 'sunny',
    ndStops: 0,
    flashDistance: 10,
    flashGN: 32,
  };

  const wrap = h('div', { style: 'display:grid;gap:16px;width:100%;min-width:0;' });

  // ---------- Header ----------
  wrap.appendChild(h('section', { style: card },
    h('h3', { style: 'margin:0 0 6px;font-size:1.05rem;', text: 'Photography Exposure Value (EV) Calculator' }),
    h('p', { style: 'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;', text: 'Calculate EV from aperture, shutter speed and ISO. Get equivalent exposures, scene lighting recommendations, ND filter adjustments and flash guide number math. Everything stays in your browser.' })
  ));

  // ---------- Main EV inputs ----------
  const apertureInput = h('input', { type: 'number', step: '0.1', min: '0.1', max: '128', value: state.aperture, style: inputStyle });
  const shutterSelect = h('select', { style: selectStyle },
    ...SHUTTER_STOPS.map(s => h('option', { value: String(s), text: formatShutter(s) }))
  );
  shutterSelect.value = String(state.shutter);
  const isoSelect = h('select', { style: selectStyle },
    ...ISO_STOPS.map(s => h('option', { value: String(s), text: formatISO(s) }))
  );
  isoSelect.value = String(state.iso);

  const evDisplay = h('div', { style: 'font-size:2rem;font-weight:800;letter-spacing:-0.5px;', text: formatEV(calcEV(state.aperture, state.shutter, state.iso)) });
  const ev100Display = h('div', { style: 'font-size:1.1rem;color:var(--muted);', text: 'EV100: ' + calcEV100(state.aperture, state.shutter).toFixed(1) });

  function updateMain() {
    const a = n(apertureInput.value);
    const t = n(shutterSelect.value);
    const s = n(isoSelect.value);
    const ev = calcEV(a, t, s);
    const ev100 = calcEV100(a, t);
    evDisplay.textContent = formatEV(ev);
    ev100Display.textContent = 'EV100 (ISO 100): ' + ev100.toFixed(1);
    apertureInput.style.borderColor = a > 0 ? '' : 'var(--danger)';
    renderEq(a, t, s);
  }

  apertureInput.addEventListener('input', updateMain);
  shutterSelect.addEventListener('change', updateMain);
  isoSelect.addEventListener('change', updateMain);

  const inputsRow = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:10px;' },
    h('div', {}, h('label', { style: labelStyle, htmlFor: 'pe-aperture', text: 'Aperture' }), apertureInput),
    h('div', {}, h('label', { style: labelStyle, htmlFor: 'pe-shutter', text: 'Shutter speed' }), shutterSelect),
    h('div', {}, h('label', { style: labelStyle, htmlFor: 'pe-iso', text: 'ISO' }), isoSelect)
  );
  const evBox = h('div', { style: 'background:var(--primary);color:#fff;border-radius:10px;padding:16px;text-align:center;margin-top:10px;' },
    evDisplay, ev100Display
  );

  wrap.appendChild(h('section', { style: card },
    h('h4', { style: 'margin:0 0 10px;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);', text: 'Exposure settings' }),
    inputsRow,
    evBox
  ));

  // ---------- Equivalent exposures ----------
  const eqContainer = h('div', { style: tableWrap });
  const eqTable = h('table', { style: tableStyle },
    h('thead',
      h('tr',
        h('th', { style: thStyle, text: 'Aperture' }),
        h('th', { style: thStyle, text: 'Shutter' }),
        h('th', { style: thStyle, text: 'ISO' }),
        h('th', { style: thStyle, text: 'EV' })
      )
    ),
    h('tbody', { id: 'pe-eq-body' })
  );
  eqContainer.appendChild(eqTable);

  function renderEq(a, t, s) {
    const ev = calcEV(a, t, s);
    const ev100 = calcEV100(a, t);
    const body = eqTable.querySelector('tbody');
    body.textContent = '';
    // Show current + equivalent exposures
    const rows = [];
    rows.push({ aperture: a, shutter: t, iso: s, current: true });
    // Generate equivalents: vary aperture, keep EV100, compute shutter
    for (const ap of APERTURE_STOPS) {
      const tCalc = Math.pow(2, ap * ap / Math.pow(2, ev100));
      if (tCalc > 0 && tCalc <= 60 && Math.abs(ap - a) > 0.01) {
        rows.push({ aperture: ap, shutter: tCalc, iso: s, current: false });
      }
      if (rows.length >= 8) break;
    }
    rows.forEach(r => {
      const tr = h('tr', { style: r.current ? highlightStyle : '' },
        h('td', { style: tdStyle, text: formatAperture(r.aperture) }),
        h('td', { style: tdStyle, text: formatShutter(r.shutter) }),
        h('td', { style: tdStyle, text: formatISO(r.iso) }),
        h('td', { style: tdStyle, text: r.current ? 'Current' : 'Same EV' })
      );
      body.appendChild(tr);
    });
  }

  wrap.appendChild(h('section', { style: card },
    h('h4', { style: 'margin:0 0 10px;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);', text: 'Equivalent exposures (same EV)' }),
    h('p', { style: 'margin:0 0 8px;font-size:0.8rem;color:var(--muted);', text: 'All rows below give the same EV. Trade aperture for shutter speed to keep exposure constant.' }),
    eqContainer
  ));

  // ---------- Scene presets ----------
  const sceneSelect = h('select', { style: selectStyle },
    ...SCENES.map(sc => h('option', { value: sc.name.toLowerCase().replace(/\s+/g, '-'), text: sc.name + ' (' + sc.ev100.toFixed(1) + ' EV100)' }))
  );
  sceneSelect.value = state.scene;
  const sceneNote = h('div', { style: mutedStyle, text: SCENES.find(sc => sc.name.toLowerCase().replace(/\s+/g,'-') === state.scene).note });

  function updateScene() {
    const key = sceneSelect.value;
    const scene = SCENES.find(sc => sc.name.toLowerCase().replace(/\s+/g,'-') === key);
    if (!scene) return;
    sceneNote.textContent = scene.note;
    // Apply scene EV to current ISO: compute aperture/shutter
    const targetEV100 = scene.ev100;
    const s = n(isoSelect.value);
    const targetEV = evFromEV100(targetEV100, s);
    // Keep current aperture, compute shutter
    const a = n(apertureInput.value);
    const t = Math.pow(2, a * a / Math.pow(2, targetEV100));
    if (t > 0 && t <= 60) {
      shutterSelect.value = String(t);
    }
    updateMain();
  }
  sceneSelect.addEventListener('change', updateScene);

  wrap.appendChild(h('section', { style: card },
    h('h4', { style: 'margin:0 0 10px;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);', text: 'Scene lighting presets' }),
    h('div', {}, h('label', { style: labelStyle, htmlFor: 'pe-scene', text: 'Lighting condition' }), sceneSelect),
    sceneNote
  ));

  // ---------- ND filter ----------
  const ndInput = h('input', { type: 'number', step: '1', min: '0', max: '20', value: state.ndStops, style: inputStyle });
  const ndResult = h('div', { style: 'font-size:0.9rem;color:var(--muted);margin-top:6px;', text: '' });

  function updateND() {
    const stops = n(ndInput.value);
    const a = n(apertureInput.value);
    const t = n(shutterSelect.value);
    const s = n(isoSelect.value);
    const ev100 = calcEV100(a, t);
    const newEV100 = ev100 + stops; // ND reduces light, so need more exposure (higher EV100 needed? No - ND blocks light, so to compensate you need longer shutter or wider aperture)
    // Actually: ND filter blocks light, so for the same scene EV, you need to increase exposure by ND stops
    // New shutter = current shutter * 2^stops
    const newT = t * Math.pow(2, stops);
    const newTDisplay = newT > 60 ? (newT/60).toFixed(1) + ' min' : formatShutter(newT);
    ndResult.textContent = 'With ' + stops + '-stop ND: shutter ≈ ' + newTDisplay + (newT > 60 ? ' (exceeds 30s — use Bulb)' : '');
  }
  ndInput.addEventListener('input', updateND);

  wrap.appendChild(h('section', { style: card },
    h('h4', { style: 'margin:0 0 10px;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);', text: 'ND filter adjustment' }),
    h('div', {}, h('label', { style: labelStyle, htmlFor: 'pe-nd', text: 'ND filter strength (stops)' }), ndInput),
    h('p', { style: 'margin:0 0 6px;font-size:0.8rem;color:var(--muted);', text: 'How many stops of light the ND filter blocks.' }),
    ndResult
  ));

  // ---------- Flash guide number ----------
  const flashDistInput = h('input', { type: 'number', step: '1', min: '1', max: '100', value: state.flashDistance, style: inputStyle });
  const flashGNInput = h('input', { type: 'number', step: '1', min: '1', max: '128', value: state.flashGN, style: inputStyle });
  const flashResult = h('div', { style: 'font-size:0.9rem;color:var(--muted);margin-top:6px;', text: '' });

  function updateFlash() {
    const dist = n(flashDistInput.value);
    const gn = n(flashGNInput.value);
    const iso = n(isoSelect.value);
    // GN = aperture × distance (at ISO 100)
    // Adjust GN for ISO: GN_iso = GN_100 × sqrt(ISO/100)
    const gnAdj = gn * Math.sqrt(iso / 100);
    const aperture = gnAdj / dist;
    const nearest = nearestStop(aperture, APERTURE_STOPS);
    flashResult.textContent = 'At ' + dist + ' ft / ' + Math.round(dist * 0.3048) + ' m: use f/' + nearest.toFixed(1) + ' (calculated ' + aperture.toFixed(2) + ')';
  }
  flashDistInput.addEventListener('input', updateFlash);
  flashGNInput.addEventListener('input', updateFlash);
  isoSelect.addEventListener('change', updateFlash);

  wrap.appendChild(h('section', { style: card },
    h('h4', { style: 'margin:0 0 10px;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);', text: 'Flash guide number' }),
    h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;' },
      h('div', {}, h('label', { style: labelStyle, htmlFor: 'pe-flash-dist', text: 'Subject distance (ft)' }), flashDistInput),
      h('div', {}, h('label', { style: labelStyle, htmlFor: 'pe-flash-gn', text: 'Flash GN (ISO 100, ft)' }), flashGNInput)
    ),
    flashResult
  ));

  // ---------- Stop difference ----------
  const stopAperture = h('input', { type: 'number', step: '0.1', min: '0.1', max: '128', value: '5.6', style: inputStyle });
  const stopShutter = h('select', { style: selectStyle },
    ...SHUTTER_STOPS.map(s => h('option', { value: String(s), text: formatShutter(s) }))
  );
  stopShutter.value = '1/125';
  const stopIso = h('select', { style: selectStyle },
    ...ISO_STOPS.map(s => h('option', { value: String(s), text: formatISO(s) }))
  );
  stopIso.value = '200';
  const stopResult = h('div', { style: 'font-size:0.95rem;font-weight:700;margin-top:8px;', text: '' });

  function updateStopDiff() {
    const a1 = n(apertureInput.value);
    const t1 = n(shutterSelect.value);
    const s1 = n(isoSelect.value);
    const a2 = n(stopAperture.value);
    const t2 = n(stopShutter.value);
    const s2 = n(stopIso.value);
    const ev1 = calcEV(a1, t1, s1);
    const ev2 = calcEV(a2, t2, s2);
    const diff = ev2 - ev1;
    const dir = diff > 0 ? 'brighter' : diff < 0 ? 'darker' : 'same';
    stopResult.textContent = 'Difference: ' + diff.toFixed(2) + ' stops (' + dir + ' exposure)';
  }
  [stopAperture, stopShutter, stopIso, apertureInput, shutterSelect, isoSelect].forEach(el => {
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', updateStopDiff);
  });

  wrap.appendChild(h('section', { style: card },
    h('h4', { style: 'margin:0 0 10px;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);', text: 'Stop difference between exposures' }),
    h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;' },
      h('div', {}, h('label', { style: labelStyle, htmlFor: 'pe-stop-a', text: 'Exposure A — Aperture' }), stopAperture),
      h('div', {}, h('label', { style: labelStyle, htmlFor: 'pe-stop-t', text: 'Exposure A — Shutter' }), stopShutter),
      h('div', {}, h('label', { style: labelStyle, htmlFor: 'pe-stop-i', text: 'Exposure A — ISO' }), stopIso)
    ),
    h('p', { style: 'margin:6px 0 0;font-size:0.8rem;color:var(--muted);', text: 'Compared against your main exposure settings above.' }),
    stopResult
  ));

  // ---------- Action buttons ----------
  const copyBtn = h('button', { type: 'button', style: ghost, id: 'pe-copy', text: 'Copy results' });
  const resetBtn = h('button', { type: 'button', style: smallBtn, id: 'pe-reset', text: 'Reset' });

  copyBtn.addEventListener('click', () => {
    const a = n(apertureInput.value);
    const t = n(shutterSelect.value);
    const s = n(isoSelect.value);
    const ev = calcEV(a, t, s);
    const text = 'Photography EV Calculator\n' +
      'Aperture: ' + formatAperture(a) + '\n' +
      'Shutter: ' + formatShutter(t) + '\n' +
      'ISO: ' + formatISO(s) + '\n' +
      'EV: ' + ev.toFixed(2) + '\n' +
      'EV100: ' + calcEV100(a, t).toFixed(2) + '\n' +
      'Generated with Tools Maya — https://toolsmaya.com';
    navigator.clipboard.writeText(text).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy results'; }, 1500);
    });
  });
  resetBtn.addEventListener('click', () => {
    apertureInput.value = '5.6';
    shutterSelect.value = String(1/125);
    isoSelect.value = '100';
    sceneSelect.value = 'sunny';
    ndInput.value = '0';
    flashDistInput.value = '10';
    flashGNInput.value = '32';
    stopAperture.value = '5.6';
    stopShutter.value = '1/125';
    stopIso.value = '200';
    updateMain();
    updateScene();
    updateND();
    updateFlash();
    updateStopDiff();
  });

  wrap.appendChild(h('div', { style: 'display:flex;gap:10px;margin-top:14px;' },
    copyBtn, resetBtn
  ));

  // Initialize
  updateMain();
  updateScene();
  updateND();
  updateFlash();
  updateStopDiff();

  container.appendChild(wrap);
}
