// Meal Prep Macro & Grocery Budget Planner — 100% Client-Side
// Built for Tools Maya (toolsmaya.com)

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'CHF', symbol: 'CHF ', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' }
];

const MEAL_TEMPLATES = {
  'High-Protein Oat Bowl': { cal: 420, pro: 28, carb: 54, fat: 9, cost: 2.1, items: ['Rolled Oats (80g)', 'Whey/Greek Yogurt (150g)', 'Banana (1 pc)'] },
  'Grilled Chicken & Rice': { cal: 560, pro: 46, carb: 58, fat: 12, cost: 4.2, items: ['Chicken Breast (180g)', 'White Rice (150g cooked)', 'Broccoli (100g)'] },
  'Salmon & Sweet Potato': { cal: 610, pro: 38, carb: 48, fat: 26, cost: 6.5, items: ['Salmon Fillet (160g)', 'Sweet Potato (200g)', 'Spinach (80g)'] },
  'Egg & Avocado Toast': { cal: 440, pro: 22, carb: 34, fat: 24, cost: 2.8, items: ['Eggs (3 pcs)', 'Whole Wheat Bread (2 slices)', 'Avocado (0.5 pc)'] },
  'Beef & Quinoa Bowl': { cal: 590, pro: 42, carb: 46, fat: 24, cost: 5.1, items: ['Lean Ground Beef (160g)', 'Quinoa (120g cooked)', 'Bell Pepper (100g)'] },
  'Chickpea & Tofu Stir-Fry': { cal: 470, pro: 26, carb: 56, fat: 14, cost: 3.0, items: ['Firm Tofu (150g)', 'Chickpeas (100g)', 'Mixed Veggies (150g)'] },
  'Greek Yogurt & Almonds': { cal: 290, pro: 20, carb: 16, fat: 16, cost: 1.9, items: ['Greek Yogurt (200g)', 'Almonds (25g)', 'Honey (10g)'] }
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function mount(container) {
  let currencyCode = 'USD';
  let targets = { cal: 2100, pro: 160, carb: 210, fat: 65, budget: 90 };
  let activeDay = 'Mon';
  let plan = {
    Mon: ['High-Protein Oat Bowl', 'Grilled Chicken & Rice', 'Salmon & Sweet Potato'],
    Tue: ['Egg & Avocado Toast', 'Beef & Quinoa Bowl', 'Greek Yogurt & Almonds'],
    Wed: ['High-Protein Oat Bowl', 'Chickpea & Tofu Stir-Fry', 'Grilled Chicken & Rice'],
    Thu: ['Egg & Avocado Toast', 'Grilled Chicken & Rice', 'Salmon & Sweet Potato'],
    Fri: ['High-Protein Oat Bowl', 'Beef & Quinoa Bowl', 'Greek Yogurt & Almonds'],
    Sat: ['Egg & Avocado Toast', 'Chickpea & Tofu Stir-Fry', 'Salmon & Sweet Potato'],
    Sun: ['High-Protein Oat Bowl', 'Grilled Chicken & Rice', 'Greek Yogurt & Almonds']
  };
  let customMeals = {};

  const styleCard = 'background:var(--card-bg,#fff);border:1px solid var(--border-color,#e5e7eb);border-radius:12px;padding:16px;';
  const styleInput = 'width:100%;padding:8px 10px;border:1px solid var(--border-color,#d1d5db);border-radius:8px;font-size:0.9rem;background:var(--input-bg,#fff);color:var(--text-color,#111827);box-sizing:border-box;';
  const styleBtn = 'padding:8px 14px;border:none;border-radius:8px;font-weight:600;cursor:pointer;font-size:0.88rem;';

  container.textContent = '';
  const root = document.createElement('div');
  root.style.cssText = 'display:grid;gap:16px;width:100%;min-width:0;font-family:inherit;';
  container.appendChild(root);

  // Targets & Currency Card
  const targetCard = document.createElement('div');
  targetCard.style.cssText = styleCard;
  targetCard.innerHTML = `
    <h3 style="margin:0 0 10px 0;font-size:1rem;">Daily Macro Targets & Weekly Budget</h3>
    <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));">
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Calories/day</label><input id="mp-t-cal" type="number" value="${targets.cal}" style="${styleInput}" /></div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Protein (g)</label><input id="mp-t-pro" type="number" value="${targets.pro}" style="${styleInput}" /></div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Carbs (g)</label><input id="mp-t-carb" type="number" value="${targets.carb}" style="${styleInput}" /></div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Fat (g)</label><input id="mp-t-fat" type="number" value="${targets.fat}" style="${styleInput}" /></div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Weekly Budget</label><input id="mp-t-bud" type="number" value="${targets.budget}" style="${styleInput}" /></div>
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Currency</label>
        <select id="mp-currency" style="${styleInput}">
          ${CURRENCIES.map(c => `<option value="${c.code}" ${c.code === currencyCode ? 'selected' : ''}>${c.code} (${c.symbol.trim()})</option>`).join('')}
        </select>
      </div>
    </div>
  `;
  root.appendChild(targetCard);

  // Day Selector + Add Meal Card
  const plannerCard = document.createElement('div');
  plannerCard.style.cssText = styleCard;
  plannerCard.innerHTML = `
    <div id="mp-days" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;"></div>
    <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));align-items:end;margin-bottom:14px;">
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Add Meal to <span id="mp-day-lbl">${activeDay}</span></label>
        <select id="mp-meal-sel" style="${styleInput}">
          ${Object.keys(MEAL_TEMPLATES).map(m => `<option value="${esc(m)}">${esc(m)}</option>`).join('')}
          <option value="__custom__">+ Custom Meal...</option>
        </select>
      </div>
      <div><button id="mp-add-meal" type="button" style="${styleBtn}width:100%;background:#2563eb;color:#fff;">+ Add to Day</button></div>
      <div><button id="mp-copy-all" type="button" style="${styleBtn}width:100%;background:#f3f4f6;color:#111827;">Copy Day to All 7 Days</button></div>
    </div>
    <div id="mp-custom-meal" style="display:none;margin-bottom:14px;padding:12px;border:1px dashed var(--border-color,#d1d5db);border-radius:8px;">
      <div style="display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));">
        <input id="mp-cm-name" type="text" placeholder="Meal Name" style="${styleInput}" />
        <input id="mp-cm-cal" type="number" placeholder="Calories" style="${styleInput}" />
        <input id="mp-cm-pro" type="number" placeholder="Protein (g)" style="${styleInput}" />
        <input id="mp-cm-carb" type="number" placeholder="Carbs (g)" style="${styleInput}" />
        <input id="mp-cm-fat" type="number" placeholder="Fat (g)" style="${styleInput}" />
        <input id="mp-cm-cost" type="number" step="0.1" placeholder="Cost" style="${styleInput}" />
      </div>
    </div>
    <div id="mp-day-summary" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-bottom:12px;"></div>
    <div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;font-size:0.88rem;">
        <thead>
          <tr style="border-bottom:1px solid var(--border-color,#e5e7eb);text-align:left;">
            <th style="padding:6px 4px;">Meal</th>
            <th style="padding:6px 4px;">kcal</th>
            <th style="padding:6px 4px;">P / C / F</th>
            <th style="padding:6px 4px;">Cost</th>
            <th style="padding:6px 4px;"></th>
          </tr>
        </thead>
        <tbody id="mp-tbody"></tbody>
      </table>
    </div>
  `;
  root.appendChild(plannerCard);

  // Weekly Summary & Grocery List Card
  const groceryCard = document.createElement('div');
  groceryCard.style.cssText = styleCard;
  groceryCard.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
      <h3 style="margin:0;font-size:1rem;">Weekly Budget & Consolidated Grocery List</h3>
      <span id="mp-week-badge" style="font-size:0.88rem;font-weight:700;"></span>
    </div>
    <div id="mp-grocery-list" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px;margin-bottom:12px;font-size:0.88rem;"></div>
    <div id="mp-prog-wrap" style="display:none;margin-bottom:10px;">
      <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;">
        <span id="mp-prog-txt">Generating CSV...</span>
        <span id="mp-prog-pct">0%</span>
      </div>
      <div style="width:100%;height:8px;background:#e5e7eb;border-radius:999px;overflow:hidden;">
        <div id="mp-prog-bar" style="width:0%;height:100%;background:#10b981;transition:width 0.15s;"></div>
      </div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button id="mp-dl-csv" type="button" style="${styleBtn}background:#10b981;color:#fff;">Download Weekly Plan CSV</button>
      <button id="mp-copy-groc" type="button" style="${styleBtn}background:#374151;color:#fff;">Copy Grocery List</button>
    </div>
  `;
  root.appendChild(groceryCard);

  function getSym() {
    const c = CURRENCIES.find(x => x.code === currencyCode);
    return c ? c.symbol : '$';
  }

  function getMeal(name) {
    return customMeals[name] || MEAL_TEMPLATES[name] || { cal: 0, pro: 0, carb: 0, fat: 0, cost: 0, items: [name] };
  }

  function render() {
    const sym = getSym();
    // Days tabs
    const daysWrap = plannerCard.querySelector('#mp-days');
    daysWrap.textContent = '';
    for (const d of DAYS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = d;
      b.style.cssText = `${styleBtn}padding:6px 12px;${d === activeDay ? 'background:#2563eb;color:#fff;' : 'background:#f3f4f6;color:#111827;'}`;
      b.addEventListener('click', () => { activeDay = d; plannerCard.querySelector('#mp-day-lbl').textContent = d; render(); });
      daysWrap.appendChild(b);
    }

    // Day meals
    const dayMeals = plan[activeDay] || [];
    const dayTot = dayMeals.reduce((acc, name) => {
      const m = getMeal(name);
      acc.cal += m.cal; acc.pro += m.pro; acc.carb += m.carb; acc.fat += m.fat; acc.cost += m.cost;
      return acc;
    }, { cal: 0, pro: 0, carb: 0, fat: 0, cost: 0 });

    const sumEl = plannerCard.querySelector('#mp-day-summary');
    sumEl.innerHTML = `
      <div style="padding:10px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Calories</div>
        <div style="font-size:1rem;font-weight:700;">${Math.round(dayTot.cal)} / ${targets.cal}</div>
      </div>
      <div style="padding:10px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Protein</div>
        <div style="font-size:1rem;font-weight:700;">${Math.round(dayTot.pro)}g / ${targets.pro}g</div>
      </div>
      <div style="padding:10px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Carbs</div>
        <div style="font-size:1rem;font-weight:700;">${Math.round(dayTot.carb)}g / ${targets.carb}g</div>
      </div>
      <div style="padding:10px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Day Cost</div>
        <div style="font-size:1rem;font-weight:700;">${sym}${dayTot.cost.toFixed(2)}</div>
      </div>
    `;

    const tbody = plannerCard.querySelector('#mp-tbody');
    tbody.textContent = '';
    dayMeals.forEach((name, idx) => {
      const m = getMeal(name);
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--border-color,#f3f4f6)';
      tr.innerHTML = `
        <td style="padding:6px 4px;font-weight:500;">${esc(name)}</td>
        <td style="padding:6px 4px;">${Math.round(m.cal)}</td>
        <td style="padding:6px 4px;">${Math.round(m.pro)}g / ${Math.round(m.carb)}g / ${Math.round(m.fat)}g</td>
        <td style="padding:6px 4px;">${sym}${m.cost.toFixed(2)}</td>
        <td style="padding:6px 4px;text-align:right;"><button data-idx="${idx}" type="button" style="background:none;border:none;color:#ef4444;cursor:pointer;font-weight:700;">✕</button></td>
      `;
      tbody.appendChild(tr);
    });

    // Weekly totals & grocery list
    let weekCost = 0;
    const grocCounts = {};
    for (const d of DAYS) {
      for (const name of (plan[d] || [])) {
        const m = getMeal(name);
        weekCost += m.cost;
        for (const it of (m.items || [name])) {
          grocCounts[it] = (grocCounts[it] || 0) + 1;
        }
      }
    }
    const badge = groceryCard.querySelector('#mp-week-badge');
    const over = weekCost > targets.budget;
    badge.style.color = over ? '#ef4444' : '#10b981';
    badge.textContent = `Weekly Total: ${sym}${weekCost.toFixed(2)} / ${sym}${targets.budget.toFixed(2)} (${over ? 'Over Budget' : 'Under Budget'})`;

    const grocEl = groceryCard.querySelector('#mp-grocery-list');
    grocEl.textContent = '';
    Object.entries(grocCounts).sort().forEach(([item, count]) => {
      const div = document.createElement('div');
      div.style.cssText = 'padding:6px 10px;border-radius:6px;background:var(--bg-muted,#f9fafb);display:flex;justify-content:space-between;';
      div.innerHTML = `<span>${esc(item)}</span><strong>×${count}</strong>`;
      grocEl.appendChild(div);
    });
  }

  // Events
  ['cal', 'pro', 'carb', 'fat', 'bud'].forEach(k => {
    targetCard.querySelector(`#mp-t-${k}`).addEventListener('input', (e) => {
      const mapKey = k === 'bud' ? 'budget' : k;
      targets[mapKey] = Math.max(0, Number(e.target.value) || 0);
      render();
    });
  });

  targetCard.querySelector('#mp-currency').addEventListener('change', (e) => {
    currencyCode = e.target.value;
    render();
  });

  const mealSel = plannerCard.querySelector('#mp-meal-sel');
  const customBox = plannerCard.querySelector('#mp-custom-meal');
  mealSel.addEventListener('change', () => {
    customBox.style.display = mealSel.value === '__custom__' ? 'block' : 'none';
  });

  plannerCard.querySelector('#mp-add-meal').addEventListener('click', () => {
    if (mealSel.value === '__custom__') {
      const name = plannerCard.querySelector('#mp-cm-name').value.trim() || 'Custom Meal';
      customMeals[name] = {
        cal: Number(plannerCard.querySelector('#mp-cm-cal').value) || 0,
        pro: Number(plannerCard.querySelector('#mp-cm-pro').value) || 0,
        carb: Number(plannerCard.querySelector('#mp-cm-carb').value) || 0,
        fat: Number(plannerCard.querySelector('#mp-cm-fat').value) || 0,
        cost: Number(plannerCard.querySelector('#mp-cm-cost').value) || 0,
        items: [name]
      };
      plan[activeDay].push(name);
    } else {
      plan[activeDay].push(mealSel.value);
    }
    render();
  });

  plannerCard.querySelector('#mp-copy-all').addEventListener('click', () => {
    const copy = [...(plan[activeDay] || [])];
    for (const d of DAYS) plan[d] = [...copy];
    render();
  });

  plannerCard.querySelector('#mp-tbody').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-idx]');
    if (!btn) return;
    plan[activeDay].splice(Number(btn.getAttribute('data-idx')), 1);
    render();
  });

  groceryCard.querySelector('#mp-dl-csv').addEventListener('click', () => {
    const wrap = groceryCard.querySelector('#mp-prog-wrap');
    const txt = groceryCard.querySelector('#mp-prog-txt');
    const pctEl = groceryCard.querySelector('#mp-prog-pct');
    const bar = groceryCard.querySelector('#mp-prog-bar');
    wrap.style.display = 'block';
    let pct = 0;
    const timer = setInterval(() => {
      pct += 25;
      pctEl.textContent = `${pct}%`;
      bar.style.width = `${pct}%`;
      if (pct >= 100) {
        clearInterval(timer);
        txt.textContent = 'CSV Ready!';
        const rows = [['Day', 'Meal', 'Calories', 'Protein(g)', 'Carbs(g)', 'Fat(g)', `Cost(${currencyCode})`]];
        for (const d of DAYS) {
          for (const name of (plan[d] || [])) {
            const m = getMeal(name);
            rows.push([d, `"${name}"`, m.cal, m.pro, m.carb, m.fat, m.cost.toFixed(2)]);
          }
        }
        const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'weekly-meal-prep-plan.csv';
        a.click();
      }
    }, 60);
  });

  groceryCard.querySelector('#mp-copy-groc').addEventListener('click', async () => {
    const grocCounts = {};
    for (const d of DAYS) {
      for (const name of (plan[d] || [])) {
        const m = getMeal(name);
        for (const it of (m.items || [name])) grocCounts[it] = (grocCounts[it] || 0) + 1;
      }
    }
    const text = Object.entries(grocCounts).sort().map(([k, v]) => `- ${k} x${v}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      const btn = groceryCard.querySelector('#mp-copy-groc');
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = 'Copy Grocery List'; }, 1500);
    } catch (_) {}
  });

  render();
}
