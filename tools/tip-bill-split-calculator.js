export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  function makeNum(val, min, step) {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.value = String(val);
    inp.min = String(min);
    inp.step = String(step);
    inp.style.cssText = inputStyle;
    return inp;
  }

  const billInp = makeNum(85, 0, 1);
  const tipInp = makeNum(18, 0, 1);
  const peopleInp = makeNum(3, 1, 1);

  inCard.appendChild(makeField('Bill Amount', billInp));
  inCard.appendChild(makeField('Tip (%)', tipInp));
  inCard.appendChild(makeField('Split Between (People)', peopleInp));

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

  const tipStat = makeStat('Total Tip');
  const totalStat = makeStat('Total with Tip');
  const perStat = makeStat('Per Person');

  [tipStat, totalStat, perStat].forEach((s) => outCard.appendChild(s.box));

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function calculate() {
    const bill = Math.max(0, Number(billInp.value) || 0);
    const tipPct = Math.max(0, Number(tipInp.value) || 0);
    const ppl = Math.max(1, Math.floor(Number(peopleInp.value) || 1));

    const tip = bill * (tipPct / 100);
    const total = bill + tip;
    const per = total / ppl;

    tipStat.valEl.textContent = tip.toFixed(2);
    totalStat.valEl.textContent = total.toFixed(2);
    perStat.valEl.textContent = per.toFixed(2);
  }

  [billInp, tipInp, peopleInp].forEach((el) => el.addEventListener('input', calculate));
  calculate();
}
