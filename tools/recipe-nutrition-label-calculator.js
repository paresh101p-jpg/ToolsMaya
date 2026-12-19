// Recipe Nutrition & FDA Label Calculator — 100% Client-Side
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

// Nutrition per 100g (kcal, protein_g, carbs_g, fat_g, fiber_g, sugar_g, sodium_mg)
const INGREDIENT_DB = {
  'All-Purpose Flour': { cal: 364, pro: 10.3, carb: 76.3, fat: 1.0, fib: 2.7, sug: 0.3, sod: 2 },
  'Whole Wheat Flour': { cal: 340, pro: 13.2, carb: 72.0, fat: 2.5, fib: 10.7, sug: 0.4, sod: 2 },
  'Granulated Sugar': { cal: 387, pro: 0.0, carb: 100.0, fat: 0.0, fib: 0.0, sug: 100.0, sod: 1 },
  'Brown Sugar': { cal: 380, pro: 0.1, carb: 98.1, fat: 0.0, fib: 0.0, sug: 97.0, sod: 28 },
  'Honey': { cal: 304, pro: 0.3, carb: 82.4, fat: 0.0, fib: 0.2, sug: 82.1, sod: 4 },
  'Unsalted Butter': { cal: 717, pro: 0.9, carb: 0.1, fat: 81.1, fib: 0.0, sug: 0.1, sod: 11 },
  'Olive Oil': { cal: 884, pro: 0.0, carb: 0.0, fat: 100.0, fib: 0.0, sug: 0.0, sod: 2 },
  'Coconut Oil': { cal: 862, pro: 0.0, carb: 0.0, fat: 100.0, fib: 0.0, sug: 0.0, sod: 0 },
  'Whole Milk': { cal: 61, pro: 3.2, carb: 4.8, fat: 3.3, fib: 0.0, sug: 5.1, sod: 43 },
  'Greek Yogurt (Plain)': { cal: 59, pro: 10.2, carb: 3.6, fat: 0.4, fib: 0.0, sug: 3.2, sod: 36 },
  'Cheddar Cheese': { cal: 403, pro: 24.9, carb: 1.3, fat: 33.1, fib: 0.0, sug: 0.5, sod: 621 },
  'Mozzarella Cheese': { cal: 280, pro: 27.5, carb: 3.1, fat: 17.1, fib: 0.0, sug: 1.0, sod: 627 },
  'Chicken Breast (Raw)': { cal: 120, pro: 22.5, carb: 0.0, fat: 2.6, fib: 0.0, sug: 0.0, sod: 45 },
  'Salmon (Raw)': { cal: 208, pro: 20.4, carb: 0.0, fat: 13.4, fib: 0.0, sug: 0.0, sod: 59 },
  'Ground Beef (85% Lean)': { cal: 215, pro: 18.6, carb: 0.0, fat: 15.0, fib: 0.0, sug: 0.0, sod: 66 },
  'Eggs (Whole)': { cal: 143, pro: 12.6, carb: 0.7, fat: 9.5, fib: 0.0, sug: 0.4, sod: 142 },
  'Tofu (Firm)': { cal: 76, pro: 8.1, carb: 1.9, fat: 4.8, fib: 0.3, sug: 0.6, sod: 7 },
  'White Rice (Dry)': { cal: 365, pro: 7.1, carb: 80.0, fat: 0.7, fib: 1.3, sug: 0.1, sod: 5 },
  'Brown Rice (Dry)': { cal: 370, pro: 7.9, carb: 77.2, fat: 2.9, fib: 3.5, sug: 0.9, sod: 7 },
  'Rolled Oats': { cal: 389, pro: 16.9, carb: 66.3, fat: 6.9, fib: 10.6, sug: 0.0, sod: 2 },
  'Pasta (Dry)': { cal: 371, pro: 13.0, carb: 74.7, fat: 1.5, fib: 3.2, sug: 2.7, sod: 6 },
  'Quinoa (Dry)': { cal: 368, pro: 14.1, carb: 64.2, fat: 6.1, fib: 7.0, sug: 0.0, sod: 5 },
  'Almonds': { cal: 579, pro: 21.2, carb: 21.6, fat: 49.9, fib: 12.5, sug: 4.4, sod: 1 },
  'Peanut Butter': { cal: 588, pro: 25.1, carb: 20.0, fat: 50.4, fib: 6.0, sug: 9.2, sod: 429 },
  'Avocado': { cal: 160, pro: 2.0, carb: 8.5, fat: 14.7, fib: 6.7, sug: 0.7, sod: 7 },
  'Banana': { cal: 89, pro: 1.1, carb: 22.8, fat: 0.3, fib: 2.6, sug: 12.2, sod: 1 },
  'Apple': { cal: 52, pro: 0.3, carb: 13.8, fat: 0.2, fib: 2.4, sug: 10.4, sod: 1 },
  'Tomato': { cal: 18, pro: 0.9, carb: 3.9, fat: 0.2, fib: 1.2, sug: 2.6, sod: 5 },
  'Onion': { cal: 40, pro: 1.1, carb: 9.3, fat: 0.1, fib: 1.7, sug: 4.2, sod: 4 },
  'Garlic': { cal: 149, pro: 6.4, carb: 33.1, fat: 0.5, fib: 2.1, sug: 1.0, sod: 17 },
  'Spinach': { cal: 23, pro: 2.9, carb: 3.6, fat: 0.4, fib: 2.2, sug: 0.4, sod: 79 },
  'Broccoli': { cal: 34, pro: 2.8, carb: 6.6, fat: 0.4, fib: 2.6, sug: 1.7, sod: 33 },
  'Potato': { cal: 77, pro: 2.0, carb: 17.5, fat: 0.1, fib: 2.2, sug: 0.8, sod: 6 },
  'Sweet Potato': { cal: 86, pro: 1.6, carb: 20.1, fat: 0.1, fib: 3.0, sug: 4.2, sod: 55 },
  'Chickpeas (Cooked)': { cal: 164, pro: 8.9, carb: 27.4, fat: 2.6, fib: 7.6, sug: 4.8, sod: 7 },
  'Black Beans (Cooked)': { cal: 132, pro: 8.9, carb: 23.7, fat: 0.5, fib: 8.7, sug: 0.3, sod: 1 },
  'Dark Chocolate (70%)': { cal: 598, pro: 7.8, carb: 45.9, fat: 42.6, fib: 10.9, sug: 24.0, sod: 20 },
  'Table Salt': { cal: 0, pro: 0.0, carb: 0.0, fat: 0.0, fib: 0.0, sug: 0.0, sod: 38758 },
  'Soy Sauce': { cal: 53, pro: 8.1, carb: 4.9, fat: 0.6, fib: 0.8, sug: 0.4, sod: 5493 }
};

