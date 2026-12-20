const MODELS = [
  { name: 'Gemini 2.5 Flash', inPerM: 0.15, outPerM: 0.60 },
  { name: 'Gemini 2.5 Pro', inPerM: 1.25, outPerM: 10.00 },
  { name: 'GPT-4o mini', inPerM: 0.15, outPerM: 0.60 },
  { name: 'GPT-4o', inPerM: 2.50, outPerM: 10.00 },
  { name: 'Claude Haiku 3.5', inPerM: 0.80, outPerM: 4.00 },
  { name: 'Claude Sonnet 3.5', inPerM: 3.00, outPerM: 15.00 }
];

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(container) {
  const wrap = el('div', 'max-width:920px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  inCard.appendChild(el('div', 'font-size:1.05rem;font-weight:700;', 'LLM Token & API Cost Calculator'));

  const promptArea = el('textarea', inputCss + 'resize:vertical;font-family:inherit;line-height:1.5;');
  promptArea.rows = 4;
  promptArea.value = 'Paste your system prompt or sample user message here to estimate token count and compare API costs across Gemini, OpenAI, and Claude models.';

  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;');
  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const outTokensIn = el('input', inputCss); outTokensIn.type = 'number'; outTokensIn.min = '0'; outTokensIn.step = '50'; outTokensIn.value = '500';
  const callsDayIn = el('input', inputCss); callsDayIn.type = 'number'; callsDayIn.min = '1'; callsDayIn.step = '100'; callsDayIn.value = '1000';
  grid.append(
    field('Avg. Output Tokens / Request', outTokensIn),
    field('API Requests / Day', callsDayIn)
  );

  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;');
  function kpi(lbl) {
    const b = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const t = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', lbl);
    const v = el('div', 'font-size:1.2rem;font-weight:800;', '-');
    b.append(t, v);
    return { b, v };
  }
  const kChars = kpi('Characters');
  const kWords = kpi('Words');
  const kTok = kpi('Est. Input Tokens');
  const kMonth = kpi('Monthly Requests');
  kpiGrid.append(kChars.b, kWords.b, kTok.b, kMonth.b);

  inCard.append(el('label', labelCss, 'Prompt Text (Auto-estimates ~1 token per 4 characters)'), promptArea, grid, kpiGrid);

  const outCard = el('div', cardCss + 'display:grid;gap:10px;');
  const tableWrap = el('div', 'overflow-x:auto;');
  const table = el('table', 'width:100%;border-collapse:collapse;font-size:0.88rem;min-width:520px;');
  tableWrap.appendChild(table);
  outCard.append(el('div', 'font-size:1rem;font-weight:700;', 'Side-by-Side API Cost Comparison (USD)'), tableWrap);

  wrap.append(inCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side estimate. Reference per-1M token pricing; verify current rates with each provider.'));
  container.replaceChildren(wrap);

  function fmtMoney(n) {
    if (n < 0.01) return `$${n.toFixed(5)}`;
    if (n < 1) return `$${n.toFixed(3)}`;
    return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function calc() {
    const text = promptArea.value || '';
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const inTokens = Math.max(0, Math.ceil(chars / 4));
    const outTokens = Math.max(0, Number(outTokensIn.value) || 0);
    const reqDay = Math.max(1, Number(callsDayIn.value) || 1);
    const reqMonth = reqDay * 30;

    kChars.v.textContent = chars.toLocaleString('en-US');
    kWords.v.textContent = words.toLocaleString('en-US');
    kTok.v.textContent = inTokens.toLocaleString('en-US');
    kMonth.v.textContent = reqMonth.toLocaleString('en-US');

    table.replaceChildren();
    const thead = el('thead');
    const htr = el('tr');
    ['Model', 'Input / 1M', 'Output / 1M', 'Cost / Request', 'Monthly Cost (30d)'].forEach((h, i) => {
      htr.appendChild(el('th', `padding:9px 10px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${i === 0 ? 'left' : 'right'};color:var(--text-muted,#9aa4b2);font-size:0.8rem;`, h));
    });
    thead.appendChild(htr);
    const tbody = el('tbody');

    MODELS.forEach((m, idx) => {
      const perReq = (inTokens / 1e6) * m.inPerM + (outTokens / 1e6) * m.outPerM;
      const monthly = perReq * reqMonth;
      const tr = el('tr', idx % 2 === 0 ? 'background:rgba(255,255,255,0.02);' : '');
      [
        m.name,
        `$${m.inPerM.toFixed(2)}`,
        `$${m.outPerM.toFixed(2)}`,
        fmtMoney(perReq),
        fmtMoney(monthly)
      ].forEach((val, i) => {
        tr.appendChild(el('td', `padding:9px 10px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));text-align:${i === 0 ? 'left' : 'right'};font-weight:${i === 0 || i === 4 ? '700' : '400'};`, val));
      });
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
  }

  [promptArea, outTokensIn, callsDayIn].forEach((n) => n.addEventListener('input', calc));
  calc();
}
