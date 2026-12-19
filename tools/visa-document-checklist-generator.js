/*
 * Visa Document Checklist Generator — 100% client-side, private.
 * Builds a document checklist for a visa application by destination,
 * nationality, trip purpose and duration. Check items off, add custom
 * items, copy/export CSV and print/save PDF. Nothing is uploaded.
 */

const card = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const labelStyle = 'display:block;font-size:0.8rem;font-weight:700;margin-top:10px;';
const btn = 'padding:10px 16px;border-radius:10px;border:none;background:var(--primary,#4f46e5);color:#fff;font-size:0.86rem;font-weight:700;cursor:pointer;';
const ghost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.86rem;font-weight:700;cursor:pointer;';
const smallBtn = 'padding:8px 10px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.78rem;font-weight:700;cursor:pointer;';

function h(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (k === 'style') node.style.cssText = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'class') node.className = v;
    else if (k === 'htmlFor') node.htmlFor = v;
    else if (k === 'checked') node.checked = !!v;
    else if (k === 'value') node.value = v;
    else if (k === 'type') node.type = v;
    else node.setAttribute(k, v);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    node.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
  }
  return node;
}
function n(v){ const x=parseFloat(v); return Number.isFinite(x)?x:0; }
function clamp(v,min,max){ return Math.min(max, Math.max(min,v)); }
function uid(){ return 'i' + Math.random().toString(36).slice(2,9); }

// Base documents required for most visa applications.
const BASE = {
  Identity: ['Passport (valid 6+ months beyond trip)', 'Old / previous passports (if any)'],
  Application: ['Signed visa application form', 'Visa application fee receipt'],
  Photos: ['2 recent passport-size photographs (white background)'],
  Travel: ['Confirmed round-trip flight itinerary', 'Hotel booking / accommodation proof for full stay'],
  Financial: ['Bank statements (last 3–6 months)', 'Income tax returns (last 1–2 years)'],
  Support: ['Travel insurance covering the Schengen / destination area', 'Cover letter explaining purpose of visit'],
  Ties: ['Employment letter / No-Objection Certificate from employer', 'Proof of address (utility bill / rental agreement)']
};

// Destination-specific additions.
const DEST_EXTRAS = {
  schengen: {
    Financial: ['Proof of paid accommodation for entire Schengen stay'],
    Support: ['Travel insurance minimum €30,000 coverage (Schengen requirement)'],
    Ties: ['Proof of strong ties to home country (property, family, job)']
  },
  usa: {
    Application: ['DS-160 confirmation page with barcode', 'SEVIS fee receipt (student / exchange visitors)'],
    Support: ['Invitation letter from US host (if visiting family / friends)'],
    Financial: ['Proof of funds to cover stay and return travel']
  },
  uk: {
    Application: ['Tuberculosis test certificate (if required by country)'],
    Financial: ['Proof of funds to cover stay and return travel'],
    Ties: ['Proof of strong ties to home country (property, family, job)']
  },
  canada: {
    Application: ['Family information form (IMM 5645)', 'Use of a Representative form (if applicable)'],
    Support: ['Proof of funds to cover stay and return travel'],
    Ties: ['Proof of strong ties to home country (property, family, job)']
  },
  australia: {
    Application: ['ImmiAccount application confirmation'],
    Health: ['Health examination / police clearance certificate (if requested)'],
    Financial: ['Proof of funds to cover stay and return travel']
  },
  uae: {
    Application: ['Confirmed return flight ticket', 'Hotel booking confirmed by UAE hotel'],
    Photos: ['4 recent passport-size photographs'],
    Financial: ['Bank statements (last 6 months)']
  }
};

// Trip-purpose additions.
const PURPOSE_EXTRAS = {
  tourism: { Support: ['Detailed day-by-day travel itinerary'] },
  business: {
    Documents: ['Invitation letter from host company', 'Business registration / trade licence of host'],
    Ties: ['Leave approval / NOC from employer']
  },
  student: {
    Documents: ['Admission letter from educational institution', 'Fee payment receipt'],
    Financial: ['Proof of funds for tuition and living expenses'],
    Ties: ['Proof of strong ties to home country']
  },
  work: {
    Documents: ['Work contract / offer letter from employer', 'Work permit approval copy'],
    Ties: ['Proof of strong ties to home country']
  },
  transit: { Travel: ['Confirmed onward ticket to third country'], Documents: ['Visa for final destination (if required)'] }
};

