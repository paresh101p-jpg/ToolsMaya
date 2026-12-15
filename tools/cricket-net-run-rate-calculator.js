/*
 * Cricket Net Run Rate (NRR) Calculator & Qualification Scenario Planner
 * 100% client-side. No uploads, no sign-up, no ads.
 * Calculates current NRR from match totals and plans qualification scenarios.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';

function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

function parseOvers(val) {
  // Accepts "19.4" (19 overs 4 balls) or decimal overs like "19.666" not expected.
  // Cricket notation: overs.balls where balls 0-5.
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
  // also reject things like 19.6 (6 balls means next over) - but allow 19.0..19.5
  return overs + (balls / 6);
}

function oversToDisplay(decimalOvers) {
  if (!Number.isFinite(decimalOvers) || decimalOvers < 0) return '0';
  const whole = Math.floor(decimalOvers + 1e-9);
  const balls = Math.round((decimalOvers - whole) * 6);
  if (balls === 6) return String(whole + 1);
  return whole + '.' + balls;
}

function formatNrr(nrr) {
  if (!Number.isFinite(nrr)) return '—';
  const sign = nrr > 0 ? '+' : '';
  return sign + nrr.toFixed(3);
}

function nrrColor(nrr) {
  if (!Number.isFinite(nrr)) return 'var(--muted,#6b7280)';
  if (nrr > 0.0001) return '#16a34a';
  if (nrr < -0.0001) return '#dc2626';
  return 'var(--text,#111827)';
}

function calcNRR(totalRunsFor, totalOversFaced, totalRunsAgainst, totalOversBowled) {
  if (!(totalOversFaced > 0) || !(totalOversBowled > 0)) return NaN;
  return (totalRunsFor / totalOversFaced) - (totalRunsAgainst / totalOversBowled);
}

export function mount(container) {
  container.textContent = '';

  const root = document.createElement('div');

  // Intro
  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  const title = document.createElement('div');
  title.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;';
  title.textContent = 'Cricket Net Run Rate (NRR) Calculator';
  const desc = document.createElement('div');
  desc.style.cssText = 'font-size:0.85rem;color:var(--muted);line-height:1.6;';
  desc.textContent = 'Calculate your team’s Net Run Rate from match totals, then plan qualification scenarios — how much to win by, or how fast to chase. Handles the all-out rule. 100% private, runs in your browser.';
  intro.appendChild(title);
  intro.appendChild(desc);
  root.appendChild(intro);

  // Tabs
  const tabBar = document.createElement('div');
  tabBar.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;';
  const tabs = [
    { id: 'calc', label: 'NRR Calculator' },
    { id: 'scenario', label: 'Qualification Scenario' }
  ];
  let activeTab = 'calc';
  const tabBtns = {};
  tabs.forEach(t => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t.label;
    b.style.cssText = btnPrimary;
    b.addEventListener('click', () => { activeTab = t.id; renderTabs(); });
    tabBtns[t.id] = b;
    tabBar.appendChild(b);
  });
  root.appendChild(tabBar);

  function renderTabs() {
    tabs.forEach(t => {
      const active = t.id === activeTab;
      tabBtns[t.id].style.background = active ? 'var(--accent,#2563eb)' : 'var(--bg,#fff)';
      tabBtns[t.id].style.color = active ? '#fff' : 'var(--text,#111827)';
      tabBtns[t.id].style.borderColor = active ? 'var(--accent,#2563eb)' : 'var(--border-outer,#d1d5db)';
    });
    calcSection.style.display = activeTab === 'calc' ? '' : 'none';
    scenarioSection.style.display = activeTab === 'scenario' ? '' : 'none';
  }

  // ---------- Calculator section ----------
  const calcSection = document.createElement('div');

  const totalsCard = document.createElement('div');
  totalsCard.style.cssText = cardStyle;
  const totalsHead = document.createElement('div');
  totalsHead.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  totalsHead.textContent = 'Tournament totals (all matches so far)';
  totalsCard.appendChild(totalsHead);

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;';

  function makeField(labelText, id, value, placeholder, hint) {
    const wrap = document.createElement('div');
    const lab = document.createElement('label');
    lab.htmlFor = id;
    lab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;';
    lab.textContent = labelText;
    const inp = document.createElement('input');
    inp.id = id;
    inp.type = 'text';
    inp.inputMode = 'decimal';
    inp.value = value;
    inp.placeholder = placeholder || '';
    inp.style.cssText = inputStyle;
    wrap.appendChild(lab);
    wrap.appendChild(inp);
    if (hint) {
      const h = document.createElement('div');
      h.style.cssText = 'font-size:0.72rem;color:var(--muted);margin-top:4px;line-height:1.4;';
      h.textContent = hint;
      wrap.appendChild(h);
    }
    grid.appendChild(wrap);
    return inp;
  }

  const runsForInp = makeField('Total runs scored (for)', 'nrr-rf', '450', 'e.g. 450');
  const oversFacedInp = makeField('Total overs faced', 'nrr-of', '60.0', 'e.g. 60.0 or 58.4', 'Use overs.balls (58.4 = 58 overs 4 balls). If all out, enter full quota overs.');
  const runsAgainstInp = makeField('Total runs conceded (against)', 'nrr-ra', '420', 'e.g. 420');
  const oversBowledInp = makeField('Total overs bowled', 'nrr-ob', '60.0', 'e.g. 60.0', 'If opponent was all out, enter full quota overs.');
  totalsCard.appendChild(grid);

  // all-out note
  const note = document.createElement('div');
  note.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:8px;background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.2);font-size:0.78rem;color:var(--muted);line-height:1.5;';
  note.textContent = 'All-out rule: if a team is bowled out before its full quota, use the full quota overs (e.g. 20.0 in a T20, 50.0 in an ODI) for that innings — not the overs actually bowled.';
  totalsCard.appendChild(note);

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;align-items:center;';
  const calcBtn = document.createElement('button');
  calcBtn.type = 'button'; calcBtn.textContent = 'Calculate NRR'; calcBtn.style.cssText = btnPrimary;
  const resetBtn = document.createElement('button');
  resetBtn.type = 'button'; resetBtn.textContent = 'Reset'; resetBtn.style.cssText = btnSecondary;
  actions.appendChild(calcBtn); actions.appendChild(resetBtn);
  totalsCard.appendChild(actions);

  // progress
  const progWrap = document.createElement('div');
  progWrap.style.cssText = 'margin-top:10px;display:none;';
  const progTrack = document.createElement('div');
  progTrack.style.cssText = 'width:100%;height:8px;background:#e5e7eb;border-radius:999px;overflow:hidden;';
  const progFill = document.createElement('div');
  progFill.style.cssText = 'width:0%;height:100%;background:linear-gradient(90deg,#3b82f6,#22c55e);border-radius:999px;transition:width 0.1s linear;';
  progTrack.appendChild(progFill);
  const progText = document.createElement('div');
  progText.style.cssText = 'font-size:0.75rem;color:var(--muted);margin-top:4px;text-align:right;';
  progText.textContent = '0%';
  progWrap.appendChild(progTrack); progWrap.appendChild(progText);
  totalsCard.appendChild(progWrap);

  calcSection.appendChild(totalsCard);

  // Result
  const resultCard = document.createElement('div');
  resultCard.style.cssText = cardStyle;
  const resHead = document.createElement('div');
  resHead.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  resHead.textContent = 'Result';
  resultCard.appendChild(resHead);
  const resGrid = document.createElement('div');
  resGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;';
  resultCard.appendChild(resGrid);
  const resMsg = document.createElement('div');
  resMsg.style.cssText = 'margin-top:10px;font-size:0.84rem;color:var(--muted);line-height:1.6;';
  resultCard.appendChild(resMsg);
  calcSection.appendChild(resultCard);

  root.appendChild(calcSection);
  function statCard(label, value, color) {
    const card = document.createElement('div');
    card.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;';
    const l = document.createElement('div');
    l.style.cssText = 'font-size:0.75rem;color:var(--muted);margin-bottom:4px;';
    l.textContent = label;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.25rem;font-weight:800;color:' + (color || 'var(--text)');
    v.textContent = value;
    card.appendChild(l); card.appendChild(v);
    return card;
  }

  function showCalcResult() {
    const rf = Number(runsForInp.value);
    const of = parseOvers(oversFacedInp.value);
    const ra = Number(runsAgainstInp.value);
    const ob = parseOvers(oversBowledInp.value);

    resGrid.textContent = '';
    resMsg.textContent = '';

    const errors = [];
    if (!Number.isFinite(rf) || rf < 0) errors.push('Enter a valid "runs scored" (0 or more).');
    if (!Number.isFinite(ra) || ra < 0) errors.push('Enter a valid "runs conceded" (0 or more).');
    if (!Number.isFinite(of) || of <= 0) errors.push('Enter valid "overs faced" (e.g. 50.0 or 19.4). Balls must be 0–5.');
    if (!Number.isFinite(ob) || ob <= 0) errors.push('Enter valid "overs bowled" (e.g. 50.0 or 19.4). Balls must be 0–5.');

    if (errors.length) {
      resMsg.style.color = '#dc2626';
      resMsg.textContent = errors.join(' ');
      resGrid.appendChild(statCard('Net Run Rate', '—', 'var(--muted,#6b7280)'));
      return;
    }

    resMsg.style.color = 'var(--muted)';
    const nrr = calcNRR(rf, of, ra, ob);
    const rrFor = rf / of;
    const rrAgainst = ra / ob;

    resGrid.appendChild(statCard('Net Run Rate', formatNrr(nrr), nrrColor(nrr)));
    resGrid.appendChild(statCard('Run rate (for)', rrFor.toFixed(3) + ' rpo', 'var(--text,#111827)'));
    resGrid.appendChild(statCard('Run rate (against)', rrAgainst.toFixed(3) + ' rpo', 'var(--text,#111827)'));
    resGrid.appendChild(statCard('Matches (overs) faced', oversToDisplay(of) + ' ov', 'var(--text,#111827)'));
    resGrid.appendChild(statCard('Matches (overs) bowled', oversToDisplay(ob) + ' ov', 'var(--text,#111827)'));

    const summary = 'For ' + rf + ' runs in ' + oversToDisplay(of) + ' overs and ' + ra + ' conceded in ' + oversToDisplay(ob) + ' overs, your NRR is ' + formatNrr(nrr) + '.';
    resMsg.textContent = summary;
  }

  function runWithProgress(work) {
    progWrap.style.display = 'block';
    progFill.style.width = '0%';
    progText.textContent = '0%';
    calcBtn.disabled = true;
    let p = 0;
    const timer = setInterval(() => {
      p = Math.min(90, p + 15);
      progFill.style.width = p + '%';
      progText.textContent = p + '%';
    }, 40);
    setTimeout(() => {
      clearInterval(timer);
      progFill.style.width = '100%';
      progText.textContent = '100%';
      try { work(); } finally {
        setTimeout(() => { progWrap.style.display = 'none'; calcBtn.disabled = false; }, 250);
      }
    }, 200);
  }

  calcBtn.addEventListener('click', () => runWithProgress(showCalcResult));
  resetBtn.addEventListener('click', () => {
    runsForInp.value = '450';
    oversFacedInp.value = '60.0';
    runsAgainstInp.value = '420';
    oversBowledInp.value = '60.0';
    resGrid.textContent = '';
    resMsg.textContent = 'Reset to defaults.';
    resMsg.style.color = 'var(--muted)';
  });

  // ---------- Scenario section ----------
  const scenarioSection = document.createElement('div');
  scenarioSection.style.display = 'none';

  const scCard = document.createElement('div');
  scCard.style.cssText = cardStyle;
  const scHead = document.createElement('div');
  scHead.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:6px;';
  scHead.textContent = 'Qualification scenario planner';
  const scDesc = document.createElement('div');
  scDesc.style.cssText = 'font-size:0.82rem;color:var(--muted);margin-bottom:12px;line-height:1.6;';
  scDesc.textContent = 'Use your current totals, then test the next match. Find out how much you need to win by (or how fast to chase) to reach a target NRR.';
  scCard.appendChild(scHead);
  scCard.appendChild(scDesc);

  const scGrid = document.createElement('div');
  scGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;';

  function makeScField(labelText, id, value, placeholder, hint) {
    const wrap = document.createElement('div');
    const lab = document.createElement('label');
    lab.htmlFor = id; lab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;';
    lab.textContent = labelText;
    const inp = document.createElement('input');
    inp.id = id; inp.type = 'text'; inp.inputMode = 'decimal'; inp.value = value; inp.placeholder = placeholder || '';
    inp.style.cssText = inputStyle;
    wrap.appendChild(lab); wrap.appendChild(inp);
    if (hint) { const h = document.createElement('div'); h.style.cssText='font-size:0.72rem;color:var(--muted);margin-top:4px;line-height:1.4;'; h.textContent=hint; wrap.appendChild(h); }
    scGrid.appendChild(wrap);
    return inp;
  }

  const s_rf = makeScField('Current runs scored', 's-rf', '450', '450');
  const s_of = makeScField('Current overs faced', 's-of', '60.0', '60.0');
  const s_ra = makeScField('Current runs conceded', 's-ra', '420', '420');
  const s_ob = makeScField('Current overs bowled', 's-ob', '60.0', '60.0');
  const s_quota = makeScField('Match overs quota', 's-quota', '20.0', '20 for T20, 50 for ODI', 'Full overs per side for this match.');
  const s_target = makeScField('Target NRR (optional)', 's-target', '0.000', 'e.g. 0.250', 'Leave 0 to just see the new NRR.');
  scCard.appendChild(scGrid);

  // Scenario mode
  const modeWrap = document.createElement('div');
  modeWrap.style.cssText = 'margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;';
  const modeLabel = document.createElement('span');
  modeLabel.style.cssText = 'font-size:0.82rem;color:var(--muted);font-weight:600;';
  modeLabel.textContent = 'Scenario:';
  modeWrap.appendChild(modeLabel);
  let scMode = 'defend';
  const modeDefend = document.createElement('button');
  modeDefend.type='button'; modeDefend.textContent='Batting first (defend)'; modeDefend.style.cssText=btnPrimary;
  const modeChase = document.createElement('button');
  modeChase.type='button'; modeChase.textContent='Bowling first (chase)'; modeChase.style.cssText=btnSecondary;
  modeWrap.appendChild(modeDefend); modeWrap.appendChild(modeChase);
  scCard.appendChild(modeWrap);

  // defend fields
  const defendBox = document.createElement('div');
  defendBox.style.cssText = 'margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;';
  function mk(parent, labelText, id, value, placeholder, hint) {
    const wrap=document.createElement('div');
    const lab=document.createElement('label'); lab.htmlFor=id; lab.style.cssText='font-size:0.82rem;color:var(--muted);display:block;'; lab.textContent=labelText;
    const inp=document.createElement('input'); inp.id=id; inp.type='text'; inp.inputMode='decimal'; inp.value=value; inp.placeholder=placeholder||''; inp.style.cssText=inputStyle;
    wrap.appendChild(lab); wrap.appendChild(inp);
    if(hint){const h=document.createElement('div'); h.style.cssText='font-size:0.72rem;color:var(--muted);margin-top:4px;line-height:1.4;'; h.textContent=hint; wrap.appendChild(h);} 
    parent.appendChild(wrap); return inp;
  }
  const d_myRuns = mk(defendBox,'Your score (runs)', 'd-my','180','e.g. 180');
  const d_myOvers = mk(defendBox,'Your overs batted', 'd-myo','20.0','20.0','Use full quota if all out.');
  const d_oppRuns = mk(defendBox,'Opponent score (runs)', 'd-opp','140','e.g. 140');
  const d_oppOvers = mk(defendBox,'Opponent overs batted', 'd-oppo','20.0','20.0','If you bowl them out, still enter full quota.');
  scCard.appendChild(defendBox);

  // chase fields
  const chaseBox = document.createElement('div');
  chaseBox.style.cssText = 'margin-top:12px;display:none;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;';
  const c_oppRuns = mk(chaseBox,'Opponent score (runs)', 'c-opp','160','e.g. 160');
  const c_oppOvers = mk(chaseBox,'Opponent overs batted', 'c-oppo','20.0','20.0');
  const c_chaseOvers = mk(chaseBox,'Overs you will chase in', 'c-co','18.0','e.g. 16.2','How many overs to reach the target. Full quota if all out.');
  scCard.appendChild(chaseBox);

  function renderMode() {
    const def = scMode === 'defend';
    modeDefend.style.background = def ? 'var(--accent,#2563eb)' : 'var(--bg,#fff)';
    modeDefend.style.color = def ? '#fff' : 'var(--text,#111827)';
    modeDefend.style.borderColor = def ? 'var(--accent,#2563eb)' : 'var(--border-outer,#d1d5db)';
    modeChase.style.background = !def ? 'var(--accent,#2563eb)' : 'var(--bg,#fff)';
    modeChase.style.color = !def ? '#fff' : 'var(--text,#111827)';
    modeChase.style.borderColor = !def ? 'var(--accent,#2563eb)' : 'var(--border-outer,#d1d5db)';
    defendBox.style.display = def ? 'grid' : 'none';
    chaseBox.style.display = def ? 'none' : 'grid';
  }
  modeDefend.addEventListener('click', () => { scMode = 'defend'; renderMode(); });
  modeChase.addEventListener('click', () => { scMode = 'chase'; renderMode(); });

  const scActions = document.createElement('div');
  scActions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;';
  const scCalc = document.createElement('button'); scCalc.type='button'; scCalc.textContent='Calculate scenario'; scCalc.style.cssText=btnPrimary;
  const scCopy = document.createElement('button'); scCopy.type='button'; scCopy.textContent='Copy summary'; scCopy.style.cssText=btnSecondary;
  scActions.appendChild(scCalc); scActions.appendChild(scCopy);
  scCard.appendChild(scActions);

  const scProgWrap = document.createElement('div');
  scProgWrap.style.cssText = 'margin-top:10px;display:none;';
  const scProgTrack = document.createElement('div'); scProgTrack.style.cssText='width:100%;height:8px;background:#e5e7eb;border-radius:999px;overflow:hidden;';
  const scProgFill = document.createElement('div'); scProgFill.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#3b82f6,#22c55e);border-radius:999px;transition:width 0.1s linear;';
  scProgTrack.appendChild(scProgFill);
  const scProgText = document.createElement('div'); scProgText.style.cssText='font-size:0.75rem;color:var(--muted);margin-top:4px;text-align:right;'; scProgText.textContent='0%';
  scProgWrap.appendChild(scProgTrack); scProgWrap.appendChild(scProgText);
  scCard.appendChild(scProgWrap);

  const scResult = document.createElement('div');
  scResult.style.cssText = 'margin-top:12px;font-size:0.86rem;line-height:1.7;color:var(--text);';
  scCard.appendChild(scResult);

  scenarioSection.appendChild(scCard);
  root.appendChild(scenarioSection);
  function setScResult(lines, isError) {
    scResult.textContent = '';
    lines.forEach(line => {
      const p = document.createElement('div');
      p.style.cssText = 'margin-bottom:6px;' + (isError ? 'color:#dc2626;' : '');
      p.textContent = line;
      scResult.appendChild(p);
    });
  }

  function runScWithProgress(work) {
    scProgWrap.style.display = 'block';
    scProgFill.style.width = '0%'; scProgText.textContent = '0%';
    scCalc.disabled = true;
    let p = 0;
    const timer = setInterval(() => { p = Math.min(90, p + 18); scProgFill.style.width = p+'%'; scProgText.textContent = p+'%'; }, 40);
    setTimeout(() => {
      clearInterval(timer);
      scProgFill.style.width = '100%'; scProgText.textContent = '100%';
      try { work(); } finally { setTimeout(() => { scProgWrap.style.display='none'; scCalc.disabled=false; }, 250); }
    }, 200);
  }

  function computeScenario() {
    const rf = Number(s_rf.value);
    const of = parseOvers(s_of.value);
    const ra = Number(s_ra.value);
    const ob = parseOvers(s_ob.value);
    const quota = parseOvers(s_quota.value);
    const targetNrr = Number(s_target.value);

    const errs = [];
    if (!Number.isFinite(rf) || rf < 0) errs.push('Current runs scored must be 0 or more.');
    if (!Number.isFinite(ra) || ra < 0) errs.push('Current runs conceded must be 0 or more.');
    if (!Number.isFinite(of) || of <= 0) errs.push('Current overs faced is invalid (use overs.balls, balls 0–5).');
    if (!Number.isFinite(ob) || ob <= 0) errs.push('Current overs bowled is invalid (use overs.balls, balls 0–5).');
    if (!Number.isFinite(quota) || quota <= 0) errs.push('Match overs quota is invalid.');
    if (!Number.isFinite(targetNrr)) errs.push('Target NRR must be a number (e.g. 0, 0.25, -0.1).');
    if (errs.length) { setScResult(errs, true); return; }

    const currentNrr = calcNRR(rf, of, ra, ob);
    const lines = [];
    lines.push('Current NRR: ' + formatNrr(currentNrr) + ' (For ' + rf + '/' + oversToDisplay(of) + ' ov, Against ' + ra + '/' + oversToDisplay(ob) + ' ov)');

    if (scMode === 'defend') {
      const myRuns = Number(d_myRuns.value);
      const myOvers = parseOvers(d_myOvers.value);
      const oppRuns = Number(d_oppRuns.value);
      const oppOvers = parseOvers(d_oppOvers.value);
      const e2 = [];
      if (!Number.isFinite(myRuns) || myRuns < 0) e2.push('Your score must be 0 or more.');
      if (!Number.isFinite(oppRuns) || oppRuns < 0) e2.push('Opponent score must be 0 or more.');
      if (!Number.isFinite(myOvers) || myOvers <= 0) e2.push('Your overs batted is invalid.');
      if (!Number.isFinite(oppOvers) || oppOvers <= 0) e2.push('Opponent overs batted is invalid.');
      if (e2.length) { setScResult(lines.concat(e2), true); return; }
      if (oppRuns >= myRuns) { lines.push('Result: Opponent has not scored fewer runs — this is not a win by runs. NRR scenario below assumes the scores you entered.'); }

      const newRf = rf + myRuns;
      const newOf = of + myOvers;
      const newRa = ra + oppRuns;
      const newOb = ob + oppOvers;
      const newNrr = calcNRR(newRf, newOf, newRa, newOb);
      const margin = myRuns - oppRuns;
      lines.push('If you score ' + myRuns + ' in ' + oversToDisplay(myOvers) + ' ov and restrict opponent to ' + oppRuns + ' in ' + oversToDisplay(oppOvers) + ' ov (margin ' + margin + ' runs):');
      lines.push('New NRR: ' + formatNrr(newNrr) + ' (change ' + formatNrr(newNrr - currentNrr) + ')');

      // what margin needed for target NRR (keeping your runs/overs & opp overs same)?
      if (targetNrr !== 0 || s_target.value.trim() !== '') {
        // Solve for oppRuns: (newRf/newOf) - ((ra + oppRuns)/newOb) >= targetNrr
        // => (ra + oppRuns) <= newOb * (newRf/newOf - targetNrr)
        // => oppRuns <= newOb * (newRf/newOf - targetNrr) - ra
        const maxOppRuns = newOb * ((newRf / newOf) - targetNrr) - ra;
        const maxOppRunsInt = Math.floor(maxOppRuns + 1e-9);
        if (maxOppRunsInt < 0) {
          lines.push('To reach target NRR ' + formatNrr(targetNrr) + ': not achievable with this score — you need to score more runs or concede fewer in earlier matches.');
        } else {
          const neededMargin = myRuns - maxOppRunsInt;
          lines.push('To reach target NRR ' + formatNrr(targetNrr) + ' with this score: restrict opponent to at most ' + maxOppRunsInt + ' runs (win by at least ' + neededMargin + ' runs).');
        }
      }
      setScResult(lines, false);
      scResult._summary = lines.join('\n');
      return;
    }

    // chase mode
    const oppRuns = Number(c_oppRuns.value);
    const oppOvers = parseOvers(c_oppOvers.value);
    const chaseOvers = parseOvers(c_chaseOvers.value);
    const e2 = [];
    if (!Number.isFinite(oppRuns) || oppRuns < 0) e2.push('Opponent score must be 0 or more.');
    if (!Number.isFinite(oppOvers) || oppOvers <= 0) e2.push('Opponent overs batted is invalid.');
    if (!Number.isFinite(chaseOvers) || chaseOvers <= 0) e2.push('Chase overs is invalid.');
    if (e2.length) { setScResult(lines.concat(e2), true); return; }

    const targetScore = oppRuns + 1; // to win
    const newRf = rf + targetScore;
    const newOf = of + chaseOvers;
    const newRa = ra + oppRuns;
    const newOb = ob + oppOvers;
    const newNrr = calcNRR(newRf, newOf, newRa, newOb);
    lines.push('If opponent scored ' + oppRuns + ' in ' + oversToDisplay(oppOvers) + ' ov and you chase ' + targetScore + ' in ' + oversToDisplay(chaseOvers) + ' ov:');
    lines.push('New NRR: ' + formatNrr(newNrr) + ' (change ' + formatNrr(newNrr - currentNrr) + ')');

    // Max overs to chase within to reach target NRR
    // (rf + targetScore) / (of + x) - ( (ra + oppRuns) / (ob + oppOvers) ) >= targetNrr
    // => (rf + targetScore) / (of + x) >= targetNrr + (ra+oppRuns)/(ob+oppOvers)
    // => of + x <= (rf + targetScore) / denom
    // => x <= (rf + targetScore) / denom - of
    const oppRate = (ra + oppRuns) / (ob + oppOvers);
    const denom = targetNrr + oppRate;
    if (denom <= 0) {
      lines.push('To reach target NRR ' + formatNrr(targetNrr) + ': achievable at any chase pace (target NRR is very low relative to opponent run rate).');
    } else {
      const maxOversDecimal = ((rf + targetScore) / denom) - of;
      if (maxOversDecimal <= 0) {
        lines.push('To reach target NRR ' + formatNrr(targetNrr) + ': not achievable even with an instant chase. You need better earlier totals.');
      } else {
        // convert to overs.balls (floor to safe ball)
        const whole = Math.floor(maxOversDecimal + 1e-9);
        let balls = Math.floor(((maxOversDecimal - whole) * 6) + 1e-9);
        if (balls > 5) balls = 5;
        const safeOvers = whole + balls / 6;
        lines.push('To reach target NRR ' + formatNrr(targetNrr) + ' while chasing ' + targetScore + ': finish within ' + oversToDisplay(safeOvers) + ' overs (' + (whole * 6 + balls) + ' balls).');
        if (safeOvers < chaseOvers) {
          lines.push('Your planned chase (' + oversToDisplay(chaseOvers) + ' ov) is slower than needed for that target NRR.');
        } else {
          lines.push('Your planned chase (' + oversToDisplay(chaseOvers) + ' ov) is within the required pace.');
        }
      }
    }

    // Also show: max runs to concede? not applicable in chase. show required run rate.
    const reqRr = targetScore / chaseOvers;
    lines.push('Required run rate for this chase: ' + reqRr.toFixed(3) + ' rpo.');

    setScResult(lines, false);
    scResult._summary = lines.join('\n');
  }

  scCalc.addEventListener('click', () => runScWithProgress(computeScenario));
  scCopy.addEventListener('click', async () => {
    const text = scResult._summary || scResult.textContent || '';
    if (!text.trim()) { setScResult(['Calculate a scenario first, then copy.'], true); return; }
    try {
      await navigator.clipboard.writeText(text);
      setScResult((scResult._summary || text).split('\n').concat(['Copied summary to clipboard.']), false);
    } catch (e) {
      setScResult(['Could not copy automatically. Please copy the text manually.'], true);
    }
  });

  // Initial
  renderTabs();
  renderMode();
  showCalcResult();

  container.appendChild(root);
}
