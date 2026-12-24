/*
 * Exam Study Time Allocator — 100% client-side.
 *
 * Enter total available study hours and subjects with weightage and difficulty.
 * The tool allocates hours per subject (weightage-based with a difficulty boost),
 * shows a day-by-day spread, and flags overload. Nothing is uploaded.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
const btnStyle =
  'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.9rem;cursor:pointer;box-sizing:border-box;min-width:0;';
const btnPrimaryStyle =
  'width:100%;padding:10px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.9rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';
const checkboxStyle =
  'width:18px;height:18px;accent-color:var(--primary,#6366f1);cursor:pointer;';

const DIFFICULTY_LABELS = {
  '1': 'Very Easy',
  '2': 'Easy',
  '3': 'Medium',
  '4': 'Hard',
  '5': 'Very Hard'
};

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

export function mount(container) {
  container.innerHTML = ''; // static shell only; no user data in HTML

  const wrap = el('div'); wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  // --- Controls ---
  const ctrl = el('section'); ctrl.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const h3 = el('h3'); h3.textContent = 'Exam Study Time Allocator';
  h3.style.cssText = 'margin:0 0 8px;font-size:1.05rem;';
  const desc = el('p'); desc.textContent = 'Enter your total study hours and subjects with weightage and difficulty. Get a per-subject hour split and a day-by-day plan. Everything stays in your browser.';
  desc.style.cssText = 'font-size:0.85rem;color:var(--muted);margin:0 0 14px;';
  ctrl.appendChild(h3); ctrl.appendChild(desc);

  const row1 = el('div'); row1.style.cssText = 'display:grid;gap:12px;min-width:0;';
  const totalField = el('div');
  const totalLab = el('label'); totalLab.textContent = 'Total study hours available';
  totalLab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
  const totalIn = el('input'); totalIn.id = 'esa-total-hours'; totalIn.type = 'number'; totalIn.min = '0'; totalIn.step = '0.5'; totalIn.value = '20';
  totalIn.style.cssText = inputStyle;
  totalField.appendChild(totalLab); totalField.appendChild(totalIn);

  const daysField = el('div');
  const daysLab = el('label'); daysLab.textContent = 'Days until exam';
  daysLab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
  const daysIn = el('input'); daysIn.id = 'esa-days'; daysIn.type = 'number'; daysIn.min = '1'; daysIn.step = '1'; daysIn.value = '7';
  daysIn.style.cssText = inputStyle;
  daysField.appendChild(daysLab); daysField.appendChild(daysIn);

  row1.appendChild(totalField); row1.appendChild(daysField);
  ctrl.appendChild(row1);

  // subjects section
  const subSec = el('section'); subSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 16px 10px;min-width:0;';
  const sh3 = el('h3'); sh3.textContent = 'Your subjects';
  sh3.style.cssText = 'margin:0 0 10px;font-size:1rem;';
  const subjectList = el('div'); subjectList.className = 'esa-subjects'; subjectList.style.cssText = 'display:grid;gap:8px;min-width:0;margin-bottom:8px;';
  const addSubBtn = el('button'); addSubBtn.type = 'button'; addSubBtn.textContent = '+ Add subject';
  addSubBtn.style.cssText = btnPrimaryStyle;
  subSec.appendChild(sh3); subSec.appendChild(subjectList); subSec.appendChild(addSubBtn);
  ctrl.appendChild(subSec);
  wrap.appendChild(ctrl);

  // --- Progress bar ---
  const progSec = el('section'); progSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 16px;min-width:0;';
  const ph3 = el('h3'); ph3.textContent = 'Allocation progress';
  ph3.style.cssText = 'margin:0 0 8px;font-size:1rem;';
  const progTrack = el('div'); progTrack.style.cssText = 'width:100%;height:10px;background:var(--border-outer);border-radius:6px;overflow:hidden;';
  const progBar = el('div'); progBar.id = 'esa-progress-bar'; progBar.style.cssText = 'height:100%;width:0%;background:var(--primary,#6366f1);border-radius:6px;transition:width 0.4s ease;';
  const progTxt = el('div'); progTxt.id = 'esa-progress-text'; progTxt.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:6px;text-align:right;';
  progTrack.appendChild(progBar);
  progSec.appendChild(ph3); progSec.appendChild(progTrack); progSec.appendChild(progTxt);
  wrap.appendChild(progSec);

  // --- Results ---
  const res = el('section'); res.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const rh3 = el('h3'); rh3.textContent = 'Time allocation per subject';
  rh3.style.cssText = 'margin:0 0 12px;font-size:1rem;';
  const warn = el('div'); warn.className = 'esa-warning'; warn.style.cssText = 'color:var(--danger,#ef4444);font-size:0.85rem;margin-bottom:10px;display:none;';
  const out = el('div'); out.id = 'esa-output'; out.className = 'esa-output'; out.style.cssText = 'display:grid;gap:8px;min-width:0;';
  const totalLine = el('div'); totalLine.className = 'esa-total'; totalLine.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px solid var(--border-outer);font-size:0.85rem;color:var(--muted);';
  res.appendChild(rh3); res.appendChild(warn); res.appendChild(out); res.appendChild(totalLine);
  wrap.appendChild(res);

  // --- Day-wise plan ---
  const daySec = el('section'); daySec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const dh3 = el('h3'); dh3.textContent = 'Day-by-day study plan';
  dh3.style.cssText = 'margin:0 0 12px;font-size:1rem;';
  const dayOut = el('div'); dayOut.id = 'esa-day-plan'; dayOut.style.cssText = 'display:grid;gap:8px;min-width:0;';
  daySec.appendChild(dh3); daySec.appendChild(dayOut);
  wrap.appendChild(daySec);

  // --- Actions ---
  const act = el('div'); act.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;';
  const copyBtn = el('button'); copyBtn.type = 'button'; copyBtn.textContent = '🔗 Copy result link';
  copyBtn.style.cssText = btnStyle;
  copyBtn.addEventListener('click', async () => {
    const url = 'https://toolsmaya.com/?tool=exam-study-time-allocator';
    try { await navigator.clipboard.writeText(url); copyBtn.textContent = '✅ Link copied!'; setTimeout(() => { copyBtn.textContent = '🔗 Copy result link'; }, 1800); } catch (e) { copyBtn.textContent = 'Copy failed.'; setTimeout(() => { copyBtn.textContent = '🔗 Copy result link'; }, 1800); }
  });
  act.appendChild(copyBtn);
  const printBtn = el('button'); printBtn.type = 'button'; printBtn.textContent = '🖨️ Print plan';
  printBtn.style.cssText = btnStyle;
  printBtn.addEventListener('click', () => { window.print(); });
  act.appendChild(printBtn);
  wrap.appendChild(act);

  const subjects = [];
  let renderScheduled = false;

  function scheduleRender() {
    if (renderScheduled) return;
    renderScheduled = true;
    requestAnimationFrame(() => { renderScheduled = false; render(); });
  }

  function addSubjectRow(name, weight, diff) {
    const rowWrap = el('div');
    rowWrap.className = 'esa-subject-wrap';
    rowWrap.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) 95px 105px auto;gap:8px;align-items:end;min-width:0;';

    const nameField = el('div');
    const nameLab = el('label'); nameLab.textContent = 'Subject'; nameLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;';
    const nameIn = el('input'); nameIn.type = 'text'; nameIn.placeholder = 'e.g. Mathematics'; nameIn.value = name || '';
    nameIn.style.cssText = inputStyle;
    nameField.appendChild(nameLab); nameField.appendChild(nameIn);

    const weightField = el('div');
    const weightLab = el('label'); weightLab.textContent = 'Weightage %'; weightLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;';
    const weightIn = el('input'); weightIn.type = 'number'; weightIn.min = '0'; weightIn.step = '1'; weightIn.value = weight == null ? '' : String(weight);
    weightIn.style.cssText = inputStyle;
    weightField.appendChild(weightLab); weightField.appendChild(weightIn);

    const diffField = el('div');
    const diffLab = el('label'); diffLab.textContent = 'Difficulty'; diffLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;';
    const diffSel = el('select'); diffSel.style.cssText = inputStyle;
    Object.entries(DIFFICULTY_LABELS).forEach(([k, v]) => {
      const o = el('option'); o.value = k; o.textContent = v; diffSel.appendChild(o);
    });
    diffSel.value = diff == null ? '3' : String(diff);
    diffField.appendChild(diffLab); diffField.appendChild(diffSel);

    const rm = el('button'); rm.type = 'button'; rm.textContent = '✕'; rm.setAttribute('aria-label', 'Remove subject');
    rm.style.cssText = 'padding:9px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);cursor:pointer;font-size:0.85rem;min-width:0;';

    const row = { wrap: rowWrap, nameIn, weightIn, diffSel };
    rm.addEventListener('click', () => {
      const i = subjects.indexOf(row);
      if (i >= 0) subjects.splice(i, 1);
      rowWrap.remove();
      scheduleRender();
    });
    [nameIn, weightIn, diffSel].forEach(inp => inp.addEventListener('input', scheduleRender));

    subjects.push(row);
    rowWrap.appendChild(nameField); rowWrap.appendChild(weightField); rowWrap.appendChild(diffField); rowWrap.appendChild(rm);
    subjectList.appendChild(rowWrap);
    scheduleRender();
    return row;
  }

  // Allocation logic: base = hours * weightage share, then difficulty boost (harder -> slight extra), then normalize back to total.
  function compute() {
    const totalHours = Math.max(0, parseFloat(totalIn.value || '0') || 0);
    const days = Math.max(1, Math.round(parseFloat(daysIn.value || '1') || 1));
    const valid = subjects.filter(r => {
      const w = parseFloat(r.weightIn.value || '0') || 0;
      const n = (r.nameIn.value || '').trim();
      return w > 0 && n !== '';
    });

    let perSubject = [];
    let needed = 0;
    if (valid.length > 0) {
      const totalWeight = valid.reduce((s, r) => s + (parseFloat(r.weightIn.value) || 0), 0);
      // base hours by weightage share
      const base = valid.map(r => (totalHours * ((parseFloat(r.weightIn.value) || 0) / totalWeight)));
      // difficulty boost: harder subjects get up to +10% relative boost, compensated by reducing easier ones
      const boost = valid.map((r, i) => {
        const d = parseInt(r.diffSel.value, 10) || 3;
        return (d - 3) * 0.02; // -2% to +2% relative
      });
      // apply boost then renormalize to totalHours
      let adjusted = base.map((b, i) => b * (1 + boost[i]));
      let adjSum = adjusted.reduce((s, v) => s + v, 0);
      if (adjSum > 0) {
        adjusted = adjusted.map(v => v * (totalHours / adjSum));
      } else {
        adjusted = base;
      }
      needed = adjusted.reduce((s, v) => s + v, 0);
      valid.forEach((r, i) => {
        perSubject.push({
          name: (r.nameIn.value || '').trim(),
          weight: parseFloat(r.weightIn.value) || 0,
          diff: parseInt(r.diffSel.value, 10) || 3,
          diffLabel: DIFFICULTY_LABELS[String(parseInt(r.diffSel.value, 10) || 3)],
          hours: adjusted[i],
          pct: totalHours > 0 ? (adjusted[i] / totalHours) * 100 : 0
        });
      });
      perSubject.sort((a, b) => b.hours - a.hours);
    }

    // Day-wise spread: distribute each subject's hours across days evenly
    const perDay = days > 0 ? totalHours / days : 0;
    const dayPlan = [];
    // Build a flat list of subject-hour chunks, smallest unit 0.25h
    let cursor = 0;
    const chunks = [];
    perSubject.forEach(s => {
      let remaining = s.hours;
      while (remaining > 0.001) {
        const take = Math.min(remaining, 0.5);
        chunks.push({ name: s.name, hours: take });
        remaining -= take;
      }
    });
    // Round-robin chunks across days so each day stays near perDay
    for (let d = 0; d < days; d++) {
      let dayLeft = perDay;
      const dayPlanItems = [];
      while (dayLeft > 0.001 && cursor < chunks.length) {
        const ch = chunks[cursor];
        const take = Math.min(dayLeft, ch.hours);
        dayLeft -= take;
        ch.hours -= take;
        if (take > 0.001) dayPlanItems.push({ name: ch.name, hours: take });
        if (ch.hours <= 0.001) cursor += 1;
      }
      dayPlan.push({ day: d + 1, hours: perDay - dayLeft, items: dayPlanItems });
    }

    return { totalHours, days, validCount: valid.length, needed, perSubject, perDay, dayPlan, overload: needed > totalHours + 0.001 };
  }

  function setProgress(pct, text) {
    pct = Math.max(0, Math.min(100, pct));
    progBar.style.width = pct + '%';
    progTxt.textContent = text;
  }

  function render() {
    const c = compute();
    warn.style.display = c.overload ? 'block' : 'none';
    warn.textContent = c.overload
      ? `Overload: subjects need ${c.needed.toFixed(1)}h but you have ${c.totalHours.toFixed(1)}h. Reduce weightage, add hours, or remove subjects.`
      : '';

    // progress: coverage of allocated hours vs total
    const allocPct = c.totalHours > 0 ? Math.min(100, (c.needed / c.totalHours) * 100) : 0;
    setProgress(allocPct, `${c.needed.toFixed(1)}h allocated of ${c.totalHours.toFixed(1)}h (${allocPct.toFixed(0)}%)`);

    out.innerHTML = '';
    if (validCount() === 0) {
      const empty = el('div');
      empty.textContent = 'Add at least one subject with weightage > 0 to see the allocation.';
      empty.style.cssText = 'color:var(--muted);font-size:0.88rem;padding:8px 0;';
      out.appendChild(empty);
      dayOut.innerHTML = '';
      totalLine.textContent = '';
      return;
    }

    for (const s of c.perSubject) {
      const card = el('div'); card.className = 'esa-subject-card';
      card.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;min-width:0;';
      const head = el('div'); head.style.cssText = 'display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:0.9rem;';
      const name = el('span'); name.textContent = s.name; name.style.cssText = 'font-weight:700;';
      const diff = el('span'); diff.textContent = s.diffLabel; diff.style.cssText = 'font-size:0.78rem;color:var(--muted);border:1px solid var(--border-outer);border-radius:10px;padding:1px 6px;';
      head.appendChild(name); head.appendChild(diff); card.appendChild(head);

      const body = el('div'); body.style.cssText = 'display:flex;justify-content:space-between;gap:8px;align-items:center;';
      const hours = el('span'); hours.textContent = s.hours.toFixed(1) + ' h'; hours.style.cssText = 'font-weight:700;font-size:1rem;color:var(--primary,#6366f1);';
      const pct = el('span'); pct.textContent = s.pct.toFixed(0) + ' of total'; pct.style.cssText = 'font-size:0.8rem;color:var(--muted);';
      body.appendChild(hours); body.appendChild(pct); card.appendChild(body);

      const barWrap = el('div'); barWrap.style.cssText = 'margin-top:6px;height:6px;background:var(--border-outer);border-radius:3px;overflow:hidden;';
      const barFill = el('div'); barFill.style.cssText = 'height:100%;width:' + s.pct + '%;background:var(--primary,#6366f1);border-radius:3px;';
      barWrap.appendChild(barFill); card.appendChild(barWrap);
      out.appendChild(card);
    }

    totalLine.textContent = `Total needed: ${c.needed.toFixed(1)}h/week across ${c.validCount} subject${c.validCount === 1 ? '' : 's'} · Available: ${c.totalHours.toFixed(1)}h`;

    // day plan
    dayOut.innerHTML = '';
    for (const d of c.dayPlan) {
      const card = el('div'); card.className = 'esa-day-card';
      card.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;min-width:0;';
      const head = el('div'); head.style.cssText = 'display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:0.9rem;';
      const dayName = el('span'); dayName.textContent = 'Day ' + d.day; dayName.style.cssText = 'font-weight:700;';
      const dayHours = el('span'); dayHours.textContent = d.hours.toFixed(1) + ' h'; dayHours.style.cssText = 'color:var(--muted);font-weight:400;font-size:0.85rem;';
      head.appendChild(dayName); head.appendChild(dayHours); card.appendChild(head);

      const list = el('div'); list.style.cssText = 'display:grid;gap:4px;';
      if (d.items.length === 0) {
        const empty = el('div'); empty.textContent = 'No study scheduled'; empty.style.cssText = 'color:var(--muted);font-size:0.85rem;font-style:italic;';
        list.appendChild(empty);
      } else {
        for (const it of d.items) {
          const item = el('div'); item.style.cssText = 'display:flex;justify-content:space-between;gap:8px;font-size:0.85rem;color:var(--text);';
          const s = el('span'); s.textContent = it.name;
          const h = el('span'); h.textContent = it.hours.toFixed(1) + ' h'; h.style.cssText = 'color:var(--muted);white-space:nowrap;';
          item.appendChild(s); item.appendChild(h); list.appendChild(item);
        }
      }
      card.appendChild(list); dayOut.appendChild(card);
    }
  }

  function validCount() {
    return subjects.filter(r => {
      const w = parseFloat(r.weightIn.value || '0') || 0;
      const n = (r.nameIn.value || '').trim();
      return w > 0 && n !== '';
    }).length;
  }

  totalIn.addEventListener('input', scheduleRender);
  daysIn.addEventListener('input', scheduleRender);
  addSubBtn.addEventListener('click', () => addSubjectRow('', '', '3'));

  // Seed defaults
  addSubjectRow('Mathematics', 25, '4');
  addSubjectRow('Physics', 20, '4');
  addSubjectRow('Chemistry', 20, '3');
  addSubjectRow('English', 15, '2');
  addSubjectRow('Biology', 20, '3');
  render();
}
