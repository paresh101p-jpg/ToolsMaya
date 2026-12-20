export function mount(container) {
  const PRESETS = [
    { name: 'Every 5 minutes', expr: '*/5 * * * *' },
    { name: 'Every hour (at :00)', expr: '0 * * * *' },
    { name: 'Every day at Midnight (00:00)', expr: '0 0 * * *' },
    { name: 'Weekdays at 9:00 AM', expr: '0 9 * * 1-5' },
    { name: 'Every Sunday at 2:00 AM', expr: '0 2 * * 0' },
    { name: '1st of every month at 00:00', expr: '0 0 1 * *' },
  ];

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inputCard = document.createElement('div');
  inputCard.style.cssText = cardStyle + 'display:grid;gap:14px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const presetSel = document.createElement('select');
  presetSel.style.cssText = inputStyle;
  PRESETS.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.expr;
    opt.textContent = `${p.name} (${p.expr})`;
    presetSel.appendChild(opt);
  });

  const exprInp = document.createElement('input');
  exprInp.type = 'text';
  exprInp.value = '*/5 * * * *';
  exprInp.style.cssText = inputStyle + 'font-family:monospace;font-size:1.1rem;font-weight:700;letter-spacing:1px;';

  inputCard.appendChild(makeField('Quick Cron Preset', presetSel));
  inputCard.appendChild(makeField('5-Field Cron Expression (min hour dom month dow)', exprInp));

  const resultsCard = document.createElement('div');
  resultsCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const humanBox = document.createElement('div');
  humanBox.style.cssText = 'padding:14px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-size:1.05rem;font-weight:600;color:var(--text,#f3f4f6);';

  const fieldsBox = document.createElement('div');
  fieldsBox.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Cron Expression';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  resultsCard.appendChild(humanBox);
  resultsCard.appendChild(fieldsBox);
  resultsCard.appendChild(actions);

  wrap.appendChild(inputCard);
  wrap.appendChild(resultsCard);
  container.replaceChildren(wrap);

  function explainField(val, unit) {
    if (val === '*') return `Every ${unit}`;
    if (val.startsWith('*/')) return `Every ${val.slice(2)} ${unit}s`;
    return `At ${unit} ${val}`;
  }

  function update() {
    const raw = exprInp.value.trim();
    const parts = raw.split(/\s+/);
    fieldsBox.replaceChildren();

    if (parts.length !== 5) {
      humanBox.textContent = 'Invalid cron expression: must have exactly 5 space-separated fields.';
      return;
    }

    const labels = ['Minute', 'Hour', 'Day (Month)', 'Month', 'Day (Week)'];
    const units = ['minute', 'hour', 'day', 'month', 'weekday'];

    parts.forEach((p, i) => {
      const box = document.createElement('div');
      box.style.cssText = 'padding:10px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
      const l = document.createElement('div');
      l.textContent = labels[i];
      l.style.cssText = 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);';
      const v = document.createElement('div');
      v.textContent = p;
      v.style.cssText = 'font-size:1rem;font-weight:700;font-family:monospace;margin:2px 0;';
      const d = document.createElement('div');
      d.textContent = explainField(p, units[i]);
      d.style.cssText = 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);';
      box.appendChild(l);
      box.appendChild(v);
      box.appendChild(d);
      fieldsBox.appendChild(box);
    });

    const presetMatch = PRESETS.find((x) => x.expr === raw);
    humanBox.textContent = presetMatch
      ? `Schedule: ${presetMatch.name}`
      : `Schedule: ${explainField(parts[0], 'minute')}, ${explainField(parts[1], 'hour')}, ${explainField(parts[2], 'day')}, ${explainField(parts[3], 'month')}, ${explainField(parts[4], 'weekday')}`;
  }

  presetSel.addEventListener('change', () => {
    exprInp.value = presetSel.value;
    update();
  });

  exprInp.addEventListener('input', update);

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(exprInp.value.trim());
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  update();
}
