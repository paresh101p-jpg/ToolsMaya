// Tools Maya — Christmas Dinner Party Planner
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const inputStyle = 'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';
const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnStyle = 'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#e11d48);background:var(--accent,#e11d48);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnOutline = 'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';

export function mount(container) {
  container.textContent = '';

  const root = document.createElement('div');

  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  intro.innerHTML =
    '<div style="font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;">Christmas Dinner Party Planner</div>' +
    '<div style="font-size:0.85rem;color:var(--muted);line-height:1.6;">Plan your Christmas dinner party. Enter guest count, dishes, and budget to calculate food quantities per person, total cost, and a shopping checklist. 100% client-side — no sign-up, no server.</div>';
  root.appendChild(intro);

  // Guest count
  const guestSection = document.createElement('div');
  guestSection.style.cssText = cardStyle;
  const gLabel = document.createElement('div');
  gLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  gLabel.textContent = 'Number of Guests';
  guestSection.appendChild(gLabel);
  const guestInp = document.createElement('input');
  guestInp.type = 'number';
  guestInp.placeholder = 'e.g. 12';
  guestInp.style.cssText = inputStyle;
  guestInp.value = '12';
  guestSection.appendChild(guestInp);
  root.appendChild(guestSection);

  // Total budget
  const budgetSection = document.createElement('div');
  budgetSection.style.cssText = cardStyle;
  const bLabel = document.createElement('div');
  bLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  bLabel.textContent = 'Total Dinner Budget (₹) (optional)';
  budgetSection.appendChild(bLabel);
  const budgetInp = document.createElement('input');
  budgetInp.type = 'number';
  budgetInp.placeholder = 'e.g. 5000';
  budgetInp.style.cssText = inputStyle;
  budgetSection.appendChild(budgetInp);
  root.appendChild(budgetSection);

  // Calculate button
  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.textContent = 'Plan Dinner';
  calcBtn.style.cssText = btnStyle + 'margin-top:10px;width:100%;';
  root.appendChild(calcBtn);

  // Progress indicator
  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'margin-top:10px;';
  const progressBar = document.createElement('div');
  progressBar.style.cssText = 'width:100%;height:8px;background:var(--border-outer);border-radius:4px;overflow:hidden;';
  const progressFill = document.createElement('div');
  progressFill.style.cssText = 'width:0%;height:100%;background:var(--accent,#e11d48);transition:width 0.3s ease;';
  progressBar.appendChild(progressFill);
  const progressText = document.createElement('div');
  progressText.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:4px;text-align:right;';
  progressText.textContent = 'Ready';
  progressWrap.appendChild(progressBar);
  progressWrap.appendChild(progressText);
  root.appendChild(progressWrap);

  // Results
  const results = document.createElement('div');
  results.style.cssText = cardStyle;
  root.appendChild(results);

  container.appendChild(root);

  function setProgress(pct, text) {
    progressFill.style.width = pct + '%';
    progressText.textContent = text;
  }

  function escHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function renderResults() {
    setProgress(30, 'Planning dinner...');
    results.textContent = '';

    const guests = parseInt(guestInp.value, 10) || 0;
    const totalBudget = parseFloat(budgetInp.value) || 0;

    if (guests <= 0) {
      const err = document.createElement('div');
      err.style.cssText = 'color:#ef4444;font-size:0.9rem;padding:12px;';
      err.textContent = 'Please enter a valid number of guests.';
      results.appendChild(err);
      setProgress(100, 'Invalid input');
      return;
    }

    setProgress(70, 'Rendering plan...');

    const h = document.createElement('div');
    h.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:12px;';
    h.textContent = 'Dinner Plan Summary';
    results.appendChild(h);

    const statRow = document.createElement('div');
    statRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;';
    const perGuestBudget = totalBudget > 0 ? (totalBudget / guests).toFixed(0) : '—';
    const stats = [
      { label: 'Guests', value: guests },
      { label: 'Total Budget', value: totalBudget > 0 ? '₹' + totalBudget.toFixed(0) : 'Not set' },
      { label: 'Budget Per Guest', value: totalBudget > 0 ? '₹' + perGuestBudget : '—' },
      { label: 'Suggested Dishes', value: '4-6' }
    ];
    stats.forEach((s) => {
      const card = document.createElement('div');
      card.style.cssText = 'flex:1;min-width:110px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;text-align:center;';
      const val = document.createElement('div');
      val.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--accent,#e11d48);';
      val.textContent = s.value;
      const lab = document.createElement('div');
      lab.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:4px;';
      lab.textContent = s.label;
      card.appendChild(val);
      card.appendChild(lab);
      statRow.appendChild(card);
    });
    results.appendChild(statRow);

    // Suggested quantities per dish
    const qtySection = document.createElement('div');
    qtySection.style.cssText = cardStyle;
    const qtyLabel = document.createElement('div');
    qtyLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
    qtyLabel.textContent = 'Suggested Food Quantities';
    qtySection.appendChild(qtyLabel);

    const quantities = [
      { item: 'Main course (per person)', amount: '300-400 g' },
      { item: 'Side dishes (per person)', amount: '150-200 g' },
      { item: 'Dessert (per person)', amount: '100-150 g' },
      { item: 'Beverages (per person)', amount: '250-300 ml' },
      { item: 'Bread/Rolls (per person)', amount: '2-3 pcs' }
    ];
    quantities.forEach((q) => {
      const row = document.createElement('div');
      row.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:10px;';
      const name = document.createElement('div');
      name.style.cssText = 'font-size:0.88rem;color:var(--text);';
      name.textContent = q.item + ' × ' + guests;
      const amt = document.createElement('div');
      amt.style.cssText = 'font-size:0.88rem;font-weight:700;color:var(--accent,#e11d48);';
      amt.textContent = q.amount;
      row.appendChild(name);
      row.appendChild(amt);
      qtySection.appendChild(row);
    });
    results.appendChild(qtySection);

    // Dish planner
    const dishSection = document.createElement('div');
    dishSection.style.cssText = cardStyle;
    const dishLabel = document.createElement('div');
    dishLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
    dishLabel.textContent = 'Dish & Cost Planner';
    dishSection.appendChild(dishLabel);

    const dishHint = document.createElement('div');
    dishHint.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-bottom:8px;';
    dishHint.textContent = 'Add dishes with estimated cost to track total dinner spend.';
    dishSection.appendChild(dishHint);

    const dishInp = document.createElement('input');
    dishInp.placeholder = 'Dish name (e.g. Roast Turkey)';
    dishInp.style.cssText = inputStyle + 'margin-right:8px;flex:1;';
    const dishCostInp = document.createElement('input');
    dishCostInp.type = 'number';
    dishCostInp.placeholder = '₹ cost';
    dishCostInp.style.cssText = inputStyle + 'width:120px;';
    const addDishBtn = document.createElement('button');
    addDishBtn.type = 'button';
    addDishBtn.textContent = 'Add Dish';
    addDishBtn.style.cssText = btnOutline;

    const dishBar = document.createElement('div');
    dishBar.style.cssText = 'display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap;';
    dishBar.appendChild(dishInp);
    dishBar.appendChild(dishCostInp);
    dishBar.appendChild(addDishBtn);
    dishSection.appendChild(dishBar);

    const dishList = document.createElement('div');
    dishList.style.cssText = 'display:flex;flex-direction:column;gap:6px;';
    dishSection.appendChild(dishList);

    const dishTotal = document.createElement('div');
    dishTotal.style.cssText = 'margin-top:10px;font-size:0.9rem;color:var(--muted);';
    dishTotal.textContent = 'Total dish cost: ₹0 | Per guest: ₹0';
    dishSection.appendChild(dishTotal);

    results.appendChild(dishSection);

    let dishes = [];
    let dishSpent = 0;

    function updateDishTracker() {
      dishList.textContent = '';
      dishSpent = 0;
      dishes.forEach((d, idx) => {
        dishSpent += d.cost;
        const row = document.createElement('div');
        row.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:10px;';
        const name = document.createElement('div');
        name.style.cssText = 'font-size:0.88rem;color:var(--text);';
        name.textContent = escHtml(d.name);
        const cost = document.createElement('div');
        cost.style.cssText = 'font-size:0.88rem;font-weight:700;color:var(--accent,#e11d48);';
        cost.textContent = '₹' + d.cost.toFixed(0);
        const del = document.createElement('button');
        del.type = 'button';
        del.textContent = '✕';
        del.style.cssText = 'background:transparent;border:none;color:#ef4444;cursor:pointer;font-size:0.9rem;';
        del.addEventListener('click', () => {
          dishes.splice(idx, 1);
          updateDishTracker();
        });
        row.appendChild(name);
        row.appendChild(cost);
        row.appendChild(del);
        dishList.appendChild(row);
      });
      const perGuest = guests > 0 ? (dishSpent / guests).toFixed(0) : '0';
      dishTotal.textContent = 'Total dish cost: ₹' + dishSpent.toFixed(0) + ' | Per guest: ₹' + perGuest;
      if (totalBudget > 0 && dishSpent > totalBudget) {
        dishTotal.style.color = '#ef4444';
        dishTotal.textContent += ' (OVER BUDGET by ₹' + (dishSpent - totalBudget).toFixed(0) + ')';
      }
    }

    addDishBtn.addEventListener('click', () => {
      const name = dishInp.value.trim();
      const cost = parseFloat(dishCostInp.value) || 0;
      if (!name || cost <= 0) return;
      dishes.push({ name, cost });
      dishInp.value = '';
      dishCostInp.value = '';
      updateDishTracker();
    });

    // Shopping checklist
    const shopSection = document.createElement('div');
    shopSection.style.cssText = cardStyle;
    const shopLabel = document.createElement('div');
    shopLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
    shopLabel.textContent = 'Shopping Checklist';
    shopSection.appendChild(shopLabel);

    const checklist = [
      'Groceries & produce',
      'Meat & protein',
      'Dairy & eggs',
      'Bakery & bread',
      'Beverages & drinks',
      'Desserts & sweets',
      'Decorations & tableware',
      'Gifts & party favors'
    ];
    checklist.forEach((item) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:0.88rem;color:var(--text);padding:6px 0;border-bottom:1px solid var(--border-outer);';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.style.cssText = 'accent-color:var(--accent,#e11d48);';
      const label = document.createElement('span');
      label.textContent = item;
      row.appendChild(cb);
      row.appendChild(label);
      shopSection.appendChild(row);
    });
    results.appendChild(shopSection);

    // Actions
    const actions = document.createElement('div');
    actions.style.cssText = 'margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.textContent = 'Copy Summary';
    copyBtn.style.cssText = btnOutline;
    copyBtn.addEventListener('click', () => {
      const lines = [
        'Christmas Dinner Party Plan',
        'Guests: ' + guests,
        'Total Budget: ₹' + (totalBudget > 0 ? totalBudget.toFixed(0) : 'Not set'),
        'Budget Per Guest: ₹' + (totalBudget > 0 ? perGuestBudget : '—'),
        '',
        'Suggested Quantities:',
        ...quantities.map((q) => '- ' + q.item + ' × ' + guests + ': ' + q.amount),
        '',
        'Dishes:',
        ...dishes.map((d) => '- ' + d.name + ': ₹' + d.cost.toFixed(0)),
        'Total Dish Cost: ₹' + dishSpent.toFixed(0),
        'Per Guest: ₹' + (guests > 0 ? (dishSpent / guests).toFixed(0) : '0'),
        '',
        'Shopping Checklist:',
        ...checklist.map((c) => '- [ ] ' + c)
      ].filter(Boolean);
      navigator.clipboard.writeText(lines.join('\n')).then(() => {
        const old = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = old; }, 1500);
      });
    });
    actions.appendChild(copyBtn);

    const downloadBtn = document.createElement('button');
    downloadBtn.type = 'button';
    downloadBtn.textContent = 'Download .txt';
    downloadBtn.style.cssText = btnOutline;
    downloadBtn.addEventListener('click', () => {
      const lines = [
        'Christmas Dinner Party Plan',
        'Guests: ' + guests,
        'Total Budget: ₹' + (totalBudget > 0 ? totalBudget.toFixed(0) : 'Not set'),
        'Budget Per Guest: ₹' + (totalBudget > 0 ? perGuestBudget : '—'),
        '',
        'Suggested Quantities:',
        ...quantities.map((q) => '- ' + q.item + ' × ' + guests + ': ' + q.amount),
        '',
        'Dishes:',
        ...dishes.map((d) => '- ' + d.name + ': ₹' + d.cost.toFixed(0)),
        'Total Dish Cost: ₹' + dishSpent.toFixed(0),
        'Per Guest: ₹' + (guests > 0 ? (dishSpent / guests).toFixed(0) : '0'),
        '',
        'Shopping Checklist:',
        ...checklist.map((c) => '- [ ] ' + c)
      ].filter(Boolean);
      const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'christmas-dinner-plan.txt';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
    actions.appendChild(downloadBtn);

    results.appendChild(actions);

    setProgress(100, 'Complete');
  }

  calcBtn.addEventListener('click', renderResults);
  renderResults();
}