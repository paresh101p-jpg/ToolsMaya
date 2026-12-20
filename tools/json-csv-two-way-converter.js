export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const modeSel = document.createElement('select');
  modeSel.style.cssText = inputStyle;
  [
    { v: 'json2csv', t: 'JSON Array → CSV' },
    { v: 'csv2json', t: 'CSV → JSON Array' },
  ].forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m.v;
    opt.textContent = m.t;
    modeSel.appendChild(opt);
  });

  const inArea = document.createElement('textarea');
  inArea.rows = 7;
  inArea.value = JSON.stringify([
    { id: 1, name: 'Aarav', role: 'Admin' },
    { id: 2, name: 'Maya', role: 'Editor' },
  ], null, 2);
  inArea.style.cssText = inputStyle + 'resize:vertical;';

  inCard.appendChild(modeSel);
  inCard.appendChild(inArea);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outArea = document.createElement('textarea');
  outArea.rows = 7;
  outArea.readOnly = true;
  outArea.style.cssText = inputStyle + 'resize:vertical;color:#86efac;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Output';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  outCard.appendChild(outArea);
  outCard.appendChild(actions);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function jsonToCsv(txt) {
    const arr = JSON.parse(txt);
    if (!Array.isArray(arr) || arr.length === 0) return '';
    const keys = Array.from(new Set(arr.flatMap((o) => (o && typeof o === 'object' ? Object.keys(o) : []))));
    const esc = (v) => {
      const s = v === undefined || v === null ? '' : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    return [keys.map(esc).join(','), ...arr.map((row) => keys.map((k) => esc(row?.[k])).join(','))].join('\n');
  }

  function csvToJson(txt) {
    const lines = txt.trim().split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) return '[]';
    const headers = lines[0].split(',').map((s) => s.trim().replace(/^"|"$/g, ''));
    const rows = lines.slice(1).map((line) => {
      const vals = line.split(',').map((s) => s.trim().replace(/^"|"$/g, ''));
      const obj = {};
      headers.forEach((h, i) => { obj[h] = vals[i] ?? ''; });
      return obj;
    });
    return JSON.stringify(rows, null, 2);
  }

  function convert() {
    try {
      outArea.value = modeSel.value === 'json2csv' ? jsonToCsv(inArea.value) : csvToJson(inArea.value);
    } catch (err) {
      outArea.value = `Error: ${err.message}`;
    }
  }

  modeSel.addEventListener('change', convert);
  inArea.addEventListener('input', convert);

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(outArea.value);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  convert();
}
