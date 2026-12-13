/*
 * Stair & Railing Calculator — 100% client-side.
 * Works out riser count and height, tread depth, total run, stringer
 * length, pitch angle, IRC-style code checks, a material take-off and a
 * live side-elevation drawing. Nothing leaves the browser.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const labelStyle = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;';
const cellStyle = 'padding:7px 8px;border-bottom:1px solid var(--border);';
const headStyle = 'padding:7px 8px;border-bottom:2px solid var(--border);text-align:left;font-size:0.8rem;color:var(--muted);';
const SVG_NS = 'http://www.w3.org/2000/svg';

function val(id) {
  const el = document.getElementById(id);
  if (!el) return 0;
  const v = parseFloat(el.value);
  return Number.isFinite(v) ? v : 0;
}

export function mount(container) {
  let unit = 'in'; // 'in' or 'cm'

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h2 style="margin:0 0 6px;font-size:1.2rem;">Stair &amp; Railing Calculator</h2>
        <p style="margin:0;color:var(--muted);font-size:0.88rem;">
          Riser count &amp; height, tread and run, stringer length, pitch angle, IRC code checks,
          railing and baluster take-off, plus a live side elevation.
          100% in your browser — no uploads, no sign-up.
        </p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="${labelStyle}" for="st-unit">Measurement Units</label>
            <select id="st-unit" style="${inputStyle}">
              <option value="in">Inches (US / IRC)</option>
              <option value="cm">Centimetres (metric)</option>
            </select>
          </div>
          <div>
            <label style="${labelStyle}" for="st-mode">Riser Sizing</label>
            <select id="st-mode" style="${inputStyle}">
              <option value="target">Target riser height</option>
              <option value="steps">Fixed number of steps</option>
            </select>
          </div>
          <div>
            <label style="${labelStyle}" for="st-rise">Total Rise <span class="st-unit-label">(in)</span></label>
            <input id="st-rise" type="number" min="1" step="0.1" value="108" style="${inputStyle}" />
          </div>
          <div id="st-target-wrap">
            <label style="${labelStyle}" for="st-riser">Target Riser <span class="st-unit-label">(in)</span></label>
            <input id="st-riser" type="number" min="1" step="0.1" value="7.5" style="${inputStyle}" />
          </div>
          <div id="st-steps-wrap" style="display:none;">
            <label style="${labelStyle}" for="st-steps">Number of Risers</label>
            <input id="st-steps" type="number" min="3" max="40" step="1" value="15" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="st-tread">Tread Depth <span class="st-unit-label">(in)</span></label>
            <input id="st-tread" type="number" min="1" step="0.1" value="10.5" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="st-width">Stair Width <span class="st-unit-label">(in)</span></label>
            <input id="st-width" type="number" min="12" step="0.5" value="36" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="st-nosing">Nosing <span class="st-unit-label">(in)</span></label>
            <input id="st-nosing" type="number" min="0" step="0.05" value="1" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="st-handrail">Handrail Height <span class="st-unit-label">(in)</span></label>
            <input id="st-handrail" type="number" min="0" step="0.5" value="36" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="st-baluster">Baluster Gap <span class="st-unit-label">(in)</span></label>
            <input id="st-baluster" type="number" min="1" step="0.1" value="4" style="${inputStyle}" />
          </div>
        </div>
        <label style="display:flex;align-items:center;gap:8px;margin-top:14px;font-size:0.9rem;cursor:pointer;">
          <input id="st-rail-check" type="checkbox" checked />
          <span>Include a handrail, balusters and newel posts in the take-off</span>
        </label>
      </section>

      <section id="st-results" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;"></section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.02rem;">Code Checks (IRC-style)</h3>
        <div id="st-checks" style="display:grid;gap:8px;font-size:0.88rem;"></div>
        <p style="margin:10px 0 0;color:var(--muted);font-size:0.78rem;">Always confirm with your local building department — codes vary by jurisdiction.</p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.02rem;">Side Elevation</h3>
        <div style="overflow-x:auto;min-width:0;">
          <svg id="st-svg" viewBox="0 0 640 340" width="100%" style="max-width:640px;display:block;" role="img" aria-label="Stair side elevation drawing"></svg>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.02rem;">Material Take-Off</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table id="st-materials" style="width:100%;border-collapse:collapse;font-size:0.86rem;min-width:460px;"></table>
        </div>
      </section>

      <section style="display:flex;flex-wrap:wrap;gap:8px;">
        <button id="st-copy" style="padding:9px 14px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text);cursor:pointer;font-size:0.9rem;">Copy summary</button>
        <button id="st-reset" style="padding:9px 14px;border:1px solid var(--border);border-radius:8px;background:transparent;color:var(--muted);cursor:pointer;font-size:0.9rem;">Reset</button>
      </section>

      <div id="st-status" style="font-size:0.85rem;color:var(--muted);min-height:1.4em;"></div>
    </div>
  `;

  const results = document.getElementById('st-results');
  const checks = document.getElementById('st-checks');
  const svg = document.getElementById('st-svg');
  const materials = document.getElementById('st-materials');
  const status = document.getElementById('st-status');
  let summaryText = '';

  function toIn(v) {
    return unit === 'cm' ? v / 2.54 : v;
  }

  function fmtLen(inches) {
    if (!Number.isFinite(inches)) return '—';
    if (unit === 'cm') return (inches * 2.54).toFixed(1) + ' cm';
    const ft = Math.floor(inches / 12);
    const rem = inches - ft * 12;
    return ft > 0 ? `${ft}′ ${rem.toFixed(1)}″` : `${rem.toFixed(2)}″`;
  }

  function labelSuffix(suffix) {
    return unit === 'cm' ? '(cm)' : '(in)';
  }

  function updateUnitLabels() {
    document.querySelectorAll('.st-unit-label').forEach((el) => {
      el.textContent = labelSuffix();
    });
  }

  function switchUnit(nextUnit) {
    if (nextUnit === unit) return;
    const factor = nextUnit === 'cm' ? 2.54 : 1 / 2.54;
    for (const id of ['st-rise', 'st-riser', 'st-tread', 'st-width', 'st-nosing', 'st-handrail', 'st-baluster']) {
      const el = document.getElementById(id);
      if (!el) continue;
      const v = parseFloat(el.value);
      if (Number.isFinite(v)) el.value = (v * factor).toFixed(2).replace(/\.00$/, '');
    }
    unit = nextUnit;
    updateUnitLabels();
    compute();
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

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, String(v));
    return node;
  }

  function statCard(label, value, sub) {
    const box = document.createElement('div');
    box.style.cssText = 'background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:12px;min-width:0;';
    const l = document.createElement('div');
    l.style.cssText = 'font-size:0.78rem;color:var(--muted);';
    l.textContent = label;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.15rem;font-weight:700;margin-top:2px;';
    v.textContent = value;
    box.appendChild(l);
    box.appendChild(v);
    if (sub) {
      const s = document.createElement('div');
      s.style.cssText = 'font-size:0.76rem;color:var(--muted);margin-top:2px;';
      s.textContent = sub;
      box.appendChild(s);
    }
    return box;
  }

  function drawElevation(data) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const W = 640;
    const H = 340;
    const padX = 54;
    const padTop = 46;
    const padBottom = 52;
    const maxRun = Math.max(data.run, 1);
    const scale = Math.min((W - padX * 2) / maxRun, (H - padTop - padBottom) / Math.max(data.totalRise, 1));
    const groundY = H - padBottom;
    const startX = padX;
    const runPx = data.run * scale;
    const risePx = data.totalRise * scale;

    const bg = svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: 'transparent' });
    svg.appendChild(bg);

    // Floor / ground line.
    svg.appendChild(svgEl('line', {
      x1: 16, y1: groundY, x2: W - 16, y2: groundY,
      stroke: 'var(--muted)', 'stroke-width': 1.5
    }));

    // Stringer triangle.
    svg.appendChild(svgEl('polygon', {
      points: `${startX},${groundY} ${startX + runPx},${groundY - risePx} ${startX + runPx},${groundY}`,
      fill: 'rgba(56,189,248,0.12)', stroke: 'var(--border)', 'stroke-width': 1
    }));

    // Stepped profile.
    let x = startX;
    let y = groundY;
    const points = [`${x},${y}`];
    for (let i = 0; i < data.risers; i++) {
      y -= data.riserHeight * scale;
      points.push(`${x},${y}`);
      if (i < data.risers - 1) {
        x += data.tread * scale;
        points.push(`${x},${y}`);
      }
    }
    const profile = svgEl('polyline', {
      points: points.join(' '),
      fill: 'none', stroke: 'var(--text)', 'stroke-width': 2.2,
      'stroke-linejoin': 'round'
    });
    svg.appendChild(profile);

    // Tread surfaces.
    let tx = startX;
    let ty = groundY;
    for (let i = 0; i < data.risers - 1; i++) {
      ty -= data.riserHeight * scale;
      svg.appendChild(svgEl('line', {
        x1: tx, y1: ty, x2: tx + data.tread * scale, y2: ty,
        stroke: 'var(--text)', 'stroke-width': 3.2, 'stroke-linecap': 'round'
      }));
      tx += data.tread * scale;
    }

    // Handrail.
    if (data.includeRail) {
      const railOffset = data.handrail * scale;
      const rx1 = startX;
      const ry1 = groundY - railOffset;
      const rx2 = startX + runPx;
      const ry2 = groundY - risePx - railOffset;
      svg.appendChild(svgEl('line', {
        x1: rx1, y1: ry1, x2: rx2, y2: ry2,
        stroke: '#38bdf8', 'stroke-width': 3, 'stroke-linecap': 'round'
      }));
      const posts = Math.max(2, Math.ceil(data.run / 36) + 1);
      for (let i = 0; i < posts; i++) {
        const t = posts === 1 ? 0 : i / (posts - 1);
        const px = startX + runPx * t;
        const py = groundY - risePx * t;
        svg.appendChild(svgEl('line', {
          x1: px, y1: py, x2: px, y2: py - railOffset,
          stroke: 'rgba(56,189,248,0.55)', 'stroke-width': 1.4
        }));
      }
    }

    // Dimensions.
    svg.appendChild(svgEl('line', {
      x1: startX + runPx + 18, y1: groundY, x2: startX + runPx + 18, y2: groundY - risePx,
      stroke: 'var(--muted)', 'stroke-width': 1, 'stroke-dasharray': '4 3'
    }));
    const riseText = svgEl('text', {
      x: startX + runPx + 24, y: groundY - risePx / 2,
      fill: 'var(--muted)', 'font-size': '12', 'dominant-baseline': 'middle'
    });
    riseText.textContent = 'Rise ' + fmtLen(data.totalRise);
    svg.appendChild(riseText);

    const runText = svgEl('text', {
      x: startX + runPx / 2, y: groundY + 24,
      fill: 'var(--muted)', 'font-size': '12', 'text-anchor': 'middle'
    });
    runText.textContent = 'Run ' + fmtLen(data.run);
    svg.appendChild(runText);

    const stepText = svgEl('text', {
      x: startX, y: 24, fill: 'var(--text)', 'font-size': '12.5', 'font-weight': '600'
    });
    stepText.textContent = `${data.risers} risers × ${fmtLen(data.riserHeight)} · tread ${fmtLen(data.tread)}`;
    svg.appendChild(stepText);

    const angleText = svgEl('text', {
      x: startX + runPx / 2, y: groundY - risePx / 2 - 10,
      fill: 'var(--muted)', 'font-size': '12', 'text-anchor': 'middle'
    });
    angleText.textContent = data.angle.toFixed(1) + '°';
    svg.appendChild(angleText);
  }

  function compute() {
    const totalRise = toIn(val('st-rise'));
    const mode = document.getElementById('st-mode').value;
    const tread = toIn(val('st-tread'));
    const width = toIn(val('st-width'));
    const nosing = toIn(val('st-nosing'));
    const handrail = toIn(val('st-handrail'));
    const balusterGap = toIn(val('st-baluster'));
    const includeRail = document.getElementById('st-rail-check').checked;

    if (!(totalRise > 0)) {
      results.innerHTML = '<p style="margin:0;color:var(--muted);">Enter the total floor-to-floor rise to calculate the stairs.</p>';
      checks.innerHTML = '';
      materials.innerHTML = '';
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      summaryText = '';
      return;
    }

    let risers;
    if (mode === 'steps') {
      risers = Math.min(40, Math.max(3, Math.round(val('st-steps'))));
    } else {
      const target = Math.max(2, toIn(val('st-riser')) || 7.5);
      risers = Math.max(3, Math.round(totalRise / target));
    }
    const riserHeight = totalRise / risers;
    const run = Math.max(0, (risers - 1) * Math.max(tread, 0.1));
    const stringer = Math.hypot(run, totalRise);
    const angle = run > 0 ? (Math.atan2(totalRise, run) * 180) / Math.PI : 90;

    // ---- Stat cards ----
    results.innerHTML = '';
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;';
    grid.appendChild(statCard('Risers', String(risers), `Riser height ${fmtLen(riserHeight)}`));
    grid.appendChild(statCard('Treads', String(Math.max(0, risers - 1)), `Tread depth ${fmtLen(tread)}`));
    grid.appendChild(statCard('Total Run', fmtLen(run), 'Nosing not included'));
    grid.appendChild(statCard('Stringer Length', fmtLen(stringer), 'Tip to tip'));
    grid.appendChild(statCard('Pitch Angle', angle.toFixed(1) + '°', `Slope ${((totalRise / Math.max(run, 0.001)) * 100).toFixed(0)}%`));
    grid.appendChild(statCard('Stair Width', fmtLen(width), width >= 36 ? 'Meets 36″ minimum' : 'Below 36″ minimum'));
    results.appendChild(grid);

    const note = document.createElement('p');
    note.style.cssText = 'margin:12px 0 0;font-size:0.8rem;color:var(--muted);';
    note.textContent = 'Riser height is uniform across every step. Total run excludes the top landing; add nosing separately if your treads overhang.';
    results.appendChild(note);

    // ---- Code checks ----
    const checkList = [
      {
        label: `Riser height ≤ 7.75″ (IRC R311.7.5)`,
        ok: riserHeight <= 7.75 + 1e-9,
        detail: `${fmtLen(riserHeight)}`
      },
      {
        label: `Tread depth ≥ 10″ (IRC R311.7.5)`,
        ok: tread >= 10 - 1e-9,
        detail: `${fmtLen(tread)}`
      },
      {
        label: `Stair width ≥ 36″ (IRC R311.7.1)`,
        ok: width >= 36 - 1e-9,
        detail: `${fmtLen(width)}`
      },
      {
        label: `Handrail height 34″–38″ (IRC R311.7.8)`,
        ok: handrail >= 34 - 1e-9 && handrail <= 38 + 1e-9,
        detail: `${fmtLen(handrail)}`
      },
      {
        label: `Nosing 0.75″–1.25″ when present (IRC R311.7.5.1)`,
        ok: nosing === 0 || (nosing >= 0.75 - 1e-9 && nosing <= 1.25 + 1e-9),
        detail: `${fmtLen(nosing)}`
      },
      {
        label: `Baluster gap < 4″ sphere rule (IRC R312.1.3)`,
        ok: !includeRail || balusterGap < 4 + 1e-9,
        detail: `${fmtLen(balusterGap)}`
      }
    ];

    checks.innerHTML = '';
    for (const c of checkList) {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:flex-start;gap:8px;padding:8px 10px;border:1px solid var(--border);border-radius:8px;background:var(--bg);';
      const icon = document.createElement('span');
      icon.textContent = c.ok ? '✓' : '✕';
      icon.style.cssText = 'font-weight:700;' + (c.ok ? 'color:var(--success, #16a34a);' : 'color:var(--danger, #dc2626);');
      const text = document.createElement('span');
      text.textContent = c.label + ' — ' + c.detail;
      text.style.cssText = 'min-width:0;';
      row.appendChild(icon);
      row.appendChild(text);
      checks.appendChild(row);
    }

    // ---- Materials ----
    materials.innerHTML = '';
    addRow(materials, [{ text: 'Material' }, { text: 'Quantity' }, { text: 'Size / Note' }], true);
    const stringerStock = Math.ceil((stringer + 6) / 24) * 2; // next 2 ft board, ft
    addRow(materials, [{ text: 'Stair treads' }, { text: `${Math.max(0, risers - 1)} pcs` }, { text: `${fmtLen(width)} wide × ${fmtLen(tread + nosing)} deep (with nosing)` }]);
    addRow(materials, [{ text: 'Riser boards' }, { text: `${risers} pcs` }, { text: `${fmtLen(width)} wide × ${fmtLen(riserHeight)} high` }]);
    addRow(materials, [{ text: 'Stringers (2×12)' }, { text: `${width > 30 ? 3 : 2} pcs` }, { text: `${stringerStock} ft boards — ${fmtLen(stringer)} cut length` }]);
    if (includeRail) {
      const perSide = Math.max(2, Math.ceil(run / Math.max(balusterGap, 1)) + 1);
      addRow(materials, [{ text: 'Handrail' }, { text: `2 × ${fmtLen(stringer + 12)}` }, { text: 'Includes 12″ overhang at each end' }]);
      addRow(materials, [{ text: 'Balusters' }, { text: `${perSide * 2} pcs` }, { text: `${perSide} per side at ${fmtLen(balusterGap)} spacing` }]);
      addRow(materials, [{ text: 'Newel posts' }, { text: '4 pcs' }, { text: 'Top and bottom, both sides' }]);
      addRow(materials, [{ text: 'Handrail height' }, { text: fmtLen(handrail) }, { text: 'Measured above tread nosing' }]);
    }
    addRow(materials, [{ text: 'Total rise' }, { text: fmtLen(totalRise) }, { text: 'Floor to floor' }]);
    addRow(materials, [{ text: 'Total run' }, { text: fmtLen(run) }, { text: `${risers - 1} treads × ${fmtLen(tread)}` }]);

    drawElevation({
      risers, riserHeight, tread, run, totalRise, angle,
      handrail, includeRail
    });

    summaryText = [
      'Stair & Railing Calculator — Tools Maya',
      '',
      `Total rise: ${fmtLen(totalRise)} · Total run: ${fmtLen(run)}`,
      `Risers: ${risers} × ${fmtLen(riserHeight)} · Treads: ${Math.max(0, risers - 1)} × ${fmtLen(tread)}`,
      `Stair width: ${fmtLen(width)} · Pitch: ${angle.toFixed(1)}°`,
      `Stringer length: ${fmtLen(stringer)} (${width > 30 ? 3 : 2} pcs)`,
      includeRail ? `Handrail: 2 × ${fmtLen(stringer + 12)} at ${fmtLen(handrail)} height` : 'Handrail: not included',
      includeRail ? `Balusters: ${Math.max(2, Math.ceil(run / Math.max(balusterGap, 1)) + 1) * 2} pcs at ${fmtLen(balusterGap)} spacing` : '',
      '',
      'Code results: ' + checkList.map((c) => (c.ok ? 'PASS' : 'FAIL') + ' — ' + c.label).join('; '),
      '',
      'Estimates only — confirm with your local building department. 100% client-side.'
    ].filter(Boolean).join('\n');

    status.textContent = '';
  }

  const inputs = ['st-rise', 'st-riser', 'st-steps', 'st-tread', 'st-width', 'st-nosing', 'st-handrail', 'st-baluster', 'st-mode', 'st-rail-check'];
  for (const id of inputs) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.addEventListener('input', compute);
    el.addEventListener('change', compute);
  }

  document.getElementById('st-mode').addEventListener('change', () => {
    const mode = document.getElementById('st-mode').value;
    document.getElementById('st-target-wrap').style.display = mode === 'target' ? '' : 'none';
    document.getElementById('st-steps-wrap').style.display = mode === 'steps' ? '' : 'none';
    compute();
  });

  document.getElementById('st-unit').addEventListener('change', (e) => {
    switchUnit(e.target.value);
  });

  document.getElementById('st-copy').addEventListener('click', () => {
    if (!summaryText) { status.textContent = 'Nothing to copy yet.'; return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summaryText)
        .then(() => { status.textContent = 'Summary copied to your clipboard.'; })
        .catch(() => { status.textContent = 'Copy blocked — select the numbers manually.'; });
    } else {
      status.textContent = 'Copy blocked — select the numbers manually.';
    }
  });

  document.getElementById('st-reset').addEventListener('click', () => {
    const defaults = {
      'st-rise': 108, 'st-riser': 7.5, 'st-steps': 15, 'st-tread': 10.5,
      'st-width': 36, 'st-nosing': 1, 'st-handrail': 36, 'st-baluster': 4
    };
    // Reset in inches first, then convert if the page is metric.
    const wasMetric = unit === 'cm';
    unit = 'in';
    for (const [id, v] of Object.entries(defaults)) {
      const el = document.getElementById(id);
      if (el) el.value = v;
    }
    document.getElementById('st-mode').value = 'target';
    document.getElementById('st-target-wrap').style.display = '';
    document.getElementById('st-steps-wrap').style.display = 'none';
    document.getElementById('st-rail-check').checked = true;
    document.getElementById('st-unit').value = 'in';
    updateUnitLabels();
    status.textContent = '';
    if (wasMetric) switchUnit('cm');
    compute();
  });

  updateUnitLabels();
  compute();
}
