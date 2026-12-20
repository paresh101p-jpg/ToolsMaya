export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const topRow = document.createElement('div');
  topRow.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;';

  const nameInp = document.createElement('input');
  nameInp.type = 'text';
  nameInp.value = 'UserProfile';
  nameInp.style.cssText = inputStyle;

  const modeSel = document.createElement('select');
  modeSel.style.cssText = inputStyle;
  [
    { v: 'ts', t: 'TypeScript Interface' },
    { v: 'zod', t: 'Zod Schema (z.object)' },
  ].forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m.v;
    opt.textContent = m.t;
    modeSel.appendChild(opt);
  });

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  topRow.appendChild(makeField('Root Type / Schema Name', nameInp));
  topRow.appendChild(makeField('Output Format', modeSel));

  const jsonInp = document.createElement('textarea');
  jsonInp.rows = 7;
  jsonInp.value = JSON.stringify({
    id: 101,
    name: 'Aarav',
    email: 'aarav@example.com',
    isPro: true,
    tags: ['developer', 'ai'],
  }, null, 2);
  jsonInp.style.cssText = inputStyle + 'resize:vertical;';

  inCard.appendChild(topRow);
  inCard.appendChild(makeField('Paste JSON Object', jsonInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outArea = document.createElement('textarea');
  outArea.rows = 9;
  outArea.readOnly = true;
  outArea.style.cssText = inputStyle + 'resize:vertical;color:#86efac;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Generated Code';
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

  function inferTs(val) {
    if (val === null) return 'null';
    if (Array.isArray(val)) {
      if (val.length === 0) return 'unknown[]';
      return `${inferTs(val[0])}[]`;
    }
    if (typeof val === 'object') {
      const entries = Object.entries(val).map(([k, v]) => `  ${k}: ${inferTs(v)};`);
      return `{\n${entries.join('\n')}\n}`;
    }
    return typeof val;
  }

  function inferZod(val) {
    if (val === null) return 'z.null()';
    if (Array.isArray(val)) {
      if (val.length === 0) return 'z.array(z.unknown())';
      return `z.array(${inferZod(val[0])})`;
    }
    if (typeof val === 'object') {
      const entries = Object.entries(val).map(([k, v]) => `  ${k}: ${inferZod(v)},`);
      return `z.object({\n${entries.join('\n')}\n})`;
    }
    if (typeof val === 'string') return 'z.string()';
    if (typeof val === 'number') return 'z.number()';
    if (typeof val === 'boolean') return 'z.boolean()';
    return 'z.unknown()';
  }

  function generate() {
    const rootName = (nameInp.value.trim() || 'RootType').replace(/[^a-zA-Z0-9_]/g, '');
    try {
      const parsed = JSON.parse(jsonInp.value);
      if (modeSel.value === 'ts') {
        if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
          outArea.value = `export interface ${rootName} ${inferTs(parsed)}`;
        } else {
          outArea.value = `export type ${rootName} = ${inferTs(parsed)};`;
        }
      } else {
        outArea.value = `import { z } from 'zod';\n\nexport const ${rootName}Schema = ${inferZod(parsed)};`;
      }
    } catch (err) {
      outArea.value = `// Invalid JSON: ${err.message}`;
    }
  }

  [nameInp, modeSel, jsonInp].forEach((el) => {
    el.addEventListener('input', generate);
    el.addEventListener('change', generate);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(outArea.value);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  generate();
}
