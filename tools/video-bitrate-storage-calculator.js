export function mount(container) {
  const PRESETS = [
    { id: '1080p_yt', name: '1080p60 YouTube / H.264 (12 Mbps)', mbps: 12 },
    { id: '4k_yt', name: '4K30 YouTube / H.264 (45 Mbps)', mbps: 45 },
    { id: '4k60_pro', name: '4K60 High-Bitrate (68 Mbps)', mbps: 68 },
    { id: 'prores_422', name: '1080p ProRes 422 (147 Mbps)', mbps: 147 },
    { id: 'prores_4k', name: '4K ProRes 422 HQ (737 Mbps)', mbps: 737 },
    { id: 'stream_twitch', name: '1080p60 Live Stream (6 Mbps)', mbps: 6 },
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

  const presetSel = document.createElement('select');
  presetSel.style.cssText = inputStyle;
  PRESETS.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    presetSel.appendChild(opt);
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

  const minsInp = makeNumberInput(30, 0, 100000, 1);
  const mbpsInp = makeNumberInput(12, 0.1, 5000, 0.5);
  const audioKbpsInp = makeNumberInput(192, 0, 5000, 16);
  const cardGbInp = makeNumberInput(128, 1, 20000, 16);

  inputCard.appendChild(makeField('Video Codec / Quality Preset', presetSel));
  inputCard.appendChild(makeField('Recording Duration (Minutes)', minsInp));
  inputCard.appendChild(makeField('Video Bitrate (Mbps)', mbpsInp));
  inputCard.appendChild(makeField('Audio Bitrate (kbps)', audioKbpsInp));
  inputCard.appendChild(makeField('SD Card / Drive Size (GB)', cardGbInp));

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

  const gbStat = makeStat('Estimated File Size (GB)');
  const mbStat = makeStat('File Size (MB)');
  const gbHrStat = makeStat('Storage / Hour');
  const maxTimeStat = makeStat('Max Recording on Card');

  [gbStat, mbStat, gbHrStat, maxTimeStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Video Storage Estimate';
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
    const vMbps = Math.max(0.1, Number(mbpsInp.value) || 12);
    const aKbps = Math.max(0, Number(audioKbpsInp.value) || 0);
    const cardGb = Math.max(1, Number(cardGbInp.value) || 128);

    const totalMbps = vMbps + aKbps / 1000;
    const totalSeconds = mins * 60;
    const totalMB = (totalMbps * totalSeconds) / 8;
    const totalGB = totalMB / 1024;
    const gbPerHour = (totalMbps * 3600) / (8 * 1024);
    const maxHours = gbPerHour > 0 ? cardGb / gbPerHour : 0;

    gbStat.valEl.textContent = `${totalGB.toFixed(2)} GB`;
    mbStat.valEl.textContent = `${Math.round(totalMB).toLocaleString('en-US')} MB`;
    gbHrStat.valEl.textContent = `${gbPerHour.toFixed(2)} GB/hr`;
    maxTimeStat.valEl.textContent = `${maxHours.toFixed(1)} hrs`;

    lastSummary = [
      `Video Storage & Bitrate Estimate`,
      `Preset: ${presetSel.options[presetSel.selectedIndex].text}`,
      `Duration: ${mins} mins | Video: ${vMbps} Mbps | Audio: ${aKbps} kbps`,
      `Estimated Size: ${totalGB.toFixed(2)} GB (${Math.round(totalMB)} MB)`,
      `Storage Rate: ${gbPerHour.toFixed(2)} GB/hour`,
      `${cardGb} GB Card Capacity: ~${maxHours.toFixed(1)} hours`,
    ].join('\n');
  }

  presetSel.addEventListener('change', () => {
    const p = PRESETS.find((x) => x.id === presetSel.value);
    if (p) mbpsInp.value = String(p.mbps);
    calculate();
  });

  [minsInp, mbpsInp, audioKbpsInp, cardGbInp].forEach((el) => {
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
