function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function mount(container) {
  const wrap = el('div', 'max-width:920px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  inCard.appendChild(el('div', 'font-size:1.05rem;font-weight:700;', 'Random Group & Team Generator'));

  const namesArea = el('textarea', inputCss + 'resize:vertical;font-family:inherit;line-height:1.5;');
  namesArea.rows = 6;
  namesArea.value = ['Aarav', 'Maya', 'Liam', 'Sophia', 'Noah', 'Priya', 'Lucas', 'Emma', 'Rohan', 'Olivia', 'Ethan', 'Zara'].join('\n');

  const opts = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;');
  const modeSel = el('select', inputCss);
  [['count', 'Split into N Groups'], ['size', 'Max People per Group']].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v;
    modeSel.appendChild(o);
  });
  const numIn = el('input', inputCss); numIn.type = 'number'; numIn.min = '1'; numIn.max = '100'; numIn.value = '3';
  const prefixIn = el('input', inputCss); prefixIn.type = 'text'; prefixIn.value = 'Group';

  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }
  opts.append(field('Split Mode', modeSel), field('Number', numIn), field('Group Prefix', prefixIn));

  const btnRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const genBtn = el('button', 'padding:10px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', '🎲 Generate Random Groups');
  genBtn.type = 'button';
  const copyBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Copy All Groups');
  copyBtn.type = 'button';
  const csvBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Download CSV');
  csvBtn.type = 'button';
  btnRow.append(genBtn, copyBtn, csvBtn);

  inCard.append(el('label', labelCss, 'Enter Names (one per line or comma-separated)'), namesArea, opts, btnRow);

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const summary = el('div', 'font-size:0.88rem;color:var(--text-muted,#9aa4b2);');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;');
  outCard.append(el('div', 'font-size:1rem;font-weight:700;', 'Generated Teams'), summary, grid);

  wrap.append(inCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side Fisher-Yates fair shuffle. Zero uploads, zero sign-up.'));
  container.replaceChildren(wrap);

  let lastGroups = [];

  function generate() {
    const names = namesArea.value
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const val = Math.max(1, Number(numIn.value) || 2);
    const prefix = (prefixIn.value || 'Group').trim();
    const shuffled = shuffle(names);

    const groupCount = modeSel.value === 'count'
      ? Math.min(val, Math.max(1, shuffled.length))
      : Math.max(1, Math.ceil(shuffled.length / val));

    lastGroups = Array.from({ length: groupCount }, () => []);
    shuffled.forEach((name, idx) => {
      lastGroups[idx % groupCount].push(name);
    });

    grid.replaceChildren();
    lastGroups.forEach((members, idx) => {
      const card = el('div', 'padding:12px 14px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));display:grid;gap:6px;');
      card.appendChild(el('div', 'font-weight:700;color:var(--accent,#818cf8);', `${prefix} ${idx + 1} (${members.length})`));
      members.forEach((m) => card.appendChild(el('div', 'font-size:0.9rem;', `• ${m}`)));
      grid.appendChild(card);
    });

    summary.textContent = `${names.length} participants split evenly into ${lastGroups.length} random group(s).`;
  }

  genBtn.addEventListener('click', generate);
  copyBtn.addEventListener('click', () => {
    const prefix = (prefixIn.value || 'Group').trim();
    const txt = lastGroups.map((g, i) => `${prefix} ${i + 1}: ${g.join(', ')}`).join('\n');
    navigator.clipboard.writeText(txt).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy All Groups'; }, 1200);
    }).catch(() => {});
  });
  csvBtn.addEventListener('click', () => {
    const prefix = (prefixIn.value || 'Group').trim();
    const rows = ['Group,Member'];
    lastGroups.forEach((g, i) => g.forEach((m) => rows.push(`"${prefix} ${i + 1}","${m.replace(/"/g, '""')}"`)));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'random-groups.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  generate();
}
