function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

const PRESETS = [
  ['755', 'Dirs / Scripts (755)'],
  ['644', 'Files / Web (644)'],
  ['700', 'Private Dir (700)'],
  ['600', 'SSH Keys (600)'],
  ['400', 'Read-Only Key (400)'],
  ['775', 'Shared Group (775)'],
  ['777', 'Full Access (777)']
];

export function mount(container) {
  const wrap = el('div', 'max-width:860px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:1rem;font-family:monospace;';

  const topCard = el('div', cardCss + 'display:grid;gap:14px;');
  topCard.appendChild(el('div', 'font-size:1.05rem;font-weight:700;', 'Linux Chmod Permissions Calculator'));

  const outGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;');

  const octalWrap = el('div');
  octalWrap.appendChild(el('label', 'display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);', 'Octal Value (e.g. 755 or 4755)'));
  const octalIn = el('input', inputCss);
  octalIn.type = 'text'; octalIn.maxLength = 4; octalIn.value = '755';
  octalWrap.appendChild(octalIn);

  const symWrap = el('div');
  symWrap.appendChild(el('label', 'display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);', 'Symbolic Notation'));
  const symOut = el('input', inputCss);
  symOut.type = 'text'; symOut.readOnly = true; symOut.value = '-rwxr-xr-x';
  symWrap.appendChild(symOut);

  const targetWrap = el('div');
  targetWrap.appendChild(el('label', 'display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);', 'Target File / Path'));
  const targetIn = el('input', inputCss);
  targetIn.type = 'text'; targetIn.value = 'script.sh';
  targetWrap.appendChild(targetIn);

  outGrid.append(octalWrap, symWrap, targetWrap);

  const cmdRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);');
  const cmdText = el('code', 'flex:1;min-width:180px;font-size:1rem;font-weight:700;color:var(--text,#f3f4f6);', 'chmod 755 script.sh');
  const copyCmdBtn = el('button', 'padding:8px 14px;border-radius:8px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Copy Command');
  copyCmdBtn.type = 'button';
  const recChk = el('input'); recChk.type = 'checkbox';
  const recLbl = el('label', 'display:flex;align-items:center;gap:6px;font-size:0.84rem;color:var(--text-muted,#9aa4b2);cursor:pointer;');
  recLbl.append(recChk, el('span', '', '-R (Recursive)'));
  cmdRow.append(cmdText, recLbl, copyCmdBtn);

  topCard.append(outGrid, cmdRow);

  // Matrix Card
  const matCard = el('div', cardCss + 'display:grid;gap:14px;');
  const tableWrap = el('div', 'overflow-x:auto;');
  const table = el('table', 'width:100%;border-collapse:collapse;font-size:0.92rem;min-width:420px;');

  const thead = el('thead');
  const htr = el('tr');
  ['Role', 'Read (4)', 'Write (2)', 'Execute (1)', 'Digit'].forEach((h) => {
    htr.appendChild(el('th', 'padding:10px;text-align:center;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));color:var(--text-muted,#9aa4b2);font-size:0.82rem;', h));
  });
  thead.appendChild(htr);
  table.appendChild(thead);

  const tbody = el('tbody');
  const roles = ['Owner', 'Group', 'Public (Others)'];
  const boxes = [];
  const digitCells = [];

  roles.forEach((role, rIdx) => {
    const tr = el('tr', rIdx % 2 === 0 ? 'background:rgba(255,255,255,0.02);' : '');
    tr.appendChild(el('td', 'padding:10px;font-weight:700;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));', role));
    const roleBoxes = [];
    [4, 2, 1].forEach(() => {
      const td = el('td', 'padding:10px;text-align:center;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));');
      const cb = el('input', 'width:18px;height:18px;accent-color:var(--accent,#6366f1);cursor:pointer;');
      cb.type = 'checkbox';
      td.appendChild(cb);
      tr.appendChild(td);
      roleBoxes.push(cb);
    });
    const dCell = el('td', 'padding:10px;text-align:center;font-family:monospace;font-weight:700;font-size:1.05rem;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));', '0');
    tr.appendChild(dCell);
    tbody.appendChild(tr);
    boxes.push(roleBoxes);
    digitCells.push(dCell);
  });
  table.appendChild(tbody);
  tableWrap.appendChild(table);

  // Special bits
  const spRow = el('div', 'display:flex;gap:16px;flex-wrap:wrap;padding-top:4px;');
  const spLabels = [['Setuid (4)', 4], ['Setgid (2)', 2], ['Sticky Bit (1)', 1]];
  const spBoxes = spLabels.map(([txt]) => {
    const l = el('label', 'display:flex;align-items:center;gap:6px;font-size:0.86rem;cursor:pointer;');
    const cb = el('input', 'accent-color:var(--accent,#6366f1);'); cb.type = 'checkbox';
    l.append(cb, el('span', '', txt));
    spRow.appendChild(l);
    return cb;
  });

  // Presets
  const preRow = el('div', 'display:flex;gap:8px;flex-wrap:wrap;');
  PRESETS.forEach(([val, lbl]) => {
    const b = el('button', 'padding:6px 11px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.18));background:transparent;color:var(--text,#f3f4f6);font-size:0.8rem;font-weight:600;cursor:pointer;', lbl);
    b.type = 'button';
    b.addEventListener('click', () => applyOctal(val));
    preRow.appendChild(b);
  });

  matCard.append(tableWrap, spRow, el('div', 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);margin-top:4px;', 'Common Presets:'), preRow);

  wrap.append(topCard, matCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side Linux & macOS permission calculator.'));
  container.replaceChildren(wrap);

  function syncFromBoxes() {
    const digits = boxes.map((rb, idx) => {
      const val = (rb[0].checked ? 4 : 0) + (rb[1].checked ? 2 : 0) + (rb[2].checked ? 1 : 0);
      digitCells[idx].textContent = String(val);
      return val;
    });
    const sp = (spBoxes[0].checked ? 4 : 0) + (spBoxes[1].checked ? 2 : 0) + (spBoxes[2].checked ? 1 : 0);
    const oct = (sp > 0 ? String(sp) : '') + digits.join('');
    octalIn.value = oct;

    const sym = boxes.map((rb, idx) => {
      const r = rb[0].checked ? 'r' : '-';
      const w = rb[1].checked ? 'w' : '-';
      let x = rb[2].checked ? 'x' : '-';
      if (idx === 0 && spBoxes[0].checked) x = rb[2].checked ? 's' : 'S';
      if (idx === 1 && spBoxes[1].checked) x = rb[2].checked ? 's' : 'S';
      if (idx === 2 && spBoxes[2].checked) x = rb[2].checked ? 't' : 'T';
      return r + w + x;
    }).join('');
    symOut.value = '-' + sym;

    const target = (targetIn.value || 'file').trim();
    const flag = recChk.checked ? ' -R' : '';
    cmdText.textContent = `chmod${flag} ${oct} ${target}`;
  }

  function applyOctal(raw) {
    const clean = String(raw || '').replace(/[^0-7]/g, '').slice(-4);
    if (!clean) return;
    const padded = clean.padStart(4, '0');
    const sp = Number(padded[0]);
    spBoxes[0].checked = Boolean(sp & 4);
    spBoxes[1].checked = Boolean(sp & 2);
    spBoxes[2].checked = Boolean(sp & 1);
    for (let i = 0; i < 3; i++) {
      const d = Number(padded[i + 1]);
      boxes[i][0].checked = Boolean(d & 4);
      boxes[i][1].checked = Boolean(d & 2);
      boxes[i][2].checked = Boolean(d & 1);
    }
    syncFromBoxes();
  }

  boxes.flat().forEach((cb) => cb.addEventListener('change', syncFromBoxes));
  spBoxes.forEach((cb) => cb.addEventListener('change', syncFromBoxes));
  recChk.addEventListener('change', syncFromBoxes);
  targetIn.addEventListener('input', syncFromBoxes);
  octalIn.addEventListener('input', () => {
    const clean = octalIn.value.replace(/[^0-7]/g, '');
    if (clean.length === 3 || clean.length === 4) applyOctal(clean);
  });

  copyCmdBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(cmdText.textContent).then(() => {
      copyCmdBtn.textContent = 'Copied!';
      setTimeout(() => { copyCmdBtn.textContent = 'Copy Command'; }, 1200);
    }).catch(() => {});
  });

  applyOctal('755');
}
