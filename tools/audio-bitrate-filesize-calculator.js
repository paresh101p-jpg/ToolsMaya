export function mount(container) {
  const FORMATS = [
    { id: 'mp3_128', name: 'MP3 128 kbps (Standard Podcast)', kbps: 128 },
    { id: 'mp3_192', name: 'MP3 192 kbps (High Quality Podcast)', kbps: 192 },
    { id: 'mp3_320', name: 'MP3 320 kbps (Max MP3)', kbps: 320 },
    { id: 'aac_256', name: 'AAC 256 kbps (Apple/YouTube)', kbps: 256 },
    { id: 'wav_16', name: 'WAV 16-bit / 44.1kHz (CD Quality)', kbps: 1411.2 },
    { id: 'wav_24', name: 'WAV 24-bit / 48kHz (Studio Master)', kbps: 2304 },
  ];

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inputCard = document.createElement('div');
  inputCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const formatSel = document.createElement('select');
  formatSel.style.cssText = inputStyle;
  FORMATS.forEach((f) => {
    const opt = document.createElement('option');
    opt.value = f.id;
    opt.textContent = f.name;
    formatSel.appendChild(opt);
  });

  function makeNumberInput(val, min, max, step) {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.value = String(val);
    if (min !== undefined) inp.min = String(min);
    if (max !== undefined) inp.max = String(max);
    if (step !== undefined) inp.step = String(step);
    inp.style.cssText = inputStyle;
    return inp;
  }

  const minsInp = makeNumberInput(45, 0, 10000, 1);
  const secsInp = makeNumberInput(0, 0, 59, 1);
  const bitrateInp = makeNumberInput(128, 8, 10000, 1);

  inputCard.appendChild(makeField('Audio Format Preset', formatSel));
  inputCard.appendChild(makeField('Duration (Minutes)', minsInp));
  inputCard.appendChild(makeField('Duration (Seconds)', secsInp));
  inputCard.appendChild(makeField('Bitrate (kbps)', bitrateInp));

  const resultsCard = document.createElement('div');
  resultsCard.style.cssText = cardStyle;

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:14px;';

  function makeStat(title) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.25rem;font-weight:700;color:var(--text,#f3f4f6);';
    box.appendChild(t);
    box.appendChild(v);
    return { box, valEl: v };
  }

  const mbStat = makeStat('Estimated File Size (MB)');
  const gbStat = makeStat('File Size (GB)');
  const durStat = makeStat('Total Duration');
  const rateStat = makeStat('Data Rate (MB / min)');

  [mbStat, gbStat, durStat, rateStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Audio Estimate';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  resultsCard.appendChild(grid);
  resultsCard.appendChild(actions);

  wrap.appendChild(inputCard);
  wrap.appendChild(resultsCard);
  container.replaceChildren(wrap);

  let lastSummary = '';

  function calculate() {
    const mins = Math.max(0, Number(minsInp.value) || 0);
    const secs = Math.min(59, Math.max(0, Number(secsInp.value) || 0));
    const kbps = Math.max(1, Number(bitrateInp.value) || 128);

    const totalSeconds = mins * 60 + secs;
    const totalMB = (kbps * totalSeconds) / 8192;
    const totalGB = totalMB / 1024;
    const mbPerMin = (kbps * 60) / 8192;

    mbStat.valEl.textContent = `${totalMB.toFixed(2)} MB`;
    gbStat.valEl.textContent = `${totalGB.toFixed(3)} GB`;
    durStat.valEl.textContent = `${mins}m ${secs}s`;
    rateStat.valEl.textContent = `${mbPerMin.toFixed(2)} MB/m`;

    lastSummary = [
      `Audio File Size Estimate`,
      `Format: ${formatSel.options[formatSel.selectedIndex].text}`,
      `Duration: ${mins}m ${secs}s (${totalSeconds}s)`,
      `Bitrate: ${kbps} kbps`,
      `Estimated Size: ${totalMB.toFixed(2)} MB (${totalGB.toFixed(3)} GB)`,
    ].join('\n');
  }

  formatSel.addEventListener('change', () => {
    const f = FORMATS.find((x) => x.id === formatSel.value);
    if (f) bitrateInp.value = String(f.kbps);
    calculate();
  });

  [minsInp, secsInp, bitrateInp].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  calculate();
}
