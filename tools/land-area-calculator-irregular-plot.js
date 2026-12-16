// Tools Maya - Land Area Calculator (Irregular Plot & Coordinate Survey)
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Calculates area of irregular plots from side lengths + angles or coordinate pairs (X,Y).
// Supports shoelace formula, traverse closure error, compass/transit rule adjustment, multi-unit output.

const STORAGE_KEY = 'toolsmaya-land-area-calculator';

const UNITS = [
  ['sq ft', 'ft2', 0.092903],
  ['sq m', 'm2', 1.0],
  ['acres', 'ac', 4046.8564224],
  ['hectares', 'ha', 10000.0],
  ['bigha', 'bigha', 2529.285264],      // approx 1 bigha (varies by region, using common standard)
  ['kanal', 'kanal', 505.857],          // 1 kanal = 505.857 m2
  ['marla', 'marla', 25.29285],         // 1 marla = 25.29285 m2
  ['guntha', 'guntha', 101.171],        // 1 guntha = 101.171 m2
  ['cents', 'cent', 40.4686]            // 1 cent = 40.4686 m2
];

function toM2(value, unit) {
  const u = UNITS.find(x => x[0] === unit);
  return u ? value * u[2] : value;
}

function fromM2(m2, unit) {
  const u = UNITS.find(x => x[0] === unit);
  return u ? m2 / u[2] : m2;
}

function fmtArea(m2, unit) {
  const v = fromM2(m2, unit);
  const u = UNITS.find(x => x[0] === unit);
  return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) + ' ' + (u ? u[1] : unit);
}

function fmtLen(m, unit) {
  const u = UNITS.find(x => x[0] === unit);
  // For length we just show meters; keep simple
  return m.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) + ' m';
}

function shoelaceArea(points) {
  // points: [{x, y}, ...] in order around the perimeter
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    area += points[i].x * points[j].y - points[j].x * points[i].y;
  }
  return Math.abs(area) / 2;
}

function traverseFromSides(sides) {
  // sides: [{length, angle}] where angle is degrees from previous leg, clockwise from north
  // Convert to coordinates starting at (0, 0), first leg along +X axis
  let x = 0, y = 0;
  const pts = [{x: 0, y: 0}];
  let heading = 0; // radians, 0 = +X axis
  for (const s of sides) {
    const len = Math.max(0, Number(s.length) || 0);
    const ang = Math.max(0, Number(s.angle) || 0); // degrees, deflection from previous
    heading += (ang * Math.PI / 180);
    x += len * Math.cos(heading);
    y += len * Math.sin(heading);
    pts.push({x, y});
  }
  return pts;
}

function computeClosureError(pts) {
  // Closure error = distance between last point and first point
  const last = pts[pts.length - 1];
  const first = pts[0];
  return Math.sqrt((last.x - first.x) ** 2 + (last.y - first.y) ** 2);
}

function adjustCompassRule(pts) {
  // Compass rule (Bowditch rule): distribute closure error proportional to leg length
  const n = pts.length - 1;
  if (n < 2) return pts;
  const errX = pts[n].x - pts[0].x;
  const errY = pts[n].y - pts[0].y;
  // Leg lengths
  const legLens = [];
  let totalLen = 0;
  for (let i = 0; i < n; i++) {
    const dx = pts[i + 1].x - pts[i].x;
    const dy = pts[i + 1].y - pts[i].y;
    const l = Math.sqrt(dx * dx + dy * dy);
    legLens.push(l);
    totalLen += l;
  }
  if (totalLen === 0) return pts;
  const adjusted = [{x: pts[0].x, y: pts[0].y}];
  let cx = pts[0].x, cy = pts[0].y;
  for (let i = 0; i < n; i++) {
    const corrX = -(errX * legLens[i] / totalLen);
    const corrY = -(errY * legLens[i] / totalLen);
    const dx = (pts[i + 1].x - pts[i].x) + corrX;
    const dy = (pts[i + 1].y - pts[i].y) + corrY;
    cx += dx;
    cy += dy;
    adjusted.push({x: cx, y: cy});
  }
  return adjusted;
}

