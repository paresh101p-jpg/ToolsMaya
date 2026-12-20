export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const startInp = document.createElement('input');
  startInp.type = 'date';
  startInp.value = '2026-01-01';
  startInp.style.cssText = inputStyle;

  const endInp = document.createElement('input');
  endInp.type = 'date';
  endInp.value = '2026-03-31';
  endInp.style.cssText = inputStyle;

  inCard.appendChild(makeField('Start Date', startInp));
  inCard.appendChild(makeField('End Date', endInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;';

  function makeStat(title) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.2rem;font-weight:700;color:#86efac;';
    box.appendChild(t);
    box.appendChild(v);
    return { box, valEl: v };
  }

  const calStat = makeStat('Calendar Days');
  const bizStat = makeStat('Business Days (Mon–Fri)');
  const wksStat = makeStat('Weeks');

  [calStat, bizStat, wksStat].forEach((s) => outCard.appendChild(s.box));

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function calculate() {
    if (!startInp.value || !endInp.value) return;
    let d1 = new Date(`${startInp.value}T00:00:00`);
    let d2 = new Date(`${endInp.value}T00:00:00`);
    if (d1 > d2) [d1, d2] = [d2, d1];

    const calDays = Math.round((d2 - d1) / 86400000);
    let bizDays = 0;
    const cur = new Date(d1);
    while (cur < d2) {
      const day = cur.getDay();
      if (day !== 0 && day !== 6) bizDays += 1;
      cur.setDate(cur.getDate() + 1);
    }

    calStat.valEl.textContent = `${calDays.toLocaleString('en-US')} days`;
    bizStat.valEl.textContent = `${bizDays.toLocaleString('en-US')} days`;
    wksStat.valEl.textContent = `${(calDays / 7).toFixed(1)} wks`;
  }

  [startInp, endInp].forEach((el) => el.addEventListener('input', calculate));
  calculate();
}
