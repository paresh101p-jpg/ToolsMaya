/*
 * Tire Size & Wheel Fitment Calculator — 100% client-side.
 * Compares two metric tire sizes (e.g. 205/55R16 vs 225/45R17), converts to
 * overall diameter, circumference and revs per mile, shows speedometer error,
 * and works out wheel offset poke / inner clearance from wheel width and ET.
 * Nothing is uploaded.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const labelStyle = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;';
const cellStyle = 'padding:7px 8px;border-bottom:1px solid var(--border);text-align:right;';
const headStyle = 'padding:7px 8px;border-bottom:2px solid var(--border);text-align:right;font-size:0.8rem;color:var(--muted);';
const SVG_NS = 'http://www.w3.org/2000/svg';
const MM_PER_IN = 25.4;

function num(id, fallback) {
  const el = document.getElementById(id);
  if (!el) return fallback || 0;
  const v = parseFloat(el.value);
  return Number.isFinite(v) ? v : 0;
}

export function mount(container) {
  let speedUnit = 'mph';
  let lengthUnit = 'in';

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h2 style="margin:0 0 6px;font-size:1.2rem;">Tire Size &amp; Wheel Fitment Calculator</h2>
        <p style="margin:0;color:var(--muted);font-size:0.88rem;">
          Compare your stock tire with a new size: overall diameter, sidewall, revs per mile,
          speedometer error, wheel offset poke and inner clearance. 100% in your browser — no uploads, no sign-up.
        </p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;margin-bottom:14px;">
          <div>
            <label style="${labelStyle}" for="ts-speed-unit">Speed Unit</label>
            <select id="ts-speed-unit" style="${inputStyle};min-width:120px;">
              <option value="mph">mph</option>
              <option value="kmh">km/h</option>
            </select>
          </div>
          <div>
            <label style="${labelStyle}" for="ts-length-unit">Length Display</label>
            <select id="ts-length-unit" style="${inputStyle};min-width:120px;">
              <option value="in">Inches</option>
              <option value="mm">Millimetres</option>
            </select>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;min-width:0;">
          <fieldset style="border:1px solid var(--border);border-radius:12px;padding:14px;min-width:0;">
            <legend style="font-size:0.86rem;font-weight:700;padding:0 6px;">Stock / Current Setup</legend>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;min-width:0;">
              <div>
                <label style="${labelStyle}" for="ts-s-width">Width (mm)</label>
                <input id="ts-s-width" type="number" min="100" max="400" step="5" value="205" style="${inputStyle}" />
              </div>
              <div>
                <label style="${labelStyle}" for="ts-s-aspect">Aspect (%)</label>
                <input id="ts-s-aspect" type="number" min="20" max="90" step="1" value="55" style="${inputStyle}" />
              </div>
              <div>
                <label style="${labelStyle}" for="ts-s-rim">Rim (in)</label>
                <input id="ts-s-rim" type="number" min="10" max="26" step="0.5" value="16" style="${inputStyle}" />
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:10px;min-width:0;">
              <div>
                <label style="${labelStyle}" for="ts-s-wheel">Wheel Width (in)</label>
                <input id="ts-s-wheel" type="number" min="4" max="14" step="0.5" value="7" style="${inputStyle}" />
              </div>
              <div>
                <label style="${labelStyle}" for="ts-s-offset">Offset ET (mm)</label>
                <input id="ts-s-offset" type="number" min="-50" max="80" step="1" value="45" style="${inputStyle}" />
              </div>
            </div>
          </fieldset>

          <fieldset style="border:1px solid var(--border);border-radius:12px;padding:14px;min-width:0;">
            <legend style="font-size:0.86rem;font-weight:700;padding:0 6px;">New / Target Setup</legend>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;min-width:0;">
              <div>
                <label style="${labelStyle}" for="ts-n-width">Width (mm)</label>
                <input id="ts-n-width" type="number" min="100" max="400" step="5" value="225" style="${inputStyle}" />
              </div>
              <div>
                <label style="${labelStyle}" for="ts-n-aspect">Aspect (%)</label>
                <input id="ts-n-aspect" type="number" min="20" max="90" step="1" value="45" style="${inputStyle}" />
              </div>
              <div>
                <label style="${labelStyle}" for="ts-n-rim">Rim (in)</label>
                <input id="ts-n-rim" type="number" min="10" max="26" step="0.5" value="17" style="${inputStyle}" />
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:10px;min-width:0;">
              <div>
                <label style="${labelStyle}" for="ts-n-wheel">Wheel Width (in)</label>
                <input id="ts-n-wheel" type="number" min="4" max="14" step="0.5" value="8" style="${inputStyle}" />
              </div>
              <div>
                <label style="${labelStyle}" for="ts-n-offset">Offset ET (mm)</label>
                <input id="ts-n-offset" type="number" min="-50" max="80" step="1" value="35" style="${inputStyle}" />
              </div>
            </div>
          </fieldset>
        </div>
        <p style="margin:10px 0 0;color:var(--muted);font-size:0.78rem;">
          Tire format: width / aspect ratio R rim diameter. Offset ET is the distance from the wheel centreline to the mounting face (positive = inboard).
        </p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.02rem;">Size Comparison</h3>
        <div id="ts-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.02rem;">Speedometer Correction</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table id="ts-speed-table" style="width:100%;border-collapse:collapse;font-size:0.86rem;min-width:420px;"></table>
        </div>
        <p id="ts-speed-note" style="margin:10px 0 0;color:var(--muted);font-size:0.8rem;"></p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.02rem;">Wheel Fitment</h3>
        <div id="ts-fitment" style="display:grid;gap:8px;font-size:0.88rem;"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.02rem;">Visual Comparison</h3>
        <div style="overflow-x:auto;min-width:0;">
          <svg id="ts-svg" viewBox="0 0 640 320" width="100%" style="max-width:640px;display:block;" role="img" aria-label="Tire diameter comparison drawing"></svg>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.02rem;">Offset Top View</h3>
        <div style="overflow-x:auto;min-width:0;">
          <svg id="ts-svg-top" viewBox="0 0 640 220" width="100%" style="max-width:640px;display:block;" role="img" aria-label="Wheel width and offset top view drawing"></svg>
        </div>
      </section>

      <section style="display:flex;flex-wrap:wrap;gap:8px;">
        <button id="ts-copy" style="padding:9px 14px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text);cursor:pointer;font-size:0.9rem;">Copy summary</button>
        <button id="ts-reset" style="padding:9px 14px;border:1px solid var(--border);border-radius:8px;background:transparent;color:var(--muted);cursor:pointer;font-size:0.9rem;">Reset</button>
      </section>

      <div id="ts-status" style="font-size:0.85rem;color:var(--muted);min-height:1.4em;"></div>
    </div>
  `;

  const cards = document.getElementById('ts-cards');
  const speedTable = document.getElementById('ts-speed-table');
  const speedNote = document.getElementById('ts-speed-note');
  const fitment = document.getElementById('ts-fitment');
  const svg = document.getElementById('ts-svg');
  const svgTop = document.getElementById('ts-svg-top');
  const status = document.getElementById('ts-status');
  let summaryText = '';

  function fmtLen(mm) {
    if (!Number.isFinite(mm)) return '—';
    if (lengthUnit === 'mm') return mm.toFixed(1) + ' mm';
    return (mm / MM_PER_IN).toFixed(2) + ' in';
  }

  function fmtSpeed(v) {
    return v.toFixed(1) + ' ' + (speedUnit === 'mph' ? 'mph' : 'km/h');
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, String(v));
    return node;
  }

  function statCard(label, value, sub) {
    const box = document.createElement('div');
    box.style.cssText = 'background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:12px;min-width:0;';
    const l = document.createElement('div');
    l.style.cssText = 'font-size:0.76rem;color:var(--muted);';
    l.textContent = label;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.05rem;font-weight:700;margin-top:2px;';
    v.textContent = value;
    box.appendChild(l);
    box.appendChild(v);
    if (sub) {
      const s = document.createElement('div');
      s.style.cssText = 'font-size:0.74rem;color:var(--muted);margin-top:2px;';
      s.textContent = sub;
      box.appendChild(s);
    }
    return box;
  }

  function addRow(table, cells, isHead) {
    const tr = document.createElement('tr');
    for (const c of cells) {
      const el = document.createElement(isHead ? 'th' : 'td');
      el.textContent = c.text;
      el.style.cssText = (isHead ? headStyle : cellStyle) + (c.style || '');
      tr.appendChild(el);
    }
    table.appendChild(tr);
  }

  function tireSpec(w, a, r) {
    const sidewall = w * a / 100;
    const diameter = r * MM_PER_IN + 2 * sidewall;
    const circumference = Math.PI * diameter;
    return {
      width: w,
      aspect: a,
      rim: r,
      sidewall,
      diameter,
      circumference,
      radius: diameter / 2,
      revsMile: 1609344 / circumference,
      revsKm: 1000000 / circumference,
      label: `${w}/${a}R${r}`
    };
  }

  function drawTires(o, n) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const W = 640;
    const H = 320;
    const groundY = H - 34;
    const maxD = Math.max(o.diameter, n.diameter, 1);
    const scale = Math.min(230 / maxD, 230 / maxD);
    const cx1 = 190;
    const cx2 = 450;

    svg.appendChild(svgEl('line', {
      x1: 20, y1: groundY, x2: W - 20, y2: groundY,
      stroke: 'var(--muted)', 'stroke-width': 1.5
    }));

    const items = [
      { spec: o, cx: cx1, name: 'Stock', color: '#64748b' },
      { spec: n, cx: cx2, name: 'New', color: '#38bdf8' }
    ];

    for (const item of items) {
      const rPx = (item.spec.diameter / 2) * scale;
      const rimPx = (item.spec.rim * MM_PER_IN / 2) * scale;
      const cy = groundY - rPx;
      svg.appendChild(svgEl('circle', {
        cx: item.cx, cy, r: rPx,
        fill: 'rgba(56,189,248,0.08)', stroke: item.color, 'stroke-width': 3
      }));
      svg.appendChild(svgEl('circle', {
        cx: item.cx, cy, r: Math.max(rimPx, 8),
        fill: 'none', stroke: item.color, 'stroke-width': 1.5, 'stroke-dasharray': '5 4'
      }));
      const name = svgEl('text', {
        x: item.cx, y: groundY + 24, fill: 'var(--text)', 'font-size': '13',
        'text-anchor': 'middle', 'font-weight': '700'
      });
      name.textContent = item.name + '  ' + item.spec.label;
      svg.appendChild(name);
      const dim = svgEl('text', {
        x: item.cx, y: cy, fill: 'var(--text)', 'font-size': '12', 'text-anchor': 'middle'
      });
      dim.textContent = fmtLen(item.spec.diameter) + ' dia';
      svg.appendChild(dim);
    }

    // Difference bracket between the two diameters.
    const topY = groundY - Math.max(o.diameter, n.diameter) * scale - 18;
    svg.appendChild(svgEl('line', {
      x1: cx1, y1: topY, x2: cx2, y2: topY,
      stroke: 'var(--muted)', 'stroke-width': 1, 'stroke-dasharray': '4 3'
    }));
    const diffText = svgEl('text', {
      x: (cx1 + cx2) / 2, y: topY - 8, fill: 'var(--muted)', 'font-size': '12',
      'text-anchor': 'middle'
    });
    diffText.textContent = 'Diameter change ' + fmtLen(n.diameter - o.diameter);
    svg.appendChild(diffText);
  }

  function drawOffset(o, n) {
    while (svgTop.firstChild) svgTop.removeChild(svgTop.firstChild);
    const W = 640;
    const H = 220;
    const hubX = 320;
    const maxWidth = Math.max(o.widthIn, n.widthIn) * MM_PER_IN;
    const scale = Math.min(240 / Math.max(maxWidth, 1), 240 / Math.max(maxWidth, 1));

    // Hub / fender reference line.
    svgTop.appendChild(svgEl('line', {
      x1: hubX, y1: 16, x2: hubX, y2: H - 16,
      stroke: 'var(--muted)', 'stroke-width': 2, 'stroke-dasharray': '6 4'
    }));
    const hubLabel = svgEl('text', {
      x: hubX + 6, y: 26, fill: 'var(--muted)', 'font-size': '11'
    });
    hubLabel.textContent = 'mounting face';
    svgTop.appendChild(hubLabel);

    const rows = [
      { spec: o, y: 80, name: 'Stock', color: '#64748b' },
      { spec: n, y: 160, name: 'New', color: '#38bdf8' }
    ];
    for (const row of rows) {
      const half = row.spec.widthIn * MM_PER_IN / 2 * scale;
      const offsetPx = row.spec.offset * scale;
      const centerX = hubX + offsetPx;
      const x1 = centerX - half;
      svgTop.appendChild(svgEl('rect', {
        x: x1, y: row.y - 16, width: half * 2, height: 32, rx: 4,
        fill: 'rgba(56,189,248,0.10)', stroke: row.color, 'stroke-width': 2
      }));
      const label = svgEl('text', {
        x: 20, y: row.y + 4, fill: 'var(--text)', 'font-size': '12', 'font-weight': '700'
      });
      label.textContent = row.name;
      svgTop.appendChild(label);
      const spec = svgEl('text', {
        x: 20, y: row.y + 20, fill: 'var(--muted)', 'font-size': '11'
      });
      spec.textContent = row.spec.wheelWidth + 'J ET' + row.spec.offset;
      svgTop.appendChild(spec);
      const outLbl = svgEl('text', {
        x: centerX + half + 6, y: row.y + 4, fill: 'var(--muted)', 'font-size': '11'
      });
      outLbl.textContent = 'outer';
      svgTop.appendChild(outLbl);
    }
  }

  function compute() {
    const o = tireSpec(num('ts-s-width', 205), num('ts-s-aspect', 55), num('ts-s-rim', 16));
    o.wheelWidth = num('ts-s-wheel', 7);
    o.widthIn = o.wheelWidth;
    o.offset = num('ts-s-offset', 45);

    const n = tireSpec(num('ts-n-width', 225), num('ts-n-aspect', 45), num('ts-n-rim', 17));
    n.wheelWidth = num('ts-n-wheel', 8);
    n.widthIn = n.wheelWidth;
    n.offset = num('ts-n-offset', 35);

    const valid = o.width > 0 && o.aspect > 0 && o.rim > 0 && n.width > 0 && n.aspect > 0 && n.rim > 0;
    if (!valid) {
      cards.textContent = 'Enter a complete stock and new tire size to compare.';
      speedTable.textContent = '';
      fitment.textContent = '';
      summaryText = '';
      return;
    }

    const diaDiff = n.diameter - o.diameter;
    const diaPct = (diaDiff / o.diameter) * 100;
    const widthDiff = n.width - o.width;
    const sidewallDiff = n.sidewall - o.sidewall;
    const rideHeight = diaDiff / 2;
    const speedoError = (n.diameter / o.diameter - 1) * 100;
    const revsDiff = n.revsMile - o.revsMile;

    cards.textContent = '';
    cards.appendChild(statCard('Overall Diameter', fmtLen(n.diameter), 'Stock ' + fmtLen(o.diameter)));
    cards.appendChild(statCard('Diameter Change', (diaDiff >= 0 ? '+' : '') + fmtLen(diaDiff), (diaPct >= 0 ? '+' : '') + diaPct.toFixed(1) + '%'));
    cards.appendChild(statCard('Sidewall Height', fmtLen(n.sidewall), 'Stock ' + fmtLen(o.sidewall)));
    cards.appendChild(statCard('Tread Width', fmtLen(n.width), (widthDiff >= 0 ? '+' : '') + widthDiff.toFixed(0) + ' mm'));
    cards.appendChild(statCard('Circumference', fmtLen(n.circumference), 'Stock ' + fmtLen(o.circumference)));
    cards.appendChild(statCard('Revs per Mile', n.revsMile.toFixed(0), 'Stock ' + o.revsMile.toFixed(0)));
    cards.appendChild(statCard('Revs per km', n.revsKm.toFixed(0), 'Stock ' + o.revsKm.toFixed(0)));
    cards.appendChild(statCard('Ride Height Change', (rideHeight >= 0 ? '+' : '') + fmtLen(rideHeight), 'vs stock'));

    // Speedometer table.
    speedTable.textContent = '';
    addRow(speedTable, [
      { text: 'Speedometer shows' },
      { text: 'Actual speed' },
      { text: 'Difference' }
    ], true);
    const speeds = speedUnit === 'mph'
      ? [20, 30, 40, 50, 60, 70, 80, 90]
      : [30, 50, 60, 80, 100, 120, 130, 140];
    for (const shown of speeds) {
      const actual = shown * (n.diameter / o.diameter);
      addRow(speedTable, [
        { text: fmtSpeed(shown) },
        { text: fmtSpeed(actual) },
        { text: (actual - shown >= 0 ? '+' : '') + (actual - shown).toFixed(1) + ' ' + (speedUnit === 'mph' ? 'mph' : 'km/h') }
      ]);
    }
    speedNote.textContent = Math.abs(speedoError) < 0.05
      ? 'The new tire keeps the speedometer accurate.'
      : `Your speedometer will read ${Math.abs(speedoError).toFixed(1)}% ${speedoError > 0 ? 'low' : 'high'} with the new size.`;

    // Fitment math.
    const widthInDiff = (n.wheelWidth - o.wheelWidth) * MM_PER_IN;
    const poke = widthInDiff / 2 + (o.offset - n.offset);
    const innerLoss = widthInDiff / 2 + (n.offset - o.offset);
    const backspaceO = (o.wheelWidth * MM_PER_IN) / 2 + o.offset;
    const backspaceN = (n.wheelWidth * MM_PER_IN) / 2 + n.offset;
    const rideHeightMm = rideHeight;

    fitment.textContent = '';
    const fitRows = [
      ['Wheel width change', (widthInDiff >= 0 ? '+' : '') + fmtLen(widthInDiff), ''],
      ['Offset change (ET)', (n.offset - o.offset >= 0 ? '+' : '') + (n.offset - o.offset).toFixed(0) + ' mm', ''],
      ['Outer poke vs stock', (poke >= 0 ? '+' : '') + fmtLen(poke), poke > 0 ? 'outer lip moves out' : 'outer lip moves in'],
      ['Inner clearance loss', (innerLoss >= 0 ? '+' : '') + fmtLen(innerLoss), innerLoss > 0 ? 'closer to strut / suspension' : 'more inner room'],
      ['Backspace (stock / new)', fmtLen(backspaceO) + ' / ' + fmtLen(backspaceN), ''],
      ['Ride height change', (rideHeightMm >= 0 ? '+' : '') + fmtLen(rideHeightMm), ''],
      ['Speedometer error', (speedoError >= 0 ? '+' : '') + speedoError.toFixed(1) + '%', Math.abs(speedoError) > 3 ? 'recalibration suggested' : 'within normal range']
    ];
    for (const [label, value, note] of fitRows) {
      const b = document.createElement('div');
      b.style.cssText = 'display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--border);';
      const l = document.createElement('span');
      l.style.cssText = 'color:var(--muted);';
      l.textContent = label;
      const v = document.createElement('span');
      v.style.cssText = 'font-weight:600;text-align:right;';
      v.textContent = value + (note ? ' — ' + note : '');
      b.appendChild(l);
      b.appendChild(v);
      fitment.appendChild(b);
    }

    // Warnings.
    const warnings = [];
    if (Math.abs(diaPct) > 3) warnings.push(`Diameter changes ${Math.abs(diaPct).toFixed(1)}% — over the usual 3% limit; expect speedometer, ABS and gearing changes.`);
    if (Math.abs(diaPct) > 5) warnings.push('A change above 5% can cause fender or suspension contact. Test fit before driving.');
    if (poke > 20) warnings.push(`Outer lip pokes ${poke.toFixed(0)} mm further out — check fender coverage and local tire laws.`);
    if (innerLoss > 15) warnings.push(`Inner clearance drops ${innerLoss.toFixed(0)} mm — check strut, brake caliper and suspension arms.`);
    if (n.rim - o.rim >= 2) warnings.push('A 2-inch rim jump needs a brake caliper and tie-rod clearance check.');
    if (n.width - o.width >= 30) warnings.push('A 30 mm wider tread can rub the inner liner at full lock; check steering clearance.');
    if (warnings.length) {
      const box = document.createElement('div');
      box.style.cssText = 'background:rgba(245,158,11,0.10);border:1px solid rgba(245,158,11,0.45);border-radius:10px;padding:12px;margin-top:4px;';
      const title = document.createElement('div');
      title.style.cssText = 'font-weight:700;font-size:0.86rem;margin-bottom:6px;';
      title.textContent = 'Fitment notes';
      box.appendChild(title);
      const ul = document.createElement('ul');
      ul.style.cssText = 'margin:0;padding-left:18px;font-size:0.84rem;line-height:1.55;';
      for (const w of warnings) {
        const li = document.createElement('li');
        li.textContent = w;
        ul.appendChild(li);
      }
      box.appendChild(ul);
      fitment.appendChild(box);
    } else {
      const ok = document.createElement('div');
      ok.style.cssText = 'color:#22c55e;font-size:0.86rem;font-weight:600;';
      ok.textContent = 'No major fitment flags — still test fit and confirm load rating and tire pressure.';
      fitment.appendChild(ok);
    }

    drawTires(o, n);
    drawOffset(o, n);

    summaryText = [
      'TIRE SIZE & WHEEL FITMENT',
      `Stock: ${o.label}  (${fmtLen(o.diameter)} dia, ${o.revsMile.toFixed(0)} rev/mi)`,
      `New:   ${n.label}  (${fmtLen(n.diameter)} dia, ${n.revsMile.toFixed(0)} rev/mi)`,
      `Diameter change: ${(diaDiff >= 0 ? '+' : '')}${fmtLen(diaDiff)} (${diaPct.toFixed(1)}%)`,
      `Speedometer error: ${speedoError.toFixed(1)}%`,
      `Wheel width/offset: ${o.wheelWidth}J ET${o.offset} → ${n.wheelWidth}J ET${n.offset}`,
      `Outer poke: ${poke.toFixed(1)} mm | Inner clearance loss: ${innerLoss.toFixed(1)} mm`,
      `Ride height change: ${rideHeight.toFixed(1)} mm`,
      'Calculated locally at toolsmaya.com'
    ].join('\n');
  }

  const inputs = [
    'ts-s-width', 'ts-s-aspect', 'ts-s-rim', 'ts-s-wheel', 'ts-s-offset',
    'ts-n-width', 'ts-n-aspect', 'ts-n-rim', 'ts-n-wheel', 'ts-n-offset'
  ];
  for (const id of inputs) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.addEventListener('input', compute);
    el.addEventListener('change', compute);
  }

  document.getElementById('ts-speed-unit').addEventListener('change', (e) => {
    speedUnit = e.target.value;
    compute();
  });

  document.getElementById('ts-length-unit').addEventListener('change', (e) => {
    lengthUnit = e.target.value;
    compute();
  });

  document.getElementById('ts-copy').addEventListener('click', () => {
    if (!summaryText) { status.textContent = 'Nothing to copy yet.'; return; }
    status.textContent = 'Summary copied to your clipboard.';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summaryText)
        .catch(() => { status.textContent = 'Copy blocked — select the numbers manually.'; });
    } else {
      status.textContent = 'Copy blocked — select the numbers manually.';
    }
  });

  document.getElementById('ts-reset').addEventListener('click', () => {
    const defaults = {
      'ts-s-width': 205, 'ts-s-aspect': 55, 'ts-s-rim': 16, 'ts-s-wheel': 7, 'ts-s-offset': 45,
      'ts-n-width': 225, 'ts-n-aspect': 45, 'ts-n-rim': 17, 'ts-n-wheel': 8, 'ts-n-offset': 35
    };
    for (const [id, v] of Object.entries(defaults)) {
      const el = document.getElementById(id);
      if (el) el.value = v;
    }
    document.getElementById('ts-speed-unit').value = 'mph';
    document.getElementById('ts-length-unit').value = 'in';
    speedUnit = 'mph';
    lengthUnit = 'in';
    status.textContent = '';
    compute();
  });

  compute();
}
