// Tools Maya — Christmas Gift Budget Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const inputStyle = 'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';
const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnStyle = 'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#d946ef);background:var(--accent,#d946ef);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnOutline = 'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';

export function mount(container) {
  container.textContent = '';

  const root = document.createElement('div');

  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  intro.innerHTML =
    '<div style="font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;">Christmas Gift Budget Calculator</div>' +
    '<div style="font-size:0.85rem;color:var(--muted);line-height:1.6;">Plan your Christmas gift budget. Enter total budget, number of recipients, and per-person limits. Get per-person allocation, remaining balance, and over-budget warnings. 100% client-side — no sign-up, no server.</div>';
  root.appendChild(intro);

  // Total budget
  const budgetSection = document.createElement('div');
  budgetSection.style.cssText = cardStyle;
  const bLabel = document.createElement('div');
  bLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  bLabel.textContent = 'Total Gift Budget (₹)';
  budgetSection.appendChild(bLabel);
  const budgetInp = document.createElement('input');
  budgetInp.type = 'number';
  budgetInp.placeholder = 'e.g. 10000';
  budgetInp.style.cssText = inputStyle;
  budgetInp.value = '10000';
  budgetSection.appendChild(budgetInp);
  root.appendChild(budgetSection);

  // Number of people
  const peopleSection = document.createElement('div');
  peopleSection.style.cssText = cardStyle;
  const pLabel = document.createElement('div');
  pLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  pLabel.textContent = 'Number of Recipients';
  peopleSection.appendChild(pLabel);
  const peopleInp = document.createElement('input');
  peopleInp.type = 'number';
  peopleInp.placeholder = 'e.g. 10';
  peopleInp.style.cssText = inputStyle;
  peopleInp.value = '10';
  peopleSection.appendChild(peopleInp);
  root.appendChild(peopleSection);

  // Per-person limit
  const limitSection = document.createElement('div');
  limitSection.style.cssText = cardStyle;
  const lLabel = document.createElement('div');
  lLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  lLabel.textContent = 'Max Spend Per Person (₹) (optional)';
  limitSection.appendChild(lLabel);
  const limitInp = document.createElement('input');
  limitInp.type = 'number';
  limitInp.placeholder = 'e.g. 800';
  limitInp.style.cssText = inputStyle;
  limitSection.appendChild(limitInp);
  root.appendChild(limitSection);

  // Calculate button
  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.textContent = 'Calculate Budget';
  calcBtn.style.cssText = btnStyle + 'margin-top:10px;width:100%;';
  root.appendChild(calcBtn);

  // Progress indicator
  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'margin-top:10px;';
  const progressBar = document.createElement('div');
  progressBar.style.cssText = 'width:100%;height:8px;background:var(--border-outer);border-radius:4px;overflow:hidden;';
  const progressFill = document.createElement('div');
  progressFill.style.cssText = 'width:0%;height:100%;background:var(--accent,#d946ef);transition:width 0.3s ease;';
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
    setProgress(30, 'Calculating...');
    results.textContent = '';

    const totalBudget = parseFloat(budgetInp.value) || 0;
    const recipients = parseInt(peopleInp.value, 10) || 0;
    const perPersonLimit = parseFloat(limitInp.value) || 0;

    if (totalBudget <= 0 || recipients <= 0) {
      const err = document.createElement('div');
      err.style.cssText = 'color:#ef4444;font-size:0.9rem;padding:12px;';
      err.textContent = 'Please enter valid budget and number of recipients.';
      results.appendChild(err);
      setProgress(100, 'Invalid input');
      return;
    }

    setProgress(70, 'Rendering results...');

    const perPersonAvg = totalBudget / recipients;
    const overBudget = perPersonLimit > 0 && perPersonAvg > perPersonLimit;

    const h = document.createElement('div');
    h.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:12px;';
    h.textContent = 'Budget Breakdown';
    results.appendChild(h);

    const statRow = document.createElement('div');
    statRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;';
    const stats = [
      { label: 'Total Budget', value: '₹' + totalBudget.toFixed(0) },
      { label: 'Recipients', value: recipients },
      { label: 'Per-Person Average', value: '₹' + perPersonAvg.toFixed(0) },
      { label: 'Status', value: overBudget ? 'OVER BUDGET' : 'WITHIN BUDGET' }
    ];
    stats.forEach((s) => {
      const card = document.createElement('div');
      card.style.cssText = 'flex:1;min-width:110px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;text-align:center;';
      const val = document.createElement('div');
      val.style.cssText = 'font-size:1.1rem;font-weight:700;color:' + (s.value === 'OVER BUDGET' ? '#ef4444' : 'var(--accent,#d946ef)') + ';';
      val.textContent = s.value;
      const lab = document.createElement('div');
      lab.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:4px;';
      lab.textContent = s.label;
      card.appendChild(val);
      card.appendChild(lab);
      statRow.appendChild(card);
    });
    results.appendChild(statRow);

    if (overBudget) {
      const warn = document.createElement('div');
      warn.style.cssText = 'background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:8px;padding:10px;font-size:0.88rem;margin-bottom:12px;';
      warn.textContent = '⚠ Over budget: Per-person average (₹' + perPersonAvg.toFixed(0) + ') exceeds your limit (₹' + perPersonLimit.toFixed(0) + '). Reduce recipients or increase budget.';
      results.appendChild(warn);
    } else if (perPersonLimit > 0) {
      const ok = document.createElement('div');
      ok.style.cssText = 'background:#f0fdf4;border:1px solid #bbf7d0;color:#166534;border-radius:8px;padding:10px;font-size:0.88rem;margin-bottom:12px;';
      ok.textContent = '✓ Within budget: ₹' + perPersonAvg.toFixed(0) + ' per person is within your ₹' + perPersonLimit.toFixed(0) + ' limit.';
      results.appendChild(ok);
    }

    // Item tracker
    const itemSection = document.createElement('div');
    itemSection.style.cssText = cardStyle;
    const itemLabel = document.createElement('div');
    itemLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
    itemLabel.textContent = 'Gift Item Tracker';
    itemSection.appendChild(itemLabel);

    const itemHint = document.createElement('div');
    itemHint.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-bottom:8px;';
    itemHint.textContent = 'Add gifts as you buy them to track running spend.';
    itemSection.appendChild(itemHint);

    const itemInp = document.createElement('input');
    itemInp.placeholder = 'Gift name (e.g. Toy for Aarav)';
    itemInp.style.cssText = inputStyle + 'margin-right:8px;flex:1;';
    const costInp = document.createElement('input');
    costInp.type = 'number';
    costInp.placeholder = '₹ cost';
    costInp.style.cssText = inputStyle + 'width:120px;';
    const addItemBtn = document.createElement('button');
    addItemBtn.type = 'button';
    addItemBtn.textContent = 'Add';
    addItemBtn.style.cssText = btnOutline;

    const itemBar = document.createElement('div');
    itemBar.style.cssText = 'display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap;';
    itemBar.appendChild(itemInp);
    itemBar.appendChild(costInp);
    itemBar.appendChild(addItemBtn);
    itemSection.appendChild(itemBar);

    const itemList = document.createElement('div');
    itemList.style.cssText = 'display:flex;flex-direction:column;gap:6px;';
    itemSection.appendChild(itemList);

    const totalSpent = document.createElement('div');
    totalSpent.style.cssText = 'margin-top:10px;font-size:0.9rem;color:var(--muted);';
    totalSpent.textContent = 'Total spent: ₹0 | Remaining: ₹' + totalBudget.toFixed(0);
    itemSection.appendChild(totalSpent);

    results.appendChild(itemSection);

    let items = [];
    let spent = 0;

    function updateItemTracker() {
      itemList.textContent = '';
      spent = 0;
      items.forEach((it, idx) => {
        spent += it.cost;
        const row = document.createElement('div');
        row.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:10px;';
        const name = document.createElement('div');
        name.style.cssText = 'font-size:0.88rem;color:var(--text);';
        name.textContent = escHtml(it.name);
        const cost = document.createElement('div');
        cost.style.cssText = 'font-size:0.88rem;font-weight:700;color:var(--accent,#d946ef);';
        cost.textContent = '₹' + it.cost.toFixed(0);
        const del = document.createElement('button');
        del.type = 'button';
        del.textContent = '✕';
        del.style.cssText = 'background:transparent;border:none;color:#ef4444;cursor:pointer;font-size:0.9rem;';
        del.addEventListener('click', () => {
          items.splice(idx, 1);
          updateItemTracker();
        });
        row.appendChild(name);
        row.appendChild(cost);
        row.appendChild(del);
        itemList.appendChild(row);
      });
      const remaining2 = Math.max(0, totalBudget - spent);
      totalSpent.textContent = 'Total spent: ₹' + spent.toFixed(0) + ' | Remaining: ₹' + remaining2.toFixed(0);
      if (spent > totalBudget) {
        totalSpent.style.color = '#ef4444';
        totalSpent.textContent += ' (OVER BUDGET by ₹' + (spent - totalBudget).toFixed(0) + ')';
      }
    }

    addItemBtn.addEventListener('click', () => {
      const name = itemInp.value.trim();
      const cost = parseFloat(costInp.value) || 0;
      if (!name || cost <= 0) return;
      items.push({ name, cost });
      itemInp.value = '';
      costInp.value = '';
      updateItemTracker();
    });

    // Actions
    const actions = document.createElement('div');
    actions.style.cssText = 'margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.textContent = 'Copy Summary';
    copyBtn.style.cssText = btnOutline;
    copyBtn.addEventListener('click', () => {
      const lines = [
        'Christmas Gift Budget Summary',
        'Total Budget: ₹' + totalBudget.toFixed(0),
        'Recipients: ' + recipients,
        'Per-Person Average: ₹' + perPersonAvg.toFixed(0),
        perPersonLimit > 0 ? 'Per-Person Limit: ₹' + perPersonLimit.toFixed(0) : '',
        'Status: ' + (overBudget ? 'OVER BUDGET' : 'WITHIN BUDGET'),
        '',
        'Gift Items:',
        ...items.map((it) => '- ' + it.name + ': ₹' + it.cost.toFixed(0)),
        'Total Spent: ₹' + spent.toFixed(0),
        'Remaining: ₹' + Math.max(0, totalBudget - spent).toFixed(0)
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
        'Christmas Gift Budget Summary',
        'Total Budget: ₹' + totalBudget.toFixed(0),
        'Recipients: ' + recipients,
        'Per-Person Average: ₹' + perPersonAvg.toFixed(0),
        perPersonLimit > 0 ? 'Per-Person Limit: ₹' + perPersonLimit.toFixed(0) : '',
        'Status: ' + (overBudget ? 'OVER BUDGET' : 'WITHIN BUDGET'),
        '',
        'Gift Items:',
        ...items.map((it) => '- ' + it.name + ': ₹' + it.cost.toFixed(0)),
        'Total Spent: ₹' + spent.toFixed(0),
        'Remaining: ₹' + Math.max(0, totalBudget - spent).toFixed(0)
      ].filter(Boolean);
      const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'christmas-gift-budget.txt';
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