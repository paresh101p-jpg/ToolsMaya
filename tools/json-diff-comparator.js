export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.88rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const leftInp = document.createElement('textarea');
  leftInp.rows = 7;
  leftInp.value = JSON.stringify({ id: 1, name: 'Aarav', plan: 'free', active: true }, null, 2);
  leftInp.style.cssText = inputStyle + 'resize:vertical;';

  const rightInp = document.createElement('textarea');
  rightInp.rows = 7;
  rightInp.value = JSON.stringify({ id: 1, name: 'Aarav', plan: 'pro', role: 'admin' }, null, 2);
  rightInp.style.cssText = inputStyle + 'resize:vertical;';

  inCard.appendChild(makeField('JSON A (Original)', leftInp));
  inCard.appendChild(makeField('JSON B (Updated)', rightInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle;

  const pre = document.createElement('pre');
  pre.style.cssText = 'margin:0;padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-family:monospace;font-size:0.88rem;white-space:pre-wrap;color:#86efac;';
  outCard.appendChild(pre);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function diffObjects(a, b, prefix = '') {
    const diffs = [];
    const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
    for (const k of keys) {
      const path = prefix ? `${prefix}.${k}` : k;
      const inA = a && Object.prototype.hasOwnProperty.call(a, k);
      const inB = b && Object.prototype.hasOwnProperty.call(b, k);
      if (!inA) {
        diffs.push(`+ ADDED   ${path}: ${JSON.stringify(b[k])}`);
      } else if (!inB) {
        diffs.push(`- REMOVED ${path}: ${JSON.stringify(a[k])}`);
      } else if (
        typeof a[k] === 'object' && a[k] !== null && !Array.isArray(a[k]) &&
        typeof b[k] === 'object' && b[k] !== null && !Array.isArray(b[k])
      ) {
        diffs.push(...diffObjects(a[k], b[k], path));
      } else if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) {
        diffs.push(`~ CHANGED ${path}: ${JSON.stringify(a[k])} → ${JSON.stringify(b[k])}`);
      }
    }
    return diffs;
  }

  function compare() {
    try {
      const a = JSON.parse(leftInp.value);
      const b = JSON.parse(rightInp.value);
      const diffs = diffObjects(a, b);
      pre.style.color = diffs.length ? '#fde047' : '#86efac';
      pre.textContent = diffs.length ? diffs.join('\n') : 'No differences — JSON A and JSON B are identical.';
    } catch (err) {
      pre.style.color = '#fca5a5';
      pre.textContent = `Invalid JSON: ${err.message}`;
    }
  }

  leftInp.addEventListener('input', compare);
  rightInp.addEventListener('input', compare);
  compare();
}
