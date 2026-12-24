/*
 * Weighted Grade Calculator — 100% client-side.
 *
 * Enter each assessment (assignments, quizzes, midterms, finals) with its weight
 * percentage and score. The tool computes the weighted average, letter grade
 * (A-F), pass/fail status, and points needed to hit a target grade.
 * Nothing is uploaded. No innerHTML / eval.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
const btnStyle =
  'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.9rem;cursor:pointer;box-sizing:border-box;min-width:0;';
const btnPrimaryStyle =
  'width:100%;padding:10px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.9rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';
const btnDangerStyle =
  'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--danger,#ef4444);font-size:0.9rem;cursor:pointer;box-sizing:border-box;min-width:0;';

const LETTER_GRADES = [
  { letter: 'A+', min: 97 },
  { letter: 'A',  min: 93 },
  { letter: 'A-', min: 90 },
  { letter: 'B+', min: 87 },
  { letter: 'B',  min: 83 },
  { letter: 'B-', min: 80 },
  { letter: 'C+', min: 77 },
  { letter: 'C',  min: 73 },
  { letter: 'C-', min: 70 },
  { letter: 'D+', min: 67 },
  { letter: 'D',  min: 63 },
  { letter: 'D-', min: 60 },
  { letter: 'F',  min: 0  }
];

function letterFor(score) {
  for (const g of LETTER_GRADES) if (score >= g.min) return g.letter;
  return 'F';
}

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

export function mount(container) {
  container.innerHTML = ''; // static shell only; no user data in HTML

  const wrap = el('div'); wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  // --- Controls ---
  const ctrl = el('section'); ctrl.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const h3 = el('h3'); h3.textContent = 'Weighted Grade Calculator';
  h3.style.cssText = 'margin:0 0 8px;font-size:1.05rem;';
  const desc = el('p'); desc.textContent = 'Enter each assessment with its weight % and score. Get weighted average, letter grade, pass/fail status, and points needed for a target grade. Everything stays in your browser.';
  desc.style.cssText = 'font-size:0.85rem;color:var(--muted);margin:0 0 14px;';
  ctrl.appendChild(h3); ctrl.appendChild(desc);

  const assessmentList = el('div'); assessmentList.className = 'wg-assessments'; assessmentList.style.cssText = 'display:grid;gap:8px;min-width:0;margin-bottom:10px;';
  const addBtn = el('button'); addBtn.type = 'button'; addBtn.textContent = '+ Add assessment';
  addBtn.style.cssText = btnPrimaryStyle;

  ctrl.appendChild(assessmentList); ctrl.appendChild(addBtn);
  wrap.appendChild(ctrl);

  // --- Weight progress bar ---
  const progSec = el('section'); progSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 16px;min-width:0;';
  const ph3 = el('h3'); ph3.textContent = 'Total weight';
  ph3.style.cssText = 'margin:0 0 8px;font-size:1rem;';
  const progTrack = el('div'); progTrack.style.cssText = 'width:100%;height:10px;background:var(--border-outer);border-radius:6px;overflow:hidden;';
  const progBar = el('div'); progBar.id = 'wg-progress-bar'; progBar.style.cssText = 'height:100%;width:0%;background:var(--primary,#6366f1);border-radius:6px;transition:width 0.4s ease;';
  const progTxt = el('div'); progTxt.id = 'wg-progress-text'; progTxt.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:6px;text-align:right;';
  progTrack.appendChild(progBar);
  progSec.appendChild(ph3); progSec.appendChild(progTrack); progSec.appendChild(progTxt);
  wrap.appendChild(progSec);

  // --- Results ---
  const res = el('section'); res.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const rh3 = el('h3'); rh3.textContent = 'Your weighted grade';
  rh3.style.cssText = 'margin:0 0 12px;font-size:1rem;';
  const warn = el('div'); warn.className = 'wg-warning'; warn.style.cssText = 'color:var(--danger,#ef4444);font-size:0.85rem;margin-bottom:10px;display:none;';
  const out = el('div'); out.id = 'wg-output'; out.className = 'wg-output'; out.style.cssText = 'display:grid;gap:8px;min-width:0;';
  const targetSec = el('div'); targetSec.style.cssText = 'margin-top:12px;padding-top:10px;border-top:1px solid var(--border-outer);min-width:0;';
  const tLab = el('label'); tLab.textContent = 'Target grade (points needed)'; tLab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
  const tIn = el('input'); tIn.id = 'wg-target'; tIn.type = 'number'; tIn.min = '0'; tIn.max = '100'; tIn.step = '1'; tIn.value = '';
  tIn.style.cssText = inputStyle;
  const needLine = el('div'); needLine.id = 'wg-needed'; needLine.style.cssText = 'font-size:0.88rem;color:var(--muted);margin-top:6px;';
  targetSec.appendChild(tLab); targetSec.appendChild(tIn); targetSec.appendChild(needLine);
  res.appendChild(rh3); res.appendChild(warn); res.appendChild(out); res.appendChild(targetSec);
  wrap.appendChild(res);

  // --- Actions ---
  const act = el('div'); act.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;';
  const copyBtn = el('button'); copyBtn.type = 'button'; copyBtn.textContent = '🔗 Copy result link';
  copyBtn.style.cssText = btnStyle;
  copyBtn.addEventListener('click', async () => {
    const url = 'https://toolsmaya.com/?tool=weighted-grade-calculator';
    try { await navigator.clipboard.writeText(url); copyBtn.textContent = '✅ Link copied!'; setTimeout(() => { copyBtn.textContent = '🔗 Copy result link'; }, 1800); } catch (e) { copyBtn.textContent = 'Copy failed.'; setTimeout(() => { copyBtn.textContent = '🔗 Copy result link'; }, 1800); }
  });
  act.appendChild(copyBtn);
  const printBtn = el('button'); printBtn.type = 'button'; printBtn.textContent = '🖨️ Print sheet';
  printBtn.style.cssText = btnStyle;
  printBtn.addEventListener('click', () => { window.print(); });
  act.appendChild(printBtn);
  wrap.appendChild(act);

  const assessments = [];
  let renderScheduled = false;

  function scheduleRender() {
    if (renderScheduled) return;
    renderScheduled = true;
    requestAnimationFrame(() => { renderScheduled = false; render(); });
  }

  function addAssessmentRow(name, weight, score) {
    const rowWrap = el('div');
    rowWrap.className = 'wg-assessment-wrap';
    rowWrap.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) 110px 110px auto;gap:8px;align-items:end;min-width:0;';

    const nameField = el('div');
    const nameLab = el('label'); nameLab.textContent = 'Assessment'; nameLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;';
    const nameIn = el('input'); nameIn.type = 'text'; nameIn.placeholder = 'e.g. Midterm Exam'; nameIn.value = name || '';
    nameIn.style.cssText = inputStyle;
    nameField.appendChild(nameLab); nameField.appendChild(nameIn);

    const weightField = el('div');
    const weightLab = el('label'); weightLab.textContent = 'Weight %'; weightLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;';
    const weightIn = el('input'); weightIn.type = 'number'; weightIn.min = '0'; weightIn.step = '1'; weightIn.value = weight == null ? '' : String(weight);
    weightIn.style.cssText = inputStyle;
    weightField.appendChild(weightLab); weightField.appendChild(weightIn);

    const scoreField = el('div');
    const scoreLab = el('label'); scoreLab.textContent = 'Score'; scoreLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;';
    const scoreIn = el('input'); scoreIn.type = 'number'; scoreIn.min = '0'; scoreIn.max = '100'; scoreIn.step = '0.1'; scoreIn.value = score == null ? '' : String(score);
    scoreIn.style.cssText = inputStyle;
    scoreField.appendChild(scoreLab); scoreField.appendChild(scoreIn);

    const rm = el('button'); rm.type = 'button'; rm.textContent = '✕'; rm.setAttribute('aria-label', 'Remove assessment');
    rm.style.cssText = 'padding:9px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);cursor:pointer;font-size:0.85rem;min-width:0;';

    const row = { wrap: rowWrap, nameIn, weightIn, scoreIn };
    rm.addEventListener('click', () => {
      const i = assessments.indexOf(row);
      if (i >= 0) assessments.splice(i, 1);
      rowWrap.remove();
      scheduleRender();
    });
    [nameIn, weightIn, scoreIn].forEach(inp => inp.addEventListener('input', scheduleRender));

    assessments.push(row);
    rowWrap.appendChild(nameField); rowWrap.appendChild(weightField); rowWrap.appendChild(scoreField); rowWrap.appendChild(rm);
    assessmentList.appendChild(rowWrap);
    scheduleRender();
    return row;
  }

  function compute() {
    const valid = assessments.filter(r => {
      const w = parseFloat(r.weightIn.value || '0') || 0;
      const s = parseFloat(r.scoreIn.value || '0') || 0;
      const n = (r.nameIn.value || '').trim();
      return w > 0 && n !== '' && s >= 0 && s <= 100;
    });

    let weightedSum = 0;
    let totalWeight = 0;
    const perAssessment = [];
    valid.forEach(r => {
      const w = parseFloat(r.weightIn.value) || 0;
      const s = parseFloat(r.scoreIn.value) || 0;
      weightedSum += s * w;
      totalWeight += w;
      perAssessment.push({ name: r.nameIn.value.trim(), weight: w, score: s, letter: letterFor(s) });
    });

    const average = totalWeight > 0 ? weightedSum / totalWeight : 0;
    const letter = letterFor(average);
    const pass = average >= 60;

    // points needed for target grade on remaining (un-entered) weight
    const targetIn = document.getElementById('wg-target');
    const target = parseFloat(targetIn && targetIn.value || '0') || 0;
    const neededLine = document.getElementById('wg-needed');
    let neededText = '';
    if (target > 0 && target <= 100) {
      const remainingWeight = 100 - totalWeight;
      if (remainingWeight <= 0) {
        neededText = `No weight remaining — your weighted average is ${average.toFixed(1)} (${letter}).`;
      } else {
        const needed = (target * 100 - weightedSum) / remainingWeight;
        if (needed > 100) {
          neededText = `To reach ${target}: you'd need ${needed.toFixed(1)} on the remaining ${remainingWeight.toFixed(0)}% weight — not possible (max 100).`;
        } else if (needed < 0) {
          neededText = `You've already exceeded ${target}. Weighted average: ${average.toFixed(1)} (${letter}).`;
        } else {
          neededText = `To reach ${target}: score ${needed.toFixed(1)} on the remaining ${remainingWeight.toFixed(0)}% weight.`;
        }
      }
    }

    return { validCount: valid.length, weightedSum, totalWeight, average, letter, pass, perAssessment, neededText, overload: totalWeight > 100 + 0.001 };
  }

  function setProgress(pct, text, over) {
    pct = Math.max(0, Math.min(100, pct));
    progBar.style.width = pct + '%';
    progBar.style.background = over ? 'var(--danger,#ef4444)' : 'var(--primary,#6366f1)';
    progTxt.textContent = text;
  }

  function render() {
    const c = compute();
    warn.style.display = c.overload ? 'block' : 'none';
    warn.textContent = c.overload
      ? `Total weight is ${c.totalWeight.toFixed(1)}% — exceeds 100%. Lower some weights.`
      : '';

    setProgress(Math.min(100, c.totalWeight), `${c.totalWeight.toFixed(1)}% of 100% weight used`, c.overload);

    out.innerHTML = '';
    if (c.validCount === 0) {
      const empty = el('div');
      empty.textContent = 'Add at least one assessment with weight > 0 and a valid score (0-100).';
      empty.style.cssText = 'color:var(--muted);font-size:0.88rem;padding:8px 0;';
      out.appendChild(empty);
      document.getElementById('wg-needed').textContent = '';
      return;
    }

    for (const a of c.perAssessment) {
      const card = el('div'); card.className = 'wg-assessment-card';
      card.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;min-width:0;';
      const head = el('div'); head.style.cssText = 'display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:0.9rem;';
      const name = el('span'); name.textContent = a.name; name.style.cssText = 'font-weight:700;';
      const letter = el('span'); letter.textContent = a.letter; letter.style.cssText = 'font-size:0.78rem;color:var(--muted);border:1px solid var(--border-outer);border-radius:10px;padding:1px 6px;';
      head.appendChild(name); head.appendChild(letter); card.appendChild(head);

      const body = el('div'); body.style.cssText = 'display:flex;justify-content:space-between;gap:8px;align-items:center;';
      const weight = el('span'); weight.textContent = a.weight.toFixed(0) + '% weight'; weight.style.cssText = 'font-size:0.85rem;color:var(--muted);';
      const score = el('span'); score.textContent = a.score.toFixed(1) + ' pts'; score.style.cssText = 'font-weight:700;font-size:1rem;color:var(--primary,#6366f1);';
      body.appendChild(weight); body.appendChild(score); card.appendChild(body);
      out.appendChild(card);
    }

    // summary row
    const sum = el('div'); sum.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px solid var(--border-outer);font-size:0.9rem;';
    const avgLine = el('div'); avgLine.style.cssText = 'display:flex;justify-content:space-between;gap:8px;font-size:1rem;font-weight:700;';
    const avgLabel = el('span'); avgLabel.textContent = 'Weighted average'; avgLabel.style.cssText = 'color:var(--muted);font-weight:400;';
    const avgVal = el('span'); avgVal.textContent = c.average.toFixed(1) + ' pts'; avgVal.style.cssText = 'color:var(--primary,#6366f1);';
    const letLine = el('div'); letLine.style.cssText = 'display:flex;justify-content:space-between;gap:8px;font-size:1rem;font-weight:700;';
    const letLabel = el('span'); letLabel.textContent = 'Letter grade'; letLabel.style.cssText = 'color:var(--muted);font-weight:400;';
    const letVal = el('span'); letVal.textContent = c.letter + (c.pass ? ' — Pass' : ' — Fail'); letVal.style.cssText = 'color:' + (c.pass ? 'var(--success,#22c55e)' : 'var(--danger,#ef4444)') + ';';
    avgLine.appendChild(avgLabel); avgLine.appendChild(avgVal); sum.appendChild(avgLine);
    letLine.appendChild(letLabel); letLine.appendChild(letVal); sum.appendChild(letLine);
    out.appendChild(sum);

    document.getElementById('wg-needed').textContent = c.neededText;
  }

  function validCount() {
    return assessments.filter(r => {
      const w = parseFloat(r.weightIn.value || '0') || 0;
      const s = parseFloat(r.scoreIn.value || '0') || 0;
      const n = (r.nameIn.value || '').trim();
      return w > 0 && n !== '' && s >= 0 && s <= 100;
    }).length;
  }

  addBtn.addEventListener('click', () => addAssessmentRow('', '', ''));

  // Seed defaults
  addAssessmentRow('Assignments', 30, 85);
  addAssessmentRow('Quizzes', 20, 90);
  addAssessmentRow('Midterm Exam', 25, 78);
  addAssessmentRow('Final Exam', 25, 0);
  render();
}
