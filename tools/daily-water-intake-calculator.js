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

  const weightInp = document.createElement('input');
  weightInp.type = 'number';
  weightInp.value = '70';
  weightInp.min = '20';
  weightInp.max = '300';
  weightInp.style.cssText = inputStyle;

  const exInp = document.createElement('input');
  exInp.type = 'number';
  exInp.value = '30';
  exInp.min = '0';
  exInp.max = '300';
  exInp.step = '10';
  exInp.style.cssText = inputStyle;

  inCard.appendChild(makeField('Body Weight (kg)', weightInp));
  inCard.appendChild(makeField('Daily Exercise (minutes)', exInp));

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

  const litStat = makeStat('Daily Water (Liters)');
  const ozStat = makeStat('Fluid Ounces (oz)');
  const cupStat = makeStat('250 ml Glasses');

  [litStat, ozStat, cupStat].forEach((s) => outCard.appendChild(s.box));

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function calculate() {
    const kg = Math.max(20, Number(weightInp.value) || 70);
    const ex = Math.max(0, Number(exInp.value) || 0);
    const ml = kg * 35 + (ex / 30) * 350;
    const liters = ml / 1000;
    const oz = ml * 0.033814;
    const cups = ml / 250;

    litStat.valEl.textContent = `${liters.toFixed(2)} L`;
    ozStat.valEl.textContent = `${Math.round(oz)} oz`;
    cupStat.valEl.textContent = `${Math.ceil(cups)} glasses`;
  }

  weightInp.addEventListener('input', calculate);
  exInp.addEventListener('input', calculate);
  calculate();
}
