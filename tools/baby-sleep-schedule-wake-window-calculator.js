// Tools Maya — Baby Sleep Schedule & Wake Window Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const STORAGE_KEY = 'toolsmaya-baby-sleep-schedule';

const AGE_BANDS = [
  { min: 0, max: 1, label: '0–4 weeks (newborn)', wake: '35–60 min', naps: '4–8', napLen: '20 min – 2 hrs', daySleep: '6–8 hrs', nightSleep: '8–9 hrs (broken)', total: '14–17 hrs', bedtime: '8:00–10:00 pm', note: 'Sleep is irregular. Follow sleepy cues and feed on demand.' },
  { min: 1, max: 2, label: '1–2 months', wake: '45–75 min', naps: '4–6', napLen: '30 min – 2 hrs', daySleep: '5–6 hrs', nightSleep: '9–10 hrs (broken)', total: '14–17 hrs', bedtime: '8:00–10:00 pm', note: 'Wake windows are short. Watch for yawns, red eyebrows, and fussiness.' },
  { min: 2, max: 3, label: '2–3 months', wake: '60–90 min', naps: '4–5', napLen: '45 min – 2 hrs', daySleep: '4–5 hrs', nightSleep: '10–11 hrs', total: '14–16 hrs', bedtime: '7:30–9:30 pm', note: 'A loose routine may start forming. Morning wake time helps anchor the day.' },
  { min: 3, max: 4, label: '3–4 months', wake: '75–120 min', naps: '3–4', napLen: '1–2 hrs', daySleep: '3.5–5 hrs', nightSleep: '10–11 hrs', total: '14–16 hrs', bedtime: '7:00–9:00 pm', note: 'The 4-month sleep shift can happen. Keep routines calming and consistent.' },
  { min: 4, max: 6, label: '4–6 months', wake: '1.5–2.5 hrs', naps: '3', napLen: '1–2 hrs', daySleep: '3–4 hrs', nightSleep: '10–11 hrs', total: '13–15 hrs', bedtime: '7:00–8:30 pm', note: 'Many babies settle into 3 naps. Aim for age-appropriate wake windows.' },
  { min: 6, max: 9, label: '6–9 months', wake: '2–3 hrs', naps: '2–3', napLen: '1–1.5 hrs', daySleep: '2.5–3.5 hrs', nightSleep: '10–12 hrs', total: '13–15 hrs', bedtime: '7:00–8:00 pm', note: 'Most babies move toward 2 naps. A consistent bedtime routine helps.' },
  { min: 9, max: 12, label: '9–12 months', wake: '2.5–3.5 hrs', naps: '2', napLen: '1–1.5 hrs', daySleep: '2–3 hrs', nightSleep: '10–12 hrs', total: '13–14 hrs', bedtime: '7:00–8:00 pm', note: 'Two naps usually work well. Watch for signs of the 2-to-1 nap transition later.' },
  { min: 12, max: 15, label: '12–15 months', wake: '3–4 hrs', naps: '1–2', napLen: '1–2 hrs', daySleep: '2–3 hrs', nightSleep: '10–12 hrs', total: '12–14 hrs', bedtime: '7:00–8:00 pm', note: 'Some toddlers start resisting the second nap. Transition gradually if needed.' },
  { min: 15, max: 18, label: '15–18 months', wake: '4–5 hrs', naps: '1', napLen: '1.5–2.5 hrs', daySleep: '1.5–2.5 hrs', nightSleep: '10–12 hrs', total: '12–14 hrs', bedtime: '7:00–8:00 pm', note: 'Most toddlers are on one nap. Keep wake windows balanced to avoid overtiredness.' },
  { min: 18, max: 24, label: '18–24 months', wake: '5–6 hrs', naps: '1', napLen: '1.5–2.5 hrs', daySleep: '1.5–2.5 hrs', nightSleep: '10–12 hrs', total: '11–14 hrs', bedtime: '7:00–8:00 pm', note: 'One midday nap is typical. A predictable routine supports smoother bedtimes.' },
  { min: 24, max: 36, label: '2–3 years', wake: '5–6 hrs', naps: '0–1', napLen: '1–2 hrs (if napping)', daySleep: '0–2 hrs', nightSleep: '10–12 hrs', total: '11–14 hrs', bedtime: '7:00–8:30 pm', note: 'Some children drop the nap. Quiet time can replace a nap on no-nap days.' },
  { min: 36, max: 60, label: '3–5 years', wake: '12+ hrs (daytime)', naps: '0', napLen: '—', daySleep: '0 hrs', nightSleep: '10–13 hrs', total: '10–13 hrs', bedtime: '7:00–8:30 pm', note: 'Most preschoolers no longer nap. Consistent bedtime and wind-down matter most.' }
];