function adjustTransitRule(pts) {
  // Transit rule: distribute closure error proportional to latitude/departure
  const n = pts.length - 1;
  if (n < 2) return pts;
  const errX = pts[n].x - pts[0].x;
  const errY = pts[n].y - pts[0].y;
  let sumLat = 0, sumDep = 0;
  const lats = [], deps = [];
  for (let i = 0; i < n; i++) {
    const lat = pts[i + 1].y - pts[i].y; // north-south
    const dep = pts[i + 1].x - pts[i].x; // east-west
    lats.push(lat);
    deps.push(dep);
    sumLat += Math.abs(lat);
    sumDep += Math.abs(dep);
  }
  const adjusted = [{x: pts[0].x, y: pts[0].y}];
  let cx = pts[0].x, cy = pts[0].y;
  for (let i = 0; i < n; i++) {
    const corrX = sumDep > 0 ? -(errX * deps[i] / sumDep) : 0;
    const corrY = sumLat > 0 ? -(errY * lats[i] / sumLat) : 0;
    cx += (pts[i + 1].x - pts[i].x) + corrX;
    cy += (pts[i + 1].y - pts[i].y) + corrY;
    adjusted.push({x: cx, y: cy});
  }
  return adjusted;
}

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';

const cardStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';

const btnStyle =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#6366f1);background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';

const btnOutline =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';

