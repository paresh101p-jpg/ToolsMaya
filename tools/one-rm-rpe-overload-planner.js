/**
 * 1RM, RPE & Progressive Overload Planner
 * 100% client-side strength & progressive overload calculator.
 */
export function mount(container) {
  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .rm-wrap { max-width: 960px; margin: 0 auto; font-family: inherit; color: var(--text, #e2e8f0); }
    .rm-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; margin-bottom: 16px; }
    .rm-card { background: var(--card-bg, rgba(30,41,59,0.65)); border: 1px solid var(--border, rgba(148,163,184,0.2)); border-radius: 12px; padding: 16px; margin-bottom: 16px; }
    .rm-label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 6px; opacity: 0.9; }
    .rm-input, .rm-select { width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 8px; border: 1px solid var(--border, rgba(148,163,184,0.3)); background: var(--input-bg, rgba(15,23,42,0.7)); color: inherit; font-size: 0.95rem; }
    .rm-btn-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 12px; }
    .rm-btn { padding: 10px 16px; border-radius: 8px; border: none; cursor: pointer; font-weight: 600; font-size: 0.9rem; background: var(--accent, #3b82f6); color: #fff; }
    .rm-btn.sec { background: rgba(148,163,184,0.2); color: inherit; }
    .rm-stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin-bottom: 16px; }
    .rm-stat { background: rgba(15,23,42,0.5); border: 1px solid var(--border, rgba(148,163,184,0.18)); border-radius: 10px; padding: 12px; text-align: center; }
    .rm-stat-val { font-size: 1.45rem; font-weight: 700; color: var(--accent, #60a5fa); }
    .rm-stat-lbl { font-size: 0.78rem; opacity: 0.8; margin-top: 4px; }
    .rm-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
    .rm-table { width: 100%; border-collapse: collapse; font-size: 0.88rem; min-width: 520px; }
    .rm-table th, .rm-table td { padding: 9px 10px; border-bottom: 1px solid var(--border, rgba(148,163,184,0.15)); text-align: left; }
    .rm-table th { font-weight: 600; opacity: 0.85; background: rgba(15,23,42,0.35); }
    .rm-progress-wrap { display: none; margin-top: 10px; }
    .rm-progress-bar { height: 8px; border-radius: 999px; background: rgba(148,163,184,0.2); overflow: hidden; }
    .rm-progress-fill { height: 100%; width: 0%; background: #22c55e; transition: width 0.15s ease; }
    .rm-progress-txt { font-size: 0.8rem; margin-top: 4px; opacity: 0.85; }
    .rm-pill { display: inline-block; padding: 3px 8px; border-radius: 999px; font-size: 0.78rem; font-weight: 600; background: rgba(59,130,246,0.2); color: #93c5fd; }
  `;
  container.appendChild(style);

  const wrap = document.createElement('div');
  wrap.className = 'rm-wrap';
  container.appendChild(wrap);

  // RPE table (% of 1RM) for reps 1..10 at RPE 10, 9.5, 9, 8.5, 8, 7.5, 7
  const RPE_TABLE = {
    '10':  [100, 95.5, 92.2, 89.2, 86.3, 83.7, 81.1, 78.6, 76.2, 73.9],
    '9.5': [97.8, 93.9, 90.7, 87.8, 85.0, 82.4, 79.9, 77.4, 75.1, 72.3],
    '9':   [95.5, 92.2, 89.2, 86.3, 83.7, 81.1, 78.6, 76.2, 73.9, 70.7],
    '8.5': [93.9, 90.7, 87.8, 85.0, 82.4, 79.9, 77.4, 75.1, 72.3, 69.4],
    '8':   [92.2, 89.2, 86.3, 83.7, 81.1, 78.6, 76.2, 73.9, 70.7, 68.0],
    '7.5': [90.7, 87.8, 85.0, 82.4, 79.9, 77.4, 75.1, 72.3, 69.4, 66.7],
    '7':   [89.2, 86.3, 83.7, 81.1, 78.6, 76.2, 73.9, 70.7, 68.0, 65.3]
  };

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Controls Card
  const ctrlCard = el('div', 'rm-card');
  const grid = el('div', 'rm-grid');

  function makeField(labelText, inputEl) {
    const box = el('div');
    box.appendChild(el('label', 'rm-label', labelText));
    box.appendChild(inputEl);
    return box;
  }

  const exerciseSel = el('select', 'rm-select');
  ['Bench Press', 'Back Squat', 'Deadlift', 'Overhead Press', 'Barbell Row', 'Custom Lift'].forEach(ex => {
    const opt = el('option', '', ex);
    opt.value = ex;
    exerciseSel.appendChild(opt);
  });

  const unitSel = el('select', 'rm-select');
  [['kg', 'Kilograms (kg)'], ['lbs', 'Pounds (lbs)']].forEach(([val, lbl]) => {
    const opt = el('option', '', lbl);
    opt.value = val;
    unitSel.appendChild(opt);
  });

  const weightInp = el('input', 'rm-input');
  weightInp.type = 'number';
  weightInp.min = '1';
  weightInp.step = '0.5';
  weightInp.value = '100';

  const repsInp = el('input', 'rm-input');
  repsInp.type = 'number';
  repsInp.min = '1';
  repsInp.max = '20';
  repsInp.value = '5';

  const rpeSel = el('select', 'rm-select');
  ['10', '9.5', '9', '8.5', '8', '7.5', '7'].forEach(r => {
    const opt = el('option', '', `RPE ${r} (${10 - Number(r)} RIR)`);
    opt.value = r;
    if (r === '8.5') opt.selected = true;
    rpeSel.appendChild(opt);
  });

  const progInp = el('input', 'rm-input');
  progInp.type = 'number';
  progInp.min = '0.5';
  progInp.max = '10';
  progInp.step = '0.5';
  progInp.value = '2.5';

  grid.appendChild(makeField('Exercise', exerciseSel));
  grid.appendChild(makeField('Unit', unitSel));
  grid.appendChild(makeField('Weight Lifted', weightInp));
  grid.appendChild(makeField('Reps Completed (1–20)', repsInp));
  grid.appendChild(makeField('Set RPE (Effort)', rpeSel));
  grid.appendChild(makeField('Weekly Overload (%)', progInp));
  ctrlCard.appendChild(grid);

  const btnRow = el('div', 'rm-btn-row');
  const copyBtn = el('button', 'rm-btn', 'Copy 6-Week Plan');
  const csvBtn = el('button', 'rm-btn sec', 'Export CSV');
  btnRow.appendChild(copyBtn);
  btnRow.appendChild(csvBtn);
  ctrlCard.appendChild(btnRow);

  const progWrap = el('div', 'rm-progress-wrap');
  const progBar = el('div', 'rm-progress-bar');
  const progFill = el('div', 'rm-progress-fill');
  const progTxt = el('div', 'rm-progress-txt', 'Preparing export... 0%');
  progBar.appendChild(progFill);
  progWrap.appendChild(progBar);
  progWrap.appendChild(progTxt);
  ctrlCard.appendChild(progWrap);

  wrap.appendChild(ctrlCard);

  // Stats Row
  const statGrid = el('div', 'rm-stat-grid');
  wrap.appendChild(statGrid);

  // Plate Loader Card
  const plateCard = el('div', 'rm-card');
  plateCard.appendChild(el('div', 'rm-label', 'Barbell Plate Breakdown (Per Side)'));
  const plateOut = el('div', '', '');
  plateCard.appendChild(plateOut);
  wrap.appendChild(plateCard);

  // 6-Week Progressive Overload Card
  const planCard = el('div', 'rm-card');
  planCard.appendChild(el('div', 'rm-label', '6-Week Progressive Overload Schedule'));
  const planTableWrap = el('div', 'rm-table-wrap');
  planCard.appendChild(planTableWrap);
  wrap.appendChild(planCard);

  // RPE Zone Matrix Card
  const rpeCard = el('div', 'rm-card');
  rpeCard.appendChild(el('div', 'rm-label', 'RPE & Rep Max Training Matrix'));
  const rpeTableWrap = el('div', 'rm-table-wrap');
  rpeCard.appendChild(rpeTableWrap);
  wrap.appendChild(rpeCard);

  let latestPlanRows = [];

  function roundToStep(val, step) {
    return Math.round(val / step) * step;
  }

  function calcPlates(targetWeight, unit) {
    const bar = unit === 'kg' ? 20 : 45;
    const plates = unit === 'kg' ? [25, 20, 15, 10, 5, 2.5, 1.25] : [45, 35, 25, 10, 5, 2.5];
    if (targetWeight <= bar) return `Bar only (${bar} ${unit})`;
    let rem = (targetWeight - bar) / 2;
    const used = [];
    for (const p of plates) {
      while (rem >= p - 0.001) {
        used.push(p);
        rem -= p;
      }
    }
    return used.length ? `${used.map(x => `${x}${unit}`).join(' + ')} per side (on ${bar}${unit} bar)` : `Bar only (${bar} ${unit})`;
  }

  function render() {
    const w = Math.max(1, parseFloat(weightInp.value) || 100);
    const reps = Math.min(20, Math.max(1, parseInt(repsInp.value, 10) || 5));
    const rpe = rpeSel.value;
    const unit = unitSel.value;
    const step = unit === 'kg' ? 1.25 : 2.5;
    const progPct = Math.min(10, Math.max(0.5, parseFloat(progInp.value) || 2.5));

    // Estimate 1RM using RPE-adjusted percentage if reps <= 10, else Epley
    let rpeEst = 0;
    if (reps <= 10 && RPE_TABLE[rpe]) {
      const pct = RPE_TABLE[rpe][reps - 1] / 100;
      rpeEst = w / pct;
    } else {
      rpeEst = w * (1 + reps / 30);
    }
    const epley = reps === 1 ? w : w * (1 + reps / 30);
    const brzycki = reps === 1 ? w : w * (36 / (37 - Math.min(reps, 36)));
    const avg1RM = (rpeEst + epley + brzycki) / 3;

    statGrid.textContent = '';
    const stats = [
      ['RPE-Adjusted 1RM', `${rpeEst.toFixed(1)} ${unit}`],
      ['Epley 1RM', `${epley.toFixed(1)} ${unit}`],
      ['Brzycki 1RM', `${brzycki.toFixed(1)} ${unit}`],
      ['Recommended 1RM', `${avg1RM.toFixed(1)} ${unit}`]
    ];
    stats.forEach(([lbl, val]) => {
      const s = el('div', 'rm-stat');
      s.appendChild(el('div', 'rm-stat-val', val));
      s.appendChild(el('div', 'rm-stat-lbl', lbl));
      statGrid.appendChild(s);
    });

    plateOut.textContent = calcPlates(roundToStep(w, step), unit);

    // 6-Week Progressive Overload Schedule
    latestPlanRows = [];
    planTableWrap.textContent = '';
    const pTable = el('table', 'rm-table');
    const pHead = el('thead');
    const pHr = el('tr');
    ['Week', 'Working Weight', 'Sets × Reps', 'Target RPE', 'Est. 1RM'].forEach(h => pHr.appendChild(el('th', '', h)));
    pHead.appendChild(pHr);
    pTable.appendChild(pHead);

    const pBody = el('tbody');
    for (let wk = 1; wk <= 6; wk++) {
      const factor = Math.pow(1 + progPct / 100, wk - 1);
      const wkWeight = roundToStep(w * factor, step);
      const wk1RM = (avg1RM * factor).toFixed(1);
      const setsReps = wk <= 2 ? `3 × ${reps}` : wk <= 4 ? `4 × ${reps}` : `4 × ${Math.max(1, reps - 1)}`;
      const tr = el('tr');
      const rowData = [`Week ${wk}`, `${wkWeight} ${unit}`, setsReps, `RPE ${rpe}`, `${wk1RM} ${unit}`];
      latestPlanRows.push(rowData);
      rowData.forEach(cell => tr.appendChild(el('td', '', cell)));
      pBody.appendChild(tr);
    }
    pTable.appendChild(pBody);
    planTableWrap.appendChild(pTable);

    // RPE Matrix
    rpeTableWrap.textContent = '';
    const rTable = el('table', 'rm-table');
    const rHead = el('thead');
    const rHr = el('tr');
    ['Reps', 'RPE 10', 'RPE 9', 'RPE 8', 'RPE 7'].forEach(h => rHr.appendChild(el('th', '', h)));
    rHead.appendChild(rHr);
    rTable.appendChild(rHead);

    const rBody = el('tbody');
    [1, 2, 3, 5, 8, 10].forEach(rp => {
      const tr = el('tr');
      tr.appendChild(el('td', '', `${rp} reps`));
      ['10', '9', '8', '7'].forEach(rv => {
        const pct = RPE_TABLE[rv][rp - 1];
        const wt = roundToStep(avg1RM * (pct / 100), step);
        tr.appendChild(el('td', '', `${wt} ${unit} (${pct}%)`));
      });
      rBody.appendChild(tr);
    });
    rTable.appendChild(rBody);
    rpeTableWrap.appendChild(rTable);
  }

  function runProgressExport(cb) {
    progWrap.style.display = 'block';
    let pct = 0;
    const timer = setInterval(() => {
      pct = Math.min(100, pct + 25);
      progFill.style.width = `${pct}%`;
      progTxt.textContent = pct < 100 ? `Generating ${pct}%...` : 'Complete! 100%';
      if (pct >= 100) {
        clearInterval(timer);
        cb();
        setTimeout(() => { progWrap.style.display = 'none'; progFill.style.width = '0%'; }, 1500);
      }
    }, 60);
  }

  copyBtn.addEventListener('click', () => {
    const header = `${exerciseSel.value} — 6-Week Progressive Overload Plan\nWeek | Weight | Sets x Reps | RPE | Est. 1RM\n`;
    const body = latestPlanRows.map(r => r.join(' | ')).join('\n');
    navigator.clipboard.writeText(header + body).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy 6-Week Plan'; }, 1500);
    });
  });

  csvBtn.addEventListener('click', () => {
    runProgressExport(() => {
      const csv = ['Week,Working Weight,Sets x Reps,Target RPE,Est. 1RM', ...latestPlanRows.map(r => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${exerciseSel.value.toLowerCase().replace(/\s+/g, '-')}-overload-plan.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });
  });

  [exerciseSel, unitSel, weightInp, repsInp, rpeSel, progInp].forEach(inp => {
    inp.addEventListener('input', render);
    inp.addEventListener('change', render);
  });

  render();
}
