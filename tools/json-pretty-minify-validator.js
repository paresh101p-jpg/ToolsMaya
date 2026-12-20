export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const lbl = document.createElement('label');
  lbl.textContent = 'Paste Raw JSON';
  lbl.style.cssText = labelStyle;

  const inArea = document.createElement('textarea');
  inArea.rows = 6;
  inArea.value = '{"app":"Tools Maya","version":2,"features":["client-side","fast","private"]}';
  inArea.style.cssText = inputStyle + 'resize:vertical;';

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';

  const prettyBtn = document.createElement('button');
  prettyBtn.type = 'button';
  prettyBtn.textContent = 'Format (2-Space)';
  prettyBtn.style.cssText = 'padding:10px 14px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const minBtn = document.createElement('button');
  minBtn.type = 'button';
  minBtn.textContent = 'Minify JSON';
  minBtn.style.cssText = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';

  btnRow.appendChild(prettyBtn);
  btnRow.appendChild(minBtn);

  inCard.appendChild(lbl);
  inCard.appendChild(inArea);
  inCard.appendChild(btnRow);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  const statusEl = document.createElement('div');
  statusEl.style.cssText = 'font-size:0.85rem;font-weight:700;';

  const outArea = document.createElement('textarea');
  outArea.rows = 7;
  outArea.readOnly = true;
  outArea.style.cssText = inputStyle + 'resize:vertical;color:#86efac;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy JSON';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:start;';

  outCard.appendChild(statusEl);
  outCard.appendChild(outArea);
  outCard.appendChild(copyBtn);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function run(indent) {
    try {
      const parsed = JSON.parse(inArea.value);
      outArea.value = indent ? JSON.stringify(parsed, null, 2) : JSON.stringify(parsed);
      statusEl.style.color = '#86efac';
      statusEl.textContent = 'Valid JSON';
    } catch (err) {
      statusEl.style.color = '#fca5a5';
      statusEl.textContent = `Invalid JSON: ${err.message}`;
      outArea.value = '';
    }
  }

  prettyBtn.addEventListener('click', () => run(true));
  minBtn.addEventListener('click', () => run(false));
  inArea.addEventListener('input', () => run(true));
  copyBtn.addEventListener('click', () => navigator.clipboard.writeText(outArea.value).catch(() => {}));

  run(true);
}
