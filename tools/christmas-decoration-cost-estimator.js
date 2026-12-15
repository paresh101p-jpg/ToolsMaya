// Tools Maya — Christmas Decoration Cost Estimator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnStyle = 'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#e11d48);background:var(--accent,#e11d48);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnOutline = 'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const inputStyle = 'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';

const TREE_SIZES = [
  { label: 'Small (3-4 ft)', multiplier: 0.6 },
  { label: 'Medium (5-6 ft)', multiplier: 1.0 },
  { label: 'Large (7-8 ft)', multiplier: 1.5 },
  { label: 'Extra Large (9+ ft)', multiplier: 2.2 }
];

const DECOR_ITEMS = [
  { name: 'Christmas Lights', defaultCost: 400 },
  { name: 'Ornaments/Baubles', defaultCost: 300 },
  { name: 'Tree Topper', defaultCost: 250 },
  { name: 'Ribbon & Bows', defaultCost: 200 },
  { name: 'Tree Skirt', defaultCost: 350 },
  { name: 'Wreath', defaultCost: 300 },
  { name: 'Stockings', defaultCost: 400 },
  { name: 'Candles', defaultCost: 250 }
];

export function mount(container) {
  container.textContent = '';
  const root = document.createElement('div');

  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  intro.innerHTML =
    '<div style="font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;">Christmas Decoration Cost Estimator</div>' +
    '<div style="font-size:0.85rem;color:var(--muted);line-height:1.6;">Estimate Christmas decoration costs. Enter tree size, lights, ornaments, and other decor items to get total cost, per-item breakdown, and budget recommendations. 100% client-side — no sign-up, no server.</div>';
  root.appendChild(intro);

  // Tree size
  const treeSection = document.createElement('div');
  treeSection.style.cssText = cardStyle;
  const tLabel = document.createElement('div');
  tLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  tLabel.textContent = 'Christmas Tree Size';
  treeSection.appendChild(tLabel);
  const treeSelect = document.createElement('select');
  treeSelect.style.cssText = inputStyle;
  TREE_SIZES.forEach((s) => {
    const o = document.createElement('option');
    o.value = s.multiplier;
    o.textContent = s.label;
    treeSelect.appendChild(o);
  });
  treeSection.appendChild(treeSelect);
  root.appendChild(treeSection);

  // Decor items
  const decorSection = document.createElement('div');
  decorSection.style.cssText = cardStyle;
  const dLabel = document.createElement('div');
  dLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  dLabel.textContent = 'Decoration Items & Costs (₹)';
  decorSection.appendChild(dLabel);
  const itemInputs = {};
  DECOR_ITEMS.forEach((item) => {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;align-items:center;margin-bottom:6px;';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.style.cssText = 'accent-color:var(--accent,#e11d48);';
    cb.checked = true;
    const name = document.createElement('span');
    name.style.cssText = 'font-size:0.88rem;color:var(--text);flex:1;';
    name.textContent = item.name;
    const costInp = document.createElement('input');
    costInp.type = 'number';
    costInp.value = item.defaultCost;
    costInp.style.cssText = inputStyle + 'width:100px;';
    row.appendChild(cb);
    row.appendChild(name);
    row.appendChild(costInp);
    decorSection.appendChild(row);
    itemInputs[item.name] = { cb, costInp };
  });
  root.appendChild(decorSection);

  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.textContent = 'Estimate Cost';
  calcBtn.style.cssText = btnStyle + 'margin-top:10px;width:100%;';
  root.appendChild(calcBtn);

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

  const baseCosts = { '0.6': 800, '1.0': 1500, '1.5': 2500, '2.2': 4000 };

  calcBtn.addEventListener('click', () => {
    setProgress(30, 'Estimating...');
    results.textContent = '';

    const multiplier = parseFloat(treeSelect.value);
    const treeSize = TREE_SIZES.find((s) => s.multiplier === multiplier);
    const baseCost = baseCosts[multiplier] || 1500;
    const scaledBase = baseCost * multiplier;

    const h = document.createElement('div');
    h.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:12px;';
    h.textContent = 'Decoration Cost Breakdown';
    results.appendChild(h);

    const statRow = document.createElement('div');
    statRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;';
    const stats = [
      { label: 'Tree Size', value: treeSize.label },
      { label: 'Tree & Base', value: '₹' + Math.round(scaledBase) },
      { label: 'Decor Items', value: '₹0' },
      { label: 'Total Estimate', value: '₹0' }
    ];
    const statCards = [];
    stats.forEach((s, i) => {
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
      statCards.push(val);
    });
    results.appendChild(statRow);

    let decorTotal = 0;
    const itemRows = [];
    DECOR_ITEMS.forEach((item) => {
      const { cb, costInp } = itemInputs[item.name];
      const include = cb.checked;
      const cost = parseFloat(costInp.value) || 0;
      const itemCost = include ? cost * multiplier : 0;
      decorTotal += itemCost;
      const row = document.createElement('div');
      row.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:10px;opacity:' + (include ? '1' : '0.5') + ';';
      const name = document.createElement('div');
      name.style.cssText = 'font-size:0.88rem;color:var(--text);flex:1;';
      name.textContent = item.name + ' (×' + multiplier + ' tree)';
      const costEl = document.createElement('div');
      costEl.style.cssText = 'font-size:0.88rem;font-weight:700;color:var(--accent,#e11d48);';
      costEl.textContent = '₹' + itemCost.toFixed(0);
      row.appendChild(name);
      row.appendChild(costEl);
      itemRows.push(row);
      results.appendChild(row);
    });

    const total = scaledBase + decorTotal;
    statCards[1].textContent = '₹' + Math.round(scaledBase);
    statCards[2].textContent = '₹' + Math.round(decorTotal);
    statCards[3].textContent = '₹' + Math.round(total);

    const overLabel = document.createElement('div');
    overLabel.style.cssText = 'margin-top:12px;font-size:0.88rem;color:var(--muted);';
    overLabel.textContent = total > 3000 ? '⚠ High budget — consider DIY options for savings.' : '✓ Reasonable decoration budget.';
    results.appendChild(overLabel);

    // Budget tips
    const tipsSection = document.createElement('div');
    tipsSection.style.cssText = cardStyle;
    const tipsLabel = document.createElement('div');
    tipsLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
    tipsLabel.textContent = 'Money-Saving Tips';
    tipsSection.appendChild(tipsLabel);
    const tips = [
      'Buy decorations after Christmas for up to 70% off next year.',
      'DIY ornaments using paper, fabric, and natural materials.',
      'Reuse last year\'s tree and lights to save ₹1000-2000.',
      'Shop at local markets instead of malls for better prices.'
    ];
    tips.forEach((tip) => {
      const row = document.createElement('div');
      row.style.cssText = 'font-size:0.88rem;color:var(--muted);padding:6px 0;border-bottom:1px solid var(--border-outer);';
      row.textContent = '• ' + tip;
      tipsSection.appendChild(row);
    });
    results.appendChild(tipsSection);

    // Actions
    const actions = document.createElement('div');
    actions.style.cssText = 'margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;';
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.textContent = 'Copy Summary';
    copyBtn.style.cssText = btnOutline;
    copyBtn.addEventListener('click', () => {
      const lines = [
        'Christmas Decoration Cost Estimate',
        'Tree Size: ' + treeSize.label,
        'Tree & Base: ₹' + Math.round(scaledBase),
        'Decor Items: ₹' + Math.round(decorTotal),
        'Total Estimate: ₹' + Math.round(total),
        '',
        'Items:',
        ...DECOR_ITEMS.map((it) => {
          const { cb, costInp } = itemInputs[it.name];
          const include = cb.checked;
          const cost = parseFloat(costInp.value) || 0;
          const itemCost = include ? cost * multiplier : 0;
          return include ? '- ' + it.name + ': ₹' + itemCost.toFixed(0) : '';
        }).filter(Boolean),
        '',
        'Tips: Buy after Christmas for discounts, DIY ornaments, reuse last year\'s items.'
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
        'Christmas Decoration Cost Estimate',
        'Tree Size: ' + treeSize.label,
        'Tree & Base: ₹' + Math.round(scaledBase),
        'Decor Items: ₹' + Math.round(decorTotal),
        'Total Estimate: ₹' + Math.round(total)
      ];
      const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'christmas-decoration-budget.txt';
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