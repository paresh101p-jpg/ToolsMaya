export function mount(container) {
  const sampleJson = JSON.stringify([
    { id: 101, name: 'Aarav', plan: 'Pro', metrics: { mrr: 49, country: 'IN' } },
    { id: 102, name: 'Maya', plan: 'Team', metrics: { mrr: 199, country: 'US' } },
    { id: 103, name: 'Elena', plan: 'Free', metrics: { mrr: 0, country: 'DE' } }
  ], null, 2);

  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:14px;';

  const topRow = document.createElement('div');
  topRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;';
  const lbl = document.createElement('strong');
  lbl.textContent = 'Paste JSON Array or Object';

  const ctrlGroup = document.createElement('div');
  ctrlGroup.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;';
  const delimSel = document.createElement('select');
  delimSel.style.cssText = 'padding:8px 10px;border-radius:8px;border:1px solid var(--border,#cbd5e1);font-size:13px;';
  for (const [v, t] of [[',', 'Comma (,)'], [';', 'Semicolon (;)'], ['\t', 'Tab (TSV)']]) {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = t;
    delimSel.appendChild(o);
  }
  const sampleBtn = document.createElement('button');
  sampleBtn.type = 'button';
  sampleBtn.className = 'btn';
  sampleBtn.textContent = 'Load Sample';
  ctrlGroup.append(delimSel, sampleBtn);
  topRow.append(lbl, ctrlGroup);

  const jsonInp = document.createElement('textarea');
  jsonInp.rows = 7;
  jsonInp.value = sampleJson;
  jsonInp.style.cssText = 'width:100%;font-family:monospace;font-size:12px;padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;';

  const statusBox = document.createElement('div');
  statusBox.style.cssText = 'font-size:13px;font-weight:600;';

  const tableWrap = document.createElement('div');
  tableWrap.style.cssText = 'overflow-x:auto;border:1px solid var(--border,#cbd5e1);border-radius:10px;';

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.className = 'btn btn-primary';
  dlBtn.textContent = 'Download CSV (Excel-Ready)';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn';
  copyBtn.textContent = 'Copy CSV';
  btnRow.append(dlBtn, copyBtn);

  root.append(topRow, jsonInp, statusBox, tableWrap, btnRow);
  container.appendChild(root);

  let lastCsv = '';

  const flatten = (obj, prefix = '', res = {}) => {
    for (const [k, v] of Object.entries(obj || {})) {
      const key = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        flatten(v, key, res);
      } else {
        res[key] = Array.isArray(v) ? JSON.stringify(v) : v;
      }
    }
    return res;
  };

  const escCell = (val, delim) => {
    const s = val === null || val === undefined ? '' : String(val);
    if (s.includes('"') || s.includes('\n') || s.includes(delim)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const update = () => {
    tableWrap.textContent = '';
    try {
      const parsed = JSON.parse(jsonInp.value);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      const flatRows = arr.map(item => (item && typeof item === 'object' ? flatten(item) : { value: item }));
      const headers = [...new Set(flatRows.flatMap(r => Object.keys(r)))];
      const delim = delimSel.value;

      const lines = [headers.map(h => escCell(h, delim)).join(delim)];
      for (const r of flatRows) {
        lines.push(headers.map(h => escCell(r[h], delim)).join(delim));
      }
      lastCsv = lines.join('\n');
      statusBox.style.color = '#059669';
      statusBox.textContent = `Ready: ${flatRows.length} rows × ${headers.length} columns`;

      const tbl = document.createElement('table');
      tbl.style.cssText = 'width:100%;border-collapse:collapse;font-size:12px;';
      const thead = document.createElement('thead');
      const htr = document.createElement('tr');
      for (const h of headers) {
        const th = document.createElement('th');
        th.textContent = h;
        th.style.cssText = 'text-align:left;padding:8px 10px;border-bottom:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.1));';
        htr.appendChild(th);
      }
      thead.appendChild(htr);
      const tbody = document.createElement('tbody');
      for (const r of flatRows.slice(0, 50)) {
        const tr = document.createElement('tr');
        for (const h of headers) {
          const td = document.createElement('td');
          td.textContent = r[h] === undefined ? '' : String(r[h]);
          td.style.cssText = 'padding:7px 10px;border-bottom:1px solid var(--border,#e2e8f0);';
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }
      tbl.append(thead, tbody);
      tableWrap.appendChild(tbl);
    } catch (err) {
      lastCsv = '';
      statusBox.style.color = '#ef4444';
      statusBox.textContent = `Invalid JSON: ${err.message}`;
    }
  };

  jsonInp.oninput = update;
  delimSel.onchange = update;
  sampleBtn.onclick = () => { jsonInp.value = sampleJson; update(); };

  dlBtn.onclick = () => {
    if (!lastCsv) return;
    const blob = new Blob(['\uFEFF' + lastCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'converted-data.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  copyBtn.onclick = async () => {
    if (!lastCsv) return;
    try {
      await navigator.clipboard.writeText(lastCsv);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy CSV'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
