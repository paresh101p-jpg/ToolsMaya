export function mount(container) {
  const cities = [
    ['New York (UTC-5)', -5], ['Los Angeles (UTC-8)', -8], ['London (UTC+0)', 0],
    ['Berlin / Paris (UTC+1)', 1], ['Dubai (UTC+4)', 4], ['Mumbai / Delhi (UTC+5.5)', 5.5],
    ['Singapore (UTC+8)', 8], ['Tokyo (UTC+9)', 9], ['Sydney (UTC+10)', 10],
    ['Sao Paulo (UTC-3)', -3]
  ];

  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:12px;';

  const makeSelect = (label, defaultIdx) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    wrap.textContent = label;
    const sel = document.createElement('select');
    sel.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
    cities.forEach(([name, off], i) => {
      const o = document.createElement('option');
      o.value = String(off);
      o.textContent = name;
      if (i === defaultIdx) o.selected = true;
      sel.appendChild(o);
    });
    wrap.appendChild(sel);
    return { wrap, sel };
  };

  const fromF = makeSelect('Departure City', 0);
  const toF = makeSelect('Arrival City', 5);

  const wakeWrap = document.createElement('label');
  wakeWrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
  wakeWrap.textContent = 'Usual Wake-Up Time';
  const wakeInp = document.createElement('input');
  wakeInp.type = 'time';
  wakeInp.value = '07:00';
  wakeInp.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
  wakeWrap.appendChild(wakeInp);

  grid.append(fromF.wrap, toF.wrap, wakeWrap);

  const summaryBox = document.createElement('div');
  summaryBox.style.cssText = 'padding:14px;border-radius:10px;background:rgba(16,185,129,.12);color:#047857;font-size:14px;font-weight:600;';

  const planBox = document.createElement('div');
  planBox.style.cssText = 'padding:14px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));font-size:13px;display:flex;flex-direction:column;gap:6px;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy Jet Lag Recovery Plan';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(grid, summaryBox, planBox, copyBtn);
  container.appendChild(root);

  let lastSummary = '';

  const fmtHr = (h) => {
    const norm = ((h % 24) + 24) % 24;
    const hh = Math.floor(norm);
    const mm = Math.round((norm - hh) * 60);
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  };

  const update = () => {
    const fromOff = Number(fromF.sel.value);
    const toOff = Number(toF.sel.value);
    let diff = toOff - fromOff;
    if (diff > 12) diff -= 24;
    if (diff < -12) diff += 24;

    const absDiff = Math.abs(diff);
    const dir = diff > 0 ? 'Eastward (Advance Clock)' : diff < 0 ? 'Westward (Delay Clock)' : 'Same Timezone';
    const recDays = Math.max(1, Math.ceil(absDiff / 1.5));

    const [wh, wm] = (wakeInp.value || '07:00').split(':').map(Number);
    const wakeDec = wh + (wm || 0) / 60;

    summaryBox.textContent = `${absDiff}h ${dir} — Est. natural recovery: ~${recDays} day(s)`;

    const lines = [];
    if (diff === 0) {
      lines.push('No timezone shift needed. Stick to your normal sleep and light schedule.');
    } else if (diff > 0) {
      lines.push(`• 2 Days Before: Wake up ${fmtHr(wakeDec - 1)} and get 30m bright morning sunlight.`);
      lines.push(`• 1 Day Before: Wake up ${fmtHr(wakeDec - 2)} and avoid bright light after ${fmtHr(wakeDec + 12)}.`);
      lines.push(`• Arrival Day: Seek morning sunlight at ${fmtHr(wakeDec)}–${fmtHr(wakeDec + 2)} local time; avoid sunglasses in the morning.`);
      lines.push(`• Sleep Window: Aim for bed around ${fmtHr(wakeDec + 16)} local time.`);
    } else {
      lines.push(`• 2 Days Before: Stay up 1h later; get afternoon/evening light around ${fmtHr(wakeDec + 10)}.`);
      lines.push(`• 1 Day Before: Shift bedtime 2h later; wear sunglasses if out before ${fmtHr(wakeDec + 2)}.`);
      lines.push(`• Arrival Day: Seek late-afternoon light at ${fmtHr(wakeDec + 9)}–${fmtHr(wakeDec + 11)} local time.`);
      lines.push(`• Sleep Window: Aim for bed around ${fmtHr(wakeDec + 16)} local time.`);
    }

    planBox.textContent = '';
    const hdr = document.createElement('div');
    hdr.style.fontWeight = '700';
    hdr.textContent = 'Circadian Shift & Light Exposure Plan:';
    planBox.appendChild(hdr);
    for (const l of lines) {
      const p = document.createElement('div');
      p.textContent = l;
      planBox.appendChild(p);
    }

    lastSummary = [summaryBox.textContent, ...lines].join('\n');
  };

  fromF.sel.onchange = update;
  toF.sel.onchange = update;
  wakeInp.oninput = update;

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Jet Lag Recovery Plan'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
