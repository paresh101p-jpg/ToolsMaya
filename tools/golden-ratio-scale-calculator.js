const PHI = 1.61803398875;

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(container) {
  const wrap = el('div', 'max-width:860px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:14px;');
  inCard.appendChild(el('div', 'font-size:1.05rem;font-weight:700;', 'Golden Ratio (φ = 1.618) & Architectural Scale Calculator'));

  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;');
  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const totalIn = el('input', inputCss); totalIn.type = 'number'; totalIn.min = '0'; totalIn.step = 'any'; totalIn.value = '1000';
  const longIn = el('input', inputCss); longIn.type = 'number'; longIn.min = '0'; longIn.step = 'any'; longIn.value = '618.03';
  const shortIn = el('input', inputCss); shortIn.type = 'number'; shortIn.min = '0'; shortIn.step = 'any'; shortIn.value = '381.97';
  const unitSel = el('select', inputCss);
  ['mm', 'cm', 'm', 'in', 'ft', 'px'].forEach((u) => {
    const o = el('option', '', u); o.value = u; if (u === 'mm') o.selected = true;
    unitSel.appendChild(o);
  });

  grid.append(
    field('Total Length (A + B)', totalIn),
    field('Longer Section (A)', longIn),
    field('Shorter Section (B)', shortIn),
    field('Unit', unitSel)
  );

  // Visual bar
  const bar = el('div', 'display:flex;width:100%;height:42px;border-radius:10px;overflow:hidden;border:1px solid rgba(255,255,255,0.15);font-size:0.84rem;font-weight:700;');
  const barA = el('div', 'flex:1.618;background:var(--accent,#6366f1);color:#fff;display:flex;align-items:center;justify-content:center;', 'A (61.8%)');
  const barB = el('div', 'flex:1;background:#334155;color:#f3f4f6;display:flex;align-items:center;justify-content:center;', 'B (38.2%)');
  bar.append(barA, barB);

  const copyBtn = el('button', 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:start;', 'Copy Proportions');
  copyBtn.type = 'button';

  inCard.append(grid, bar, copyBtn);

  // Scale table
  const scCard = el('div', cardCss + 'display:grid;gap:10px;');
  const tableWrap = el('div', 'overflow-x:auto;');
  const table = el('table', 'width:100%;border-collapse:collapse;font-size:0.88rem;min-width:420px;');
  tableWrap.appendChild(table);
  scCard.append(el('div', 'font-size:0.95rem;font-weight:700;', 'Architectural Scale Drawing Equivalents'), tableWrap);

  wrap.append(inCard, scCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side design & architecture proportion tool.'));
  container.replaceChildren(wrap);

  let lastSummary = '';

  function fmt(n) {
    return Number(n).toFixed(2).replace(/\.00$/, '');
  }

  function renderScaleTable(total, a, b) {
    const u = unitSel.value;
    const scales = [10, 20, 25, 50, 100, 200];
    const thead = el('thead');
    const htr = el('tr');
    ['Scale', `A + B (${u})`, `Longer A (${u})`, `Shorter B (${u})`].forEach((h, i) => {
      htr.appendChild(el('th', `padding:8px 10px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${i === 0 ? 'left' : 'right'};color:var(--text-muted,#9aa4b2);font-size:0.8rem;`, h));
    });
    thead.appendChild(htr);
    const tbody = el('tbody');
    scales.forEach((sc, idx) => {
      const tr = el('tr', idx % 2 === 0 ? 'background:rgba(255,255,255,0.02);' : '');
      [`1 : ${sc}`, fmt(total / sc), fmt(a / sc), fmt(b / sc)].forEach((val, i) => {
        tr.appendChild(el('td', `padding:8px 10px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));text-align:${i === 0 ? 'left' : 'right'};font-weight:${i === 0 ? '700' : '400'};`, val));
      });
      tbody.appendChild(tr);
    });
    table.replaceChildren(thead, tbody);
    barA.textContent = `A: ${fmt(a)} ${u} (61.8%)`;
    barB.textContent = `B: ${fmt(b)} ${u} (38.2%)`;
    lastSummary = `Golden Ratio (${u})\nTotal (A+B): ${fmt(total)} ${u}\nLonger (A): ${fmt(a)} ${u}\nShorter (B): ${fmt(b)} ${u}`;
  }

  function fromTotal() {
    const t = Math.max(0, Number(totalIn.value) || 0);
    const a = t / PHI;
    const b = t - a;
    longIn.value = fmt(a);
    shortIn.value = fmt(b);
    renderScaleTable(t, a, b);
  }
  function fromLong() {
    const a = Math.max(0, Number(longIn.value) || 0);
    const b = a / PHI;
    const t = a + b;
    totalIn.value = fmt(t);
    shortIn.value = fmt(b);
    renderScaleTable(t, a, b);
  }
  function fromShort() {
    const b = Math.max(0, Number(shortIn.value) || 0);
    const a = b * PHI;
    const t = a + b;
    totalIn.value = fmt(t);
    longIn.value = fmt(a);
    renderScaleTable(t, a, b);
  }

  totalIn.addEventListener('input', fromTotal);
  longIn.addEventListener('input', fromLong);
  shortIn.addEventListener('input', fromShort);
  unitSel.addEventListener('change', fromTotal);
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(lastSummary).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Proportions'; }, 1200);
    }).catch(() => {});
  });

  fromTotal();
}
