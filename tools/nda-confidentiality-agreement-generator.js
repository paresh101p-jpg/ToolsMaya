export function mount(container) {
  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:12px;';

  const makeField = (label, type, val, opts = {}) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    wrap.textContent = label;
    let el;
    if (type === 'select') {
      el = document.createElement('select');
      for (const [v, t] of opts.items) {
        const o = document.createElement('option');
        o.value = v;
        o.textContent = t;
        if (v === val) o.selected = true;
        el.appendChild(o);
      }
    } else {
      el = document.createElement('input');
      el.type = type;
      el.value = String(val);
    }
    el.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
    wrap.appendChild(el);
    return { wrap, el };
  };

  const typeF = makeField('NDA Type', 'select', 'mutual', {
    items: [['mutual', 'Mutual NDA (Two-Way)'], ['oneway', 'One-Way NDA (Unilateral)']]
  });
  const partyAF = makeField('Disclosing Party Name', 'text', 'Acme Studio LLC');
  const partyBF = makeField('Receiving Party Name', 'text', 'Jordan Patel');
  const dateF = makeField('Effective Date', 'date', new Date().toISOString().slice(0, 10));
  const termF = makeField('Confidentiality Term (Years)', 'number', 3);
  const lawF = makeField('Governing Law / Jurisdiction', 'text', 'State of Delaware, USA');
  const purposeF = makeField('Business Purpose', 'text', 'Evaluating a potential software development partnership');

  grid.append(typeF.wrap, partyAF.wrap, partyBF.wrap, dateF.wrap, termF.wrap, lawF.wrap, purposeF.wrap);

  const outBox = document.createElement('textarea');
  outBox.readOnly = true;
  outBox.rows = 14;
  outBox.style.cssText = 'width:100%;font-family:Georgia,serif;font-size:13px;line-height:1.55;padding:14px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));color:inherit;';

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy NDA Text';
  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.className = 'btn';
  dlBtn.textContent = 'Download .TXT';
  btnRow.append(copyBtn, dlBtn);

  root.append(grid, outBox, btnRow);
  container.appendChild(root);

  const update = () => {
    const isMutual = typeF.el.value === 'mutual';
    const a = partyAF.el.value.trim() || '[Disclosing Party]';
    const b = partyBF.el.value.trim() || '[Receiving Party]';
    const dt = dateF.el.value || '[Effective Date]';
    const yrs = Math.max(1, Number(termF.el.value) || 2);
    const law = lawF.el.value.trim() || '[Jurisdiction]';
    const purpose = purposeF.el.value.trim() || '[Business Purpose]';

    const title = isMutual ? 'MUTUAL NON-DISCLOSURE AGREEMENT' : 'NON-DISCLOSURE AGREEMENT';
    const scope = isMutual
      ? `Each party ("Disclosing Party") may share Confidential Information with the other party ("Receiving Party") solely for: ${purpose}.`
      : `${a} ("Disclosing Party") may share Confidential Information with ${b} ("Receiving Party") solely for: ${purpose}.`;

    outBox.value = `${title}

This Agreement is entered into as of ${dt} by and between ${a} and ${b}.

1. PURPOSE
${scope}

2. CONFIDENTIAL INFORMATION
"Confidential Information" includes all non-public business, technical, financial, product, or customer information disclosed in writing, orally, or electronically, excluding information that is publicly available, already known, or independently developed.

3. OBLIGATIONS
The Receiving Party agrees to: (a) hold all Confidential Information in strict confidence; (b) not disclose it to third parties without prior written consent; and (c) use it solely for the Purpose stated above.

4. TERM
The confidentiality obligations under this Agreement shall remain in effect for ${yrs} year(s) from the Effective Date.

5. GOVERNING LAW
This Agreement shall be governed by and construed in accordance with the laws of ${law}.

IN WITNESS WHEREOF, the parties have executed this Agreement as of the Effective Date.

Party A: ${a}
Signature: _______________________   Date: _______________

Party B: ${b}
Signature: _______________________   Date: _______________`;
  };

  for (const f of [typeF, partyAF, partyBF, dateF, termF, lawF, purposeF]) {
    f.el.addEventListener('input', update);
    f.el.addEventListener('change', update);
  }

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(outBox.value);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy NDA Text'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  dlBtn.onclick = () => {
    const blob = new Blob([outBox.value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nda-agreement.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  update();
}
