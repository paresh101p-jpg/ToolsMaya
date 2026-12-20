function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

function getLetter(pct) {
  if (pct >= 93) return 'A';
  if (pct >= 90) return 'A-';
  if (pct >= 87) return 'B+';
  if (pct >= 83) return 'B';
  if (pct >= 80) return 'B-';
  if (pct >= 77) return 'C+';
  if (pct >= 73) return 'C';
  if (pct >= 70) return 'C-';
  if (pct >= 67) return 'D+';
  if (pct >= 63) return 'D';
  if (pct >= 60) return 'D-';
  return 'F';
}

export function mount(container) {
  const wrap = el('div', 'max-width:860px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  // Card 1: Final Exam Score Needed
  const fCard = el('div', cardCss + 'display:grid;gap:14px;');
  const fGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;');

  function field(lbl, ctrl) {
    const d = el('div');
    d.append(el('label', labelCss, lbl), ctrl);
    return d;
  }

  const curIn = el('input', inputCss); curIn.type = 'number'; curIn.step = '0.1'; curIn.value = '84';
  const wantIn = el('input', inputCss); wantIn.type = 'number'; wantIn.step = '0.1'; wantIn.value = '90';
  const weightIn = el('input', inputCss); weightIn.type = 'number'; weightIn.min = '1'; weightIn.max = '100'; weightIn.step = '0.5'; weightIn.value = '30';

  fGrid.append(
    field('Current Grade (%)', curIn),
    field('Target Overall Grade (%)', wantIn),
    field('Final Exam Weight (%)', weightIn)
  );

  const fRes = el('div', 'padding:14px 16px;border-radius:12px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:1.15rem;font-weight:700;');
  const fHint = el('div', 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);');
  const copyBtn = el('button', 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:start;', 'Copy Final Grade Result');
  copyBtn.type = 'button';

  fCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Final Exam Score Needed Calculator'), fGrid, fRes, fHint, copyBtn);

  // Card 2: Weighted Average Builder
  const wCard = el('div', cardCss + 'display:grid;gap:12px;');
  const rowList = el('div', 'display:grid;gap:8px;');
  const btnRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const addBtn = el('button', 'padding:9px 14px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', '+ Add Assignment');
  addBtn.type = 'button';
  const wRes = el('div', 'padding:12px 14px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-weight:700;font-size:1rem;');
  btnRow.append(addBtn);
  wCard.append(el('div', 'font-size:1rem;font-weight:700;', 'Weighted Class Grade Calculator'), rowList, btnRow, wRes);

  wrap.append(fCard, wCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side grade calculator. Your scores stay private in your browser.'));
  container.replaceChildren(wrap);

  let rowsData = [
    { name: 'Homework', score: '92', weight: '20' },
    { name: 'Quizzes', score: '85', weight: '15' },
    { name: 'Midterm Exam', score: '80', weight: '25' },
    { name: 'Final Project', score: '88', weight: '40' }
  ];

  function calcFinal() {
    const cur = Number(curIn.value) || 0;
    const want = Number(wantIn.value) || 0;
    const w = Math.max(0.1, Math.min(100, Number(weightIn.value) || 30)) / 100;
    const needed = (want - cur * (1 - w)) / w;
    fRes.textContent = `You need ${needed.toFixed(1)}% (${getLetter(needed)}) on your final exam.`;
    if (needed > 100) fHint.textContent = `Over 100% needed — you may need extra credit or a slightly lower target grade.`;
    else if (needed <= 0) fHint.textContent = `Great news! Even with 0% on the final, you still reach your target grade.`;
    else fHint.textContent = `At ${Math.round(w * 100)}% final weight, scoring ${needed.toFixed(1)}% secures an overall ${want.toFixed(1)}% (${getLetter(want)}).`;
  }

  function calcWeighted() {
    let totalW = 0;
    let sum = 0;
    rowsData.forEach((r) => {
      const s = Number(r.score);
      const w = Number(r.weight);
      if (Number.isFinite(s) && Number.isFinite(w) && w > 0) {
        sum += s * w;
        totalW += w;
      }
    });
    const avg = totalW > 0 ? sum / totalW : 0;
    wRes.textContent = `Weighted Grade: ${avg.toFixed(2)}% (${getLetter(avg)})  •  Total Weight: ${totalW.toFixed(1)}%`;
  }

  function renderRows() {
    rowList.replaceChildren();
    rowsData.forEach((r, idx) => {
      const row = el('div', 'display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:8px;align-items:center;');
      const nIn = el('input', inputCss); nIn.type = 'text'; nIn.placeholder = 'Assignment'; nIn.value = r.name;
      const sIn = el('input', inputCss); sIn.type = 'number'; sIn.placeholder = 'Score %'; sIn.value = r.score;
      const wIn = el('input', inputCss); wIn.type = 'number'; wIn.placeholder = 'Weight %'; wIn.value = r.weight;
      const del = el('button', 'padding:8px 11px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text-muted,#9aa4b2);cursor:pointer;', '✕');
      del.type = 'button';

      nIn.addEventListener('input', () => { r.name = nIn.value; });
      sIn.addEventListener('input', () => { r.score = sIn.value; calcWeighted(); });
      wIn.addEventListener('input', () => { r.weight = wIn.value; calcWeighted(); });
      del.addEventListener('click', () => {
        if (rowsData.length > 1) {
          rowsData.splice(idx, 1);
          renderRows();
          calcWeighted();
        }
      });
      row.append(nIn, sIn, wIn, del);
      rowList.appendChild(row);
    });
    calcWeighted();
  }

  [curIn, wantIn, weightIn].forEach((n) => n.addEventListener('input', calcFinal));
  addBtn.addEventListener('click', () => {
    rowsData.push({ name: `Item ${rowsData.length + 1}`, score: '85', weight: '10' });
    renderRows();
  });
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(`${fRes.textContent} ${fHint.textContent}`).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Final Grade Result'; }, 1200);
    }).catch(() => {});
  });

  calcFinal();
  renderRows();
}
