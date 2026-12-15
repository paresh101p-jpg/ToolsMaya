// Tools Maya — New Year Party Budget Planner
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnStyle = 'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#d946ef);background:var(--accent,#d946ef);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnOutline = 'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const inputStyle = 'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';

export function mount(container) {
  container.textContent = '';
  const root = document.createElement('div');

  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  intro.innerHTML =
    '<div style="font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;">New Year Party Budget Planner</div>' +
    '<div style="font-size:0.85rem;color:var(--muted);line-height:1.6;">Plan your New Year party budget. Enter guest count, venue, food, drinks, and entertainment costs. Get per-guest cost, total budget, and cost-saving suggestions. 100% client-side — no sign-up, no server.</div>';
  root.appendChild(intro);

  const guestSection = document.createElement('div');
  guestSection.style.cssText = cardStyle;
  const gLabel = document.createElement('div');
  gLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  gLabel.textContent = 'Number of Guests';
  guestSection.appendChild(gLabel);
  const guestInp = document.createElement('input');
  guestInp.type = 'number';
  guestInp.placeholder = 'e.g. 50';
  guestInp.value = '50';
  guestInp.style.cssText = inputStyle;
  guestSection.appendChild(guestInp);
  root.appendChild(guestSection);

  const budgetSection = document.createElement('div');
  budgetSection.style.cssText = cardStyle;
  const bLabel = document.createElement('div');
  bLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  bLabel.textContent = 'Total Party Budget (₹) (optional)';
  budgetSection.appendChild(bLabel);
  const budgetInp = document.createElement('input');
  budgetInp.type = 'number';
  budgetInp.placeholder = 'e.g. 50000';
  budgetInp.style.cssText = inputStyle;
  budgetSection.appendChild(budgetInp);
  root.appendChild(budgetSection);

  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.textContent = 'Plan Party Budget';
  calcBtn.style.cssText = btnStyle + 'margin-top:10px;width:100%;';
  root.appendChild(calcBtn);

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

  const ITEM_DEFAULTS = [
    { name: 'Venue & Decoration', cost: 15000 },
    { name: 'Food & Catering', cost: 20000 },
    { name: 'Drinks & Beverages', cost: 10000 },
    { name: 'Entertainment (DJ/Music)', cost: 8000 },
    { name: 'Party Favors & Gifts', cost: 5000 },
    { name: 'Miscellaneous', cost: 3000 }
  ];

  calcBtn.addEventListener('click', () => {
    setProgress(30, 'Planning...');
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
    h.textContent = 'Party Budget Breakdown';
    results.appendChild(h);

    const statRow = document.createElement('div');
    statRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;';
    const stats = [
      { label: 'Guests', value: guests },
      { label: 'Total Budget', value: totalBudget > 0 ? '₹' + totalBudget.toFixed(0) : 'Not set' },
      { label: 'Per Guest (est.)', value: '₹—' },
      { label: 'Suggested', value: '₹1000/guest' }
    ];
    const statCards = [];
    stats.forEach((s) => {
      const card = document.createElement('div');
      card.style.cssText = 'flex:1;min-width:110px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;text-align:center;';
      const val = document.createElement('div');
      val.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--accent,#d946ef);';
      val.textContent = s.value;
      const lab = document.createElement('div');
      lab.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:4px;';
      lab.textContent = s.label;
      card.appendChild(val);
      card.appendChild(lab);
      statRow.appendChild(card);
      statCards.push(val);
    });
    results.appendChild(statRow);

    let itemTotal = 0;
    ITEM_DEFAULTS.forEach((item) => {
      const row = document.createElement('div');
      row.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:10px;';
      const name = document.createElement('div');
      name.style.cssText = 'font-size:0.88rem;color:var(--text);flex:1;';
      name.textContent = item.name;
      const costInp = document.createElement('input');
      costInp.type = 'number';
      costInp.value = item.cost;
      costInp.style.cssText = inputStyle + 'width:120px;';
      costInp.addEventListener('input', () => {
        itemTotal = ITEM_DEFAULTS.reduce((sum, it) => {
          const el = row.querySelector('input');
          return sum + (parseFloat(el.value) || 0);
        }, 0);
        statCards[2].textContent = guests > 0 ? '₹' + Math.round(itemTotal / guests) : '₹—';
        if (totalBudget > 0) {
          const over = itemTotal > totalBudget;
          statCards[1].textContent = '₹' + itemTotal.toFixed(0);
          statCards[1].style.color = over ? '#ef4444' : 'var(--accent,#d946ef)';
        }
      });
      itemTotal += item.cost;
      row.appendChild(name);
      row.appendChild(costInp);
      results.appendChild(row);
    });

    statCards[2].textContent = guests > 0 ? '₹' + Math.round(itemTotal / guests) : '₹—';
    statCards[1].textContent = '₹' + itemTotal.toFixed(0);

    const perGuestNote = document.createElement('div');
    perGuestNote.style.cssText = 'margin-top:12px;font-size:0.88rem;color:var(--muted);';
    perGuestNote.textContent = 'Estimated per-guest cost: ₹' + Math.round(itemTotal / guests);
    if (totalBudget > 0 && itemTotal > totalBudget) {
      perGuestNote.style.color = '#ef4444';
      perGuestNote.textContent += ' — OVER BUDGET by ₹' + Math.round(itemTotal - totalBudget);
    } else if (totalBudget > 0) {
      perGuestNote.style.color = '#166534';
      perGuestNote.textContent += ' — Within budget (remaining: ₹' + Math.round(totalBudget - itemTotal) + ')';
    }
    results.appendChild(perGuestNote);

    const tipsSection = document.createElement('div');
    tipsSection.style.cssText = cardStyle;
    const tipsLabel = document.createElement('div');
    tipsLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
    tipsLabel.textContent = 'Cost-Saving Tips';
    tipsSection.appendChild(tipsLabel);
    const tips = [
      'Host at home or community hall instead of expensive venues.',
      'Potluck-style food to reduce catering costs.',
      'DIY decorations and digital invitations.',
      'Limit alcohol or offer a signature drink instead of full bar.'
    ];
    tips.forEach((tip) => {
      const row = document.createElement('div');
      row.style.cssText = 'font-size:0.88rem;color:var(--muted);padding:6px 0;border-bottom:1px solid var(--border-outer);';
      row.textContent = '• ' + tip;
      tipsSection.appendChild(row);
    });
    results.appendChild(tipsSection);

    const actions = document.createElement('div');
    actions.style.cssText = 'margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;';
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.textContent = 'Copy Summary';
    copyBtn.style.cssText = btnOutline;
    copyBtn.addEventListener('click', () => {
      const lines = ['New Year Party Budget', 'Guests: ' + guests, 'Total Budget: ₹' + (totalBudget > 0 ? totalBudget.toFixed(0) : 'Not set'), 'Estimated Total: ₹' + itemTotal.toFixed(0), 'Per Guest: ₹' + Math.round(itemTotal / guests), '', 'Items:', ...ITEM_DEFAULTS.map((it) => '- ' + it.name + ': ₹' + it.cost.toFixed(0))];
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
      const lines = ['New Year Party Budget', 'Guests: ' + guests, 'Estimated Total: ₹' + itemTotal.toFixed(0), 'Per Guest: ₹' + Math.round(itemTotal / guests)];
      const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'new-year-party-budget.txt';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
    actions.appendChild(downloadBtn);
    results.appendChild(actions);

    setProgress(100, 'Complete');
  });

  calcBtn.click();
}