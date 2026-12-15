/*
 * Streaming Bitrate Calculator for OBS (Twitch / YouTube / Kick)
 * 100% client-side. No uploads, no sign-up, no ads.
 * Recommends video/audio bitrate based on resolution, FPS, motion, encoder, and upload speed.
 * Shows BPP quality score, platform limits, and recording/storage estimates.
 */

const STORAGE_KEY = 'toolsmaya-obs-streaming-bitrate-calculator';

const PLATFORMS = {
  twitch: { name: 'Twitch', maxVideoKbps: 6000, maxTotalKbps: 6000, note: 'Twitch recommends 6000 kbps max video for most streamers (partners may vary). Audio is part of total budget.', keyframe: 2, audioDefault: 160 },
  youtube: { name: 'YouTube Live', maxVideoKbps: 51000, maxTotalKbps: 51000, note: 'YouTube allows higher bitrates. For 1080p60, 4500–9000 kbps is common; 4K can go much higher.', keyframe: 2, audioDefault: 128 },
  kick: { name: 'Kick', maxVideoKbps: 8000, maxTotalKbps: 8000, note: 'Kick currently allows up to around 8000 kbps for most streams. Check current Kick ingest limits before going live.', keyframe: 2, audioDefault: 160 },
  facebook: { name: 'Facebook Live', maxVideoKbps: 9000, maxTotalKbps: 9000, note: 'Facebook recommends up to 4000–9000 kbps video depending on resolution and FPS.', keyframe: 2, audioDefault: 128 },
  custom: { name: 'Custom', maxVideoKbps: 50000, maxTotalKbps: 50000, note: 'Custom mode: no strict platform cap applied. Use your ingest/server limit.', keyframe: 2, audioDefault: 160 }
};

const RESOLUTIONS = {
  '1080p': { w: 1920, h: 1080, label: '1080p (1920×1080)' },
  '936p':  { w: 1664, h: 936,  label: '936p (1664×936)' },
  '900p':  { w: 1600, h: 900,  label: '900p (1600×900)' },
  '720p':  { w: 1280, h: 720,  label: '720p (1280×720)' },
  '540p':  { w: 960,  h: 540,  label: '540p (960×540)' },
  '480p':  { w: 854,  h: 480,  label: '480p (854×480)' },
  'custom':{ w: 1920, h: 1080, label: 'Custom' }
};

const MOTION = {
  low:    { label: 'Low (just chatting, slides)', factor: 0.75 },
  medium: { label: 'Medium (gameplay, variety)', factor: 1.0 },
  high:   { label: 'High (FPS, racing, sports)', factor: 1.35 }
};

const ENCODERS = {
  x264:    { label: 'x264 (CPU)', efficiency: 1.0, note: 'CPU encoding. Great quality per bitrate, but needs a strong CPU.' },
  nvenc:   { label: 'NVENC / AMF / QuickSync (GPU)', efficiency: 1.1, note: 'Hardware encoder. Slightly less efficient than x264 slow, so it may need a bit more bitrate for the same look.' },
  av1:     { label: 'AV1 (modern GPU)', efficiency: 0.72, note: 'AV1 is more efficient at the same quality, but not all platforms/devices support it yet.' }
};

function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
function roundTo(n, step) { return Math.round(n / step) * step; }

function loadState() {
  try { const r = localStorage.getItem(STORAGE_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; }
}
function saveState(s) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) {} }

