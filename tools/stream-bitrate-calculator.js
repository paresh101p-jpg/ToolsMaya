export function mount(container) {
  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;';

  const makeField = (label, type, val, opts = {}) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    wrap.textContent = label;
    let el;
    if (type === 'select') {
      el = document.createElement('select');
      for (const [v, t] of opts.items) {
        const o = document.createElement('option');
        o.value = String(v);
        o.textContent = t;
        if (String(v) === String(val)) o.selected = true;
        el.appendChild(o);
      }
    } else {
      el = document.createElement('input');
      el.type = 'number';
      el.value = String(val);
      if (opts.min !== undefined) el.min = String(opts.min);
      if (opts.step !== undefined) el.step = String(opts.step);
    }
    el.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
    wrap.appendChild(el);
    return { wrap, el };
  };

  const platF = makeField('Platform', 'select', 'twitch', {
    items: [['twitch', 'Twitch (6,000 kbps cap)'], ['youtube', 'YouTube Live (Up to 51,000 kbps)'], ['kick', 'Kick (8,000 kbps cap)']]
  });
  const resF = makeField('Resolution', 'select', '1080', {
    items: [['720', '720p (1280×720)'], ['1080', '1080p (1920×1080)'], ['1440', '1440p (2560×1440)'], ['2160', '4K (3840×2160)']]
  });
  const fpsF = makeField('Frame Rate (FPS)', 'select', '60', { items: [['30', '30 FPS'], ['60', '60 FPS']] });
  const motF = makeField('Game Motion', 'select', 'high', {
    items: [['low', 'Low (Just Chatting / Card)'], ['med', 'Medium (RPG / Strategy)'], ['high', 'High (FPS / Racing)']]
  });
  const upF = makeField('Your Upload Speed (Mbps)', 'number', 15, { min: 1, step: 1 });

  grid.append(platF.wrap, resF.wrap, fpsF.wrap, motF.wrap, upF.wrap);

  const cards = document.createElement('div');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:12px;';
  const makeCard = (t) => {
    const c = document.createElement('div');
    c.style.cssText = 'padding:14px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));';
    const l = document.createElement('div');
    l.style.cssText = 'font-size:12px;opacity:.75;font-weight:600;';
    l.textContent = t;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:20px;font-weight:700;margin-top:4px;';
    c.append(l, v);
    return { c, v };
  };

  const cVid = makeCard('Recommended Video Bitrate');
  const cAud = makeCard('Audio Bitrate');
  const cReqUp = makeCard('Min Upload Needed (+25%)');
  const cHeadroom = makeCard('Connection Status');
  cards.append(cVid.c, cAud.c, cReqUp.c, cHeadroom.c);

  const statusBox = document.createElement('div');
  statusBox.style.cssText = 'padding:12px 14px;border-radius:10px;font-size:13px;font-weight:600;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy OBS Bitrate Settings';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(grid, cards, statusBox, copyBtn);
  container.appendChild(root);

  let lastSummary = '';

  const update = () => {
    const plat = platF.el.value;
    const res = Number(resF.el.value);
    const fps = Number(fpsF.el.value);
    const mot = motF.el.value;
    const upMbps = Math.max(1, Number(upF.el.value) || 1);

    const baseMap = { 720: 3000, 1080: 6000, 1440: 12000, 2160: 25000 };
    let vKbps = baseMap[res] || 6000;
    if (fps === 30) vKbps *= 0.72;
    if (mot === 'low') vKbps *= 0.8;
    if (mot === 'high') vKbps *= 1.15;

    const cap = plat === 'twitch' ? 6000 : plat === 'kick' ? 8000 : 51000;
    vKbps = Math.min(cap, Math.round(vKbps / 100) * 100);
    const aKbps = 160;
    const reqMbps = ((vKbps + aKbps) / 1000) * 1.25;

    cVid.v.textContent = `${vKbps.toLocaleString()} kbps`;
    cAud.v.textContent = `${aKbps} kbps`;
    cReqUp.v.textContent = `${reqMbps.toFixed(1)} Mbps`;
    cHeadroom.v.textContent = upMbps >= reqMbps ? 'Stable' : 'Too Slow';

    if (upMbps >= reqMbps) {
      statusBox.style.background = 'rgba(16,185,129,.14)';
      statusBox.style.color = '#047857';
      statusBox.textContent = `Good to go! Your ${upMbps} Mbps upload comfortably covers ${reqMbps.toFixed(1)} Mbps needed for ${res}p${fps}.`;
    } else {
      statusBox.style.background = 'rgba(239,68,68,.14)';
      statusBox.color = '#b91c1c';
      statusBox.style.color = '#b91c1c';
      statusBox.textContent = `Warning: ${upMbps} Mbps upload is below ${reqMbps.toFixed(1)} Mbps needed. Drop to 720p or 30 FPS to avoid dropped frames.`;
    }

    lastSummary = [
      `OBS Stream Settings (${plat.toUpperCase()})`,
      `Resolution: ${res}p @ ${fps} FPS`,
      `Video Bitrate: ${vKbps} kbps (CBR) | Audio: ${aKbps} kbps`,
      `Min Upload Speed Needed: ${reqMbps.toFixed(1)} Mbps`
    ].join('\n');
  };

  for (const f of [platF, resF, fpsF, motF, upF]) {
    f.el.addEventListener('input', update);
    f.el.addEventListener('change', update);
  }

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy OBS Bitrate Settings'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
