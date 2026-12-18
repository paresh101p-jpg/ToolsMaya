export function mount(container) {
  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .apo-wrap { max-width: 1000px; margin: 0 auto; font-family: system-ui, -apple-system, sans-serif; color: var(--text, #e2e8f0); }
    .apo-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; align-items: start; }
    @media (max-width: 820px) { .apo-grid { grid-template-columns: 1fr; } }
    .apo-card { background: var(--card, #111827); border: 1px solid var(--border, #1f2937); border-radius: 14px; padding: 16px; }
    .apo-field { margin-bottom: 12px; }
    .apo-label { display: block; font-size: 12px; font-weight: 600; color: var(--muted, #9ca3af); margin-bottom: 5px; text-transform: uppercase; letter-spacing: .04em; }
    .apo-input, .apo-select, .apo-textarea { width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--border, #374151); background: var(--bg, #0f172a); color: var(--text, #f9fafb); font-size: 14px; box-sizing: border-box; font-family: inherit; }
    .apo-textarea { min-height: 78px; resize: vertical; }
    .apo-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .apo-btn-row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 12px; }
    .apo-btn { padding: 10px 14px; border-radius: 10px; border: 1px solid var(--border, #374151); background: var(--bg, #1f2937); color: var(--text, #f9fafb); cursor: pointer; font-weight: 600; font-size: 13px; }
    .apo-btn-primary { background: linear-gradient(135deg, #6366f1, #ec4899); border: none; color: #fff; }
    .apo-out { background: #090d16; border: 1px solid var(--border, #1f2937); border-radius: 10px; padding: 14px; font-size: 13px; line-height: 1.6; white-space: pre-wrap; min-height: 180px; color: #e2e8f0; }
    .apo-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0; }
    .apo-stat { background: rgba(255,255,255,.03); border: 1px solid var(--border, #1f2937); border-radius: 10px; padding: 10px; text-align: center; }
    .apo-stat-k { font-size: 11px; color: var(--muted, #9ca3af); text-transform: uppercase; }
    .apo-stat-v { font-size: 18px; font-weight: 700; color: #fff; margin-top: 2px; }
    .apo-table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 10px; }
    .apo-table th, .apo-table td { padding: 8px 6px; border-bottom: 1px solid var(--border, #1f2937); text-align: left; }
    .apo-table th { color: var(--muted, #9ca3af); font-size: 11px; text-transform: uppercase; }
  `;
  container.appendChild(style);

  const currencies = {
    USD: { symbol: '$', rate: 1 },
    EUR: { symbol: '€', rate: 0.92 },
    GBP: { symbol: '£', rate: 0.79 },
    INR: { symbol: '₹', rate: 84.5 },
    CAD: { symbol: 'C$', rate: 1.41 },
    AUD: { symbol: 'A$', rate: 1.56 },
    JPY: { symbol: '¥', rate: 154 },
    AED: { symbol: 'AED ', rate: 3.67 },
    SGD: { symbol: 'S$', rate: 1.35 },
    BRL: { symbol: 'R$', rate: 5.8 },
    IDR: { symbol: 'Rp', rate: 15900 },
    SAR: { symbol: 'SAR ', rate: 3.75 }
  };

  const models = [
    { name: 'Gemini Flash (3.8 / 2.5)', inPer1M: 0.15, outPer1M: 0.60 },
    { name: 'Gemini Pro (3.8 / 2.5)', inPer1M: 1.25, outPer1M: 5.00 },
    { name: 'GPT-4o mini', inPer1M: 0.15, outPer1M: 0.60 },
    { name: 'GPT-4o', inPer1M: 2.50, outPer1M: 10.00 },
    { name: 'Claude 3.7 Sonnet', inPer1M: 3.00, outPer1M: 15.00 }
  ];

  const wrap = document.createElement('div');
  wrap.className = 'apo-wrap';
  const grid = document.createElement('div');
  grid.className = 'apo-grid';

  const left = document.createElement('div');
  left.className = 'apo-card';
  const right = document.createElement('div');
  right.className = 'apo-card';

  function makeField(label, el) {
    const f = document.createElement('div');
    f.className = 'apo-field';
    const l = document.createElement('label');
    l.className = 'apo-label';
    l.textContent = label;
    f.append(l, el);
    return f;
  }

  const roleIn = document.createElement('input');
  roleIn.className = 'apo-input';
  roleIn.value = 'Senior SEO Content Strategist';

  const taskIn = document.createElement('textarea');
  taskIn.className = 'apo-textarea';
  taskIn.value = 'Write a 600-word product comparison between two browser-based PDF editors.';

  const contextIn = document.createElement('textarea');
  contextIn.className = 'apo-textarea';
  contextIn.value = 'Target audience: freelancers and small business owners who care about privacy and zero file uploads.';

  const rowOpts = document.createElement('div');
  rowOpts.className = 'apo-row2';

  const toneSel = document.createElement('select');
  toneSel.className = 'apo-select';
  ['Clear & Practical', 'Executive / Formal', 'Friendly & Conversational', 'Technical & Concise'].forEach((t) => {
    const o = document.createElement('option');
    o.value = t;
    o.textContent = t;
    toneSel.appendChild(o);
  });

  const fmtSel = document.createElement('select');
  fmtSel.className = 'apo-select';
  ['Markdown with H2/H3 & Bullet Points', 'JSON Structured Output', 'Step-by-Step Checklist', 'Plain Text Email'].forEach((t) => {
    const o = document.createElement('option');
    o.value = t;
    o.textContent = t;
    fmtSel.appendChild(o);
  });

  rowOpts.append(makeField('Tone', toneSel), makeField('Output Format', fmtSel));

  const constraintsIn = document.createElement('input');
  constraintsIn.className = 'apo-input';
  constraintsIn.value = 'Avoid fluff, use concrete numbers, and include a 3-row comparison table.';

  const currSel = document.createElement('select');
  currSel.className = 'apo-select';
  Object.keys(currencies).forEach((k) => {
    const o = document.createElement('option');
    o.value = k;
    o.textContent = k;
    currSel.appendChild(o);
  });

  const btnRow = document.createElement('div');
  btnRow.className = 'apo-btn-row';
  const copyBtn = document.createElement('button');
  copyBtn.className = 'apo-btn apo-btn-primary';
  copyBtn.textContent = 'Copy Optimized Prompt';
  const resetBtn = document.createElement('button');
  resetBtn.className = 'apo-btn';
  resetBtn.textContent = 'Reset';
  btnRow.append(copyBtn, resetBtn);

  left.append(
    makeField('AI Role / Persona', roleIn),
    makeField('Core Task', taskIn),
    makeField('Context & Audience', contextIn),
    rowOpts,
    makeField('Constraints / Rules', constraintsIn),
    makeField('Cost Currency', currSel),
    btnRow
  );

  // Right: Output + Tokens + Cost Table
  const outLabel = document.createElement('div');
  outLabel.className = 'apo-label';
  outLabel.textContent = 'Optimized Prompt';

  const outBox = document.createElement('div');
  outBox.className = 'apo-out';

  const stats = document.createElement('div');
  stats.className = 'apo-stats';
  function makeStat(k) {
    const d = document.createElement('div');
    d.className = 'apo-stat';
    const kl = document.createElement('div');
    kl.className = 'apo-stat-k';
    kl.textContent = k;
    const vl = document.createElement('div');
    vl.className = 'apo-stat-v';
    d.append(kl, vl);
    stats.appendChild(d);
    return vl;
  }
  const vTokens = makeStat('Est. Tokens');
  const vWords = makeStat('Words');
  const vChars = makeStat('Characters');

  const tableWrap = document.createElement('div');
  tableWrap.style.overflowX = 'auto';
  const table = document.createElement('table');
  table.className = 'apo-table';
  const thead = document.createElement('thead');
  const hr = document.createElement('tr');
  ['Model', 'Input Cost', '1K-Out Cost'].forEach((h) => {
    const th = document.createElement('th');
    th.textContent = h;
    hr.appendChild(th);
  });
  thead.appendChild(hr);
  const tbody = document.createElement('tbody');
  table.append(thead, tbody);
  tableWrap.appendChild(table);

  right.append(outLabel, outBox, stats, tableWrap);
  grid.append(left, right);
  wrap.appendChild(grid);
  container.appendChild(wrap);

  function fmtCost(usd, code) {
    const c = currencies[code] || currencies.USD;
    const v = usd * c.rate;
    return `${c.symbol}${v < 0.01 ? v.toFixed(5) : v.toFixed(3)}`;
  }

  function update() {
    const prompt = [
      `# Role\nAct as a ${roleIn.value.trim() || 'helpful expert'}.`,
      `# Task\n${taskIn.value.trim()}`,
      contextIn.value.trim() ? `# Context\n${contextIn.value.trim()}` : '',
      `# Tone & Format\n- Tone: ${toneSel.value}\n- Format: ${fmtSel.value}`,
      constraintsIn.value.trim() ? `# Constraints\n${constraintsIn.value.trim()}` : ''
    ].filter(Boolean).join('\n\n');

    outBox.textContent = prompt;

    const chars = prompt.length;
    const words = prompt.trim() ? prompt.trim().split(/\s+/).length : 0;
    const tokens = Math.max(1, Math.ceil(chars / 4));

    vTokens.textContent = tokens.toLocaleString();
    vWords.textContent = words.toLocaleString();
    vChars.textContent = chars.toLocaleString();

    const code = currSel.value;
    tbody.textContent = '';
    models.forEach((m) => {
      const tr = document.createElement('tr');
      const td1 = document.createElement('td');
      td1.textContent = m.name;
      const td2 = document.createElement('td');
      td2.textContent = fmtCost((tokens / 1e6) * m.inPer1M, code);
      const td3 = document.createElement('td');
      td3.textContent = fmtCost((1000 / 1e6) * m.outPer1M, code);
      tr.append(td1, td2, td3);
      tbody.appendChild(tr);
    });
  }

  [roleIn, taskIn, contextIn, toneSel, fmtSel, constraintsIn, currSel].forEach((el) => {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });

  copyBtn.onclick = () => {
    navigator.clipboard?.writeText(outBox.textContent);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => { copyBtn.textContent = 'Copy Optimized Prompt'; }, 1500);
  };

  resetBtn.onclick = () => {
    roleIn.value = '';
    taskIn.value = '';
    contextIn.value = '';
    constraintsIn.value = '';
    update();
  };

  update();
}
