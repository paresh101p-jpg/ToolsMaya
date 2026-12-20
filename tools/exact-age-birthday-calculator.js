export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle;

  const lbl = document.createElement('label');
  lbl.textContent = 'Date of Birth';
  lbl.style.cssText = labelStyle;

  const dobInp = document.createElement('input');
  dobInp.type = 'date';
  dobInp.value = '1998-06-15';
  dobInp.style.cssText = inputStyle;

  inCard.appendChild(lbl);
  inCard.appendChild(dobInp);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;';

  function makeStat(title) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.15rem;font-weight:700;color:#86efac;';
    box.appendChild(t);
    box.appendChild(v);
    return { box, valEl: v };
  }

  const ageStat = makeStat('Exact Age');
  const daysStat = makeStat('Total Days Lived');
  const nextStat = makeStat('Next Birthday');

  [ageStat, daysStat, nextStat].forEach((s) => outCard.appendChild(s.box));

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function calculate() {
    if (!dobInp.value) return;
    const dob = new Date(`${dobInp.value}T00:00:00`);
    const now = new Date();
    if (dob > now) {
      ageStat.valEl.textContent = 'Future date';
      return;
    }

    let years = now.getFullYear() - dob.getFullYear();
    let months = now.getMonth() - dob.getMonth();
    let days = now.getDate() - dob.getDate();

    if (days < 0) {
      months -= 1;
      days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const totalDays = Math.floor((now - dob) / 86400000);
    let nextBday = new Date(now.getFullYear(), dob.getMonth(), dob.getDate());
    if (nextBday < now) nextBday.setFullYear(now.getFullYear() + 1);
    const daysToNext = Math.ceil((nextBday - now) / 86400000);

    ageStat.valEl.textContent = `${years}y ${months}m ${days}d`;
    daysStat.valEl.textContent = `${totalDays.toLocaleString('en-US')} days`;
    nextStat.valEl.textContent = `${daysToNext} days`;
  }

  dobInp.addEventListener('input', calculate);
  calculate();
}