export function mount(container) {
  container.textContent = '';

  const root = document.createElement('div');

  // Intro
  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  const introTitle = document.createElement('div');
  introTitle.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;';
  introTitle.textContent = 'Land Area Calculator - Irregular Plot & Coordinate Survey';
  intro.appendChild(introTitle);
  const introBody = document.createElement('div');
  introBody.style.cssText = 'font-size:0.85rem;color:var(--muted);line-height:1.6;';
  introBody.textContent = 'Calculate area of irregular plots from side lengths + angles, or coordinate pairs (X, Y). Get area in sq ft, sq m, acres, hectares, bigha, kanal, marla and more. Includes perimeter, closure error, and coordinate adjustment. 100% client-side - no sign-up, no upload.';
  intro.appendChild(introBody);
  root.appendChild(intro);

  // Method selector
  const methodCard = document.createElement('div');
  methodCard.style.cssText = cardStyle;
  const mLabel = document.createElement('div');
  mLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  mLabel.textContent = 'Input method';
  methodCard.appendChild(mLabel);

  const methodGroup = document.createElement('div');
  methodGroup.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';
  const methodBtns = [];
  const methods = [
    { id: 'sides', label: 'Sides + Angles' },
    { id: 'coords', label: 'Coordinates (X, Y)' }
  ];
  let activeMethod = 'sides';
  methods.forEach(m => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = m.label;
    b.style.cssText = (m.id === activeMethod ? btnStyle : btnOutline) + 'margin:0;';
    b.addEventListener('click', () => {
      activeMethod = m.id;
      methodBtns.forEach((mb, i) => {
        mb.style.cssText = (methods[i].id === activeMethod ? btnStyle : btnOutline) + 'margin:0;';
      });
      sidesSection.style.display = activeMethod === 'sides' ? '' : 'none';
      coordsSection.style.display = activeMethod === 'coords' ? '' : 'none';
    });
    methodBtns.push(b);
    methodGroup.appendChild(b);
  });
  methodCard.appendChild(methodGroup);
  root.appendChild(methodCard);

  // --- Sides + Angles section ---
  const sidesSection = document.createElement('div');
  sidesSection.style.cssText = cardStyle;
  const sLabel = document.createElement('div');
  sLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  sLabel.textContent = 'Enter sides and interior angles';
  sidesSection.appendChild(sLabel);

  const sidesHelp = document.createElement('div');
  sidesHelp.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-bottom:10px;line-height:1.5;';
  sidesHelp.textContent = 'Enter each side length and the interior angle at the end of that side (degrees). First side starts pointing East. Add at least 3 sides to close a polygon.';
  sidesSection.appendChild(sidesHelp);

  const sidesGrid = document.createElement('div');
  sidesGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;';
  sidesSection.appendChild(sidesGrid);

  const sideInputs = [];
  function addSideRow(len = '', ang = '') {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:6px;align-items:end;';
    const lenInp = document.createElement('input');
    lenInp.type = 'number';
    lenInp.value = len;
    lenInp.placeholder = 'Length';
    lenInp.step = 'any';
    lenInp.min = '0';
    lenInp.style.cssText = inputStyle + 'flex:1;';
    const angInp = document.createElement('input');
    angInp.type = 'number';
    angInp.value = ang;
    angInp.placeholder = 'Angle (deg)';
    angInp.step = '0.1';
    angInp.min = '0';
    angInp.style.cssText = inputStyle + 'flex:1;';
    const rem = document.createElement('button');
    rem.type = 'button';
    rem.textContent = 'x';
    rem.style.cssText = btnOutline + 'flex:0 0 auto;';
    const entry = {len: lenInp, ang: angInp, row};
    rem.addEventListener('click', () => {
      row.remove();
      const idx = sideInputs.indexOf(entry);
      if (idx >= 0) sideInputs.splice(idx, 1);
    });
    row.appendChild(lenInp);
    row.appendChild(angInp);
    row.appendChild(rem);
    sidesGrid.appendChild(row);
    sideInputs.push(entry);
  }

  const addSideBtn = document.createElement('button');
  addSideBtn.type = 'button';
  addSideBtn.textContent = '+ Add side';
  addSideBtn.style.cssText = btnStyle + 'margin-top:10px;';
  addSideBtn.addEventListener('click', () => addSideRow());
  sidesSection.appendChild(addSideBtn);

  // Pre-fill 4 sides (rectangle-ish)
  addSideRow('100', '90');
  addSideRow('60', '90');
  addSideRow('100', '90');
  addSideRow('60', '90');

  root.appendChild(sidesSection);

  // --- Coordinates section ---
  const coordsSection = document.createElement('div');
  coordsSection.style.cssText = cardStyle + 'display:none;';
  const cLabel = document.createElement('div');
  cLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  cLabel.textContent = 'Enter coordinate pairs (X, Y)';
  coordsSection.appendChild(cLabel);

  const cHelp = document.createElement('div');
  cHelp.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-bottom:10px;line-height:1.5;';
  cHelp.textContent = 'Enter X and Y for each survey point in order around the boundary. Add at least 3 points.';
  coordsSection.appendChild(cHelp);

  const coordsGrid = document.createElement('div');
  coordsGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;';
  coordsSection.appendChild(coordsGrid);

  const coordInputs = [];
  function addCoordRow(x = '', y = '') {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:6px;align-items:end;';
    const xInp = document.createElement('input');
    xInp.type = 'number';
    xInp.value = x;
    xInp.placeholder = 'X';
    xInp.step = 'any';
    xInp.style.cssText = inputStyle + 'flex:1;';
    const yInp = document.createElement('input');
    yInp.type = 'number';
    yInp.value = y;
    yInp.placeholder = 'Y';
    yInp.step = 'any';
    yInp.style.cssText = inputStyle + 'flex:1;';
    const rem = document.createElement('button');
    rem.type = 'button';
    rem.textContent = 'x';
    rem.style.cssText = btnOutline + 'flex:0 0 auto;';
    const entry = {x: xInp, y: yInp, row};
    rem.addEventListener('click', () => {
      row.remove();
      const idx = coordInputs.indexOf(entry);
      if (idx >= 0) coordInputs.splice(idx, 1);
    });
    row.appendChild(xInp);
    row.appendChild(yInp);
    row.appendChild(rem);
    coordsGrid.appendChild(row);
    coordInputs.push(entry);
  }

  const addCoordBtn = document.createElement('button');
  addCoordBtn.type = 'button';
  addCoordBtn.textContent = '+ Add point';
  addCoordBtn.style.cssText = btnStyle + 'margin-top:10px;';
  addCoordBtn.addEventListener('click', () => addCoordRow());
  coordsSection.appendChild(addCoordBtn);

  // Pre-fill 4 points
  addCoordRow('0', '0');
  addCoordRow('100', '0');
  addCoordRow('100', '60');
  addCoordRow('0', '60');

  root.appendChild(coordsSection);

  // Unit selector
  const unitCard = document.createElement('div');
  unitCard.style.cssText = cardStyle;
  const uLabel = document.createElement('div');
  uLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  uLabel.textContent = 'Area unit';
  unitCard.appendChild(uLabel);

  const unitSelect = document.createElement('select');
  unitSelect.style.cssText = inputStyle + 'max-width:180px;';
  UNITS.forEach(u => {
    const o = document.createElement('option');
    o.value = u[0];
    o.textContent = u[0] + ' (' + u[1] + ')';
    unitSelect.appendChild(o);
  });
  unitSelect.value = 'sq m';
  unitCard.appendChild(unitSelect);
  root.appendChild(unitCard);

  // Adjustment method
  const adjCard = document.createElement('div');
  adjCard.style.cssText = cardStyle;
  const aLabel = document.createElement('div');
  aLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  aLabel.textContent = 'Coordinate adjustment (survey traverse)';
  adjCard.appendChild(aLabel);

  const adjSelect = document.createElement('select');
  adjSelect.style.cssText = inputStyle + 'max-width:220px;';
  ['none', 'Compass rule (Bowditch)', 'Transit rule'].forEach(v => {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = v;
    adjSelect.appendChild(o);
  });
  adjSelect.value = 'Compass rule (Bowditch)';
  adjCard.appendChild(adjSelect);
  root.appendChild(adjCard);

  // Actions
  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;';
  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.textContent = 'Calculate Area';
  calcBtn.style.cssText = btnStyle;
  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = 'Reset';
  resetBtn.style.cssText = btnOutline;
  actions.appendChild(calcBtn);
  actions.appendChild(resetBtn);
  root.appendChild(actions);

  // Progress indicator
  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'margin-top:10px;';
  const progressBar = document.createElement('div');
  progressBar.style.cssText = 'width:100%;height:8px;background:var(--border-outer);border-radius:4px;overflow:hidden;';
  const progressFill = document.createElement('div');
  progressFill.style.cssText = 'width:0%;height:100%;background:var(--accent,#6366f1);transition:width 0.3s ease;';
  progressBar.appendChild(progressFill);
  const progressText = document.createElement('div');
  progressText.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:4px;text-align:right;';
  progressText.textContent = 'Ready';
  progressWrap.appendChild(progressBar);
  progressWrap.appendChild(progressText);
  root.appendChild(progressWrap);

  // Results
  const results = document.createElement('div');
  results.style.cssText = cardStyle;
  root.appendChild(results);

  container.appendChild(root);

  function setProgress(pct, text) {
    progressFill.style.width = pct + '%';
    progressText.textContent = text;
  }

  function render() {
    setProgress(0, 'Calculating...');

    let pts = [];
    if (activeMethod === 'sides') {
      const sides = sideInputs.map(s => ({length: s.len.value, angle: s.ang.value})).filter(s => s.length > 0);
      if (sides.length < 3) {
        results.textContent = '';
        const err = document.createElement('div');
        err.style.cssText = 'color:#ef4444;font-size:0.9rem;padding:12px;';
        err.textContent = 'Please enter at least 3 sides with lengths.';
        results.appendChild(err);
        setProgress(100, 'Need at least 3 sides');
        return;
      }
      pts = traverseFromSides(sides);
    } else {
      const coords = coordInputs.map(c => ({x: c.x.value, y: c.y.value})).filter(c => c.x !== '' && c.y !== '');
      if (coords.length < 3) {
        results.textContent = '';
        const err = document.createElement('div');
        err.style.cssText = 'color:#ef4444;font-size:0.9rem;padding:12px;';
        err.textContent = 'Please enter at least 3 coordinate points.';
        results.appendChild(err);
        setProgress(100, 'Need at least 3 points');
        return;
      }
      pts = coords.map(c => ({x: Number(c.x) || 0, y: Number(c.y) || 0}));
    }

    setProgress(30, 'Computing area...');

    // Apply adjustment
    let adjPts = pts;
    const adj = adjSelect.value;
    if (adj === 'Compass rule (Bowditch)') adjPts = adjustCompassRule(pts);
    else if (adj === 'Transit rule') adjPts = adjustTransitRule(pts);

    setProgress(60, 'Applying adjustment...');

    const areaM2 = shoelaceArea(adjPts);
    const closureErr = computeClosureError(adjPts);
    // Perimeter from original (unadjusted) points
    let perimeter = 0;
    for (let i = 0; i < adjPts.length - 1; i++) {
      const dx = adjPts[i + 1].x - adjPts[i].x;
      const dy = adjPts[i + 1].y - adjPts[i].y;
      perimeter += Math.sqrt(dx * dx + dy * dy);
    }

    setProgress(80, 'Formatting results...');

    const unit = unitSelect.value;

    results.textContent = '';

    const h = document.createElement('div');
    h.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
    h.textContent = 'Results';
    results.appendChild(h);

    const sgrid = document.createElement('div');
    sgrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;';
    const stats = [
      ['Area', fmtArea(areaM2, unit)],
      ['Perimeter', fmtLen(perimeter, unit)],
      ['Closure error', fmtLen(closureErr, unit)],
      ['Points / vertices', adjPts.length - 1]
    ];
    stats.forEach(([label, value]) => {
      const card = document.createElement('div');
      card.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;';
      const l = document.createElement('div'); l.style.cssText = 'font-size:0.75rem;color:var(--muted);margin-bottom:4px;'; l.textContent = label;
      const v = document.createElement('div'); v.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--text);'; v.textContent = value;
      card.appendChild(l); card.appendChild(v); sgrid.appendChild(card);
    });
    results.appendChild(sgrid);

    // Closure warning
    if (closureErr > 0.01) {
      const warn = document.createElement('div');
      warn.style.cssText = 'margin-top:10px;padding:10px;border-radius:8px;background:#fef3c7;border:1px solid #f59e0b;color:#92400e;font-size:0.85rem;line-height:1.5;';
      warn.textContent = '! Closure error: ' + fmtLen(closureErr, unit) + '. The polygon does not perfectly close. Apply coordinate adjustment (Compass or Transit rule) to correct.';
      results.appendChild(warn);
    }

    setProgress(100, 'Complete');
  }

  calcBtn.addEventListener('click', render);
  resetBtn.addEventListener('click', () => {
    sideInputs.forEach((s, i) => {
      s.len.value = i % 2 === 0 ? '100' : '60';
      s.ang.value = '90';
    });
    coordInputs.forEach((c, i) => {
      const vals = [['0','0'],['100','0'],['100','60'],['0','60']];
      c.x.value = vals[i][0];
      c.y.value = vals[i][1];
    });
    unitSelect.value = 'sq m';
    adjSelect.value = 'Compass rule (Bowditch)';
    results.textContent = '';
    setProgress(0, 'Ready');
  });
  [unitSelect, adjSelect].forEach(el => el.addEventListener('change', render));

  render();
}
