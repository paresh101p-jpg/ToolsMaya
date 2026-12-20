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
  leftInp.rows = 6;
  leftInp.value = 'Line 1: Welcome to Tools Maya\nLine 2: 100% client-side\nLine 3: Zero ads';
  leftInp.style.cssText = inputStyle + 'resize:vertical;';

  const rightInp = document.createElement('textarea');
  rightInp.rows = 6;
  rightInp.value = 'Line 1: Welcome to Tools Maya\nLine 2: 100% local & private\nLine 3: Zero ads\nLine 4: Free forever';
  rightInp.style.cssText = inputStyle + 'resize:vertical;';

  inCard.appendChild(makeField('Original Text (A)', leftInp));
  inCard.appendChild(makeField('Modified Text (B)', rightInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  const summaryEl = document.createElement('div');
  summaryEl.style.cssText = 'font-size:0.88rem;font-weight:700;color:#93c5fd;';

  const pre = document.createElement('pre');
  pre.style.cssText = 'margin:0;padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-family:monospace;font-size:0.88rem;white-space:pre-wrap;color:#e2e8f0;';

  outCard.appendChild(summaryEl);
  outCard.appendChild(pre);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function compare() {
    const a = leftInp.value.split(/\r?\n/);
    const b = rightInp.value.split(/\r?\n/);
    const maxLen = Math.max(a.length, b.length);
    const out = [];
    let added = 0;
    let removed = 0;

    for (let i = 0; i < maxLen; i++) {
      const la = a[i];
      const lb = b[i];
      if (la === lb) {
        out.push(`  ${la ?? ''}`);
      } else {
        if (la !== undefined) { out.push(`- ${la}`); removed += 1; }
        if (lb !== undefined) { out.push(`+ ${lb}`); added += 1; }
      }
    }
    summaryEl.textContent = `+${added} added, -${removed} removed (${maxLen} lines compared)`;
    pre.textContent = out.join('\n');
  }

  leftInp.addEventListener('input', compare);
  rightInp.addEventListener('input', compare);
  compare();
}
