/*
 * Fantasy Cricket Points Calculator (T20, ODI & Test)
 * 100% client-side. No uploads, no sign-up, no ads.
 * Calculates fantasy cricket points from batting, bowling and fielding performance.
 * Default point system is editable so users can match their own league rules.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';

function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
function toNum(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}
function fmt(n) {
  if (!Number.isFinite(n)) return '0';
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
}

const FORMAT_DEFAULTS = {
  T20: {
    run: 1, boundary: 1, six: 2, thirty: 4, fifty: 8, hundred: 16, duck: -2,
    wicket: 25, lbwBowled: 8, threeWicket: 4, fourWicket: 8, fiveWicket: 16,
    maiden: 12, catch: 8, threeCatch: 4, stumping: 12, runOutDirect: 12, runOutIndirect: 6,
    minBallsSR: 10, minOversEcon: 2
  },
  ODI: {
    run: 1, boundary: 1, six: 2, thirty: 0, fifty: 4, hundred: 8, duck: -3,
    wicket: 25, lbwBowled: 8, threeWicket: 4, fourWicket: 8, fiveWicket: 16,
    maiden: 4, catch: 8, threeCatch: 4, stumping: 12, runOutDirect: 12, runOutIndirect: 6,
    minBallsSR: 20, minOversEcon: 5
  },
  TEST: {
    run: 1, boundary: 1, six: 2, thirty: 0, fifty: 4, hundred: 8, duck: -4,
    wicket: 16, lbwBowled: 8, threeWicket: 0, fourWicket: 4, fiveWicket: 8,
    maiden: 0, catch: 8, threeCatch: 0, stumping: 12, runOutDirect: 12, runOutIndirect: 6,
    minBallsSR: 0, minOversEcon: 0
  }
};

function srBonus(sr, format, minBalls, ballsFaced) {
  if (format === 'TEST') return 0;
  if (ballsFaced < minBalls) return 0;
  if (sr >= 170) return 6;
  if (sr >= 150) return 4;
  if (sr >= 130) return 2;
  if (sr >= 60) return 0;
  if (sr >= 50) return -2;
  if (sr > 0) return -4;
  return 0;
}
function srBonusODI(sr, minBalls, ballsFaced) {
  if (ballsFaced < minBalls) return 0;
  if (sr > 140) return 6;
  if (sr > 120) return 4;
  if (sr >= 100) return 2;
  if (sr >= 50) return 0;
  if (sr >= 40) return -2;
  if (sr >= 30) return -4;
  return -6;
}
function econBonus(econ, format, minOvers, overs) {
  if (format === 'TEST') return 0;
  if (overs < minOvers) return 0;
  if (format === 'T20') {
    if (econ < 5) return 6;
    if (econ < 6) return 4;
    if (econ <= 7) return 2;
    if (econ < 10) return 0;
    if (econ < 11) return -2;
    if (econ <= 12) return -4;
    return -6;
  }
  // ODI
  if (econ < 2.5) return 6;
  if (econ < 3.5) return 4;
  if (econ <= 4.5) return 2;
  if (econ < 7) return 0;
  if (econ < 8) return -2;
  if (econ <= 9) return -4;
  return -6;
}

function makeField(label, id, value, opts) {
  const wrap = document.createElement('div');
  const lab = document.createElement('label');
  lab.style.cssText = labelStyle;
  lab.setAttribute('for', id);
  lab.textContent = label;
  const input = document.createElement('input');
  input.style.cssText = inputStyle;
  input.id = id;
  input.type = opts && opts.type ? opts.type : 'number';
  input.min = opts && opts.min != null ? String(opts.min) : '0';
  if (opts && opts.max != null) input.max = String(opts.max);
  if (opts && opts.step != null) input.step = String(opts.step);
  input.value = String(value);
  input.inputMode = opts && opts.inputMode ? opts.inputMode : 'decimal';
  wrap.appendChild(lab);
  wrap.appendChild(input);
  return { wrap, input, lab };
}

function makeSelect(label, id, options, selected) {
  const wrap = document.createElement('div');
  const lab = document.createElement('label');
  lab.style.cssText = labelStyle;
  lab.setAttribute('for', id);
  lab.textContent = label;
  const sel = document.createElement('select');
  sel.style.cssText = inputStyle;
  sel.id = id;
  options.forEach(function (o) {
    const opt = document.createElement('option');
    opt.value = o.value;
    opt.textContent = o.label;
    if (o.value === selected) opt.selected = true;
    sel.appendChild(opt);
  });
  wrap.appendChild(lab);
  wrap.appendChild(sel);
  return { wrap, select: sel };
}

function makeGrid(cols) {
  const g = document.createElement('div');
  const min = cols >= 4 ? '160px' : (cols === 3 ? '180px' : '220px');
  g.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(' + min + ',1fr));gap:12px;';
  return g;
}

function sectionTitle(text) {
  const t = document.createElement('div');
  t.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  t.textContent = text;
  return t;
}

function smallNote(text) {
  const p = document.createElement('div');
  p.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:8px;line-height:1.5;';
  p.textContent = text;
  return p;
}

export function mount(container) {
  container.textContent = '';

  const root = document.createElement('div');

  // Intro
  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  const title = document.createElement('div');
  title.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;';
  title.textContent = 'Fantasy Cricket Points Calculator';
  const desc = document.createElement('div');
  desc.style.cssText = 'font-size:0.85rem;color:var(--muted);line-height:1.6;';
  desc.textContent = 'Calculate fantasy cricket points for a player based on batting, bowling, and fielding. Pick T20, ODI, or Test, enter the match performance, and get an instant points breakdown. Defaults are editable so you can match your league rules. 100% private, runs in your browser.';
  intro.appendChild(title);
  intro.appendChild(desc);
  root.appendChild(intro);

  // Format & settings
  const settingsCard = document.createElement('div');
  settingsCard.style.cssText = cardStyle;
  settingsCard.appendChild(sectionTitle('Match Format & Point System'));

  const formatRow = makeGrid(2);
  const formatField = makeSelect('Format', 'fc-format', [
    { value: 'T20', label: 'T20 (20 overs)' },
    { value: 'ODI', label: 'ODI (50 overs)' },
    { value: 'TEST', label: 'Test Match' }
  ], 'T20');
  const modeField = makeSelect('Point System', 'fc-mode', [
    { value: 'default', label: 'Default (editable values below)' },
    { value: 'custom', label: 'Custom (edit all values)' }
  ], 'default');
  formatRow.appendChild(formatField.wrap);
  formatRow.appendChild(modeField.wrap);
  settingsCard.appendChild(formatRow);
  settingsCard.appendChild(smallNote('Tip: Defaults follow common fantasy cricket scoring. You can tweak any point value to match your league.'));
  root.appendChild(settingsCard);

  // Point values card
  const pointsCard = document.createElement('div');
  pointsCard.style.cssText = cardStyle;
  pointsCard.appendChild(sectionTitle('Point Values (Editable)'));
  const pointsGrid = makeGrid(3);
  // will be filled by applyDefaults
  settingsCard.appendChild(pointsCard); // temporary wrong placement fix below
  root.removeChild(settingsCard);
  // rebuild settings layout properly
  root.appendChild(settingsCard);
  root.appendChild(pointsCard);

  const pointInputs = {};
  const pointDefs = [
    ['run', 'Run point'], ['boundary', 'Boundary bonus (4)'], ['six', 'Six bonus (6)'],
    ['thirty', '30-run bonus'], ['fifty', '50-run bonus'], ['hundred', '100-run bonus'],
    ['duck', 'Duck penalty (out on 0)'], ['wicket', 'Wicket point'], ['lbwBowled', 'LBW/Bowled bonus'],
    ['threeWicket', '3-wicket bonus'], ['fourWicket', '4-wicket bonus'], ['fiveWicket', '5-wicket bonus'],
    ['maiden', 'Maiden over point'], ['catch', 'Catch point'], ['threeCatch', '3-catch bonus'],
    ['stumping', 'Stumping point'], ['runOutDirect', 'Direct run out'], ['runOutIndirect', 'Indirect run out'],
    ['minBallsSR', 'Min balls for SR bonus'], ['minOversEcon', 'Min overs for economy bonus']
  ];
  pointDefs.forEach(function (def) {
    const f = makeField(def[1], 'fc-pt-' + def[0], 0, { step: 1 });
    pointInputs[def[0]] = f.input;
    pointsGrid.appendChild(f.wrap);
  });
  pointsCard.appendChild(pointsGrid);
  pointsCard.appendChild(smallNote('Negative values are allowed (for penalties). Strike rate & economy bonuses use standard ranges shown in the result breakdown.'));

  function applyDefaults(fmtName) {
    const d = FORMAT_DEFAULTS[fmtName] || FORMAT_DEFAULTS.T20;
    Object.keys(pointInputs).forEach(function (k) {
      if (d[k] !== undefined) pointInputs[k].value = String(d[k]);
    });
  }
  applyDefaults('T20');

  formatField.select.addEventListener('change', function () {
    applyDefaults(formatField.select.value);
    calculateAndRender();
  });

  // Batting
  const batCard = document.createElement('div');
  batCard.style.cssText = cardStyle;
  batCard.appendChild(sectionTitle('Batting Performance'));
  const batGrid = makeGrid(3);
  const runsF = makeField('Runs scored', 'fc-runs', 0, { min: 0, step: 1 });
  const ballsF = makeField('Balls faced', 'fc-balls', 0, { min: 0, step: 1 });
  const foursF = makeField('Fours (4s)', 'fc-fours', 0, { min: 0, step: 1 });
  const sixesF = makeField('Sixes (6s)', 'fc-sixes', 0, { min: 0, step: 1 });
  const outF = makeSelect('Dismissal status', 'fc-out', [
    { value: 'notout', label: 'Not out / Did not bat (no duck penalty)' },
    { value: 'out', label: 'Out' },
    { value: 'duck', label: 'Out for a duck (0 runs)' }
  ], 'notout');
  batGrid.appendChild(runsF.wrap);
  batGrid.appendChild(ballsF.wrap);
  batGrid.appendChild(foursF.wrap);
  batGrid.appendChild(sixesF.wrap);
  batGrid.appendChild(outF.wrap);
  batCard.appendChild(batGrid);
  root.appendChild(batCard);

  // Bowling
  const bowlCard = document.createElement('div');
  bowlCard.style.cssText = cardStyle;
  bowlCard.appendChild(sectionTitle('Bowling Performance'));
  const bowlGrid = makeGrid(3);
  const wicketsF = makeField('Wickets taken', 'fc-wickets', 0, { min: 0, step: 1 });
  const lbwBowledF = makeField('LBW/Bowled wickets (bonus count)', 'fc-lbw', 0, { min: 0, step: 1 });
  const oversF = makeField('Overs bowled (e.g. 4 or 3.5)', 'fc-overs', 0, { min: 0, step: 0.1 });
  const maidensF = makeField('Maidens', 'fc-maidens', 0, { min: 0, step: 1 });
  const runsConcededF = makeField('Runs conceded', 'fc-runs-conceded', 0, { min: 0, step: 1 });
  bowlGrid.appendChild(wicketsF.wrap);
  bowlGrid.appendChild(lbwBowledF.wrap);
  bowlGrid.appendChild(oversF.wrap);
  bowlGrid.appendChild(maidensF.wrap);
  bowlGrid.appendChild(runsConcededF.wrap);
  bowlCard.appendChild(bowlGrid);
  bowlCard.appendChild(smallNote('Overs format: use cricket notation like 3.5 for 3 overs 5 balls (max .5).'));
  root.appendChild(bowlCard);

  // Fielding
  const fieldCard = document.createElement('div');
  fieldCard.style.cssText = cardStyle;
  fieldCard.appendChild(sectionTitle('Fielding Performance'));
  const fieldGrid = makeGrid(4);
  const catchesF = makeField('Catches', 'fc-catches', 0, { min: 0, step: 1 });
  const stumpingsF = makeField('Stumpings', 'fc-stumpings', 0, { min: 0, step: 1 });
  const roDirectF = makeField('Run outs (direct)', 'fc-ro-direct', 0, { min: 0, step: 1 });
  const roIndirectF = makeField('Run outs (indirect/assist)', 'fc-ro-indirect', 0, { min: 0, step: 1 });
  fieldGrid.appendChild(catchesF.wrap);
  fieldGrid.appendChild(stumpingsF.wrap);
  fieldGrid.appendChild(roDirectF.wrap);
  fieldGrid.appendChild(roIndirectF.wrap);
  fieldCard.appendChild(fieldGrid);
  root.appendChild(fieldCard);

  // Actions + progress
  const actionCard = document.createElement('div');
  actionCard.style.cssText = cardStyle;
  actionCard.appendChild(sectionTitle('Calculate & Export'));

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.style.cssText = btnPrimary;
  calcBtn.textContent = 'Calculate Points';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.style.cssText = btnSecondary;
  copyBtn.textContent = 'Copy Summary';

  const downloadBtn = document.createElement('button');
  downloadBtn.type = 'button';
  downloadBtn.style.cssText = btnSecondary;
  downloadBtn.textContent = 'Download Report (.txt)';

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.style.cssText = btnSecondary;
  resetBtn.textContent = 'Reset';

  btnRow.appendChild(calcBtn);
  btnRow.appendChild(copyBtn);
  btnRow.appendChild(downloadBtn);
  btnRow.appendChild(resetBtn);
  actionCard.appendChild(btnRow);

  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'margin-top:12px;display:none;';
  const progressLabel = document.createElement('div');
  progressLabel.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-bottom:6px;';
  progressLabel.textContent = 'Progress: 0%';
  const progressTrack = document.createElement('div');
  progressTrack.style.cssText = 'width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar = document.createElement('div');
  progressBar.style.cssText = 'width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar);
  progressWrap.appendChild(progressLabel);
  progressWrap.appendChild(progressTrack);
  actionCard.appendChild(progressWrap);

  const actionMsg = document.createElement('div');
  actionMsg.style.cssText = 'margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;';
  actionCard.appendChild(actionMsg);
  root.appendChild(actionCard);

  // Result
  const resultCard = document.createElement('div');
  resultCard.style.cssText = cardStyle;
  const resultTitle = sectionTitle('Points Breakdown');
  resultCard.appendChild(resultTitle);

  const totalBox = document.createElement('div');
  totalBox.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;align-items:stretch;margin-bottom:12px;';
  const totalMain = document.createElement('div');
  totalMain.style.cssText = 'flex:1;min-width:180px;padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);';
  const totalLabel = document.createElement('div');
  totalLabel.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-bottom:4px;';
  totalLabel.textContent = 'Total Fantasy Points';
  const totalValue = document.createElement('div');
  totalValue.style.cssText = 'font-size:2rem;font-weight:800;color:var(--text);line-height:1.1;';
  totalValue.textContent = '0';
  const totalSub = document.createElement('div');
  totalSub.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:6px;';
  totalSub.textContent = 'Format: T20';
  totalMain.appendChild(totalLabel);
  totalMain.appendChild(totalValue);
  totalMain.appendChild(totalSub);

  const miniStats = document.createElement('div');
  miniStats.style.cssText = 'flex:2;min-width:220px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;';
  function miniStat(label) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);min-width:0;';
    const l = document.createElement('div');
    l.style.cssText = 'font-size:0.75rem;color:var(--muted);margin-bottom:4px;';
    l.textContent = label;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--text);';
    v.textContent = '0';
    box.appendChild(l);
    box.appendChild(v);
    return { box, v };
  }
  const batStat = miniStat('Batting');
  const bowlStat = miniStat('Bowling');
  const fieldStat = miniStat('Fielding');
  miniStats.appendChild(batStat.box);
  miniStats.appendChild(bowlStat.box);
  miniStats.appendChild(fieldStat.box);

  totalBox.appendChild(totalMain);
  totalBox.appendChild(miniStats);
  resultCard.appendChild(totalBox);

  const breakdownWrap = document.createElement('div');
  breakdownWrap.style.cssText = 'overflow-x:auto;';
  const table = document.createElement('table');
  table.style.cssText = 'width:100%;border-collapse:collapse;font-size:0.85rem;min-width:420px;';
  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  ['Category', 'Action', 'Points'].forEach(function (h) {
    const th = document.createElement('th');
    th.style.cssText = 'text-align:left;padding:10px 8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-weight:700;';
    th.textContent = h;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);
  const tbody = document.createElement('tbody');
  table.appendChild(tbody);
  breakdownWrap.appendChild(table);
  resultCard.appendChild(breakdownWrap);
  resultCard.appendChild(smallNote('Note: Strike rate and economy bonuses apply only when minimum balls/overs conditions are met for the selected format. This calculator uses transparent, editable defaults — adjust values to match your league.'));
  root.appendChild(resultCard);

  function parseOvers(val) {
    if (val === '' || val === null || val === undefined) return 0;
    const s = String(val).trim();
    if (s === '') return 0;
    if (!s.includes('.')) {
      const o = Number(s);
      return Number.isFinite(o) && o >= 0 ? o : NaN;
    }
    const parts = s.split('.');
    if (parts.length !== 2) return NaN;
    const overs = Number(parts[0]);
    const balls = Number(parts[1]);
    if (!Number.isFinite(overs) || !Number.isFinite(balls)) return NaN;
    if (overs < 0 || balls < 0 || balls > 5) return NaN;
    return overs + (balls / 6);
  }

  function getPointValues() {
    const v = {};
    Object.keys(pointInputs).forEach(function (k) {
      v[k] = toNum(pointInputs[k].value, 0);
    });
    return v;
  }

  function compute() {
    const fmtName = formatField.select.value;
    const pv = getPointValues();
    const runs = Math.max(0, toNum(runsF.input.value, 0));
    const balls = Math.max(0, toNum(ballsF.input.value, 0));
    const fours = Math.max(0, toNum(foursF.input.value, 0));
    const sixes = Math.max(0, toNum(sixesF.input.value, 0));
    const dismissal = outF.select.value;
    const wickets = Math.max(0, toNum(wicketsF.input.value, 0));
    const lbwBowled = clamp(Math.max(0, toNum(lbwBowledF.input.value, 0)), 0, wickets);
    const oversRaw = oversF.input.value;
    const overs = parseOvers(oversRaw);
    const maidens = Math.max(0, toNum(maidensF.input.value, 0));
    const runsConceded = Math.max(0, toNum(runsConcededF.input.value, 0));
    const catches = Math.max(0, toNum(catchesF.input.value, 0));
    const stumpings = Math.max(0, toNum(stumpingsF.input.value, 0));
    const roDirect = Math.max(0, toNum(roDirectF.input.value, 0));
    const roIndirect = Math.max(0, toNum(roIndirectF.input.value, 0));

    const items = [];
    let batTotal = 0;
    let bowlTotal = 0;
    let fieldTotal = 0;
    const errors = [];

    if (!Number.isFinite(overs)) {
      errors.push('Overs bowled invalid. Use format like 4 or 3.5 (balls 0-5).');
    }

    // Batting
    if (runs > 0 || balls > 0 || dismissal !== 'notout') {
      const runPts = runs * pv.run;
      if (runs > 0) { items.push(['Batting', 'Runs (' + fmt(runs) + ' × ' + fmt(pv.run) + ')', runPts]); batTotal += runPts; }
      const fourPts = fours * pv.boundary;
      if (fours > 0) { items.push(['Batting', 'Four bonus (' + fmt(fours) + ' × ' + fmt(pv.boundary) + ')', fourPts]); batTotal += fourPts; }
      const sixPts = sixes * pv.six;
      if (sixes > 0) { items.push(['Batting', 'Six bonus (' + fmt(sixes) + ' × ' + fmt(pv.six) + ')', sixPts]); batTotal += sixPts; }

      if (runs >= 100 && pv.hundred !== 0) { items.push(['Batting', 'Century bonus (100+)', pv.hundred]); batTotal += pv.hundred; }
      else if (runs >= 50 && pv.fifty !== 0) { items.push(['Batting', 'Half-century bonus (50+)', pv.fifty]); batTotal += pv.fifty; }
      else if (runs >= 30 && pv.thirty !== 0) { items.push(['Batting', '30-run bonus (30+)', pv.thirty]); batTotal += pv.thirty; }

      const isDuck = (dismissal === 'duck') || (dismissal === 'out' && runs === 0 && balls >= 0 && (balls > 0 || dismissal === 'duck'));
      // treat explicit duck selection as duck; also "out" with 0 runs is commonly a duck but only when faced a ball? We'll be explicit.
      const duckApplies = (dismissal === 'duck') || (dismissal === 'out' && runs === 0 && balls > 0);
      if (duckApplies && pv.duck !== 0) {
        items.push(['Batting', 'Duck penalty (out on 0)', pv.duck]);
        batTotal += pv.duck;
      }

      const sr = balls > 0 ? (runs / balls) * 100 : 0;
      if (balls > 0 && fmtName !== 'TEST') {
        let srb = 0;
        if (fmtName === 'ODI') srb = srBonusODI(sr, pv.minBallsSR, balls);
        else srb = srBonus(sr, fmtName, pv.minBallsSR, balls);
        if (srb !== 0) {
          items.push(['Batting', 'Strike rate bonus/penalty (SR ' + sr.toFixed(2) + ')', srb]);
          batTotal += srb;
        }
      }
    }

    // Bowling
    if (wickets > 0 || overs > 0 || runsConceded > 0 || maidens > 0) {
      const wPts = wickets * pv.wicket;
      if (wickets > 0) { items.push(['Bowling', 'Wickets (' + fmt(wickets) + ' × ' + fmt(pv.wicket) + ')', wPts]); bowlTotal += wPts; }
      const lbwPts = lbwBowled * pv.lbwBowled;
      if (lbwBowled > 0) { items.push(['Bowling', 'LBW/Bowled bonus (' + fmt(lbwBowled) + ' × ' + fmt(pv.lbwBowled) + ')', lbwPts]); bowlTotal += lbwPts; }

      if (wickets >= 5 && pv.fiveWicket !== 0) { items.push(['Bowling', '5-wicket bonus', pv.fiveWicket]); bowlTotal += pv.fiveWicket; }
      else if (wickets >= 4 && pv.fourWicket !== 0) { items.push(['Bowling', '4-wicket bonus', pv.fourWicket]); bowlTotal += pv.fourWicket; }
      else if (wickets >= 3 && pv.threeWicket !== 0) { items.push(['Bowling', '3-wicket bonus', pv.threeWicket]); bowlTotal += pv.threeWicket; }

      const mPts = maidens * pv.maiden;
      if (maidens > 0 && pv.maiden !== 0) { items.push(['Bowling', 'Maidens (' + fmt(maidens) + ' × ' + fmt(pv.maiden) + ')', mPts]); bowlTotal += mPts; }

      if (overs > 0) {
        const econ = runsConceded / overs;
        const eb = econBonus(econ, fmtName, pv.minOversEcon, overs);
        if (eb !== 0) {
          items.push(['Bowling', 'Economy bonus/penalty (Econ ' + econ.toFixed(2) + ')', eb]);
          bowlTotal += eb;
        }
      }
    }

    // Fielding
    if (catches > 0) { const p = catches * pv.catch; items.push(['Fielding', 'Catches (' + fmt(catches) + ' × ' + fmt(pv.catch) + ')', p]); fieldTotal += p; }
    if (catches >= 3 && pv.threeCatch !== 0) { items.push(['Fielding', '3-catch bonus', pv.threeCatch]); fieldTotal += pv.threeCatch; }
    if (stumpings > 0) { const p = stumpings * pv.stumping; items.push(['Fielding', 'Stumpings (' + fmt(stumpings) + ' × ' + fmt(pv.stumping) + ')', p]); fieldTotal += p; }
    if (roDirect > 0) { const p = roDirect * pv.runOutDirect; items.push(['Fielding', 'Direct run outs (' + fmt(roDirect) + ' × ' + fmt(pv.runOutDirect) + ')', p]); fieldTotal += p; }
    if (roIndirect > 0) { const p = roIndirect * pv.runOutIndirect; items.push(['Fielding', 'Indirect run outs (' + fmt(roIndirect) + ' × ' + fmt(pv.runOutIndirect) + ')', p]); fieldTotal += p; }

    const total = batTotal + bowlTotal + fieldTotal;
    const sr = balls > 0 ? (runs / balls) * 100 : 0;
    const econ = overs > 0 ? (runsConceded / overs) : 0;

    return {
      fmtName: fmtName,
      pv: pv,
      runs: runs, balls: balls, fours: fours, sixes: sixes, dismissal: dismissal,
      wickets: wickets, lbwBowled: lbwBowled, overs: overs, oversRaw: oversRaw, maidens: maidens, runsConceded: runsConceded,
      catches: catches, stumpings: stumpings, roDirect: roDirect, roIndirect: roIndirect,
      batTotal: batTotal, bowlTotal: bowlTotal, fieldTotal: fieldTotal, total: total,
      sr: sr, econ: econ, items: items, errors: errors
    };
  }

  function render(res) {
    totalValue.textContent = fmt(res.total);
    totalSub.textContent = 'Format: ' + res.fmtName + ' | SR: ' + (res.balls > 0 ? res.sr.toFixed(2) : '—') + ' | Econ: ' + (res.overs > 0 ? res.econ.toFixed(2) : '—');
    batStat.v.textContent = fmt(res.batTotal);
    bowlStat.v.textContent = fmt(res.bowlTotal);
    fieldStat.v.textContent = fmt(res.fieldTotal);

    // color total
    if (res.total > 0) totalValue.style.color = '#16a34a';
    else if (res.total < 0) totalValue.style.color = '#dc2626';
    else totalValue.style.color = 'var(--text)';

    tbody.textContent = '';
    if (res.errors.length > 0) {
      res.errors.forEach(function (err) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 3;
        td.style.cssText = 'padding:10px 8px;color:#dc2626;border-bottom:1px solid var(--border);';
        td.textContent = err;
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
    }

    if (res.items.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 3;
      td.style.cssText = 'padding:12px 8px;color:var(--muted);border-bottom:1px solid var(--border);';
      td.textContent = 'No points yet. Enter a player performance above to see the breakdown.';
      tr.appendChild(td);
      tbody.appendChild(tr);
    } else {
      res.items.forEach(function (it) {
        const tr = document.createElement('tr');
        const tdCat = document.createElement('td');
        tdCat.style.cssText = 'padding:9px 8px;border-bottom:1px solid var(--border);color:var(--muted);';
        tdCat.textContent = it[0];
        const tdAction = document.createElement('td');
        tdAction.style.cssText = 'padding:9px 8px;border-bottom:1px solid var(--border);color:var(--text);';
        tdAction.textContent = it[1];
        const tdPts = document.createElement('td');
        tdPts.style.cssText = 'padding:9px 8px;border-bottom:1px solid var(--border);font-weight:700;';
        tdPts.textContent = (it[2] > 0 ? '+' : '') + fmt(it[2]);
        tdPts.style.color = it[2] > 0 ? '#16a34a' : (it[2] < 0 ? '#dc2626' : 'var(--text)');
        tr.appendChild(tdCat);
        tr.appendChild(tdAction);
        tr.appendChild(tdPts);
        tbody.appendChild(tr);
      });

      // total row
      const tr = document.createElement('tr');
      const tdCat = document.createElement('td');
      tdCat.style.cssText = 'padding:10px 8px;border-top:1px solid var(--border-outer);font-weight:800;color:var(--text);';
      tdCat.textContent = 'Total';
      const tdAction = document.createElement('td');
      tdAction.style.cssText = 'padding:10px 8px;border-top:1px solid var(--border-outer);color:var(--muted);';
      tdAction.textContent = 'Batting ' + fmt(res.batTotal) + ' + Bowling ' + fmt(res.bowlTotal) + ' + Fielding ' + fmt(res.fieldTotal);
      const tdPts = document.createElement('td');
      tdPts.style.cssText = 'padding:10px 8px;border-top:1px solid var(--border-outer);font-weight:800;';
      tdPts.textContent = (res.total > 0 ? '+' : '') + fmt(res.total);
      tdPts.style.color = res.total > 0 ? '#16a34a' : (res.total < 0 ? '#dc2626' : 'var(--text)');
      tr.appendChild(tdCat);
      tr.appendChild(tdAction);
      tr.appendChild(tdPts);
      tbody.appendChild(tr);
    }
  }

  function runProgress(done) {
    progressWrap.style.display = 'block';
    progressBar.style.width = '0%';
    progressLabel.textContent = 'Progress: 0%';
    let p = 0;
    const timer = setInterval(function () {
      p += Math.floor(Math.random() * 18) + 12;
      if (p >= 100) p = 100;
      progressBar.style.width = p + '%';
      progressLabel.textContent = 'Progress: ' + p + '%';
      if (p >= 100) {
        clearInterval(timer);
        setTimeout(function () { if (done) done(); }, 120);
      }
    }, 60);
  }

  function calculateAndRender() {
    const res = compute();
    render(res);
    return res;
  }

  calcBtn.addEventListener('click', function () {
    actionMsg.textContent = '';
    calcBtn.disabled = true;
    runProgress(function () {
      const res = calculateAndRender();
      calcBtn.disabled = false;
      actionMsg.style.color = res.errors.length ? '#dc2626' : '#16a34a';
      actionMsg.textContent = res.errors.length ? 'Calculated with warnings. Please fix the highlighted inputs.' : 'Points calculated successfully (100%).';
    });
  });

  function buildSummary(res) {
    const lines = [];
    lines.push('Fantasy Cricket Points Calculator - ToolsMaya');
    lines.push('Format: ' + res.fmtName);
    lines.push('----------------------------------------');
    lines.push('Batting: runs=' + fmt(res.runs) + ', balls=' + fmt(res.balls) + ', 4s=' + fmt(res.fours) + ', 6s=' + fmt(res.sixes) + ', dismissal=' + res.dismissal);
    lines.push('Bowling: wickets=' + fmt(res.wickets) + ', overs=' + (res.oversRaw || '0') + ', maidens=' + fmt(res.maidens) + ', runs conceded=' + fmt(res.runsConceded));
    lines.push('Fielding: catches=' + fmt(res.catches) + ', stumpings=' + fmt(res.stumpings) + ', direct RO=' + fmt(res.roDirect) + ', indirect RO=' + fmt(res.roIndirect));
    lines.push('----------------------------------------');
    lines.push('Batting Points: ' + fmt(res.batTotal));
    lines.push('Bowling Points: ' + fmt(res.bowlTotal));
    lines.push('Fielding Points: ' + fmt(res.fieldTotal));
    lines.push('TOTAL POINTS: ' + fmt(res.total));
    lines.push('Strike Rate: ' + (res.balls > 0 ? res.sr.toFixed(2) : 'N/A'));
    lines.push('Economy: ' + (res.overs > 0 ? res.econ.toFixed(2) : 'N/A'));
    lines.push('');
    lines.push('Breakdown:');
    res.items.forEach(function (it) {
      lines.push('- [' + it[0] + '] ' + it[1] + ': ' + ((it[2] > 0 ? '+' : '') + fmt(it[2])));
    });
    if (res.items.length === 0) lines.push('- No scoring actions entered.');
    lines.push('');
    lines.push('Calculated on toolsmaya.com (100% client-side).');
    return lines.join('\n');
  }

  copyBtn.addEventListener('click', function () {
    const res = calculateAndRender();
    const text = buildSummary(res);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        actionMsg.style.color = '#16a34a';
        actionMsg.textContent = 'Summary copied to clipboard.';
      }, function () {
        actionMsg.style.color = '#dc2626';
        actionMsg.textContent = 'Could not copy automatically. Please copy manually.';
      });
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        actionMsg.style.color = '#16a34a';
        actionMsg.textContent = 'Summary copied to clipboard.';
      } catch (e) {
        actionMsg.style.color = '#dc2626';
        actionMsg.textContent = 'Could not copy automatically.';
      }
      document.body.removeChild(ta);
    }
  });

  downloadBtn.addEventListener('click', function () {
    actionMsg.textContent = '';
    downloadBtn.disabled = true;
    runProgress(function () {
      const res = calculateAndRender();
      const text = buildSummary(res);
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'fantasy-cricket-points-report.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      downloadBtn.disabled = false;
      actionMsg.style.color = '#16a34a';
      actionMsg.textContent = 'Report downloaded (100%).';
    });
  });

  resetBtn.addEventListener('click', function () {
    formatField.select.value = 'T20';
    modeField.select.value = 'default';
    applyDefaults('T20');
    [runsF, ballsF, foursF, sixesF, wicketsF, lbwBowledF, maidensF, runsConcededF, catchesF, stumpingsF, roDirectF, roIndirectF].forEach(function (f) { f.input.value = '0'; });
    oversF.input.value = '0';
    outF.select.value = 'notout';
    progressWrap.style.display = 'none';
    progressBar.style.width = '0%';
    progressLabel.textContent = 'Progress: 0%';
    actionMsg.textContent = 'Reset done.';
    actionMsg.style.color = 'var(--muted)';
    calculateAndRender();
  });

  // Live updates
  const allInputs = [
    formatField.select, modeField.select, outF.select,
    runsF.input, ballsF.input, foursF.input, sixesF.input,
    wicketsF.input, lbwBowledF.input, oversF.input, maidensF.input, runsConcededF.input,
    catchesF.input, stumpingsF.input, roDirectF.input, roIndirectF.input
  ].concat(Object.keys(pointInputs).map(function (k) { return pointInputs[k]; }));

  allInputs.forEach(function (el) {
    el.addEventListener('input', function () { calculateAndRender(); });
    el.addEventListener('change', function () { calculateAndRender(); });
  });

  // initial render
  calculateAndRender();

  container.appendChild(root);
}
