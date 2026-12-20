export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const topRow = document.createElement('div');
  topRow.style.cssText = 'display:grid;grid-template-columns:1fr 120px;gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const patInp = document.createElement('input');
  patInp.type = 'text';
  patInp.value = '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}';
  patInp.style.cssText = inputStyle;

  const flagsInp = document.createElement('input');
  flagsInp.type = 'text';
  flagsInp.value = 'g';
  flagsInp.style.cssText = inputStyle;

  topRow.appendChild(makeField('Regular Expression Pattern', patInp));
  topRow.appendChild(makeField('Flags (g, i, m)', flagsInp));

  const testInp = document.createElement('textarea');
  testInp.rows = 5;
  testInp.value = 'Contact us at hello@toolsmaya.com or support@example.org for API access.';
  testInp.style.cssText = inputStyle + 'resize:vertical;';

  inCard.appendChild(topRow);
  inCard.appendChild(makeField('Test String', testInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  const summaryEl = document.createElement('div');
  summaryEl.style.cssText = 'font-size:0.9rem;font-weight:700;color:#86efac;';

  const matchesBox = document.createElement('pre');
  matchesBox.style.cssText = 'margin:0;padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-family:monospace;font-size:0.88rem;white-space:pre-wrap;color:var(--text,#f3f4f6);';

  outCard.appendChild(summaryEl);
  outCard.appendChild(matchesBox);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function evaluate() {
    try {
      const re = new RegExp(patInp.value, flagsInp.value);
      const text = testInp.value;
      const matches = [];
      if (re.global) {
        for (const m of text.matchAll(re)) {
          matches.push(`Match ${matches.length + 1} (index ${m.index}): ${m[0]}`);
          if (matches.length >= 200) break;
        }
      } else {
        const m = text.match(re);
        if (m) matches.push(`Match 1 (index ${m.index}): ${m[0]}`);
      }
      summaryEl.style.color = '#86efac';
      summaryEl.textContent = `${matches.length} match${matches.length === 1 ? '' : 'es'} found`;
      matchesBox.textContent = matches.length ? matches.join('\n') : 'No matches.';
    } catch (err) {
      summaryEl.style.color = '#fca5a5';
      summaryEl.textContent = `Invalid Regex: ${err.message}`;
      matchesBox.textContent = '';
    }
  }

  [patInp, flagsInp, testInp].forEach((el) => {
    el.addEventListener('input', evaluate);
  });

  evaluate();
}
