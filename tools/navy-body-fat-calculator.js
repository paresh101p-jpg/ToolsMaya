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

  const sexSel = document.createElement('select');
  sexSel.style.cssText = inputStyle;
  [
    { v: 'male', t: 'Male' },
    { v: 'female', t: 'Female' },
  ].forEach((s) => {
    const opt = document.createElement('option');
    opt.value = s.v;
    opt.textContent = s.t;
    sexSel.appendChild(opt);
  });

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

  const heightCmInp = makeNumberInput(175, 100, 250, 0.5);
  const weightKgInp = makeNumberInput(75, 25, 300, 0.5);
  const neckCmInp = makeNumberInput(38, 20, 70, 0.5);
  const waistCmInp = makeNumberInput(84, 40, 200, 0.5);
  const hipCmInp = makeNumberInput(96, 50, 200, 0.5);
  const hipField = makeField('Hip Circumference (cm — Female)', hipCmInp);

  inputCard.appendChild(makeField('Biological Sex', sexSel));
  inputCard.appendChild(makeField('Height (cm)', heightCmInp));
  inputCard.appendChild(makeField('Weight (kg)', weightKgInp));
  inputCard.appendChild(makeField('Neck Circumference (cm)', neckCmInp));
  inputCard.appendChild(makeField('Waist Circumference (cm)', waistCmInp));
  inputCard.appendChild(hipField);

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

  const bfStat = makeStat('Body Fat (%)');
  const fatMassStat = makeStat('Fat Mass (kg)');
  const leanMassStat = makeStat('Lean Body Mass (kg)');
  const catStat = makeStat('Fitness Category');

  [bfStat, fatMassStat, leanMassStat, catStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Body Fat Summary';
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

  function getCategory(bf, isMale) {
    if (isMale) {
      if (bf < 6) return 'Essential Fat';
      if (bf < 14) return 'Athletes';
      if (bf < 18) return 'Fitness';
      if (bf < 25) return 'Average';
      return 'Above Average';
    }
    if (bf < 14) return 'Essential Fat';
    if (bf < 21) return 'Athletes';
    if (bf < 25) return 'Fitness';
    if (bf < 32) return 'Average';
    return 'Above Average';
  }

  function calculate() {
    const isMale = sexSel.value === 'male';
    hipField.style.display = isMale ? 'none' : 'block';

    const h = Math.max(100, Number(heightCmInp.value) || 175);
    const w = Math.max(25, Number(weightKgInp.value) || 75);
    const neck = Math.max(20, Number(neckCmInp.value) || 38);
    const waist = Math.max(40, Number(waistCmInp.value) || 84);
    const hip = Math.max(50, Number(hipCmInp.value) || 96);

    let bf = 0;
    if (isMale) {
      const diff = Math.max(1, waist - neck);
      bf = 495 / (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(h)) - 450;
    } else {
      const sum = Math.max(1, waist + hip - neck);
      bf = 495 / (1.29579 - 0.35004 * Math.log10(sum) + 0.221 * Math.log10(h)) - 450;
    }
    bf = Math.min(65, Math.max(2, bf));

    const fatMass = w * (bf / 100);
    const leanMass = w - fatMass;
    const cat = getCategory(bf, isMale);

    bfStat.valEl.textContent = `${bf.toFixed(1)}%`;
    fatMassStat.valEl.textContent = `${fatMass.toFixed(1)} kg`;
    leanMassStat.valEl.textContent = `${leanMass.toFixed(1)} kg`;
    catStat.valEl.textContent = cat;

    lastSummary = [
      `US Navy Body Fat Estimate (${isMale ? 'Male' : 'Female'})`,
      `Body Fat: ${bf.toFixed(1)}% (${cat})`,
      `Fat Mass: ${fatMass.toFixed(1)} kg | Lean Mass: ${leanMass.toFixed(1)} kg`,
    ].join('\n');
  }

  [sexSel, heightCmInp, weightKgInp, neckCmInp, waistCmInp, hipCmInp].forEach((el) => {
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