function makeItem(name, category, checked = false) { return { id: uid(), name, category, checked, custom: false }; }

function addUnique(list, name, category) {
  const norm = name.trim().toLowerCase();
  if (!norm) return;
  if (list.some(i => i.category === category && i.name.trim().toLowerCase() === norm)) return;
  list.push(makeItem(name, category, false));
}
function addMany(list, obj) {
  for (const [cat, items] of Object.entries(obj || {})) {
    for (const name of items) addUnique(list, name, cat);
  }
}

function buildList(opts) {
  const list = [];
  for (const [cat, items] of Object.entries(BASE)) for (const name of items) addUnique(list, name, cat);
  addMany(list, DEST_EXTRAS[opts.destination] || {});
  addMany(list, PURPOSE_EXTRAS[opts.purpose] || {});
  if (opts.duration && n(opts.duration) > 15) {
    addUnique(list, 'Detailed day-by-day travel itinerary', 'Travel');
    addUnique(list, 'Proof of funds to cover entire stay', 'Financial');
  }
  return list;
}

export function mount(container) {
  container.textContent = '';

  function field(id, label, type, value, attrs = {}) {
    const input = h('input', { id, type, value, style: inputStyle, ...attrs });
    return { wrap: h('div', {}, h('label', { style: labelStyle, htmlFor: id, text: label }), input), input };
  }

  const applicantName = field('vd-name', 'Applicant name (optional)', 'text', 'Alex Rivera');
  const destination = h('select', { id: 'vd-dest', style: inputStyle },
    h('option', { value: 'schengen', text: 'Schengen Area (Europe)', selected: 'selected' }),
    h('option', { value: 'usa', text: 'United States' }),
    h('option', { value: 'uk', text: 'United Kingdom' }),
    h('option', { value: 'canada', text: 'Canada' }),
    h('option', { value: 'australia', text: 'Australia' }),
    h('option', { value: 'uae', text: 'UAE / Dubai' }),
    h('option', { value: 'other', text: 'Other country' })
  );
  const nationality = field('vd-nat', 'Your nationality / passport country', 'text', 'India');
  const purpose = h('select', { id: 'vd-purpose', style: inputStyle },
    h('option', { value: 'tourism', text: 'Tourism / holiday', selected: 'selected' }),
    h('option', { value: 'business', text: 'Business / meeting' }),
    h('option', { value: 'student', text: 'Student / study' }),
    h('option', { value: 'work', text: 'Work / employment' }),
    h('option', { value: 'transit', text: 'Transit / layover' })
  );
  const duration = field('vd-duration', 'Planned stay (days)', 'number', '10', { min: '1', max: '365', step: '1' });

  const progressBar = h('div', { style: 'height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .12s linear;' });
  const progressLabel = h('span', { id: 'vd-progress-label', style: 'font-size:0.82rem;color:var(--muted);font-weight:700;', text: '0% complete' });
  const results = h('div', { id: 'vd-results' });
  let items = [];

  function setProgress() {
    const total = items.length;
    const done = items.filter(i => i.checked).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    progressBar.style.width = pct + '%';
    progressLabel.textContent = `${pct}% complete (${done}/${total})`;
  }

  function renderList() {
    results.textContent = '';
    const cats = [];
    for (const it of items) if (!cats.includes(it.category)) cats.push(it.category);
    const grid = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;' });
    cats.forEach(cat => {
      const catItems = items.filter(i => i.category === cat);
      const done = catItems.filter(i => i.checked).length;
      const box = h('div', { style: 'background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;' });
      box.appendChild(h('div', { style: 'display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:8px;' },
        h('div', { style: 'font-weight:800;font-size:0.92rem;', text: cat }),
        h('div', { style: 'font-size:0.74rem;color:var(--muted);font-weight:700;', text: `${done}/${catItems.length}` })
      ));
      catItems.forEach(item => {
        const cb = h('input', { type: 'checkbox', checked: item.checked });
        cb.style.width = '16px'; cb.style.height = '16px'; cb.style.flex = '0 0 auto';
        cb.addEventListener('change', () => { item.checked = cb.checked; setProgress(); });
        const row = h('label', { style: 'display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px dashed var(--border-outer);cursor:pointer;font-size:0.84rem;line-height:1.4;' });
        const txt = h('span', { text: item.name });
        if (item.checked) { txt.style.textDecoration = 'line-through'; txt.style.color = 'var(--muted)'; }
        const del = h('button', { type: 'button', text: '×', style: 'margin-left:auto;border:none;background:transparent;color:var(--muted);cursor:pointer;font-size:1rem;line-height:1;padding:0 2px;flex:0 0 auto;' });
        del.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); items = items.filter(x => x.id !== item.id); renderList(); setProgress(); });
        row.append(cb, txt, del);
        box.appendChild(row);
      });
      const addWrap = h('div', { style: 'display:flex;gap:6px;margin-top:10px;' });
      const addIn = h('input', { type: 'text', placeholder: 'Add item...', style: 'flex:1;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.8rem;' });
      const addBtn = h('button', { type: 'button', style: smallBtn, text: 'Add' });
      const doAdd = () => { const v = (addIn.value || '').trim(); if (!v) return; addUnique(items, v, cat); const added = items.find(i => i.category === cat && i.name.toLowerCase() === v.toLowerCase()); if (added) added.custom = true; addIn.value = ''; renderList(); setProgress(); };
      addBtn.addEventListener('click', doAdd);
      addIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); doAdd(); } });
      addWrap.append(addIn, addBtn);
      box.appendChild(addWrap);
      grid.appendChild(box);
    });
    results.appendChild(grid);
    setProgress();
  }

  function generate() {
    const base = buildList({
      destination: destination.value,
      purpose: purpose.value,
      duration: duration.input.value
    });
    const checkedKeys = new Set(items.filter(i => i.checked).map(i => i.category + '||' + i.name.toLowerCase()));
    const customOld = items.filter(i => i.custom);
    items = base;
    for (const c of customOld) addUnique(items, c.name, c.category);
    items.forEach(i => {
      if (checkedKeys.has(i.category + '||' + i.name.toLowerCase())) i.checked = true;
      const old = customOld.find(c => c.category === i.category && c.name.toLowerCase() === i.name.toLowerCase());
      if (old && old.checked) i.checked = true;
    });
    renderList();
  }

  function reportText() {
    const name = (applicantName.input.value || 'Applicant').trim() || 'Applicant';
    const total = items.length; const done = items.filter(i => i.checked).length;
    const lines = [
      `${name} — Visa Document Checklist`,
      `Destination: ${destination.options[destination.selectedIndex].text}`,
      `Purpose: ${purpose.options[purpose.selectedIndex].text} | Stay: ${duration.input.value} day(s) | Nationality: ${nationality.input.value}`,
      `Documents gathered: ${done}/${total}`,
      ''
    ];
    const cats = [];
    for (const it of items) if (!cats.includes(it.category)) cats.push(it.category);
    cats.forEach(cat => {
      lines.push(cat + ':');
      items.filter(i => i.category === cat).forEach(i => lines.push(`- [${i.checked ? 'x' : ' '}] ${i.name}`));
      lines.push('');
    });
    lines.push('Disclaimer: Requirements change. Always confirm with the destination embassy or consulate before applying.');
    return lines.join('\n');
  }

  function downloadCsv() {
    const rows = [['Category', 'Document', 'Gathered', 'Custom']];
    items.forEach(i => rows.push([i.category, i.name, i.checked ? 'Yes' : 'No', i.custom ? 'Yes' : 'No']));
    const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'visa-document-checklist.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function printList() {
    const name = (applicantName.input.value || 'Applicant').trim() || 'Applicant';
    const total = items.length; const done = items.filter(i => i.checked).length;
    const cats = [];
    for (const it of items) if (!cats.includes(it.category)) cats.push(it.category);
    let win = null;
    try { win = window.open('', '_blank'); } catch (e) { win = null; }
    if (!win || !win.document) {
      try { if (typeof window.alert === 'function') window.alert('Popup blocked. Please allow popups to print/save PDF.'); } catch (e) {}
      return;
    }
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const body = cats.map(cat => {
      const lis = items.filter(i => i.category === cat).map(i => `<li style="margin:6px 0;"><span style="display:inline-block;width:14px;height:14px;border:1px solid #555;border-radius:3px;margin-right:8px;vertical-align:middle;${i.checked ? 'background:#4f46e5;' : ''}"></span><span style="${i.checked ? 'text-decoration:line-through;color:#666;' : ''}">${esc(i.name)}</span></li>`).join('');
      return `<section style="break-inside:avoid;margin:0 0 16px;"><h2 style="font-size:16px;margin:0 0 8px;border-bottom:1px solid #ddd;padding-bottom:4px;">${esc(cat)}</h2><ul style="list-style:none;padding:0;margin:0;">${lis}</ul></section>`;
    }).join('');
    const printHtml = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(name)} - Visa Document Checklist</title>
      <style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px;color:#111;max-width:900px;margin:0 auto;} .meta{color:#444;margin-bottom:16px;font-size:14px;} @media print{button{display:none}}</style></head>
      <body><button onclick="window.print()" style="padding:10px 14px;border-radius:8px;border:1px solid #ccc;background:#fff;cursor:pointer;margin-bottom:16px;">Print / Save as PDF</button>
      <h1 style="margin:0 0 6px;font-size:28px;">${esc(name)} — Visa Document Checklist</h1>
      <div class="meta">${esc(destination.options[destination.selectedIndex].text)} · ${esc(purpose.options[purpose.selectedIndex].text)} · ${esc(duration.input.value)} day(s) · ${esc(nationality.input.value)} · Gathered ${done}/${total}</div>
      <div style="column-gap:24px;columns:2 320px;">${body}</div>
      <p style="margin-top:20px;font-size:12px;color:#666;">Generated with Tools Maya — https://toolsmaya.com<br>Disclaimer: Requirements change. Confirm with the destination embassy or consulate before applying.</p></body></html>`;
    const blob = new Blob([printHtml], { type: 'text/html' });
    win.location = URL.createObjectURL(blob);
  }

  const genBtn = h('button', { type: 'button', style: btn, id: 'vd-generate', text: 'Generate checklist' });
  const copyBtn = h('button', { type: 'button', style: ghost, id: 'vd-copy', text: 'Copy list' });
  const csvBtn = h('button', { type: 'button', style: ghost, id: 'vd-csv', text: 'Download CSV' });
  const printBtn = h('button', { type: 'button', style: ghost, id: 'vd-print', text: 'Print / Save PDF' });
  const resetBtn = h('button', { type: 'button', style: ghost, id: 'vd-reset', text: 'Reset' });
  const clearChecksBtn = h('button', { type: 'button', style: ghost, id: 'vd-clear-checks', text: 'Uncheck all' });

  genBtn.addEventListener('click', generate);
  copyBtn.addEventListener('click', async () => { try { await navigator.clipboard.writeText(reportText()); copyBtn.textContent = 'Copied!'; setTimeout(() => copyBtn.textContent = 'Copy list', 1500); } catch (e) { copyBtn.textContent = 'Select + copy'; } });
  csvBtn.addEventListener('click', downloadCsv);
  printBtn.addEventListener('click', printList);
  clearChecksBtn.addEventListener('click', () => { items.forEach(i => i.checked = false); renderList(); setProgress(); });
  resetBtn.addEventListener('click', () => {
    applicantName.input.value = 'Alex Rivera'; destination.value = 'schengen'; nationality.input.value = 'India';
    purpose.value = 'tourism'; duration.input.value = '10'; items = []; results.textContent = '';
    progressBar.style.width = '0%'; progressLabel.textContent = '0% complete';
  });

  container.appendChild(h('div', { style: 'display:grid;gap:14px;width:100%;min-width:0;' },
    h('section', { style: card },
      h('h3', { style: 'margin:0 0 8px;font-size:1.05rem;', text: 'Visa Document Checklist Generator' }),
      h('p', { style: 'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;', text: 'Build a document checklist for your visa application. Pick your destination, nationality, purpose and stay duration — then tick off documents as you gather them. Everything stays in your browser.' }),
      h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;' },
        applicantName.wrap,
        h('div', {}, h('label', { style: labelStyle, htmlFor: 'vd-dest', text: 'Destination' }), destination),
        h('div', {}, h('label', { style: labelStyle, htmlFor: 'vd-purpose', text: 'Trip purpose' }), purpose),
        nationality.wrap, duration.wrap
      ),
      h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;' }, genBtn, copyBtn, csvBtn, printBtn, clearChecksBtn, resetBtn, progressLabel),
      h('div', { style: 'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;margin-top:10px;' }, progressBar)
    ),
    h('section', { style: card },
      h('h3', { style: 'margin:0 0 10px;font-size:1rem;', text: 'Your document checklist' }),
      results,
      h('p', { style: 'font-size:0.78rem;color:var(--muted);margin-top:14px;line-height:1.55;', text: 'Tip: Generate a checklist, add your own embassy-specific documents, and check things off as you gather them. Use Print / Save PDF for a printable list.' })
    )
  ));

  generate();
}
