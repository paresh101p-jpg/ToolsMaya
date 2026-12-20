export function mount(container) {
  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;';

  const makeInput = (label, val, multiline = false) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    wrap.textContent = label;
    const el = document.createElement(multiline ? 'textarea' : 'input');
    if (!multiline) el.type = 'text';
    else el.rows = 3;
    el.value = val;
    el.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:13px;';
    wrap.appendChild(el);
    return { wrap, el };
  };

  const roleF = makeInput('AI Role / Persona', 'Senior Technical Support Engineer');
  const goalF = makeInput('Primary Goal', 'Diagnose user bug reports and return structured triage metadata.', true);
  const rulesF = makeInput('Hard Constraints (one per line)', 'Never invent error codes.\nKeep summary under 25 words.', true);

  grid.append(roleF.wrap, goalF.wrap, rulesF.wrap);

  const schemaHeader = document.createElement('div');
  schemaHeader.style.cssText = 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;';
  const schemaTitle = document.createElement('strong');
  schemaTitle.textContent = 'Output JSON Schema Fields';
  const addFieldBtn = document.createElement('button');
  addFieldBtn.type = 'button';
  addFieldBtn.className = 'btn';
  addFieldBtn.textContent = '+ Add Field';
  schemaHeader.append(schemaTitle, addFieldBtn);

  const fieldsList = document.createElement('div');
  fieldsList.style.cssText = 'display:flex;flex-direction:column;gap:8px;';

  const fields = [
    { name: 'severity', type: 'string', req: true, desc: 'low | medium | high | critical' },
    { name: 'summary', type: 'string', req: true, desc: 'Concise 1-sentence issue summary' },
    { name: 'needs_escalation', type: 'boolean', req: true, desc: 'True if engineering review is required' }
  ];

  const statsBar = document.createElement('div');
  statsBar.style.cssText = 'font-size:13px;font-weight:600;opacity:.85;';

  const outBox = document.createElement('textarea');
  outBox.readOnly = true;
  outBox.rows = 12;
  outBox.style.cssText = 'width:100%;font-family:monospace;font-size:12px;padding:12px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:#0f172a;color:#e2e8f0;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy System Prompt + JSON Schema';
  copyBtn.style.alignSelf = 'flex-start';

  const renderFields = () => {
    fieldsList.textContent = '';
    fields.forEach((f, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:grid;grid-template-columns:1.2fr .9fr 1.6fr auto auto;gap:8px;align-items:center;';

      const nInp = document.createElement('input');
      nInp.value = f.name;
      nInp.placeholder = 'field_name';
      nInp.style.cssText = 'padding:8px;border-radius:6px;border:1px solid var(--border,#cbd5e1);font-size:13px;';
      nInp.oninput = () => { f.name = nInp.value.trim(); update(); };

      const tSel = document.createElement('select');
      tSel.style.cssText = 'padding:8px;border-radius:6px;border:1px solid var(--border,#cbd5e1);font-size:13px;';
      for (const t of ['string', 'number', 'boolean', 'array']) {
        const o = document.createElement('option');
        o.value = t;
        o.textContent = t;
        if (t === f.type) o.selected = true;
        tSel.appendChild(o);
      }
      tSel.onchange = () => { f.type = tSel.value; update(); };

      const dInp = document.createElement('input');
      dInp.value = f.desc;
      dInp.placeholder = 'Description';
      dInp.style.cssText = 'padding:8px;border-radius:6px;border:1px solid var(--border,#cbd5e1);font-size:13px;';
      dInp.oninput = () => { f.desc = dInp.value; update(); };

      const reqLbl = document.createElement('label');
      reqLbl.style.cssText = 'display:flex;align-items:center;gap:4px;font-size:12px;';
      const rChk = document.createElement('input');
      rChk.type = 'checkbox';
      rChk.checked = f.req;
      rChk.onchange = () => { f.req = rChk.checked; update(); };
      reqLbl.append(rChk, document.createTextNode('Req'));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn';
      delBtn.textContent = '×';
      delBtn.onclick = () => { fields.splice(idx, 1); renderFields(); update(); };

      row.append(nInp, tSel, dInp, reqLbl, delBtn);
      fieldsList.appendChild(row);
    });
  };

  const update = () => {
    const constraints = rulesF.el.value.split('\n').map(s => s.trim()).filter(Boolean).map(s => `- ${s}`).join('\n');
    const systemPrompt = `You are a ${roleF.el.value.trim()}.\n\nGoal:\n${goalF.el.value.trim()}\n\nConstraints:\n${constraints}`;

    const props = {};
    const required = [];
    for (const f of fields) {
      if (!f.name) continue;
      props[f.name] = { type: f.type, description: f.desc };
      if (f.req) required.push(f.name);
    }

    const payload = {
      system_instruction: systemPrompt,
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'structured_response',
          strict: true,
          schema: {
            type: 'object',
            properties: props,
            required,
            additionalProperties: false
          }
        }
      }
    };

    const jsonStr = JSON.stringify(payload, null, 2);
    outBox.value = jsonStr;
    const estTokens = Math.ceil(jsonStr.length / 4);
    statsBar.textContent = `Characters: ${jsonStr.length}  |  Est. Tokens: ~${estTokens}  |  Fields: ${Object.keys(props).length}`;
  };

  addFieldBtn.onclick = () => {
    fields.push({ name: `field_${fields.length + 1}`, type: 'string', req: true, desc: 'Describe this field' });
    renderFields();
    update();
  };

  for (const f of [roleF, goalF, rulesF]) f.el.oninput = update;

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(outBox.value);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy System Prompt + JSON Schema'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  root.append(grid, schemaHeader, fieldsList, statsBar, outBox, copyBtn);
  container.appendChild(root);

  renderFields();
  update();
}
