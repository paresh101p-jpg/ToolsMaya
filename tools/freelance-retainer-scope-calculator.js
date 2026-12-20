export function mount(container) {
  const currencies = [
    ['USD', '$'], ['EUR', '€'], ['GBP', '£'], ['INR', '₹'],
    ['CAD', 'C$'], ['AUD', 'A$'], ['JPY', '¥'], ['AED', 'AED '],
    ['SGD', 'S$'], ['CHF', 'CHF '], ['CNY', '¥'], ['SAR', 'SAR ']
  ];

  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;';

  const makeField = (label, type, val, opts = {}) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    wrap.textContent = label;
    let el;
    if (type === 'select') {
      el = document.createElement('select');
      for (const [code, sym] of opts.items) {
        const o = document.createElement('option');
        o.value = code;
        o.textContent = `${code} (${sym.trim()})`;
        if (code === val) o.selected = true;
        el.appendChild(o);
      }
    } else {
      el = document.createElement('input');
      el.type = 'number';
      el.value = String(val);
      if (opts.min !== undefined) el.min = String(opts.min);
      if (opts.step !== undefined) el.step = String(opts.step);
    }
    el.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
    wrap.appendChild(el);
    return { wrap, el };
  };

  const currF = makeField('Currency', 'select', 'USD', { items: currencies });
  const feeF = makeField('Monthly Retainer Fee', 'number', 2500, { min: 0, step: 50 });
  const baseHrsF = makeField('Included Hours / Month', 'number', 25, { min: 1, step: 1 });
  const actualHrsF = makeField('Actual Hours Worked', 'number', 34, { min: 0, step: 0.5 });
  const overMultF = makeField('Overage Rate Multiplier (x)', 'number', 1.25, { min: 1, step: 0.05 });
  const taxPctF = makeField('Tax & Overhead (%)', 'number', 22, { min: 0, step: 1 });

  grid.append(currF.wrap, feeF.wrap, baseHrsF.wrap, actualHrsF.wrap, overMultF.wrap, taxPctF.wrap);

  const cards = document.createElement('div');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;';

  const makeCard = (title) => {
    const c = document.createElement('div');
    c.style.cssText = 'padding:14px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));';
    const t = document.createElement('div');
    t.style.cssText = 'font-size:12px;opacity:.75;font-weight:600;';
    t.textContent = title;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:20px;font-weight:700;margin-top:4px;';
    c.append(t, v);
    return { c, v };
  };

  const cBaseRate = makeCard('Contracted Hourly Rate');
  const cEffRate = makeCard('Effective Hourly Rate');
  const cCreepHrs = makeCard('Scope Creep Hours');
  const cOverageBill = makeCard('Recommended Overage Bill');
  const cNetTake = makeCard('Net Take-Home (After Tax)');
  cards.append(cBaseRate.c, cEffRate.c, cCreepHrs.c, cOverageBill.c, cNetTake.c);

  const alertBox = document.createElement('div');
  alertBox.style.cssText = 'padding:12px 14px;border-radius:10px;font-size:13px;font-weight:600;';

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy Client Overage Summary';
  btnRow.appendChild(copyBtn);

  root.append(grid, cards, alertBox, btnRow);
  container.appendChild(root);

  let lastSummary = '';

  const update = () => {
    const code = currF.el.value;
    const sym = (currencies.find(x => x[0] === code) || ['USD', '$'])[1];
    const fmt = (n) => `${sym}${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const fee = Math.max(0, Number(feeF.el.value) || 0);
    const baseHrs = Math.max(1, Number(baseHrsF.el.value) || 1);
    const actualHrs = Math.max(0, Number(actualHrsF.el.value) || 0);
    const mult = Math.max(1, Number(overMultF.el.value) || 1);
    const taxPct = Math.max(0, Math.min(90, Number(taxPctF.el.value) || 0));

    const baseRate = fee / baseHrs;
    const effRate = actualHrs > 0 ? fee / actualHrs : baseRate;
    const creepHrs = Math.max(0, actualHrs - baseHrs);
    const creepPct = (creepHrs / baseHrs) * 100;
    const overageBill = creepHrs * baseRate * mult;
    const totalWithOverage = fee + overageBill;
    const netTake = totalWithOverage * (1 - taxPct / 100);

    cBaseRate.v.textContent = `${fmt(baseRate)}/hr`;
    cEffRate.v.textContent = `${fmt(effRate)}/hr`;
    cCreepHrs.v.textContent = `${creepHrs.toFixed(1)} hrs (${creepPct.toFixed(0)}%)`;
    cOverageBill.v.textContent = fmt(overageBill);
    cNetTake.v.textContent = fmt(netTake);

    if (creepHrs > 0) {
      alertBox.style.background = 'rgba(245,158,11,.14)';
      alertBox.style.color = '#b45309';
      alertBox.textContent = `Scope creep detected: you worked ${creepHrs.toFixed(1)} extra hours, dropping your effective rate to ${fmt(effRate)}/hr. Bill ${fmt(overageBill)} for overage.`;
    } else {
      alertBox.style.background = 'rgba(16,185,129,.14)';
      alertBox.style.color = '#047857';
      alertBox.textContent = `On track: within the ${baseHrs}-hour retainer. Effective rate is ${fmt(effRate)}/hr.`;
    }

    lastSummary = [
      `Monthly Retainer Summary (${code})`,
      `Base Retainer: ${fmt(fee)} for ${baseHrs} hrs (${fmt(baseRate)}/hr)`,
      `Actual Hours Logged: ${actualHrs} hrs`,
      `Out-of-Scope Hours: ${creepHrs.toFixed(1)} hrs at ${mult}x = ${fmt(overageBill)}`,
      `Total Recommended Invoice: ${fmt(totalWithOverage)}`
    ].join('\n');
  };

  for (const f of [currF, feeF, baseHrsF, actualHrsF, overMultF, taxPctF]) {
    f.el.addEventListener('input', update);
    f.el.addEventListener('change', update);
  }

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Client Overage Summary'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
