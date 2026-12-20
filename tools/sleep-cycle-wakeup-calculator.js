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

  const timeInp = document.createElement('input');
  timeInp.type = 'time';
  timeInp.value = '06:30';
  timeInp.style.cssText = inputStyle;

  const fallAsleepInp = document.createElement('input');
  fallAsleepInp.type = 'number';
  fallAsleepInp.value = '15';
  fallAsleepInp.min = '0';
  fallAsleepInp.max = '60';
  fallAsleepInp.style.cssText = inputStyle;

  inCard.appendChild(makeField('Target Wake-Up Time', timeInp));
  inCard.appendChild(makeField('Minutes to Fall Asleep', fallAsleepInp));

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

  const c6Stat = makeStat('6 Cycles (9.0 hrs)');
  const c5Stat = makeStat('5 Cycles (7.5 hrs)');
  const c4Stat = makeStat('4 Cycles (6.0 hrs)');

  [c6Stat, c5Stat, c4Stat].forEach((s) => outCard.appendChild(s.box));

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function fmtMins(totalMins) {
    const m = ((totalMins % 1440) + 1440) % 1440;
    const hh = Math.floor(m / 60);
    const mm = m % 60;
    const ampm = hh >= 12 ? 'PM' : 'AM';
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    return `${h12}:${String(mm).padStart(2, '0')} ${ampm}`;
  }

  function calculate() {
    if (!timeInp.value) return;
    const [hh, mm] = timeInp.value.split(':').map(Number);
    const wakeMins = hh * 60 + mm;
    const latency = Math.max(0, Number(fallAsleepInp.value) || 15);

    c6Stat.valEl.textContent = fmtMins(wakeMins - 6 * 90 - latency);
    c5Stat.valEl.textContent = fmtMins(wakeMins - 5 * 90 - latency);
    c4Stat.valEl.textContent = fmtMins(wakeMins - 4 * 90 - latency);
  }

  timeInp.addEventListener('input', calculate);
  fallAsleepInp.addEventListener('input', calculate);
  calculate();
}
