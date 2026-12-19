// Body Recomposition & Adaptive TDEE Calculator — 100% Client-Side
// Built for Tools Maya (toolsmaya.com)

export function mount(container) {
  let state = {
    unit: 'metric', // metric | imperial
    sex: 'male',
    age: 28,
    weightKg: 78,
    heightCm: 176,
    bodyFatPct: '', // optional; if provided uses Katch-McArdle
    activity: 1.55,
    goal: 'recomp', // cut | recomp | bulk
    proteinRatio: 2.0 // g per kg
  };

  const styleCard = 'background:var(--card-bg,#fff);border:1px solid var(--border-color,#e5e7eb);border-radius:12px;padding:16px;';
  const styleInput = 'width:100%;padding:8px 10px;border:1px solid var(--border-color,#d1d5db);border-radius:8px;font-size:0.9rem;background:var(--input-bg,#fff);color:var(--text-color,#111827);box-sizing:border-box;';
  const styleBtn = 'padding:8px 14px;border:none;border-radius:8px;font-weight:600;cursor:pointer;font-size:0.88rem;';

  container.textContent = '';
  const root = document.createElement('div');
  root.style.cssText = 'display:grid;gap:16px;width:100%;min-width:0;font-family:inherit;';
  container.appendChild(root);

  const formCard = document.createElement('div');
  formCard.style.cssText = styleCard;
  formCard.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
      <h3 style="margin:0;font-size:1rem;">Body Stats & Activity</h3>
      <div style="display:flex;gap:6px;">
        <button id="br-u-metric" type="button" style="${styleBtn}background:#2563eb;color:#fff;">Metric (kg / cm)</button>
        <button id="br-u-imp" type="button" style="${styleBtn}background:#f3f4f6;color:#111827;">Imperial (lb / in)</button>
      </div>
    </div>
    <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));">
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Sex</label>
        <select id="br-sex" style="${styleInput}">
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
      </div>
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Age (years)</label>
        <input id="br-age" type="number" min="15" max="90" value="${state.age}" style="${styleInput}" />
      </div>
      <div>
        <label id="br-w-lbl" style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Weight (kg)</label>
        <input id="br-weight" type="number" step="0.1" value="${state.weightKg}" style="${styleInput}" />
      </div>
      <div>
        <label id="br-h-lbl" style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Height (cm)</label>
        <input id="br-height" type="number" step="0.1" value="${state.heightCm}" style="${styleInput}" />
      </div>
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Body Fat % (optional)</label>
        <input id="br-bf" type="number" step="0.5" min="4" max="60" placeholder="Uses Katch-McArdle" style="${styleInput}" />
      </div>
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Activity Level</label>
        <select id="br-act" style="${styleInput}">
          <option value="1.2">Sedentary (desk job, little exercise)</option>
          <option value="1.375">Lightly Active (1–3 days/wk)</option>
          <option value="1.55" selected>Moderately Active (3–5 days/wk)</option>
          <option value="1.725">Very Active (6–7 days/wk)</option>
          <option value="1.9">Athlete / Physical Job</option>
        </select>
      </div>
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Goal</label>
        <select id="br-goal" style="${styleInput}">
          <option value="cut">Fat Loss (-20% kcal)</option>
          <option value="recomp" selected>Body Recomposition (Maintenance)</option>
          <option value="bulk">Lean Bulk (+10% kcal)</option>
        </select>
      </div>
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Protein (g / kg)</label>
        <input id="br-prot" type="number" step="0.1" min="1.2" max="3.0" value="${state.proteinRatio}" style="${styleInput}" />
      </div>
    </div>
  `;
  root.appendChild(formCard);

  const resCard = document.createElement('div');
  resCard.style.cssText = styleCard;
  resCard.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
      <h3 style="margin:0;font-size:1rem;">Your Daily Targets</h3>
      <span id="br-formula-badge" style="font-size:0.8rem;font-weight:600;color:#2563eb;"></span>
    </div>
    <div id="br-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:14px;"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button id="br-copy" type="button" style="${styleBtn}background:#10b981;color:#fff;">Copy Macro Plan</button>
    </div>
  `;
  root.appendChild(resCard);

  function compute() {
    const wKg = state.unit === 'metric' ? state.weightKg : state.weightKg * 0.453592;
    const hCm = state.unit === 'metric' ? state.heightCm : state.heightCm * 2.54;
    const bf = parseFloat(state.bodyFatPct);
    let bmr = 0;
    let formula = 'Mifflin-St Jeor';

    if (!isNaN(bf) && bf > 3 && bf < 65) {
      const lbm = wKg * (1 - bf / 100);
      bmr = 370 + 21.6 * lbm;
      formula = 'Katch-McArdle (LBM)';
    } else {
      bmr = 10 * wKg + 6.25 * hCm - 5 * state.age + (state.sex === 'male' ? 5 : -161);
    }

    const tdee = bmr * state.activity;
    const mult = state.goal === 'cut' ? 0.8 : state.goal === 'bulk' ? 1.1 : 1.0;
    const targetCal = Math.round(tdee * mult);
    const proteinG = Math.round(wKg * state.proteinRatio);
    const fatG = Math.round((targetCal * 0.25) / 9);
    const carbG = Math.max(0, Math.round((targetCal - proteinG * 4 - fatG * 9) / 4));

    return { bmr: Math.round(bmr), tdee: Math.round(tdee), targetCal, proteinG, carbG, fatG, formula };
  }

  function render() {
    const r = compute();
    resCard.querySelector('#br-formula-badge').textContent = `Formula: ${r.formula}`;
    resCard.querySelector('#br-cards').innerHTML = `
      <div style="padding:12px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">BMR</div>
        <div style="font-size:1.15rem;font-weight:700;">${r.bmr} kcal</div>
      </div>
      <div style="padding:12px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Maintenance TDEE</div>
        <div style="font-size:1.15rem;font-weight:700;">${r.tdee} kcal</div>
      </div>
      <div style="padding:12px;border-radius:8px;background:#eff6ff;text-align:center;border:1px solid #bfdbfe;">
        <div style="font-size:0.75rem;color:#1d4ed8;">Target Calories</div>
        <div style="font-size:1.2rem;font-weight:800;color:#1d4ed8;">${r.targetCal} kcal</div>
      </div>
      <div style="padding:12px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Protein</div>
        <div style="font-size:1.15rem;font-weight:700;">${r.proteinG}g</div>
      </div>
      <div style="padding:12px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Carbs</div>
        <div style="font-size:1.15rem;font-weight:700;">${r.carbG}g</div>
      </div>
      <div style="padding:12px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Fat</div>
        <div style="font-size:1.15rem;font-weight:700;">${r.fatG}g</div>
      </div>
    `;
  }

  formCard.querySelector('#br-u-metric').addEventListener('click', () => {
    state.unit = 'metric';
    formCard.querySelector('#br-u-metric').style.cssText = `${styleBtn}background:#2563eb;color:#fff;`;
    formCard.querySelector('#br-u-imp').style.cssText = `${styleBtn}background:#f3f4f6;color:#111827;`;
    formCard.querySelector('#br-w-lbl').textContent = 'Weight (kg)';
    formCard.querySelector('#br-h-lbl').textContent = 'Height (cm)';
    render();
  });

  formCard.querySelector('#br-u-imp').addEventListener('click', () => {
    state.unit = 'imperial';
    formCard.querySelector('#br-u-imp').style.cssText = `${styleBtn}background:#2563eb;color:#fff;`;
    formCard.querySelector('#br-u-metric').style.cssText = `${styleBtn}background:#f3f4f6;color:#111827;`;
    formCard.querySelector('#br-w-lbl').textContent = 'Weight (lb)';
    formCard.querySelector('#br-h-lbl').textContent = 'Height (in)';
    render();
  });

  formCard.querySelector('#br-sex').addEventListener('change', e => { state.sex = e.target.value; render(); });
  formCard.querySelector('#br-age').addEventListener('input', e => { state.age = Number(e.target.value) || 28; render(); });
  formCard.querySelector('#br-weight').addEventListener('input', e => { state.weightKg = Number(e.target.value) || 70; render(); });
  formCard.querySelector('#br-height').addEventListener('input', e => { state.heightCm = Number(e.target.value) || 170; render(); });
  formCard.querySelector('#br-bf').addEventListener('input', e => { state.bodyFatPct = e.target.value; render(); });
  formCard.querySelector('#br-act').addEventListener('change', e => { state.activity = Number(e.target.value) || 1.55; render(); });
  formCard.querySelector('#br-goal').addEventListener('change', e => { state.goal = e.target.value; render(); });
  formCard.querySelector('#br-prot').addEventListener('input', e => { state.proteinRatio = Number(e.target.value) || 2.0; render(); });

  resCard.querySelector('#br-copy').addEventListener('click', async () => {
    const r = compute();
    const txt = `Daily Target (${state.goal.toUpperCase()}): ${r.targetCal} kcal | Protein: ${r.proteinG}g | Carbs: ${r.carbG}g | Fat: ${r.fatG}g (TDEE: ${r.tdee} kcal, ${r.formula})`;
    try {
      await navigator.clipboard.writeText(txt);
      const btn = resCard.querySelector('#br-copy');
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = 'Copy Macro Plan'; }, 1500);
    } catch (_) {}
  });

  render();
}
