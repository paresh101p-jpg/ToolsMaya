export function mount(container) {
  const CURRENCIES = [
    { code: 'USD', symbol: '$', fx: 1 },
    { code: 'EUR', symbol: '€', fx: 0.92 },
    { code: 'GBP', symbol: '£', fx: 0.79 },
    { code: 'INR', symbol: '₹', fx: 84.5 },
    { code: 'CAD', symbol: 'CA$', fx: 1.39 },
    { code: 'AUD', symbol: 'A$', fx: 1.53 },
    { code: 'JPY', symbol: '¥', fx: 152 },
    { code: 'AED', symbol: 'AED ', fx: 3.67 },
    { code: 'SGD', symbol: 'S$', fx: 1.34 },
    { code: 'CHF', symbol: 'CHF ', fx: 0.88 },
    { code: 'BRL', symbol: 'R$', fx: 5.75 },
    { code: 'MXN', symbol: 'MX$', fx: 20.1 },
  ];

  const MODELS = [
    { id: 'gemini-flash', name: 'Gemini 2.5 Flash ($0.15 / $0.60 per 1M)', inPrice: 0.15, outPrice: 0.60 },
    { id: 'gemini-pro', name: 'Gemini 2.5 Pro ($1.25 / $10.00 per 1M)', inPrice: 1.25, outPrice: 10.00 },
    { id: 'gpt-4o-mini', name: 'GPT-4o mini ($0.15 / $0.60 per 1M)', inPrice: 0.15, outPrice: 0.60 },
    { id: 'gpt-4o', name: 'GPT-4o ($2.50 / $10.00 per 1M)', inPrice: 2.50, outPrice: 10.00 },
    { id: 'claude-sonnet', name: 'Claude 3.7 Sonnet ($3.00 / $15.00 per 1M)', inPrice: 3.00, outPrice: 15.00 },
    { id: 'custom', name: 'Custom Model Pricing', inPrice: 1.00, outPrice: 3.00 },
  ];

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

  const currencySel = document.createElement('select');
  currencySel.style.cssText = inputStyle;
  CURRENCIES.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.code;
    opt.textContent = `${c.code} (${c.symbol.trim()})`;
    currencySel.appendChild(opt);
  });

  const modelSel = document.createElement('select');
  modelSel.style.cssText = inputStyle;
  MODELS.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.name;
    modelSel.appendChild(opt);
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

  const inPriceInp = makeNumberInput(0.15, 0, 200, 0.01);
  const outPriceInp = makeNumberInput(0.60, 0, 500, 0.01);
  const inTokensInp = makeNumberInput(1500, 0, 2000000, 100);
  const outTokensInp = makeNumberInput(500, 0, 500000, 50);
  const reqPerDayInp = makeNumberInput(1000, 1, 10000000, 50);
  const cachePctInp = makeNumberInput(0, 0, 100, 5);

  inputCard.appendChild(makeField('Currency', currencySel));
  inputCard.appendChild(makeField('LLM Model Preset', modelSel));
  inputCard.appendChild(makeField('Input Price ($ / 1M tokens)', inPriceInp));
  inputCard.appendChild(makeField('Output Price ($ / 1M tokens)', outPriceInp));
  inputCard.appendChild(makeField('Avg Input Tokens / Request', inTokensInp));
  inputCard.appendChild(makeField('Avg Output Tokens / Request', outTokensInp));
  inputCard.appendChild(makeField('Requests / Day', reqPerDayInp));
  inputCard.appendChild(makeField('Cached Input Discount (%)', cachePctInp));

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

  const perReqStat = makeStat('Cost / Request');
  const dailyStat = makeStat('Daily API Cost');
  const monthlyStat = makeStat('Monthly Cost (30d)');
  const annualStat = makeStat('Annual API Cost');
  const tokensStat = makeStat('Monthly Tokens');

  [perReqStat, dailyStat, monthlyStat, annualStat, tokensStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Cost Estimate';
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

  function fmt(usdVal, cur) {
    const val = usdVal * cur.fx;
    if (val < 0.01 && val > 0) return `${cur.symbol}${val.toFixed(5)}`;
    if (val < 10) return `${cur.symbol}${val.toFixed(3)}`;
    return `${cur.symbol}${val.toFixed(2)}`;
  }

  function calculate() {
    const cur = CURRENCIES.find((c) => c.code === currencySel.value) || CURRENCIES[0];
    const inPrice = Math.max(0, Number(inPriceInp.value) || 0);
    const outPrice = Math.max(0, Number(outPriceInp.value) || 0);
    const inTok = Math.max(0, Number(inTokensInp.value) || 0);
    const outTok = Math.max(0, Number(outTokensInp.value) || 0);
    const reqDay = Math.max(0, Number(reqPerDayInp.value) || 0);
    const cachePct = Math.min(100, Math.max(0, Number(cachePctInp.value) || 0));

    const effectiveInPrice = inPrice * (1 - cachePct / 100);
    const costPerReqUsd = (inTok / 1e6) * effectiveInPrice + (outTok / 1e6) * outPrice;
    const dailyUsd = costPerReqUsd * reqDay;
    const monthlyUsd = dailyUsd * 30;
    const annualUsd = dailyUsd * 365;
    const monthlyTokens = (inTok + outTok) * reqDay * 30;

    perReqStat.valEl.textContent = fmt(costPerReqUsd, cur);
    dailyStat.valEl.textContent = fmt(dailyUsd, cur);
    monthlyStat.valEl.textContent = fmt(monthlyUsd, cur);
    annualStat.valEl.textContent = fmt(annualUsd, cur);
    tokensStat.valEl.textContent = `${(monthlyTokens / 1e6).toFixed(2)}M`;

    lastSummary = [
      `LLM API Cost Estimate (${cur.code})`,
      `Model: ${modelSel.options[modelSel.selectedIndex].text}`,
      `Tokens/Req: ${inTok} in / ${outTok} out (${cachePct}% cache discount)`,
      `Requests/Day: ${reqDay.toLocaleString('en-US')}`,
      `Cost/Request: ${fmt(costPerReqUsd, cur)}`,
      `Daily Cost: ${fmt(dailyUsd, cur)}`,
      `Monthly Cost (30d): ${fmt(monthlyUsd, cur)}`,
      `Annual Cost: ${fmt(annualUsd, cur)}`,
    ].join('\n');
  }

  modelSel.addEventListener('change', () => {
    const m = MODELS.find((x) => x.id === modelSel.value);
    if (m && m.id !== 'custom') {
      inPriceInp.value = String(m.inPrice);
      outPriceInp.value = String(m.outPrice);
    }
    calculate();
  });

  [currencySel, inPriceInp, outPriceInp, inTokensInp, outTokensInp, reqPerDayInp, cachePctInp].forEach((el) => {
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
