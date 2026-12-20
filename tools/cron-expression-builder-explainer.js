export function mount(container) {
  const presets = [
    ['Every 5 minutes', '*/5 * * * *'],
    ['Every hour', '0 * * * *'],
    ['Daily at 9:00 AM', '0 9 * * *'],
    ['Weekdays at 8:30 AM', '30 8 * * 1-5'],
    ['Every Sunday midnight', '0 0 * * 0'],
    ['1st of every month', '0 0 1 * *']
  ];

  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const presetRow = document.createElement('div');
  presetRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;';
  for (const [label, expr] of presets) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = label;
    b.onclick = () => { exprInp.value = expr; update(); };
    presetRow.appendChild(b);
  }

  const exprWrap = document.createElement('label');
  exprWrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
  exprWrap.textContent = '5-Field Cron Expression (minute hour day-of-month month day-of-week)';
  const exprInp = document.createElement('input');
  exprInp.type = 'text';
  exprInp.value = '*/15 9-17 * * 1-5';
  exprInp.style.cssText = 'padding:12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);font-family:monospace;font-size:18px;font-weight:700;background:var(--surface,#fff);color:inherit;';
  exprWrap.appendChild(exprInp);

  const explainBox = document.createElement('div');
  explainBox.style.cssText = 'padding:14px;border-radius:10px;background:rgba(16,185,129,.12);color:#047857;font-size:14px;font-weight:600;';

  const runsBox = document.createElement('div');
  runsBox.style.cssText = 'padding:14px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));font-size:13px;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy Cron Expression';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(presetRow, exprWrap, explainBox, runsBox, copyBtn);
  container.appendChild(root);

  const parseField = (token, min, max) => {
    const set = new Set();
    for (const part of token.split(',')) {
      if (part === '*') {
        for (let i = min; i <= max; i++) set.add(i);
      } else if (part.includes('/')) {
        const [range, stepStr] = part.split('/');
        const step = Math.max(1, parseInt(stepStr, 10) || 1);
        let start = min, end = max;
        if (range !== '*' && range.includes('-')) {
          [start, end] = range.split('-').map(Number);
        } else if (range !== '*') {
          start = parseInt(range, 10);
        }
        for (let i = start; i <= end; i += step) set.add(i);
      } else if (part.includes('-')) {
        const [a, b] = part.split('-').map(Number);
        for (let i = a; i <= b; i++) set.add(i);
      } else {
        const n = parseInt(part, 10);
        if (!Number.isNaN(n) && n >= min && n <= max) set.add(n);
      }
    }
    return set;
  };

  const describe = ([m, h, dom, mon, dow]) => {
    const parts = [];
    parts.push(m === '*' ? 'Every minute' : m.startsWith('*/') ? `Every ${m.slice(2)} minutes` : `At minute ${m}`);
    if (h !== '*') parts.push(h.includes('-') ? `between hours ${h}` : `at hour ${h}`);
    if (dom !== '*') parts.push(`on day ${dom} of the month`);
    if (mon !== '*') parts.push(`in month ${mon}`);
    if (dow !== '*') parts.push(dow === '1-5' ? 'Monday through Friday' : `on weekday ${dow}`);
    return parts.join(', ');
  };

  const update = () => {
    const tokens = exprInp.value.trim().split(/\s+/);
    if (tokens.length !== 5) {
      explainBox.style.background = 'rgba(239,68,68,.12)';
      explainBox.style.color = '#b91c1c';
      explainBox.textContent = 'Invalid cron: expected exactly 5 space-separated fields.';
      runsBox.textContent = '';
      return;
    }

    const mins = parseField(tokens[0], 0, 59);
    const hrs = parseField(tokens[1], 0, 23);
    const doms = parseField(tokens[2], 1, 31);
    const mons = parseField(tokens[3], 1, 12);
    const dows = parseField(tokens[4], 0, 6);

    if (!mins.size || !hrs.size || !doms.size || !mons.size || !dows.size) {
      explainBox.style.background = 'rgba(239,68,68,.12)';
      explainBox.style.color = '#b91c1c';
      explainBox.textContent = 'One or more cron fields have invalid values.';
      runsBox.textContent = '';
      return;
    }

    explainBox.style.background = 'rgba(16,185,129,.12)';
    explainBox.style.color = '#047857';
    explainBox.textContent = describe(tokens);

    const nextRuns = [];
    const cur = new Date();
    cur.setSeconds(0, 0);
    cur.setMinutes(cur.getMinutes() + 1);
    let checks = 0;
    while (nextRuns.length < 5 && checks < 525600) {
      if (
        mins.has(cur.getMinutes()) &&
        hrs.has(cur.getHours()) &&
        doms.has(cur.getDate()) &&
        mons.has(cur.getMonth() + 1) &&
        dows.has(cur.getDay())
      ) {
        nextRuns.push(cur.toLocaleString());
      }
      cur.setMinutes(cur.getMinutes() + 1);
      checks++;
    }

    runsBox.textContent = '';
    const hdr = document.createElement('div');
    hdr.style.cssText = 'font-weight:700;margin-bottom:6px;';
    hdr.textContent = 'Next 5 Scheduled Runs (Local Time):';
    runsBox.appendChild(hdr);
    for (const r of nextRuns) {
      const item = document.createElement('div');
      item.style.cssText = 'font-family:monospace;padding:2px 0;';
      item.textContent = `• ${r}`;
      runsBox.appendChild(item);
    }
  };

  exprInp.oninput = update;
  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(exprInp.value.trim());
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Cron Expression'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