function loadPrefs() {
  try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) return JSON.parse(raw); } catch (e) { /* ignore */ }
  return { months: 6, useBirthDate: false, birthDate: '' };
}
function savePrefs(p) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) { /* ignore */ } }

function monthsFromBirthDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return null;
  const now = new Date();
  let months = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
  if (now.getDate() < d.getDate()) months -= 1;
  return Math.max(0, months);
}

function findBand(months) {
  const m = Math.max(0, Math.min(60, months));
  for (const b of AGE_BANDS) {
    if (m >= b.min && m < b.max) return b;
  }
  return AGE_BANDS[AGE_BANDS.length - 1];
}

export function mount(container) {
  if (!container) return;
  container.innerHTML = '';

  const prefs = loadPrefs();
  const root = document.createElement('div');
  root.className = 'bss-tool';

  const style = document.createElement('style');
  style.textContent =
    '.bss-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:820px;margin:0 auto;padding:16px;color:#111827;}' +
    '.bss-tool *{box-sizing:border-box;}' +
    '.bss-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}' +
    '.bss-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}' +
    '.bss-title em{font-weight:400;font-size:.9rem;color:#6b7280;}' +
    '.bss-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:14px;}' +
    '.bss-field{display:flex;flex-direction:column;gap:6px;min-width:0;}' +
    '.bss-field label{font-size:.85rem;color:#374151;font-weight:600;}' +
    '.bss-field input,.bss-field select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;}' +
    '.bss-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}' +
    '.bss-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 14px;font-size:.92rem;cursor:pointer;color:#111827;}' +
    '.bss-btn.primary{background:#7c3aed;color:#fff;border-color:#7c3aed;}' +
    '.bss-results{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;}' +
    '.bss-stat{background:#f5f3ff;border:1px solid #ddd6fe;border-radius:12px;padding:14px;min-width:0;}' +
    '.bss-stat .k{font-size:.75rem;color:#5b21b6;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}' +
    '.bss-stat .v{font-size:1.05rem;font-weight:700;margin-top:6px;color:#111827;word-break:break-word;}' +
    '.bss-stat .s{font-size:.78rem;color:#6b7280;margin-top:4px;}' +
    '.bss-note{margin-top:12px;background:#faf5ff;border:1px solid #e9d5ff;border-radius:10px;padding:12px;font-size:.9rem;color:#4c1d95;line-height:1.5;}' +
    '.bss-disclaimer{margin-top:10px;font-size:.8rem;color:#6b7280;line-height:1.5;}' +
    '.bss-table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:10px;}' +
    '.bss-table{width:100%;border-collapse:collapse;min-width:700px;font-size:.85rem;}' +
    '.bss-table th,.bss-table td{padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:left;vertical-align:top;}' +
    '.bss-table th{font-size:.75rem;color:#6b7280;text-transform:uppercase;letter-spacing:.04em;}' +
    '.bss-row-active{background:#f5f3ff;}' +
    '@media (max-width:700px){.bss-grid{grid-template-columns:1fr;}.bss-results{grid-template-columns:1fr;}.bss-card{padding:16px;}}';
  root.appendChild(style);

  const card = document.createElement('div');
  card.className = 'bss-card';
  const title = document.createElement('h2');
  title.className = 'bss-title';
  title.innerHTML = '<span aria-hidden="true">🌙</span> Baby Sleep Schedule & Wake Window Calculator <em>— free, private, offline</em>';
  card.appendChild(title);

  const grid = document.createElement('div');
  grid.className = 'bss-grid';

  const modeField = document.createElement('div'); modeField.className = 'bss-field';
  const modeLab = document.createElement('label'); modeLab.textContent = 'Enter age by';
  const modeSel = document.createElement('select');
  [['months','Age in months'],['birthdate','Birth date']].forEach(([v,t])=>{ const o=document.createElement('option'); o.value=v; o.textContent=t; modeSel.appendChild(o); });
  modeSel.value = prefs.useBirthDate ? 'birthdate' : 'months';
  modeField.appendChild(modeLab); modeField.appendChild(modeSel);

  const ageField = document.createElement('div'); ageField.className = 'bss-field';
  const ageLab = document.createElement('label'); ageLab.textContent = 'Baby age (months)';
  const ageInp = document.createElement('input'); ageInp.type='number'; ageInp.min='0'; ageInp.max='60'; ageInp.value=String(prefs.months ?? 6);
  ageField.appendChild(ageLab); ageField.appendChild(ageInp);

  const birthField = document.createElement('div'); birthField.className = 'bss-field';
  const birthLab = document.createElement('label'); birthLab.textContent = 'Birth date';
  const birthInp = document.createElement('input'); birthInp.type='date'; birthInp.value=prefs.birthDate || '';
  birthField.appendChild(birthLab); birthField.appendChild(birthInp);

  grid.appendChild(modeField);
  grid.appendChild(ageField);
  grid.appendChild(birthField);
  card.appendChild(grid);

  const actions = document.createElement('div'); actions.className='bss-actions';
  const calcBtn=document.createElement('button'); calcBtn.className='bss-btn primary'; calcBtn.textContent='Show sleep schedule';
  const copyBtn=document.createElement('button'); copyBtn.className='bss-btn'; copyBtn.textContent='Copy result link';
  actions.appendChild(calcBtn); actions.appendChild(copyBtn);
  card.appendChild(actions);
  root.appendChild(card);

  const resCard=document.createElement('div'); resCard.className='bss-card';
  const resTitle=document.createElement('div'); resTitle.style.fontWeight='700'; resTitle.style.marginBottom='10px'; resTitle.textContent='Recommended schedule';
  resCard.appendChild(resTitle);
  const stats=document.createElement('div'); stats.className='bss-results';
  function mkStat(k, v, s){
    const box=document.createElement('div'); box.className='bss-stat';
    const kk=document.createElement('div'); kk.className='k'; kk.textContent=k;
    const vv=document.createElement('div'); vv.className='v'; vv.textContent=v;
    const ss=document.createElement('div'); ss.className='s'; ss.textContent=s;
    box.appendChild(kk); box.appendChild(vv); box.appendChild(ss); stats.appendChild(box);
    return {vv, ss};
  }
  const ageOut = mkStat('Age range','—','Based on your input');
  const wakeOut = mkStat('Wake window','—','Time awake between sleeps');
  const napsOut = mkStat('Naps per day','—','Typical range');
  const dayOut = mkStat('Daytime sleep','—','Total nap sleep');
  const nightOut = mkStat('Night sleep','—','Overnight sleep');
  const totalOut = mkStat('Total sleep','—','In 24 hours');
  resCard.appendChild(stats);
  const note=document.createElement('div'); note.className='bss-note'; note.textContent='Select an age to see guidance.';
  resCard.appendChild(note);
  const disclaimer=document.createElement('div'); disclaimer.className='bss-disclaimer';
  disclaimer.textContent='General guidance only. Every baby is different. For sleep concerns, prematurity adjustments, or medical questions, talk with your pediatrician or a qualified child health professional.';
  resCard.appendChild(disclaimer);
  root.appendChild(resCard);

  const tableCard=document.createElement('div'); tableCard.className='bss-card';
  const tTitle=document.createElement('div'); tTitle.style.fontWeight='700'; tTitle.textContent='Wake windows & sleep by age';
  tableCard.appendChild(tTitle);
  const tWrap=document.createElement('div'); tWrap.className='bss-table-wrap';
  const table=document.createElement('table'); table.className='bss-table';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['Age','Wake window','Naps','Day sleep','Night sleep','Total','Bedtime'].forEach(h=>{ const th=document.createElement('th'); th.textContent=h; hr.appendChild(th); });
  thead.appendChild(hr); table.appendChild(thead);
  const tbody=document.createElement('tbody'); table.appendChild(tbody); tWrap.appendChild(table); tableCard.appendChild(tWrap);
  root.appendChild(tableCard);
  container.appendChild(root);

  function renderTable(active){
    while(tbody.firstChild) tbody.removeChild(tbody.firstChild);
    AGE_BANDS.forEach(b=>{
      const tr=document.createElement('tr');
      if (active && b.label===active.label) tr.className='bss-row-active';
      [b.label,b.wake,b.naps,b.daySleep,b.nightSleep,b.total,b.bedtime].forEach(v=>{ const td=document.createElement('td'); td.textContent=v; tr.appendChild(td); });
      tbody.appendChild(tr);
    });
  }

  function syncMode(){
    const byBirth = modeSel.value === 'birthdate';
    ageField.style.display = byBirth ? 'none' : 'flex';
    birthField.style.display = byBirth ? 'flex' : 'none';
  }

  function calculate(){
    let months = parseInt(ageInp.value, 10);
    if (modeSel.value === 'birthdate') {
      const m = monthsFromBirthDate(birthInp.value);
      if (m === null) { note.textContent = 'Please select a valid birth date.'; return; }
      months = m;
      ageInp.value = String(months);
    }
    if (isNaN(months)) months = 0;
    months = Math.max(0, Math.min(60, months));
    ageInp.value = String(months);
    prefs.months = months;
    prefs.useBirthDate = modeSel.value === 'birthdate';
    prefs.birthDate = birthInp.value || '';
    savePrefs(prefs);

    const band = findBand(months);
    ageOut.vv.textContent = band.label;
    ageOut.ss.textContent = months + ' month' + (months === 1 ? '' : 's') + ' old';
    wakeOut.vv.textContent = band.wake;
    wakeOut.ss.textContent = 'Time awake between sleeps';
    napsOut.vv.textContent = band.naps;
    napsOut.ss.textContent = 'Typical naps per day';
    dayOut.vv.textContent = band.daySleep;
    dayOut.ss.textContent = 'Total daytime sleep';
    nightOut.vv.textContent = band.nightSleep;
    nightOut.ss.textContent = 'Overnight sleep';
    totalOut.vv.textContent = band.total;
    totalOut.ss.textContent = 'In 24 hours';
    note.textContent = band.note + ' Suggested bedtime: ' + band.bedtime + '.';
    renderTable(band);
  }

  function copyLink(){
    const url = new URL(location.href);
    url.searchParams.set('tool','baby-sleep-schedule-wake-window-calculator');
    url.searchParams.set('months', String(ageInp.value || 0));
    url.searchParams.set('mode', modeSel.value);
    if (birthInp.value) url.searchParams.set('birth', birthInp.value);
    const text = url.toString();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(()=>fallbackCopy(text, done));
    } else { fallbackCopy(text, done); }
  }
  function fallbackCopy(text, done){
    const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px';
    document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){} document.body.removeChild(ta);
  }

  calcBtn.addEventListener('click', calculate);
  copyBtn.addEventListener('click', copyLink);
  modeSel.addEventListener('change', ()=>{ syncMode(); calculate(); });
  ageInp.addEventListener('change', calculate);
  birthInp.addEventListener('change', calculate);

  try {
    const sp = new URLSearchParams(location.search);
    if (sp.get('months')) ageInp.value = sp.get('months');
    if (sp.get('mode')) modeSel.value = sp.get('mode');
    if (sp.get('birth')) birthInp.value = sp.get('birth');
  } catch(e) {}

  syncMode();
  calculate();
}