function computeRecommendation(input) {
  const res = RESOLUTIONS[input.resolution] || RESOLUTIONS['1080p'];
  const w = input.resolution === 'custom' ? clamp(Number(input.customW) || 1920, 160, 7680) : res.w;
  const h = input.resolution === 'custom' ? clamp(Number(input.customH) || 1080, 120, 4320) : res.h;
  const fps = clamp(Number(input.fps) || 30, 15, 120);
  const motion = MOTION[input.motion] || MOTION.medium;
  const encoder = ENCODERS[input.encoder] || ENCODERS.x264;
  const platform = PLATFORMS[input.platform] || PLATFORMS.custom;
  const uploadMbps = Math.max(0, Number(input.uploadMbps) || 0);
  const audioKbps = clamp(Number(input.audioKbps) || 160, 64, 320);

  const pixels = w * h;
  // Base BPP target: 0.1 is common baseline for H.264 live. Adjust by motion and encoder.
  const baseBpp = 0.1;
  const targetBpp = baseBpp * motion.factor * encoder.efficiency;
  let videoKbps = (targetBpp * pixels * fps) / 1000;

  // Practical floor/ceiling by resolution
  const minByRes = pixels >= 1920*1080 ? 2500 : pixels >= 1280*720 ? 1500 : 800;
  const maxByRes = pixels >= 3840*2160 ? 45000 : pixels >= 1920*1080 ? 12000 : pixels >= 1280*720 ? 8000 : 4000;
  videoKbps = clamp(videoKbps, minByRes, maxByRes);

  // Platform cap
  const cappedByPlatform = videoKbps > platform.maxVideoKbps;
  let recommendedVideoKbps = Math.min(videoKbps, platform.maxVideoKbps);
  recommendedVideoKbps = roundTo(recommendedVideoKbps, 50);

  // Upload constraint: keep total under 70% of upload by default
  let cappedByUpload = false;
  if (uploadMbps > 0) {
    const maxTotalFromUpload = uploadMbps * 1000 * 0.70;
    if ((recommendedVideoKbps + audioKbps) > maxTotalFromUpload) {
      recommendedVideoKbps = Math.max(500, roundTo(maxTotalFromUpload - audioKbps, 50));
      cappedByUpload = true;
    }
  }

  const totalKbps = recommendedVideoKbps + audioKbps;
  const totalMbps = totalKbps / 1000;
  const actualBpp = (recommendedVideoKbps * 1000) / (pixels * fps);

  let quality = 'Poor';
  let qualityColor = '#dc2626';
  if (actualBpp >= 0.12) { quality = 'Excellent'; qualityColor = '#16a34a'; }
  else if (actualBpp >= 0.09) { quality = 'Good'; qualityColor = '#22c55e'; }
  else if (actualBpp >= 0.06) { quality = 'OK (may blur on motion)'; qualityColor = '#f59e0b'; }
  else { quality = 'Poor (blocky on motion)'; qualityColor = '#dc2626'; }

  const neededUploadMbps = (totalKbps / 1000) / 0.70; // 70% headroom rule
  const headroomOk = uploadMbps <= 0 ? null : (uploadMbps >= neededUploadMbps);

  // Recording/storage estimates
  const gbPerHour = (totalKbps * 1000 / 8) * 3600 / (1024 * 1024 * 1024);
  const mbPerMinute = (totalKbps * 1000 / 8) * 60 / (1024 * 1024);

  return {
    w, h, fps, pixels, platform, encoder, motion,
    recommendedVideoKbps, audioKbps, totalKbps, totalMbps,
    actualBpp, quality, qualityColor,
    cappedByPlatform, cappedByUpload,
    uploadMbps, neededUploadMbps, headroomOk,
    gbPerHour, mbPerMinute,
    keyframe: platform.keyframe
  };
}

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary = 'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary = 'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';

