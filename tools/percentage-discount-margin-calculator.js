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

  function makeNum(val) {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.value = String(val);
    inp.step = 'any';
    inp.style.cssText = inputStyle;
    return inp;
  }

  const priceInp = makeNum(120);
  const discInp = makeNum(25);
  const taxInp = makeNum(8);

  inCard.appendChild(makeField('Original Price', priceInp));
  inCard.appendChild(makeField('Discount (%)', discInp));
  inCard.appendChild(makeField('Sales Tax / VAT (%)', taxInp));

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

  const saveStat = makeStat('You Save');
  const subStat = makeStat('Discounted Price');
  const taxStat = makeStat('Tax Amount');
  const finalStat = makeStat('Final Total');

  [saveStat, subStat, taxStat, finalStat].forEach((s) => outCard.appendChild(s.box));

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function calculate() {
    const price = Math.max(0, Number(priceInp.value) || 0);
    const disc = Math.min(100, Math.max(0, Number(discInp.value) || 0));
    const tax = Math.max(0, Number(taxInp.value) || 0);

    const saved = price * (disc / 100);
    const sub = price - saved;
    const taxAmt = sub * (tax / 100);
    const finalTotal = sub + taxAmt;

    saveStat.valEl.textContent = saved.toFixed(2);
    subStat.valEl.textContent = sub.toFixed(2);
    taxStat.valEl.textContent = taxAmt.toFixed(2);
    finalStat.valEl.textContent = finalTotal.toFixed(2);
  }

  [priceInp, discInp, taxInp].forEach((el) => el.addEventListener('input', calculate));
  calculate();
}
