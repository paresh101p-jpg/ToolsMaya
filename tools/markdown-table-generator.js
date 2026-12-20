export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const alignSel = document.createElement('select');
  alignSel.style.cssText = inputStyle;
  [
    { v: 'left', t: 'Left Align (:---)' },
    { v: 'center', t: 'Center Align (:---:)' },
    { v: 'right', t: 'Right Align (---:)' },
  ].forEach((a) => {
    const opt = document.createElement('option');
    opt.value = a.v;
    opt.textContent = a.t;
    alignSel.appendChild(opt);
  });

  const csvInp = document.createElement('textarea');
  csvInp.rows = 6;
  csvInp.value = 'Tool,Category,Price,Privacy\nSolar Calculator,Finance,Free,100% Local\nJSON Diff,Developer,Free,100% Local\nImage Resizer,Media,Free,100% Local';
  csvInp.style.cssText = inputStyle + 'resize:vertical;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  inCard.appendChild(makeField('Column Alignment', alignSel));
  inCard.appendChild(makeField('Paste CSV or Comma-Separated Rows', csvInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outArea = document.createElement('textarea');
  outArea.rows = 7;
  outArea.readOnly = true;
  outArea.style.cssText = inputStyle + 'resize:vertical;color:#86efac;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Markdown Table';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;justify-self:start;';

  outCard.appendChild(outArea);
  outCard.appendChild(copyBtn);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function build() {
    const lines = csvInp.value.trim().split(/\r?\n/).filter(Boolean);
    if (!lines.length) {
      outArea.value = '';
      return;
    }
    const rows = lines.map((l) => l.split(',').map((c) => c.trim()));
    const cols = Math.max(...rows.map((r) => r.length));
    const sepToken = alignSel.value === 'center' ? ':---:' : alignSel.value === 'right' ? '---:' : ':---';

    const header = `| ${Array.from({ length: cols }, (_, i) => rows[0][i] || '').join(' | ')} |`;
    const sep = `| ${Array.from({ length: cols }, () => sepToken).join(' | ')} |`;
    const body = rows.slice(1).map((r) => `| ${Array.from({ length: cols }, (_, i) => r[i] || '').join(' | ')} |`);

    outArea.value = [header, sep, ...body].join('\n');
  }

  alignSel.addEventListener('change', build);
  csvInp.addEventListener('input', build);
  copyBtn.addEventListener('click', () => navigator.clipboard.writeText(outArea.value).catch(() => {}));

  build();
}
