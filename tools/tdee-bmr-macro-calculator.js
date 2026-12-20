export function mount(container) {
  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;';

  const makeField = (label, type, val, opts = {}) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    wrap.textContent = label;
    let el;
    if (type === 'select') {
      el = document.createElement('select');
      for (const [v, t] of opts.items) {
        const o = document.createElement('option');
        o.value = String(v);
        o.textContent = t;
        if (String(v) === String(val)) o.selected = true;
        el.appendChild(o);
      }
    } else {
      el = document.createElement('input');
      el.type = 'number';
      el.value = String(val);
      if (opts.min !== undefined) el.min = String(opts.min);
    }
    el.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
    wrap.appendChild(el);
    return { wrap, el };
  };

  const sexF = makeField('Sex', 'select', 'male', { items: [['male', 'Male'], ['female', 'Female']] });
  const ageF = makeField('Age (Years)', 'number', 28, { min: 12 });
  const wtF = makeField('Weight (kg)', 'number', 72, { min: 25 });
  const htF = makeField('Height (cm)', 'number', 175, { min: 100 });
  const actF = makeField('Activity Level', 'select', '1.55', {
    items: [
      ['1.2', 'Sedentary (Desk Job)'],
      ['1.375', 'Light (1–3 days/wk)'],
      ['1.55', 'Moderate (3–5 days/wk)'],
      ['1.725', 'Heavy (6–7 days/wk)'],
      ['1.9', 'Athlete (2x/day)']
    ]
  });
  const goalF = makeField('Goal', 'select', 'cut', {
    items: [['cut', 'Fat Loss (-450 kcal)'], ['maintain', 'Maintain Weight'], ['bulk', 'Lean Bulk (+300 kcal)']]
  });

  grid.append(sexF.wrap, ageF.wrap, wtF.wrap, htF.wrap, actF.wrap, goalF.wrap);

  const cards = document.createElement('div');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;';
  const makeCard = (t) => {
    const c = document.createElement('div');
    c.style.cssText = 'padding:14px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));';
    const l = document.createElement('div');
    l.style.cssText = 'font-size:12px;opacity:.75;font-weight:600;';
    l.textContent = t;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:20px;font-weight:700;margin-top:4px;';
    c.append(l, v);
    return { c, v };
  };

  const cBmr = makeCard('Basal Metabolic Rate (BMR)');
  const cTdee = makeCard('Maintenance (TDEE)');
  const cTarget = makeCard('Daily Target Calories');
  const cMacros = makeCard('Macros (P / C / F)');
  cards.append(cBmr.c, cTdee.c, cTarget.c, cMacros.c);

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy Daily Macro Plan';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(grid, cards, copyBtn);
  container.appendChild(root);

  let lastSummary = '';

  const update = () => {
    const sex = sexF.el.value;
    const age = Math.max(12, Number(ageF.el.value) || 25);
    const wt = Math.max(25, Number(wtF.el.value) || 70);
    const ht = Math.max(100, Number(htF.el.value) || 170);
    const act = Number(actF.el.value) || 1.55;
    const goal = goalF.el.value;

    const bmr = 10 * wt + 6.25 * ht - 5 * age + (sex === 'male' ? 5 : -161);
    const tdee = bmr * act;
    const adj = goal === 'cut' ? -450 : goal === 'bulk' ? 300 : 0;
    const target = Math.max(1200, Math.round(tdee + adj));

    const proteinG = Math.round(wt * 2.0);
    const fatG = Math.round((target * 0.25) / 9);
    const carbsG = Math.max(0, Math.round((target - proteinG * 4 - fatG * 9) / 4));

    cBmr.v.textContent = `${Math.round(bmr)} kcal`;
    cTdee.v.textContent = `${Math.round(tdee)} kcal`;
    cTarget.v.textContent = `${target} kcal`;
    cMacros.v.textContent = `${proteinG}g / ${carbsG}g / ${fatG}g`;

    lastSummary = [
      `Daily TDEE & Macro Plan`,
      `BMR: ${Math.round(bmr)} kcal | TDEE: ${Math.round(tdee)} kcal`,
      `Target (${goal}): ${target} kcal/day`,
      `Protein: ${proteinG}g | Carbs: ${carbsG}g | Fats: ${fatG}g`
    ].join('\n');
  };

  for (const f of [sexF, ageF, wtF, htF, actF, goalF]) {
    f.el.addEventListener('input', update);
    f.el.addEventListener('change', update);
  }

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Daily Macro Plan'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
