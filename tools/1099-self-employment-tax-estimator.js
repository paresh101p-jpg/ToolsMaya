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

  function makeNum(val) {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.value = String(val);
    inp.min = '0';
    inp.step = '500';
    inp.style.cssText = inputStyle;
    return inp;
  }

  const grossInp = makeNum(95000);
  const dedInp = makeNum(12000);
  const fedPctInp = makeNum(12);

  inCard.appendChild(makeField('Gross 1099 Income ($)', grossInp));
  inCard.appendChild(makeField('Business Deductions ($)', dedInp));
  inCard.appendChild(makeField('Est. Effective Federal Rate (%)', fedPctInp));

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

  const netStat = makeStat('Net 1099 Profit');
  const seStat = makeStat('Self-Employment Tax (15.3%)');
  const totStat = makeStat('Total Est. Annual Tax');
  const qtrStat = makeStat('Quarterly Payment (4x)');

  [netStat, seStat, totStat, qtrStat].forEach((s) => outCard.appendChild(s.box));

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function calculate() {
    const gross = Math.max(0, Number(grossInp.value) || 0);
    const ded = Math.max(0, Number(dedInp.value) || 0);
    const fedPct = Math.min(50, Math.max(0, Number(fedPctInp.value) || 0)) / 100;

    const net = Math.max(0, gross - ded);
    const seTaxable = net * 0.9235;
    const seTax = seTaxable * 0.153;
    const fedTax = Math.max(0, net - seTax * 0.5) * fedPct;
    const totalTax = seTax + fedTax;
    const quarterly = totalTax / 4;

    netStat.valEl.textContent = `$${Math.round(net).toLocaleString('en-US')}`;
    seStat.valEl.textContent = `$${Math.round(seTax).toLocaleString('en-US')}`;
    totStat.valEl.textContent = `$${Math.round(totalTax).toLocaleString('en-US')}`;
    qtrStat.valEl.textContent = `$${Math.round(quarterly).toLocaleString('en-US')}/qtr`;
  }

  [grossInp, dedInp, fedPctInp].forEach((el) => el.addEventListener('input', calculate));
  calculate();
}
