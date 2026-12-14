// Tools Maya — Ovulation Calculator & Fertile Window
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const STORAGE_KEY = 'toolsmaya-ovulation-calculator';

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore */ }
  return { lmp: '', cycle: 28, period: 5, cycles: 3 };
}

function savePrefs(p) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) { /* ignore */ }
}

function fmtDate(d) {
  if (!d || !(d instanceof Date) || isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function addDays(date, days) {
  const d = new Date(date.getTime());
  d.setDate(d.getDate() + days);
  return d;
}

function parseDate(val) {
  if (!val) return null;
  const d = new Date(val + 'T00:00:00');
  return isNaN(d.getTime()) ? null : d;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export function mount(container) {
  if (!container) return;
  container.innerHTML = '';

  const prefs = loadPrefs();

  const root = document.createElement('div');
  root.className = 'ovul-tool';
  const style = document.createElement('style');
  style.textContent =
    '.ovul-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:760px;margin:0 auto;padding:16px;color:#111827;}' +
    '.ovul-tool *{box-sizing:border-box;}' +
    '.ovul-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}' +
    '.ovul-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}' +
    '.ovul-title em{font-weight:400;font-size:.9rem;color:#6b7280;}' +
    '.ovul-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:14px;}' +
    '.ovul-field{display:flex;flex-direction:column;gap:6px;min-width:0;}' +
    '.ovul-field label{font-size:.85rem;color:#374151;font-weight:600;}' +
    '.ovul-field input,.ovul-field select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;}' +
    '.ovul-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}' +
    '.ovul-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 14px;font-size:.92rem;cursor:pointer;color:#111827;}' +
    '.ovul-btn.primary{background:#db2777;color:#fff;border-color:#db2777;}' +
    '.ovul-btn:active{transform:translateY(1px);}' +
    '.ovul-note{font-size:.84rem;color:#6b7280;margin-top:10px;line-height:1.5;}' +
    '.ovul-results{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;}' +
    '.ovul-stat{background:#fdf2f8;border:1px solid #fbcfe8;border-radius:12px;padding:14px;min-width:0;}' +
    '.ovul-stat .k{font-size:.78rem;color:#9d174d;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}' +
    '.ovul-stat .v{font-size:1.1rem;font-weight:700;margin-top:6px;color:#111827;word-break:break-word;}' +
    '.ovul-stat .s{font-size:.8rem;color:#6b7280;margin-top:4px;}' +
    '.ovul-table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:10px;}' +
    '.ovul-table{width:100%;border-collapse:collapse;min-width:520px;font-size:.9rem;}' +
    '.ovul-table th,.ovul-table td{padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:left;white-space:nowrap;}' +
    '.ovul-table th{font-size:.78rem;color:#6b7280;text-transform:uppercase;letter-spacing:.04em;}' +
    '.ovul-badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:.75rem;font-weight:700;background:#fce7f3;color:#9d174d;}' +
    '.ovul-warn{background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;border-radius:10px;padding:10px 12px;font-size:.85rem;margin-top:10px;display:none;}' +
    '@media (max-width:640px){.ovul-grid,.ovul-results{grid-template-columns:1fr;}.ovul-card{padding:16px;}}';
  root.appendChild(style);

  const card = document.createElement('div');
  card.className = 'ovul-card';
  const title = document.createElement('h2');
  title.className = 'ovul-title';
  title.innerHTML = '<span aria-hidden="true">🌸</span> Ovulation Calculator & Fertile Window <em>— free, private, offline</em>';
  card.appendChild(title);

  const grid = document.createElement('div');
  grid.className = 'ovul-grid';

  function makeField(labelText, inputEl) {
    const wrap = document.createElement('div');
    wrap.className = 'ovul-field';
    const lab = document.createElement('label');
    lab.textContent = labelText;
    wrap.appendChild(lab);
    wrap.appendChild(inputEl);
    return wrap;
  }

  const lmpInp = document.createElement('input');
  lmpInp.type = 'date';
  lmpInp.value = prefs.lmp || '';

  const cycleInp = document.createElement('input');
  cycleInp.type = 'number'; cycleInp.min = '20'; cycleInp.max = '45'; cycleInp.value = String(prefs.cycle || 28);

  const periodInp = document.createElement('input');
  periodInp.type = 'number'; periodInp.min = '1'; periodInp.max = '10'; periodInp.value = String(prefs.period || 5);

  const cyclesInp = document.createElement('input');
  cyclesInp.type = 'number'; cyclesInp.min = '1'; cyclesInp.max = '6'; cyclesInp.value = String(prefs.cycles || 3);

  grid.appendChild(makeField('First day of last period (LMP)', lmpInp));
  grid.appendChild(makeField('Average cycle length (days)', cycleInp));
  grid.appendChild(makeField('Period length (days)', periodInp));
  grid.appendChild(makeField('Cycles to show', cyclesInp));
  card.appendChild(grid);

  const actions = document.createElement('div');
  actions.className = 'ovul-actions';
  const calcBtn = document.createElement('button');
  calcBtn.className = 'ovul-btn primary';
  calcBtn.textContent = 'Calculate';
  const resetBtn = document.createElement('button');
  resetBtn.className = 'ovul-btn';
  resetBtn.textContent = 'Reset';
  const copyBtn = document.createElement('button');
  copyBtn.className = 'ovul-btn';
  copyBtn.textContent = 'Copy result link';
  actions.appendChild(calcBtn);
  actions.appendChild(resetBtn);
  actions.appendChild(copyBtn);
  card.appendChild(actions);

  const warn = document.createElement('div');
  warn.className = 'ovul-warn';
  card.appendChild(warn);

  const note = document.createElement('div');
  note.className = 'ovul-note';
  note.textContent = 'Estimates are based on average cycle math. Ovulation can vary. For medical advice or contraception, consult a qualified clinician.';
  card.appendChild(note);
  root.appendChild(card);

  const resCard = document.createElement('div');
  resCard.className = 'ovul-card';
  const resTitle = document.createElement('div');
  resTitle.style.fontWeight = '700';
  resTitle.style.marginBottom = '10px';
  resTitle.textContent = 'Your fertile window estimate';
  resCard.appendChild(resTitle);

  const results = document.createElement('div');
  results.className = 'ovul-results';
  function stat(label, value, sub) {
    const box = document.createElement('div');
    box.className = 'ovul-stat';
    const k = document.createElement('div'); k.className = 'k'; k.textContent = label;
    const v = document.createElement('div'); v.className = 'v'; v.textContent = value;
    const s = document.createElement('div'); s.className = 's'; s.textContent = sub || '';
    box.appendChild(k); box.appendChild(v); box.appendChild(s);
    results.appendChild(box);
    return { v, s };
  }
  const ovStat = stat('Estimated ovulation', '—', 'Most likely ovulation day');
  const fertStat = stat('Fertile window', '—', 'Best chance to conceive');
  const nextStat = stat('Next period', '—', 'Estimated start date');
  const peakStat = stat('Peak fertility', '—', '1–2 days before ovulation');
  resCard.appendChild(results);
  root.appendChild(resCard);

  const tableCard = document.createElement('div');
  tableCard.className = 'ovul-card';
  const tTitle = document.createElement('div');
  tTitle.style.fontWeight = '700';
  tTitle.textContent = 'Upcoming cycles';
  tableCard.appendChild(tTitle);
  const tWrap = document.createElement('div');
  tWrap.className = 'ovul-table-wrap';
  const table = document.createElement('table');
  table.className = 'ovul-table';
  const thead = document.createElement('thead');
  const hr = document.createElement('tr');
  ['Cycle', 'Period starts', 'Fertile window', 'Ovulation (est.)', 'Next period'].forEach(h => {
    const th = document.createElement('th'); th.textContent = h; hr.appendChild(th);
  });
  thead.appendChild(hr);
  table.appendChild(thead);
  const tbody = document.createElement('tbody');
  table.appendChild(tbody);
  tWrap.appendChild(table);
  tableCard.appendChild(tWrap);
  root.appendChild(tableCard);

  container.appendChild(root);

  function showWarn(msg) {
    warn.textContent = msg;
    warn.style.display = msg ? 'block' : 'none';
  }

  function calculate() {
    const lmp = parseDate(lmpInp.value);
    const cycle = clamp(parseInt(cycleInp.value, 10) || 28, 20, 45);
    const period = clamp(parseInt(periodInp.value, 10) || 5, 1, 10);
    const cycles = clamp(parseInt(cyclesInp.value, 10) || 3, 1, 6);
    cycleInp.value = String(cycle);
    periodInp.value = String(period);
    cyclesInp.value = String(cycles);

    if (!lmp) {
      showWarn('Please select the first day of your last period.');
      ovStat.v.textContent = '—'; ovStat.s.textContent = 'Most likely ovulation day';
      fertStat.v.textContent = '—'; fertStat.s.textContent = 'Best chance to conceive';
      nextStat.v.textContent = '—'; nextStat.s.textContent = 'Estimated start date';
      peakStat.v.textContent = '—'; peakStat.s.textContent = '1–2 days before ovulation';
      while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
      return;
    }
    showWarn('');
    prefs.lmp = lmpInp.value;
    prefs.cycle = cycle; prefs.period = period; prefs.cycles = cycles;
    savePrefs(prefs);

    // Cycle 1 (based on entered LMP)
    const ov1 = addDays(lmp, cycle - 14);
    const fertStart1 = addDays(ov1, -5);
    const fertEnd1 = addDays(ov1, 1);
    const nextPeriod1 = addDays(lmp, cycle);

    ovStat.v.textContent = fmtDate(ov1);
    ovStat.s.textContent = 'Cycle day ' + (cycle - 14);
    fertStat.v.textContent = fmtDate(fertStart1) + ' – ' + fmtDate(fertEnd1);
    fertStat.s.textContent = '6-day fertile window';
    nextStat.v.textContent = fmtDate(nextPeriod1);
    nextStat.s.textContent = 'Cycle length: ' + cycle + ' days';
    peakStat.v.textContent = fmtDate(addDays(ov1, -1)) + ' – ' + fmtDate(ov1);
    peakStat.s.textContent = 'Highest chance days';

    while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
    for (let i = 0; i < cycles; i++) {
      const base = addDays(lmp, i * cycle);
      const ov = addDays(base, cycle - 14);
      const fs = addDays(ov, -5);
      const fe = addDays(ov, 1);
      const np = addDays(base, cycle);
      const tr = document.createElement('tr');
      const cells = [
        String(i + 1),
        fmtDate(base),
        fmtDate(fs) + ' – ' + fmtDate(fe),
        fmtDate(ov),
        fmtDate(np)
      ];
      cells.forEach((c, idx) => {
        const td = document.createElement('td');
        if (idx === 3) {
          const badge = document.createElement('span');
          badge.className = 'ovul-badge';
          badge.textContent = c;
          td.appendChild(badge);
        } else {
          td.textContent = c;
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    }
  }

  function reset() {
    lmpInp.value = '';
    cycleInp.value = '28';
    periodInp.value = '5';
    cyclesInp.value = '3';
    prefs.lmp = ''; prefs.cycle = 28; prefs.period = 5; prefs.cycles = 3;
    savePrefs(prefs);
    showWarn('');
    ovStat.v.textContent = '—'; fertStat.v.textContent = '—'; nextStat.v.textContent = '—'; peakStat.v.textContent = '—';
    while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
    history.replaceState(null, '', location.pathname + location.search);
  }

  function copyLink() {
    const url = new URL(location.href);
    url.searchParams.set('tool', 'ovulation-calculator-fertile-window');
    if (lmpInp.value) url.searchParams.set('lmp', lmpInp.value);
    url.searchParams.set('cycle', String(cycleInp.value || 28));
    url.searchParams.set('period', String(periodInp.value || 5));
    url.searchParams.set('cycles', String(cyclesInp.value || 3));
    const text = url.toString();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = 'Copy result link'; }, 1500);
      }).catch(() => { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); copyBtn.textContent = 'Copied!'; setTimeout(() => { copyBtn.textContent = 'Copy result link'; }, 1500); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  calcBtn.addEventListener('click', calculate);
  resetBtn.addEventListener('click', reset);
  copyBtn.addEventListener('click', copyLink);
  [lmpInp, cycleInp, periodInp, cyclesInp].forEach(el => {
    el.addEventListener('change', () => { if (lmpInp.value) calculate(); });
  });

  // Load from URL params
  try {
    const sp = new URLSearchParams(location.search);
    if (sp.get('lmp')) lmpInp.value = sp.get('lmp');
    if (sp.get('cycle')) cycleInp.value = sp.get('cycle');
    if (sp.get('period')) periodInp.value = sp.get('period');
    if (sp.get('cycles')) cyclesInp.value = sp.get('cycles');
  } catch (e) { /* ignore */ }

  if (lmpInp.value) calculate();
}
