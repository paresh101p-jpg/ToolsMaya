export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:1100px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';
  const card = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelS = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputS = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';
  const btnP = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
  const btnG = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';
  const mkLabel = (t) => { const l = document.createElement('label'); l.textContent = t; l.style.cssText = labelS; return l; };
  const mkField = (t, el) => { const d = document.createElement('div'); d.appendChild(mkLabel(t)); d.appendChild(el); return d; };

  const head = document.createElement('div');
  head.style.cssText = card + 'display:grid;gap:8px;';
  const title = document.createElement('div');
  title.style.cssText = 'font-size:1.15rem;font-weight:800;color:var(--text,#f3f4f6);';
  title.textContent = 'Lo Shu Grid Numerology Calculator';
  const sub = document.createElement('div');
  sub.style.cssText = 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.6;';
  sub.textContent = 'Enter your date of birth to generate your Lo Shu Grid (3×3), find your Driver (Moolank) and Conductor (Bhagyank) numbers, see missing/repeating numbers, and understand plane strengths. 100% private — everything runs in your browser.';
  head.appendChild(title); head.appendChild(sub);

  const form = document.createElement('div');
  form.style.cssText = card + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;align-items:end;';
  const nameInp = document.createElement('input');
  nameInp.type = 'text'; nameInp.placeholder = 'Your name (optional)'; nameInp.style.cssText = inputS; nameInp.maxLength = 60;
  const dobInp = document.createElement('input');
  dobInp.type = 'date'; dobInp.style.cssText = inputS;
  // sensible default
  dobInp.value = '1995-08-15';
  const genderSel = document.createElement('select');
  genderSel.style.cssText = inputS;
  [{v:'',l:'Prefer not to say'},{v:'male',l:'Male'},{v:'female',l:'Female'}].forEach(o => { const op=document.createElement('option'); op.value=o.v; op.textContent=o.l; genderSel.appendChild(op); });
  form.appendChild(mkField('Name (optional)', nameInp));
  form.appendChild(mkField('Date of Birth', dobInp));
  form.appendChild(mkField('Gender (for Kua Number)', genderSel));

  const actions = document.createElement('div');
  actions.style.cssText = card + 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';
  const calcBtn = document.createElement('button'); calcBtn.type='button'; calcBtn.textContent='Calculate Lo Shu Grid'; calcBtn.style.cssText = btnP;
  const pngBtn = document.createElement('button'); pngBtn.type='button'; pngBtn.textContent='Download Result (PNG)'; pngBtn.style.cssText = btnG;
  const copyBtn = document.createElement('button'); copyBtn.type='button'; copyBtn.textContent='Copy Summary'; copyBtn.style.cssText = btnG;
  const resetBtn = document.createElement('button'); resetBtn.type='button'; resetBtn.textContent='Reset'; resetBtn.style.cssText = btnG;
  const status = document.createElement('div'); status.style.cssText='font-size:0.82rem;color:var(--text-muted,#9aa4b2);flex-basis:100%;min-height:1.2em;';
  actions.appendChild(calcBtn); actions.appendChild(pngBtn); actions.appendChild(copyBtn); actions.appendChild(resetBtn); actions.appendChild(status);

  const progCard = document.createElement('div');
  progCard.style.cssText = card + 'display:none;gap:8px;';
  const progTop = document.createElement('div'); progTop.style.cssText='display:flex;justify-content:space-between;font-size:0.82rem;color:var(--text-muted,#9aa4b2);';
  const progLabel = document.createElement('span'); progLabel.textContent='Preparing PNG...';
  const progPct = document.createElement('span'); progPct.textContent='0%';
  progTop.appendChild(progLabel); progTop.appendChild(progPct);
  const progBg = document.createElement('div'); progBg.style.cssText='width:100%;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progBar = document.createElement('div'); progBar.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .15s;';
  progBg.appendChild(progBar); progCard.appendChild(progTop); progCard.appendChild(progBg);

  const resultWrap = document.createElement('div');
  resultWrap.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;';

  const gridCard = document.createElement('div');
  gridCard.style.cssText = card + 'display:grid;gap:12px;align-content:start;';
  const gridTitle = document.createElement('div'); gridTitle.style.cssText='font-weight:800;color:var(--text,#f3f4f6);'; gridTitle.textContent='Your Lo Shu Grid';
  const gridSub = document.createElement('div'); gridSub.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);'; gridSub.textContent='Numbers from your date of birth placed in the traditional 3×3 Lo Shu magic square.';
  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(70px,1fr));gap:8px;max-width:340px;margin:4px auto;';
  // Traditional Lo Shu layout: 4 9 2 / 3 5 7 / 8 1 6
  const layout = [4,9,2,3,5,7,8,1,6];
  const cells = {};
  layout.forEach(n => {
    const cell = document.createElement('div');
    cell.style.cssText = 'min-height:86px;border-radius:12px;border:1px solid var(--border,rgba(255,255,255,0.14));background:rgba(255,255,255,0.03);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:8px;text-align:center;';
    const num = document.createElement('div'); num.style.cssText='font-size:0.72rem;color:var(--text-muted,#9aa4b2);font-weight:700;'; num.textContent = 'Number ' + n;
    const val = document.createElement('div'); val.style.cssText='font-size:1.25rem;font-weight:800;color:#9ca3af;min-height:1.4em;word-break:break-word;'; val.textContent = '—';
    cell.appendChild(num); cell.appendChild(val);
    grid.appendChild(cell);
    cells[n] = { cell, val };
  });
  gridCard.appendChild(gridTitle); gridCard.appendChild(gridSub); gridCard.appendChild(grid);

  const statsCard = document.createElement('div');
  statsCard.style.cssText = card + 'display:grid;gap:12px;align-content:start;';
  const statsTitle = document.createElement('div'); statsTitle.style.cssText='font-weight:800;color:var(--text,#f3f4f6);'; statsTitle.textContent='Your Core Numbers';
  const statsGrid = document.createElement('div'); statsGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;';
  function mkStat(label, color) {
    const b = document.createElement('div'); b.style.cssText='background:rgba(255,255,255,0.03);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:12px;padding:12px;text-align:center;';
    const l = document.createElement('div'); l.style.cssText='font-size:0.7rem;text-transform:uppercase;letter-spacing:.04em;color:var(--text-muted,#9aa4b2);font-weight:700;'; l.textContent=label;
    const v = document.createElement('div'); v.style.cssText='font-size:1.4rem;font-weight:800;margin-top:6px;color:'+color+';'; v.textContent='—';
    b.appendChild(l); b.appendChild(v); return {b,v};
  }
  const sDriver = mkStat('Driver (Moolank)', '#60a5fa');
  const sConductor = mkStat('Conductor (Bhagyank)', '#a78bfa');
  const sKua = mkStat('Kua Number', '#f59e0b');
  const sNameNum = mkStat('Name (from DOB)', '#22c55e');
  [sDriver,sConductor,sKua,sNameNum].forEach(s=>statsGrid.appendChild(s.b));
  const summaryBox = document.createElement('div');
  summaryBox.style.cssText='font-size:0.84rem;color:var(--text-muted,#9aa4b2);line-height:1.7;background:rgba(255,255,255,0.03);border-radius:10px;padding:12px;';
  summaryBox.textContent = 'Enter your date of birth and click "Calculate Lo Shu Grid" to see your numbers and grid.';
  statsCard.appendChild(statsTitle); statsCard.appendChild(statsGrid); statsCard.appendChild(summaryBox);

  const analysisCard = document.createElement('div');
  analysisCard.style.cssText = card + 'display:grid;gap:12px;';
  const analysisTitle = document.createElement('div'); analysisTitle.style.cssText='font-weight:800;color:var(--text,#f3f4f6);'; analysisTitle.textContent='Missing, Repeating & Plane Analysis';
  const analysisGrid = document.createElement('div'); analysisGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;';
  function mkListBox(titleText, color) {
    const b = document.createElement('div'); b.style.cssText='background:rgba(255,255,255,0.03);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:12px;padding:12px;';
    const t = document.createElement('div'); t.style.cssText='font-size:0.8rem;font-weight:800;color:'+color+';margin-bottom:6px;'; t.textContent=titleText;
    const v = document.createElement('div'); v.style.cssText='font-size:0.84rem;color:var(--text,#e5e7eb);line-height:1.7;'; v.textContent='—';
    b.appendChild(t); b.appendChild(v); return {b,v};
  }
  const missingBox = mkListBox('Missing Numbers', '#f87171');
  const repeatBox = mkListBox('Repeating Numbers', '#34d399');
  analysisGrid.appendChild(missingBox.b); analysisGrid.appendChild(repeatBox.b);

  const planesWrap = document.createElement('div');
  planesWrap.style.cssText='display:grid;gap:8px;';
  const planesTitle = document.createElement('div'); planesTitle.style.cssText='font-size:0.85rem;font-weight:800;color:var(--text,#f3f4f6);margin-top:4px;'; planesTitle.textContent='Planes (Rows, Columns & Diagonals)';
  const planesList = document.createElement('div'); planesList.style.cssText='display:grid;gap:8px;';
  analysisCard.appendChild(analysisTitle); analysisCard.appendChild(analysisGrid); analysisCard.appendChild(planesTitle); analysisCard.appendChild(planesList);

  const note = document.createElement('div');
  note.style.cssText = card + 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);line-height:1.6;';
  note.textContent = 'Note: This calculator uses the traditional Lo Shu Grid method based on the digits of your date of birth (DD, MM, YYYY). Moolank (Driver) is derived from the birth day, Bhagyank (Conductor) from the full date of birth, and Kua Number from birth year and gender (popular Feng Shui method). Interpretations are general guidance for self-reflection, not professional, medical, legal, or financial advice.';

  resultWrap.appendChild(gridCard); resultWrap.appendChild(statsCard);
  wrap.appendChild(head); wrap.appendChild(form); wrap.appendChild(actions); wrap.appendChild(progCard); wrap.appendChild(resultWrap); wrap.appendChild(analysisCard); wrap.appendChild(note);
  container.replaceChildren(wrap);

  function reduceToSingle(n) {
    n = Math.abs(Math.floor(n));
    while (n > 9) {
      let s = 0; String(n).split('').forEach(ch => { s += Number(ch); }); n = s;
    }
    return n;
  }
  function sumDigits(str) {
    let s = 0; String(str).replace(/\D/g,'').split('').forEach(ch => { s += Number(ch); }); return s;
  }
  function digitsOfDob(yyyy, mm, dd) {
    const all = String(dd).padStart(2,'0') + String(mm).padStart(2,'0') + String(yyyy);
    return all.split('').map(Number).filter(n => n >= 1 && n <= 9);
  }
  function calcKua(year, gender) {
    // Common Feng Shui Kua formula
    let y = year;
    let sum = reduceToSingle(sumDigits(String(y)));
    // some use reduce until single before subtract; standard:
    if (gender === 'male') {
      // Before 2000: 10 - sum (or 11 - sum in some schools). Common modern: 10 - sum for 20th century, 9 - sum for 21st.
      // Use widely accepted formula:
      let kua;
      if (y < 2000) { kua = 10 - reduceToSingle(sumDigits(String(y))); }
      else { kua = 9 - reduceToSingle(sumDigits(String(y))); }
      if (kua === 5) kua = 2; // male 5 becomes 2
      if (kua <= 0) kua = kua + 9;
      return kua;
    } else if (gender === 'female') {
      let kua;
      if (y < 2000) { kua = 5 + reduceToSingle(sumDigits(String(y))); }
      else { kua = 6 + reduceToSingle(sumDigits(String(y))); }
      while (kua > 9) kua = reduceToSingle(kua);
      if (kua === 5) kua = 8; // female 5 becomes 8
      return kua;
    }
    return null;
  }
  function planeInfo(nums, present) {
    const has = nums.every(n => present[n] > 0);
    const count = nums.filter(n => present[n] > 0).length;
    return { has, count, missing: nums.filter(n => !(present[n] > 0)) };
  }

  const PLANES = [
    { name: 'Mental Plane (4-9-2)', nums:[4,9,2], desc:'Thinking, memory, analysis, and intellect.' },
    { name: 'Emotional Plane (3-5-7)', nums:[3,5,7], desc:'Feelings, intuition, sensitivity, and emotional balance.' },
    { name: 'Practical Plane (8-1-6)', nums:[8,1,6], desc:'Practicality, prosperity, action, and material skills.' },
    { name: 'Thought Plane (4-3-8)', nums:[4,3,8], desc:'Ability to think, plan, and organize ideas.' },
    { name: 'Will Plane (9-5-1)', nums:[9,5,1], desc:'Determination, persistence, and inner willpower.' },
    { name: 'Action Plane (2-7-6)', nums:[2,7,6], desc:'Ability to act, execute, and bring plans into reality.' },
  ];

  let lastResult = null;

  function clearOutputs() {
    layout.forEach(n => { cells[n].val.textContent = '—'; cells[n].val.style.color='#9ca3af'; cells[n].cell.style.background='rgba(255,255,255,0.03)'; cells[n].cell.style.borderColor='var(--border,rgba(255,255,255,0.14))'; });
    sDriver.v.textContent='—'; sConductor.v.textContent='—'; sKua.v.textContent='—'; sNameNum.v.textContent='—';
    summaryBox.textContent = 'Enter your date of birth and click "Calculate Lo Shu Grid" to see your numbers and grid.';
    missingBox.v.textContent='—'; repeatBox.v.textContent='—';
    planesList.replaceChildren();
    status.textContent='';
    lastResult = null;
  }

  function renderPlanes(counts) {
    planesList.replaceChildren();
    PLANES.forEach(p => {
      const info = planeInfo(p.nums, counts);
      const row = document.createElement('div');
      row.style.cssText = 'display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;background:rgba(255,255,255,0.03);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;padding:10px 12px;';
      const left = document.createElement('div');
      const nm = document.createElement('div'); nm.style.cssText='font-size:0.83rem;font-weight:700;color:var(--text,#f3f4f6);'; nm.textContent = p.name;
      const ds = document.createElement('div'); ds.style.cssText='font-size:0.76rem;color:var(--text-muted,#9aa4b2);margin-top:2px;line-height:1.5;';
      ds.textContent = p.desc + (info.has ? ' (Complete)' : info.count === 0 ? ' (All missing)' : ` (Missing: ${info.missing.join(', ')})`);
      left.appendChild(nm); left.appendChild(ds);
      const badge = document.createElement('div');
      const complete = info.has;
      badge.style.cssText = 'font-size:0.72rem;font-weight:800;padding:5px 10px;border-radius:999px;white-space:nowrap;' + (complete ? 'background:rgba(34,197,94,0.15);color:#22c55e;border:1px solid rgba(34,197,94,0.3);' : info.count>0 ? 'background:rgba(245,158,11,0.12);color:#f59e0b;border:1px solid rgba(245,158,11,0.3);' : 'background:rgba(248,113,113,0.12);color:#f87171;border:1px solid rgba(248,113,113,0.3);');
      badge.textContent = complete ? 'Complete' : info.count > 0 ? 'Partial' : 'Empty';
      row.appendChild(left); row.appendChild(badge);
      planesList.appendChild(row);
    });
  }

  function calculate() {
    const dobVal = dobInp.value;
    if (!dobVal) { status.textContent = 'Please select your date of birth.'; status.style.color='#f87171'; return; }
    const parts = dobVal.split('-');
    if (parts.length !== 3) { status.textContent = 'Invalid date. Please use a valid date of birth.'; status.style.color='#f87171'; return; }
    const yyyy = Number(parts[0]); const mm = Number(parts[1]); const dd = Number(parts[2]);
    if (!yyyy || !mm || !dd || yyyy < 1000 || yyyy > 9999) { status.textContent = 'Please enter a valid date of birth.'; status.style.color='#f87171'; return; }

    const digits = digitsOfDob(yyyy, mm, dd);
    const counts = {1:0,2:0,3:0,4:0,5:0,6:0,7:0,8:0,9:0};
    digits.forEach(d => { if (counts[d] !== undefined) counts[d]++; });

    // Driver (Moolank) = birth day reduced
    const driver = reduceToSingle(dd);
    // Conductor (Bhagyank) = full DOB reduced
    const conductor = reduceToSingle(sumDigits(String(dd).padStart(2,'0') + String(mm).padStart(2,'0') + String(yyyy)));
    const kua = calcKua(yyyy, genderSel.value);

    // Render grid
    layout.forEach(n => {
      const c = counts[n];
      if (c <= 0) {
        cells[n].val.textContent = '✕';
        cells[n].val.style.color = '#f87171';
        cells[n].cell.style.background = 'rgba(248,113,113,0.06)';
        cells[n].cell.style.borderColor = 'rgba(248,113,113,0.25)';
      } else {
        cells[n].val.textContent = String(n).repeat(c);
        cells[n].val.style.color = c > 1 ? '#22c55e' : '#60a5fa';
        cells[n].cell.style.background = c > 1 ? 'rgba(34,197,94,0.08)' : 'rgba(96,165,250,0.08)';
        cells[n].cell.style.borderColor = c > 1 ? 'rgba(34,197,94,0.3)' : 'rgba(96,165,250,0.3)';
      }
    });

    sDriver.v.textContent = String(driver);
    sConductor.v.textContent = String(conductor);
    sKua.v.textContent = kua ? String(kua) : 'N/A';
    sNameNum.v.textContent = nameInp.value.trim() ? nameInp.value.trim().split(/\s+/)[0].slice(0,10) : '—';

    const missing = [1,2,3,4,5,6,7,8,9].filter(n => counts[n] === 0);
    const repeating = [1,2,3,4,5,6,7,8,9].filter(n => counts[n] > 1).map(n => `${n} (×${counts[n]})`);
    const presentSingles = [1,2,3,4,5,6,7,8,9].filter(n => counts[n] === 1);
    missingBox.v.textContent = missing.length ? missing.join(', ') + ' — areas that may need conscious attention or balance.' : 'None — all numbers are present in your grid.';
    repeatBox.v.textContent = repeating.length ? repeating.join(', ') + ' — strong or amplified energies.' : 'None — no number repeats more than once.';

    const name = nameInp.value.trim();
    const dobNice = String(dd).padStart(2,'0') + '-' + String(mm).padStart(2,'0') + '-' + String(yyyy);
    const lines = [];
    if (name) lines.push(`Name: ${name}`);
    lines.push(`Date of Birth: ${dobNice}`);
    lines.push(`Driver (Moolank): ${driver}`);
    lines.push(`Conductor (Bhagyank): ${conductor}`);
    lines.push(`Kua Number: ${kua ? kua : 'N/A (gender not selected)'}`);
    lines.push(`Missing Numbers: ${missing.length ? missing.join(', ') : 'None'}`);
    lines.push(`Repeating Numbers: ${repeating.length ? repeating.join(', ') : 'None'}`);
    lines.push(`Single Numbers: ${presentSingles.length ? presentSingles.join(', ') : 'None'}`);
    summaryBox.textContent = lines.join('\n');

    renderPlanes(counts);

    lastResult = { name, dobNice, driver, conductor, kua, missing, repeating, presentSingles, counts, digits };
    status.textContent = 'Calculated successfully. You can copy the summary or download a PNG.';
    status.style.color = '#22c55e';
  }
  function showProg(p, label) {
    progCard.style.display = 'grid';
    const v = Math.max(0, Math.min(100, p));
    progBar.style.width = v + '%';
    progPct.textContent = Math.round(v) + '%';
    if (label) progLabel.textContent = label;
  }
  function hideProg() { progCard.style.display='none'; progBar.style.width='0%'; progPct.textContent='0%'; }
  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  async function downloadPng() {
    if (!lastResult) { calculate(); }
    if (!lastResult) return;
    try {
      showProg(0, 'Preparing PNG...'); await wait(30);
      const W = 1080, H = 1350;
      const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext('2d');
      showProg(10, 'Drawing background...');
      // background
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0,0,W,H);
      // soft glow
      const g1 = ctx.createRadialGradient(200,200,50,200,200,500); g1.addColorStop(0,'rgba(99,102,241,0.35)'); g1.addColorStop(1,'rgba(99,102,241,0)'); ctx.fillStyle=g1; ctx.fillRect(0,0,W,H);
      const g2 = ctx.createRadialGradient(900,1100,50,900,1100,500); g2.addColorStop(0,'rgba(34,197,94,0.20)'); g2.addColorStop(1,'rgba(34,197,94,0)'); ctx.fillStyle=g2; ctx.fillRect(0,0,W,H);
      await wait(30);
      showProg(25, 'Drawing header...');
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 48px Arial, sans-serif'; ctx.fillText('Lo Shu Grid Numerology', 60, 90);
      ctx.fillStyle = '#94a3b8'; ctx.font = '24px Arial, sans-serif'; ctx.fillText('Personal numerology snapshot — ToolsMaya.com', 60, 130);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(60,160); ctx.lineTo(W-60,160); ctx.stroke();

      const r = lastResult;
      ctx.fillStyle = '#e2e8f0'; ctx.font = '26px Arial, sans-serif';
      let y = 210;
      const infoLines = [
        (r.name ? `Name: ${r.name}` : 'Name: —'),
        `Date of Birth: ${r.dobNice}`,
        `Driver (Moolank): ${r.driver}    Conductor (Bhagyank): ${r.conductor}    Kua: ${r.kua || 'N/A'}`
      ];
      infoLines.forEach(line => { ctx.fillText(line, 60, y); y += 42; });
      await wait(30);
      showProg(45, 'Drawing Lo Shu grid...');

      // Draw grid
      const gridSize = 420; const cellSize = gridSize/3; const gx = 60; const gy = y + 20;
      // grid bg
      ctx.fillStyle = 'rgba(255,255,255,0.04)'; roundRect(ctx, gx-10, gy-10, gridSize+20, gridSize+20, 18, true, false);
      const layoutNums = [4,9,2,3,5,7,8,1,6];
      for (let i=0;i<9;i++) {
        const col = i % 3; const row = Math.floor(i/3);
        const x = gx + col*cellSize; const yy = gy + row*cellSize;
        const n = layoutNums[i]; const c = r.counts[n] || 0;
        // cell
        ctx.fillStyle = c === 0 ? 'rgba(248,113,113,0.10)' : c > 1 ? 'rgba(34,197,94,0.14)' : 'rgba(96,165,250,0.14)';
        roundRect(ctx, x+6, yy+6, cellSize-12, cellSize-12, 14, true, false);
        ctx.strokeStyle = c === 0 ? 'rgba(248,113,113,0.35)' : c > 1 ? 'rgba(34,197,94,0.40)' : 'rgba(96,165,250,0.40)';
        ctx.lineWidth = 2; roundRect(ctx, x+6, yy+6, cellSize-12, cellSize-12, 14, false, true);
        // small label
        ctx.fillStyle = '#94a3b8'; ctx.font = '16px Arial, sans-serif'; ctx.textAlign='center';
        ctx.fillText(String(n), x + cellSize/2, yy + 32);
        // value
        ctx.fillStyle = c === 0 ? '#f87171' : c > 1 ? '#22c55e' : '#60a5fa';
        ctx.font = 'bold ' + (c > 3 ? '28px' : '36px') + ' Arial, sans-serif';
        ctx.fillText(c === 0 ? '✕' : String(n).repeat(c), x + cellSize/2, yy + 86);
        ctx.textAlign='start';
      }
      await wait(40);
      showProg(70, 'Drawing analysis...');

      // Right side summary
      const rx = gx + gridSize + 60;
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 28px Arial, sans-serif'; ctx.fillText('Summary', rx, gy + 30);
      ctx.font = '22px Arial, sans-serif'; ctx.fillStyle = '#e2e8f0';
      const miss = r.missing.length ? r.missing.join(', ') : 'None';
      const rep = r.repeating.length ? r.repeating.join(', ') : 'None';
      const wrapText = (text, x, startY, maxW, lineH) => {
        const words = String(text).split(' '); let line=''; let yy2=startY;
        for (let i=0;i<words.length;i++) { const test=line+words[i]+' '; if (ctx.measureText(test).width > maxW && i>0) { ctx.fillText(line, x, yy2); line=words[i]+' '; yy2+=lineH; } else { line=test; } }
        ctx.fillText(line, x, yy2); return yy2 + lineH;
      };
      let sy = gy + 70;
      ctx.fillStyle = '#f87171'; ctx.font='bold 22px Arial, sans-serif'; ctx.fillText('Missing:', rx, sy); sy+=30;
      ctx.fillStyle = '#e2e8f0'; ctx.font='22px Arial, sans-serif'; sy = wrapText(miss, rx, sy, W-rx-60, 30) + 10;
      ctx.fillStyle = '#34d399'; ctx.font='bold 22px Arial, sans-serif'; ctx.fillText('Repeating:', rx, sy); sy+=30;
      ctx.fillStyle = '#e2e8f0'; ctx.font='22px Arial, sans-serif'; sy = wrapText(rep, rx, sy, W-rx-60, 30) + 10;
      ctx.fillStyle = '#60a5fa'; ctx.font='bold 22px Arial, sans-serif'; ctx.fillText('Driver (Moolank):', rx, sy); sy+=30;
      ctx.fillStyle = '#e2e8f0'; ctx.font='22px Arial, sans-serif'; sy = wrapText(String(r.driver) + ' — Your core personality and outward vibe.', rx, sy, W-rx-60, 30) + 10;
      ctx.fillStyle = '#a78bfa'; ctx.font='bold 22px Arial, sans-serif'; ctx.fillText('Conductor (Bhagyank):', rx, sy); sy+=30;
      ctx.fillStyle = '#e2e8f0'; ctx.font='22px Arial, sans-serif'; sy = wrapText(String(r.conductor) + ' — Your life path and destiny direction.', rx, sy, W-rx-60, 30);

      await wait(40);
      showProg(88, 'Adding notes...');
      const noteY = Math.max(gy + gridSize + 80, sy + 30);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(60,noteY); ctx.lineTo(W-60,noteY); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.font = '20px Arial, sans-serif';
      wrapText('Method: Traditional Lo Shu Grid using digits from your date of birth (DDMMYYYY). This is a self-reflection tool, not professional advice.', 60, noteY + 40, W-120, 30);
      ctx.fillStyle = '#64748b'; ctx.font = '20px Arial, sans-serif';
      ctx.fillText('Generated on toolsmaya.com — 100% private, client-side.', 60, H - 50);

      showProg(95, 'Exporting PNG...');
      await wait(40);
      const a = document.createElement('a');
      a.download = `lo-shu-grid-${r.dobNice}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
      showProg(100, 'Done!');
      status.textContent = 'PNG downloaded successfully.';
      status.style.color = '#22c55e';
      await wait(600);
      hideProg();
    } catch (e) {
      hideProg();
      status.textContent = 'Could not generate PNG. Please try again.';
      status.style.color = '#f87171';
    }
  }

  function roundRect(ctx, x, y, w, h, r, fill, stroke) {
    const rr = Math.min(r, w/2, h/2);
    ctx.beginPath();
    ctx.moveTo(x+rr, y);
    ctx.arcTo(x+w, y, x+w, y+h, rr);
    ctx.arcTo(x+w, y+h, x, y+h, rr);
    ctx.arcTo(x, y+h, x, y, rr);
    ctx.arcTo(x, y, x+w, y, rr);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }

  async function copySummary() {
    if (!lastResult) { calculate(); }
    if (!lastResult) return;
    const r = lastResult;
    const lines = [
      'Lo Shu Grid Numerology (ToolsMaya.com)',
      r.name ? `Name: ${r.name}` : null,
      `Date of Birth: ${r.dobNice}`,
      `Driver (Moolank): ${r.driver}`,
      `Conductor (Bhagyank): ${r.conductor}`,
      `Kua Number: ${r.kua || 'N/A'}`,
      `Missing Numbers: ${r.missing.length ? r.missing.join(', ') : 'None'}`,
      `Repeating Numbers: ${r.repeating.length ? r.repeating.join(', ') : 'None'}`,
      'Grid (row-wise 4-9-2 / 3-5-7 / 8-1-6): ' + [4,9,2,3,5,7,8,1,6].map(n => `${n}:${r.counts[n]||0}`).join(' ')
    ].filter(Boolean);
    const text = lines.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Summary copied to clipboard.';
      status.style.color = '#22c55e';
    } catch {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); status.textContent='Summary copied to clipboard.'; status.style.color='#22c55e'; } catch { status.textContent='Could not copy. Please copy manually.'; status.style.color='#f87171'; }
      document.body.removeChild(ta);
    }
  }

  function resetAll() {
    nameInp.value=''; dobInp.value='1995-08-15'; genderSel.value='';
    clearOutputs();
    status.textContent = 'Reset done.';
    status.style.color = '#9aa4b2';
  }

  calcBtn.addEventListener('click', calculate);
  pngBtn.addEventListener('click', downloadPng);
  copyBtn.addEventListener('click', copySummary);
  resetBtn.addEventListener('click', resetAll);
  dobInp.addEventListener('change', () => { /* don't auto-calc to avoid surprise; user clicks */ });
  // initial calc
  calculate();
}