const UNIT_TO_GRAMS = {
  g: 1,
  kg: 1000,
  oz: 28.3495,
  lb: 453.592,
  cup: 240,
  tbsp: 15,
  tsp: 5,
  piece: 50
};

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function mount(container) {
  let recipeName = 'Homemade Protein Oat Pancakes';
  let servings = 4;
  let currencyCode = 'USD';
  let items = [
    { id: 1, name: 'Rolled Oats', amount: 150, unit: 'g', cost: 0.9, custom: null },
    { id: 2, name: 'Whole Milk', amount: 240, unit: 'g', cost: 0.6, custom: null },
    { id: 3, name: 'Eggs (Whole)', amount: 100, unit: 'g', cost: 0.8, custom: null },
    { id: 4, name: 'Banana', amount: 120, unit: 'g', cost: 0.4, custom: null },
    { id: 5, name: 'Honey', amount: 30, unit: 'g', cost: 0.5, custom: null }
  ];
  let nextId = 6;

  const styleCard = 'background:var(--card-bg,#fff);border:1px solid var(--border-color,#e5e7eb);border-radius:12px;padding:16px;';
  const styleInput = 'width:100%;padding:8px 10px;border:1px solid var(--border-color,#d1d5db);border-radius:8px;font-size:0.92rem;background:var(--input-bg,#fff);color:var(--text-color,#111827);box-sizing:border-box;';
  const styleBtn = 'padding:8px 14px;border:none;border-radius:8px;font-weight:600;cursor:pointer;font-size:0.9rem;';

  container.textContent = '';
  const root = document.createElement('div');
  root.style.cssText = 'display:grid;gap:16px;width:100%;min-width:0;font-family:inherit;';
  container.appendChild(root);

  // Header & Settings Card
  const headerCard = document.createElement('div');
  headerCard.style.cssText = styleCard;
  headerCard.innerHTML = `
    <div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));">
      <div>
        <label style="display:block;font-size:0.82rem;font-weight:600;margin-bottom:4px;">Recipe Name</label>
        <input id="rn-name" type="text" value="${esc(recipeName)}" style="${styleInput}" />
      </div>
      <div>
        <label style="display:block;font-size:0.82rem;font-weight:600;margin-bottom:4px;">Servings</label>
        <div style="display:flex;gap:6px;align-items:center;">
          <input id="rn-servings" type="number" min="1" max="100" value="${servings}" style="${styleInput}" />
          <button id="rn-half" type="button" style="${styleBtn}background:#f3f4f6;color:#111827;">0.5x</button>
          <button id="rn-double" type="button" style="${styleBtn}background:#f3f4f6;color:#111827;">2x</button>
        </div>
      </div>
      <div>
        <label style="display:block;font-size:0.82rem;font-weight:600;margin-bottom:4px;">Currency</label>
        <select id="rn-currency" style="${styleInput}">
          ${CURRENCIES.map(c => `<option value="${c.code}" ${c.code === currencyCode ? 'selected' : ''}>${c.code} (${c.symbol.trim()}) — ${c.name}</option>`).join('')}
        </select>
      </div>
    </div>
  `;
  root.appendChild(headerCard);

  // Add Ingredient Card
  const addCard = document.createElement('div');
  addCard.style.cssText = styleCard;
  addCard.innerHTML = `
    <h3 style="margin:0 0 10px 0;font-size:1rem;">Add Ingredient</h3>
    <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));align-items:end;">
      <div style="grid-column:span 2;">
        <label style="display:block;font-size:0.82rem;font-weight:600;margin-bottom:4px;">Ingredient (USDA Database)</label>
        <select id="rn-ing-select" style="${styleInput}">
          ${Object.keys(INGREDIENT_DB).sort().map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('')}
          <option value="__custom__">+ Custom Ingredient...</option>
        </select>
      </div>
      <div>
        <label style="display:block;font-size:0.82rem;font-weight:600;margin-bottom:4px;">Amount</label>
        <input id="rn-ing-amt" type="number" min="0.1" step="0.1" value="100" style="${styleInput}" />
      </div>
      <div>
        <label style="display:block;font-size:0.82rem;font-weight:600;margin-bottom:4px;">Unit</label>
        <select id="rn-ing-unit" style="${styleInput}">
          ${Object.keys(UNIT_TO_GRAMS).map(u => `<option value="${u}">${u}</option>`).join('')}
        </select>
      </div>
      <div>
        <label style="display:block;font-size:0.82rem;font-weight:600;margin-bottom:4px;">Cost (Total)</label>
        <input id="rn-ing-cost" type="number" min="0" step="0.01" value="0.50" style="${styleInput}" />
      </div>
      <div>
        <button id="rn-add-btn" type="button" style="${styleBtn}width:100%;background:#2563eb;color:#fff;">+ Add</button>
      </div>
    </div>
    <div id="rn-custom-box" style="display:none;margin-top:12px;padding-top:12px;border-top:1px dashed var(--border-color,#d1d5db);">
      <div style="display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));">
        <input id="rn-c-name" type="text" placeholder="Name" style="${styleInput}" />
        <input id="rn-c-cal" type="number" placeholder="kcal / 100g" style="${styleInput}" />
        <input id="rn-c-pro" type="number" placeholder="Protein g/100g" style="${styleInput}" />
        <input id="rn-c-carb" type="number" placeholder="Carbs g/100g" style="${styleInput}" />
        <input id="rn-c-fat" type="number" placeholder="Fat g/100g" style="${styleInput}" />
        <input id="rn-c-fib" type="number" placeholder="Fiber g/100g" style="${styleInput}" />
        <input id="rn-c-sug" type="number" placeholder="Sugar g/100g" style="${styleInput}" />
        <input id="rn-c-sod" type="number" placeholder="Sodium mg/100g" style="${styleInput}" />
      </div>
    </div>
  `;
  root.appendChild(addCard);

  // Main Grid: Ingredients Table + FDA Label
  const mainGrid = document.createElement('div');
  mainGrid.style.cssText = 'display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));align-items:start;';
  root.appendChild(mainGrid);

  const listCard = document.createElement('div');
  listCard.style.cssText = styleCard;
  listCard.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
      <h3 style="margin:0;font-size:1rem;">Ingredients & Cost</h3>
      <span id="rn-total-badge" style="font-size:0.85rem;font-weight:600;color:#2563eb;"></span>
    </div>
    <div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;font-size:0.88rem;">
        <thead>
          <tr style="border-bottom:1px solid var(--border-color,#e5e7eb);text-align:left;">
            <th style="padding:6px 4px;">Ingredient</th>
            <th style="padding:6px 4px;">Qty</th>
            <th style="padding:6px 4px;">kcal</th>
            <th style="padding:6px 4px;">Cost</th>
            <th style="padding:6px 4px;"></th>
          </tr>
        </thead>
        <tbody id="rn-tbody"></tbody>
      </table>
    </div>
    <div id="rn-summary-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-top:14px;"></div>
  `;
  mainGrid.appendChild(listCard);

  const labelCard = document.createElement('div');
  labelCard.style.cssText = styleCard + 'display:flex;flex-direction:column;align-items:center;gap:12px;';
  labelCard.innerHTML = `
    <h3 style="margin:0;font-size:1rem;align-self:flex-start;">FDA-Style Nutrition Facts</h3>
    <canvas id="rn-canvas" width="320" height="460" style="max-width:100%;border:1px solid #d1d5db;border-radius:6px;background:#fff;"></canvas>
    <div id="rn-progress-wrap" style="display:none;width:100%;">
      <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;">
        <span id="rn-progress-text">Preparing export...</span>
        <span id="rn-progress-pct">0%</span>
      </div>
      <div style="width:100%;height:8px;background:#e5e7eb;border-radius:999px;overflow:hidden;">
        <div id="rn-progress-bar" style="width:0%;height:100%;background:#10b981;transition:width 0.15s;"></div>
      </div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;width:100%;">
      <button id="rn-dl-png" type="button" style="${styleBtn}flex:1;background:#10b981;color:#fff;">Download Label PNG</button>
      <button id="rn-copy-txt" type="button" style="${styleBtn}flex:1;background:#374151;color:#fff;">Copy Summary</button>
    </div>
  `;
  mainGrid.appendChild(labelCard);

  // Elements
  const elName = headerCard.querySelector('#rn-name');
  const elServings = headerCard.querySelector('#rn-servings');
  const elCurrency = headerCard.querySelector('#rn-currency');
  const elIngSelect = addCard.querySelector('#rn-ing-select');
  const elCustomBox = addCard.querySelector('#rn-custom-box');
  const elTbody = listCard.querySelector('#rn-tbody');
  const elSummary = listCard.querySelector('#rn-summary-cards');
  const elTotalBadge = listCard.querySelector('#rn-total-badge');
  const elCanvas = labelCard.querySelector('#rn-canvas');
  const elProgWrap = labelCard.querySelector('#rn-progress-wrap');
  const elProgText = labelCard.querySelector('#rn-progress-text');
  const elProgPct = labelCard.querySelector('#rn-progress-pct');
  const elProgBar = labelCard.querySelector('#rn-progress-bar');

  function getSym() {
    const c = CURRENCIES.find(x => x.code === currencyCode);
    return c ? c.symbol : '$';
  }

  function computeTotals() {
    const totals = { cal: 0, pro: 0, carb: 0, fat: 0, fib: 0, sug: 0, sod: 0, cost: 0, grams: 0 };
    for (const it of items) {
      const g = it.amount * (UNIT_TO_GRAMS[it.unit] || 1);
      const nut = it.custom || INGREDIENT_DB[it.name] || { cal: 0, pro: 0, carb: 0, fat: 0, fib: 0, sug: 0, sod: 0 };
      const f = g / 100;
      totals.cal += nut.cal * f;
      totals.pro += nut.pro * f;
      totals.carb += nut.carb * f;
      totals.fat += nut.fat * f;
      totals.fib += nut.fib * f;
      totals.sug += nut.sug * f;
      totals.sod += nut.sod * f;
      totals.cost += Number(it.cost) || 0;
      totals.grams += g;
    }
    return totals;
  }

  function drawLabel(per) {
    const ctx = elCanvas.getContext('2d');
    const W = elCanvas.width;
    const H = elCanvas.height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, W - 16, H - 16);

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('Nutrition Facts', 18, 40);

    ctx.font = '13px sans-serif';
    ctx.fillText(`${servings} servings per recipe`, 18, 60);
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`Serving size: 1 portion (${Math.round(per.grams)}g)`, 18, 78);

    ctx.fillRect(18, 88, W - 36, 8);

    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Amount per serving', 18, 112);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Calories', 18, 140);
    ctx.font = 'bold 30px sans-serif';
    const calStr = String(Math.round(per.cal));
    ctx.fillText(calStr, W - 20 - ctx.measureText(calStr).width, 142);

    ctx.fillRect(18, 152, W - 36, 4);
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('% Daily Value*', W - 102, 170);

    const rows = [
      { label: 'Total Fat', val: `${per.fat.toFixed(1)}g`, dv: `${Math.round((per.fat / 78) * 100)}%`, bold: true },
      { label: 'Sodium', val: `${Math.round(per.sod)}mg`, dv: `${Math.round((per.sod / 2300) * 100)}%`, bold: true },
      { label: 'Total Carbohydrate', val: `${per.carb.toFixed(1)}g`, dv: `${Math.round((per.carb / 275) * 100)}%`, bold: true },
      { label: '  Dietary Fiber', val: `${per.fib.toFixed(1)}g`, dv: `${Math.round((per.fib / 28) * 100)}%`, bold: false },
      { label: '  Total Sugars', val: `${per.sug.toFixed(1)}g`, dv: '', bold: false },
      { label: 'Protein', val: `${per.pro.toFixed(1)}g`, dv: `${Math.round((per.pro / 50) * 100)}%`, bold: true }
    ];

    let y = 194;
    for (const r of rows) {
      ctx.fillStyle = '#d1d5db';
      ctx.fillRect(18, y - 16, W - 36, 1);
      ctx.fillStyle = '#111827';
      ctx.font = r.bold ? 'bold 14px sans-serif' : '14px sans-serif';
      ctx.fillText(`${r.label} ${r.val}`, 18, y);
      if (r.dv) {
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(r.dv, W - 20 - ctx.measureText(r.dv).width, y);
      }
      y += 32;
    }

    ctx.fillStyle = '#111827';
    ctx.fillRect(18, y - 12, W - 36, 6);
    ctx.font = '11px sans-serif';
    ctx.fillStyle = '#4b5563';
    ctx.fillText('* % Daily Value based on a 2,000 calorie diet.', 18, y + 10);
    ctx.fillText(`Recipe: ${recipeName.slice(0, 34)}`, 18, y + 28);
  }

  function render() {
    const totals = computeTotals();
    const s = Math.max(1, Number(servings) || 1);
    const per = {
      cal: totals.cal / s,
      pro: totals.pro / s,
      carb: totals.carb / s,
      fat: totals.fat / s,
      fib: totals.fib / s,
      sug: totals.sug / s,
      sod: totals.sod / s,
      cost: totals.cost / s,
      grams: totals.grams / s
    };

    const sym = getSym();
    elTotalBadge.textContent = `Total: ${sym}${totals.cost.toFixed(2)} | ${sym}${per.cost.toFixed(2)}/serving`;

    elTbody.textContent = '';
    for (const it of items) {
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--border-color,#f3f4f6)';
      const g = it.amount * (UNIT_TO_GRAMS[it.unit] || 1);
      const nut = it.custom || INGREDIENT_DB[it.name] || { cal: 0 };
      const kcal = Math.round((nut.cal * g) / 100);

      tr.innerHTML = `
        <td style="padding:6px 4px;font-weight:500;">${esc(it.name)}</td>
        <td style="padding:6px 4px;">${it.amount} ${esc(it.unit)}</td>
        <td style="padding:6px 4px;">${kcal}</td>
        <td style="padding:6px 4px;">${sym}${(Number(it.cost) || 0).toFixed(2)}</td>
        <td style="padding:6px 4px;text-align:right;"><button data-del="${it.id}" type="button" style="background:none;border:none;color:#ef4444;cursor:pointer;font-weight:700;">✕</button></td>
      `;
      elTbody.appendChild(tr);
    }

    elSummary.innerHTML = `
      <div style="padding:10px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Calories/Serving</div>
        <div style="font-size:1.1rem;font-weight:700;">${Math.round(per.cal)} kcal</div>
      </div>
      <div style="padding:10px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Protein</div>
        <div style="font-size:1.1rem;font-weight:700;">${per.pro.toFixed(1)}g</div>
      </div>
      <div style="padding:10px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Carbs</div>
        <div style="font-size:1.1rem;font-weight:700;">${per.carb.toFixed(1)}g</div>
      </div>
      <div style="padding:10px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Fat</div>
        <div style="font-size:1.1rem;font-weight:700;">${per.fat.toFixed(1)}g</div>
      </div>
    `;

    drawLabel(per);
  }

  // Events
  elName.addEventListener('input', () => { recipeName = elName.value || 'Untitled Recipe'; render(); });
  elServings.addEventListener('input', () => { servings = Math.max(1, Number(elServings.value) || 1); render(); });
  elCurrency.addEventListener('change', () => { currencyCode = elCurrency.value; render(); });

  headerCard.querySelector('#rn-half').addEventListener('click', () => {
    items = items.map(it => ({ ...it, amount: Number((it.amount * 0.5).toFixed(2)), cost: Number((it.cost * 0.5).toFixed(2)) }));
    servings = Math.max(1, Math.round(servings * 0.5));
    elServings.value = servings;
    render();
  });

  headerCard.querySelector('#rn-double').addEventListener('click', () => {
    items = items.map(it => ({ ...it, amount: Number((it.amount * 2).toFixed(2)), cost: Number((it.cost * 2).toFixed(2)) }));
    servings = servings * 2;
    elServings.value = servings;
    render();
  });

  elIngSelect.addEventListener('change', () => {
    elCustomBox.style.display = elIngSelect.value === '__custom__' ? 'block' : 'none';
  });

  addCard.querySelector('#rn-add-btn').addEventListener('click', () => {
    const sel = elIngSelect.value;
    const amt = Math.max(0.1, Number(addCard.querySelector('#rn-ing-amt').value) || 100);
    const unit = addCard.querySelector('#rn-ing-unit').value;
    const cost = Math.max(0, Number(addCard.querySelector('#rn-ing-cost').value) || 0);

    if (sel === '__custom__') {
      const cName = addCard.querySelector('#rn-c-name').value.trim() || 'Custom Ingredient';
      const custom = {
        cal: Number(addCard.querySelector('#rn-c-cal').value) || 0,
        pro: Number(addCard.querySelector('#rn-c-pro').value) || 0,
        carb: Number(addCard.querySelector('#rn-c-carb').value) || 0,
        fat: Number(addCard.querySelector('#rn-c-fat').value) || 0,
        fib: Number(addCard.querySelector('#rn-c-fib').value) || 0,
        sug: Number(addCard.querySelector('#rn-c-sug').value) || 0,
        sod: Number(addCard.querySelector('#rn-c-sod').value) || 0
      };
      items.push({ id: nextId++, name: cName, amount: amt, unit, cost, custom });
    } else {
      items.push({ id: nextId++, name: sel, amount: amt, unit, cost, custom: null });
    }
    render();
  });

  elTbody.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-del]');
    if (!btn) return;
    const id = Number(btn.getAttribute('data-del'));
    items = items.filter(x => x.id !== id);
    render();
  });

  labelCard.querySelector('#rn-dl-png').addEventListener('click', () => {
    elProgWrap.style.display = 'block';
    let pct = 0;
    elProgText.textContent = 'Rendering FDA Nutrition Label...';
    const timer = setInterval(() => {
      pct += 25;
      elProgPct.textContent = `${pct}%`;
      elProgBar.style.width = `${pct}%`;
      if (pct >= 100) {
        clearInterval(timer);
        elProgText.textContent = 'Download ready!';
        const link = document.createElement('a');
        link.download = `${recipeName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-nutrition-label.png`;
        link.href = elCanvas.toDataURL('image/png');
        link.click();
      }
    }, 60);
  });

  labelCard.querySelector('#rn-copy-txt').addEventListener('click', async () => {
    const totals = computeTotals();
    const s = Math.max(1, Number(servings) || 1);
    const sym = getSym();
    const txt = `${recipeName} (${s} servings)\nPer Serving: ${Math.round(totals.cal / s)} kcal | Protein: ${(totals.pro / s).toFixed(1)}g | Carbs: ${(totals.carb / s).toFixed(1)}g | Fat: ${(totals.fat / s).toFixed(1)}g | Cost: ${sym}${(totals.cost / s).toFixed(2)}`;
    try {
      await navigator.clipboard.writeText(txt);
      const btn = labelCard.querySelector('#rn-copy-txt');
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = 'Copy Summary'; }, 1500);
    } catch (_) {}
  });

  render();
}