export function mount(container) {
  container.textContent = '';
  const saved = loadState() || {};
  const state = {
    platform: PLATFORMS[saved.platform] ? saved.platform : 'twitch',
    resolution: RESOLUTIONS[saved.resolution] ? saved.resolution : '1080p',
    customW: Number(saved.customW) || 1920,
    customH: Number(saved.customH) || 1080,
    fps: [30, 60].includes(Number(saved.fps)) ? Number(saved.fps) : 60,
    motion: MOTION[saved.motion] ? saved.motion : 'medium',
    encoder: ENCODERS[saved.encoder] ? saved.encoder : 'nvenc',
    uploadMbps: saved.uploadMbps != null ? Number(saved.uploadMbps) : 10,
    audioKbps: Number(saved.audioKbps) || 160
  };

  const root = document.createElement('div');

  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  const title = document.createElement('div');
  title.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;';
  title.textContent = 'Streaming Bitrate Calculator for OBS';
  const desc = document.createElement('div');
  desc.style.cssText = 'font-size:0.85rem;color:var(--muted);line-height:1.6;';
  desc.textContent = 'Find the right bitrate for Twitch, YouTube, Kick, or Facebook Live. Get a recommended video bitrate, BPP quality score, upload headroom check, and recording size estimate. Runs 100% in your browser.';
  intro.appendChild(title); intro.appendChild(desc); root.appendChild(intro);

  const form = document.createElement('div');
  form.style.cssText = cardStyle;
  const formHead = document.createElement('div');
  formHead.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  formHead.textContent = 'Your stream settings';
  form.appendChild(formHead);

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;';

  function mkSelect(label, id, options, value) {
    const wrap = document.createElement('div');
    const lab = document.createElement('label'); lab.htmlFor=id; lab.style.cssText='font-size:0.82rem;color:var(--muted);display:block;'; lab.textContent=label;
    const sel = document.createElement('select'); sel.id=id; sel.style.cssText=inputStyle;
    options.forEach(([v, l]) => { const o=document.createElement('option'); o.value=v; o.textContent=l; if(v===value) o.selected=true; sel.appendChild(o); });
    wrap.appendChild(lab); wrap.appendChild(sel); grid.appendChild(wrap); return sel;
  }
  function mkInput(label, id, value, type, attrs) {
    const wrap = document.createElement('div');
    const lab = document.createElement('label'); lab.htmlFor=id; lab.style.cssText='font-size:0.82rem;color:var(--muted);display:block;'; lab.textContent=label;
    const inp = document.createElement('input'); inp.id=id; inp.type=type||'number'; inp.value=String(value); inp.style.cssText=inputStyle;
    if (attrs) Object.keys(attrs).forEach(k => inp.setAttribute(k, String(attrs[k])));
    wrap.appendChild(lab); wrap.appendChild(inp); grid.appendChild(wrap); return inp;
  }

  const platformSel = mkSelect('Platform', 'sbc-platform', Object.keys(PLATFORMS).map(k => [k, PLATFORMS[k].name]), state.platform);
  const resSel = mkSelect('Resolution', 'sbc-res', Object.keys(RESOLUTIONS).map(k => [k, RESOLUTIONS[k].label]), state.resolution);
  const fpsSel = mkSelect('Frame rate (FPS)', 'sbc-fps', [['30','30 FPS'],['60','60 FPS']], String(state.fps));
  const motionSel = mkSelect('Motion / content type', 'sbc-motion', Object.keys(MOTION).map(k => [k, MOTION[k].label]), state.motion);
  const encoderSel = mkSelect('Encoder', 'sbc-enc', Object.keys(ENCODERS).map(k => [k, ENCODERS[k].label]), state.encoder);
  const uploadInp = mkInput('Upload speed (Mbps)', 'sbc-up', state.uploadMbps, 'number', {min:'0', step:'0.1'});
  const audioSel = mkSelect('Audio bitrate', 'sbc-audio', [['96','96 kbps'],['128','128 kbps'],['160','160 kbps'],['192','192 kbps'],['256','256 kbps'],['320','320 kbps']], String(state.audioKbps));

  form.appendChild(grid);

  const customRow = document.createElement('div');
  customRow.style.cssText = 'display:none;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:10px;';
  const customW = mkInput('Custom width (px)', 'sbc-cw', state.customW, 'number', {min:'160', max:'7680', step:'1'});
  const customH = mkInput('Custom height (px)', 'sbc-ch', state.customH, 'number', {min:'120', max:'4320', step:'1'});
  // move them into customRow
  customRow.appendChild(customW.parentElement);
  customRow.appendChild(customH.parentElement);
  form.appendChild(customRow);

  const note = document.createElement('div');
  note.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:8px;background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.2);font-size:0.78rem;color:var(--muted);line-height:1.5;';
  form.appendChild(note);

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;align-items:center;';
  const calcBtn = document.createElement('button'); calcBtn.type='button'; calcBtn.textContent='Calculate bitrate'; calcBtn.style.cssText=btnPrimary;
  const resetBtn = document.createElement('button'); resetBtn.type='button'; resetBtn.textContent='Reset'; resetBtn.style.cssText=btnSecondary;
  const copyBtn = document.createElement('button'); copyBtn.type='button'; copyBtn.textContent='Copy summary'; copyBtn.style.cssText=btnSecondary;
  const exportBtn = document.createElement('button'); exportBtn.type='button'; exportBtn.textContent='Export .txt'; exportBtn.style.cssText=btnSecondary;
  actions.appendChild(calcBtn); actions.appendChild(resetBtn); actions.appendChild(copyBtn); actions.appendChild(exportBtn);
  form.appendChild(actions);

  const progWrap = document.createElement('div');
  progWrap.style.cssText = 'margin-top:10px;display:none;';
  const progTrack = document.createElement('div'); progTrack.style.cssText='width:100%;height:8px;background:#e5e7eb;border-radius:999px;overflow:hidden;';
  const progFill = document.createElement('div'); progFill.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#2563eb,#22c55e);border-radius:999px;transition:width 0.1s linear;';
  progTrack.appendChild(progFill);
  const progText = document.createElement('div'); progText.style.cssText='font-size:0.75rem;color:var(--muted);margin-top:4px;text-align:right;'; progText.textContent='0%';
  progWrap.appendChild(progTrack); progWrap.appendChild(progText);
  form.appendChild(progWrap);
  root.appendChild(form);

  const resultCard = document.createElement('div'); resultCard.style.cssText=cardStyle;
  const resHead = document.createElement('div'); resHead.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;'; resHead.textContent='Recommended settings';
  resultCard.appendChild(resHead);
  const resGrid = document.createElement('div'); resGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;';
  resultCard.appendChild(resGrid);
  const resMsg = document.createElement('div'); resMsg.style.cssText='margin-top:12px;font-size:0.84rem;color:var(--muted);line-height:1.7;'; resultCard.appendChild(resMsg);
  root.appendChild(resultCard);

  const tipsCard = document.createElement('div'); tipsCard.style.cssText=cardStyle;
  const tipsHead = document.createElement('div'); tipsHead.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;'; tipsHead.textContent='OBS quick settings (copy these)';
  tipsCard.appendChild(tipsHead);
  const tipsBody = document.createElement('div'); tipsBody.style.cssText='font-size:0.84rem;color:var(--text);line-height:1.8;'; tipsCard.appendChild(tipsBody);
  root.appendChild(tipsCard);

  container.appendChild(root);

  function statCard(label, value, color) {
    const card = document.createElement('div');
    card.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;';
    const l = document.createElement('div'); l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:4px;'; l.textContent=label;
    const v = document.createElement('div'); v.style.cssText='font-size:1.2rem;font-weight:800;color:'+(color||'var(--text)')+';word-break:break-word;'; v.textContent=value;
    card.appendChild(l); card.appendChild(v); return card;
  }

  function syncNote() {
    const p = PLATFORMS[platformSel.value] || PLATFORMS.custom;
    note.textContent = p.name + ': ' + p.note;
    customRow.style.display = resSel.value === 'custom' ? 'grid' : 'none';
  }

  function readInput() {
    return {
      platform: platformSel.value,
      resolution: resSel.value,
      customW: customW.value,
      customH: customH.value,
      fps: Number(fpsSel.value),
      motion: motionSel.value,
      encoder: encoderSel.value,
      uploadMbps: Number(uploadInp.value),
      audioKbps: Number(audioSel.value)
    };
  }

  let lastResult = null;
  let lastSummary = '';

  function renderResult() {
    const input = readInput();
    state.platform=input.platform; state.resolution=input.resolution; state.customW=Number(input.customW)||1920; state.customH=Number(input.customH)||1080; state.fps=input.fps; state.motion=input.motion; state.encoder=input.encoder; state.uploadMbps=input.uploadMbps; state.audioKbps=input.audioKbps;
    saveState(state);

    const r = computeRecommendation(input);
    lastResult = r;
    resGrid.textContent = '';
    resMsg.textContent = '';

    resGrid.appendChild(statCard('Video bitrate', r.recommendedVideoKbps.toLocaleString('en-US') + ' kbps', '#2563eb'));
    resGrid.appendChild(statCard('Audio bitrate', r.audioKbps + ' kbps', 'var(--text,#111827)'));
    resGrid.appendChild(statCard('Total bitrate', r.totalKbps.toLocaleString('en-US') + ' kbps (' + r.totalMbps.toFixed(2) + ' Mbps)', 'var(--text,#111827)'));
    resGrid.appendChild(statCard('Quality (BPP)', r.actualBpp.toFixed(3) + ' — ' + r.quality, r.qualityColor));
    resGrid.appendChild(statCard('Upload needed (70% rule)', r.neededUploadMbps.toFixed(2) + ' Mbps', r.headroomOk === false ? '#dc2626' : '#16a34a'));
    resGrid.appendChild(statCard('Recording size', r.gbPerHour.toFixed(2) + ' GB/hr', 'var(--text,#111827)'));

    const lines = [];
    lines.push('Platform: ' + r.platform.name + ' | Resolution: ' + r.w + 'x' + r.h + ' @ ' + r.fps + ' fps | Encoder: ' + r.encoder.label + ' | Motion: ' + r.motion.label);
    lines.push('Recommended video bitrate: ' + r.recommendedVideoKbps + ' kbps (audio ' + r.audioKbps + ' kbps, total ' + r.totalKbps + ' kbps).');
    lines.push('BPP (bits per pixel): ' + r.actualBpp.toFixed(3) + ' — ' + r.quality + '.');
    if (r.cappedByPlatform) lines.push('Note: Recommendation was capped by ' + r.platform.name + ' max video bitrate (' + r.platform.maxVideoKbps + ' kbps).');
    if (r.cappedByUpload) lines.push('Warning: Your upload speed (' + r.uploadMbps + ' Mbps) limits safe streaming bitrate. Lower resolution/FPS or use a lower bitrate to avoid dropped frames.');
    if (r.headroomOk === true) lines.push('Upload headroom looks OK. Your upload (' + r.uploadMbps + ' Mbps) can safely handle about ' + r.neededUploadMbps.toFixed(2) + ' Mbps needed (70% rule).');
    if (r.headroomOk === false) lines.push('Upload headroom is tight. You need about ' + r.neededUploadMbps.toFixed(2) + ' Mbps upload for this setting, but you entered ' + r.uploadMbps + ' Mbps.');
    if (r.uploadMbps <= 0) lines.push('Tip: Enter your upload speed to get a headroom check (keep stream under ~70% of upload).');
    lines.push('Recording/storage: about ' + r.mbPerMinute.toFixed(1) + ' MB per minute, ' + r.gbPerHour.toFixed(2) + ' GB per hour.');
    lines.push('Keyframe interval: ' + r.keyframe + ' seconds (recommended for most platforms).');
    lines.push(r.encoder.note);

    resMsg.textContent = '';
    lines.forEach(line => { const p=document.createElement('div'); p.style.cssText='margin-bottom:6px;'; p.textContent=line; resMsg.appendChild(p); });

    tipsBody.textContent = '';
    const tips = [
      'Output Mode: Advanced (or Simple with matching values)',
      'Encoder: ' + r.encoder.label,
      'Rate Control: CBR (for live streaming)',
      'Bitrate: ' + r.recommendedVideoKbps + ' kbps',
      'Keyframe Interval: ' + r.keyframe + ' s',
      'Preset: Quality / Performance balance (NVENC: Quality or P5; x264: veryfast/medium based on CPU)',
      'Profile: High | Look-ahead: On (if available) | Psycho Visual Tuning: On (NVENC)',
      'Audio Bitrate: ' + r.audioKbps + ' kbps (AAC, 48 kHz)'
    ];
    tips.forEach(ti => { const p=document.createElement('div'); p.textContent='• ' + ti; tipsBody.appendChild(p); });

    lastSummary = [
      'Streaming Bitrate Calculator — Tools Maya',
      'Platform: ' + r.platform.name,
      'Resolution: ' + r.w + 'x' + r.h + ' @ ' + r.fps + 'fps',
      'Motion: ' + r.motion.label,
      'Encoder: ' + r.encoder.label,
      'Upload speed: ' + (r.uploadMbps > 0 ? r.uploadMbps + ' Mbps' : 'not set'),
      'Video bitrate: ' + r.recommendedVideoKbps + ' kbps',
      'Audio bitrate: ' + r.audioKbps + ' kbps',
      'Total bitrate: ' + r.totalKbps + ' kbps (' + r.totalMbps.toFixed(2) + ' Mbps)',
      'BPP quality: ' + r.actualBpp.toFixed(3) + ' (' + r.quality + ')',
      'Upload needed (70%): ' + r.neededUploadMbps.toFixed(2) + ' Mbps',
      'Recording size: ' + r.gbPerHour.toFixed(2) + ' GB/hour',
      'Keyframe interval: ' + r.keyframe + 's'
    ].join('\n');
  }

  function runWithProgress(label, fn) {
    progWrap.style.display = 'block';
    progFill.style.width = '0%'; progText.textContent = '0%';
    calcBtn.disabled = true; exportBtn.disabled = true; copyBtn.disabled = true;
    let p = 0;
    const timer = setInterval(() => { p = Math.min(90, p + 18); progFill.style.width = p + '%'; progText.textContent = p + '%'; }, 40);
    setTimeout(() => {
      clearInterval(timer);
      progFill.style.width = '100%'; progText.textContent = '100%';
      try { fn(); } finally {
        setTimeout(() => { progWrap.style.display='none'; calcBtn.disabled=false; exportBtn.disabled=false; copyBtn.disabled=false; }, 250);
      }
    }, 200);
  }

  calcBtn.addEventListener('click', () => runWithProgress('Calculating...', renderResult));
  [platformSel, resSel, fpsSel, motionSel, encoderSel, uploadInp, audioSel, customW, customH].forEach(el => {
    el.addEventListener('change', () => { syncNote(); });
  });
  resSel.addEventListener('change', syncNote);
  platformSel.addEventListener('change', () => {
    const p = PLATFORMS[platformSel.value];
    if (p && !saved.audioKbps) audioSel.value = String(p.audioDefault);
    syncNote();
  });

  resetBtn.addEventListener('click', () => {
    platformSel.value='twitch'; resSel.value='1080p'; fpsSel.value='60'; motionSel.value='medium'; encoderSel.value='nvenc'; uploadInp.value='10'; audioSel.value='160'; customW.value='1920'; customH.value='1080';
    syncNote(); renderResult(); resMsg.prepend(Object.assign(document.createElement('div'), {textContent:'Reset to defaults.', style:'margin-bottom:6px;color:var(--muted);'}));
  });

  copyBtn.addEventListener('click', async () => {
    if (!lastSummary) renderResult();
    try {
      await navigator.clipboard.writeText(lastSummary);
      const p = document.createElement('div'); p.style.cssText='margin-top:6px;color:#16a34a;font-weight:600;'; p.textContent='Copied summary to clipboard.';
      resMsg.appendChild(p);
    } catch (e) {
      const p = document.createElement('div'); p.style.cssText='margin-top:6px;color:#dc2626;'; p.textContent='Could not copy automatically. Please copy manually.';
      resMsg.appendChild(p);
    }
  });

  exportBtn.addEventListener('click', () => {
    runWithProgress('Exporting...', () => {
      if (!lastSummary) renderResult();
      const blob = new Blob([lastSummary + '\n'], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'obs-streaming-bitrate-settings.txt';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  });

  syncNote();
  renderResult();
}
