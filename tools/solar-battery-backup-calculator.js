export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inputCard = document.createElement('div');
  inputCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  function makeNumberInput(val, min, max, step) {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.value = String(val);
    if (min !== undefined) inp.min = String(min);
    if (max !== undefined) inp.max = String(max);
    if (step !== undefined) inp.step = String(step);
    inp.style.cssText = inputStyle;
    return inp;
  }

  const loadWattsInp = makeNumberInput(800, 10, 50000, 50);
  const hoursInp = makeNumberInput(8, 0.5, 168, 0.5);
  const dodInp = makeNumberInput(80, 20, 100, 5);
  const effInp = makeNumberInput(90, 50, 99, 1);
  const voltInp = makeNumberInput(48, 12, 96, 12);

  inputCard.appendChild(makeField('Continuous Backup Load (Watts)', loadWattsInp));
  inputCard.appendChild(makeField('Backup Duration Needed (Hours)', hoursInp));
  inputCard.appendChild(makeField('Battery Depth of Discharge (%)', dodInp));
  inputCard.appendChild(makeField('Inverter Efficiency (%)', effInp));
  inputCard.appendChild(makeField('Battery Bank Voltage (V)', voltInp));

  const resultsCard = document.createElement('div');
  resultsCard.style.cssText = cardStyle;

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:14px;';

  function makeStat(title) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.25rem;font-weight:700;color:var(--text,#f3f4f6);';
    box.appendChild(t);
    box.appendChild(v);
    return { box, valEl: v };
  }

  const kwhStat = makeStat('Required Battery (kWh)');
  const ahStat = makeStat('Battery Capacity (Ah)');
  const invStat = makeStat('Min Inverter Size (W)');
  const usableStat = makeStat('Usable Energy Needed');

  [kwhStat, ahStat, invStat, usableStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Battery Sizing';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  resultsCard.appendChild(grid);
  resultsCard.appendChild(actions);

  wrap.appendChild(inputCard);
  wrap.appendChild(resultsCard);
  container.replaceChildren(wrap);

  let lastSummary = '';

  function calculate() {
    const load = Math.max(10, Number(loadWattsInp.value) || 800);
    const hrs = Math.max(0.5, Number(hoursInp.value) || 8);
    const dod = Math.min(100, Math.max(20, Number(dodInp.value) || 80)) / 100;
    const eff = Math.min(99, Math.max(50, Number(effInp.value) || 90)) / 100;
    const volt = Math.max(12, Number(voltInp.value) || 48);

    const usableWh = load * hrs;
    const totalWh = usableWh / (dod * eff);
    const totalKwh = totalWh / 1000;
    const totalAh = totalWh / volt;
    const minInverter = Math.ceil((load * 1.25) / 100) * 100;

    kwhStat.valEl.textContent = `${totalKwh.toFixed(2)} kWh`;
    ahStat.valEl.textContent = `${Math.ceil(totalAh)} Ah @ ${volt}V`;
    invStat.valEl.textContent = `${minInverter.toLocaleString('en-US')} W`;
    usableStat.valEl.textContent = `${(usableWh / 1000).toFixed(2)} kWh`;

    lastSummary = [
      `Solar Battery & Inverter Sizing`,
      `Load: ${load}W for ${hrs} hrs (${(usableWh / 1000).toFixed(2)} kWh usable)`,
      `Required Battery: ${totalKwh.toFixed(2)} kWh (${Math.ceil(totalAh)} Ah @ ${volt}V)`,
      `Recommended Inverter: ${minInverter}W+`,
    ].join('\n');
  }

  [loadWattsInp, hoursInp, dodInp, effInp, voltInp].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  calculate();
}
