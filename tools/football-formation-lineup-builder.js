/*
 * Football Formation Builder & Lineup Maker — 100% client-side.
 * Build a football/soccer lineup on a pitch: choose formation, edit player names/numbers,
 * customize colors, add bench, then export as PNG or copy a shareable link.
 * No uploads, no sign-up, no ads. Everything runs in your browser.
 */

const STORAGE_KEY = 'toolsmaya-football-formation-lineup-builder';

const FORMATIONS = {
  '4-3-3': [
    { role: 'GK', x: 50, y: 90 },
    { role: 'LB', x: 15, y: 72 }, { role: 'CB', x: 38, y: 75 }, { role: 'CB', x: 62, y: 75 }, { role: 'RB', x: 85, y: 72 },
    { role: 'CM', x: 25, y: 52 }, { role: 'CM', x: 50, y: 56 }, { role: 'CM', x: 75, y: 52 },
    { role: 'LW', x: 18, y: 28 }, { role: 'ST', x: 50, y: 22 }, { role: 'RW', x: 82, y: 28 }
  ],
  '4-4-2': [
    { role: 'GK', x: 50, y: 90 },
    { role: 'LB', x: 15, y: 72 }, { role: 'CB', x: 38, y: 75 }, { role: 'CB', x: 62, y: 75 }, { role: 'RB', x: 85, y: 72 },
    { role: 'LM', x: 15, y: 48 }, { role: 'CM', x: 38, y: 52 }, { role: 'CM', x: 62, y: 52 }, { role: 'RM', x: 85, y: 48 },
    { role: 'ST', x: 38, y: 24 }, { role: 'ST', x: 62, y: 24 }
  ],
  '4-2-3-1': [
    { role: 'GK', x: 50, y: 90 },
    { role: 'LB', x: 15, y: 72 }, { role: 'CB', x: 38, y: 75 }, { role: 'CB', x: 62, y: 75 }, { role: 'RB', x: 85, y: 72 },
    { role: 'CDM', x: 38, y: 58 }, { role: 'CDM', x: 62, y: 58 },
    { role: 'LAM', x: 18, y: 38 }, { role: 'CAM', x: 50, y: 40 }, { role: 'RAM', x: 82, y: 38 },
    { role: 'ST', x: 50, y: 20 }
  ],
  '3-5-2': [
    { role: 'GK', x: 50, y: 90 },
    { role: 'CB', x: 25, y: 74 }, { role: 'CB', x: 50, y: 77 }, { role: 'CB', x: 75, y: 74 },
    { role: 'LWB', x: 12, y: 52 }, { role: 'CM', x: 35, y: 52 }, { role: 'CM', x: 50, y: 58 }, { role: 'CM', x: 65, y: 52 }, { role: 'RWB', x: 88, y: 52 },
    { role: 'ST', x: 38, y: 24 }, { role: 'ST', x: 62, y: 24 }
  ],
  '5-3-2': [
    { role: 'GK', x: 50, y: 90 },
    { role: 'LWB', x: 10, y: 66 }, { role: 'CB', x: 30, y: 75 }, { role: 'CB', x: 50, y: 78 }, { role: 'CB', x: 70, y: 75 }, { role: 'RWB', x: 90, y: 66 },
    { role: 'CM', x: 30, y: 50 }, { role: 'CM', x: 50, y: 54 }, { role: 'CM', x: 70, y: 50 },
    { role: 'ST', x: 40, y: 24 }, { role: 'ST', x: 60, y: 24 }
  ],
  '3-4-3': [
    { role: 'GK', x: 50, y: 90 },
    { role: 'CB', x: 25, y: 74 }, { role: 'CB', x: 50, y: 77 }, { role: 'CB', x: 75, y: 74 },
    { role: 'LM', x: 15, y: 50 }, { role: 'CM', x: 38, y: 54 }, { role: 'CM', x: 62, y: 54 }, { role: 'RM', x: 85, y: 50 },
    { role: 'LW', x: 20, y: 26 }, { role: 'ST', x: 50, y: 20 }, { role: 'RW', x: 80, y: 26 }
  ],
  '4-1-4-1': [
    { role: 'GK', x: 50, y: 90 },
    { role: 'LB', x: 15, y: 72 }, { role: 'CB', x: 38, y: 75 }, { role: 'CB', x: 62, y: 75 }, { role: 'RB', x: 85, y: 72 },
    { role: 'CDM', x: 50, y: 60 },
    { role: 'LM', x: 15, y: 42 }, { role: 'CM', x: 38, y: 46 }, { role: 'CM', x: 62, y: 46 }, { role: 'RM', x: 85, y: 42 },
    { role: 'ST', x: 50, y: 22 }
  ],
  '4-2-2-2': [
    { role: 'GK', x: 50, y: 90 },
    { role: 'LB', x: 15, y: 72 }, { role: 'CB', x: 38, y: 75 }, { role: 'CB', x: 62, y: 75 }, { role: 'RB', x: 85, y: 72 },
    { role: 'CDM', x: 38, y: 58 }, { role: 'CDM', x: 62, y: 58 },
    { role: 'LAM', x: 30, y: 40 }, { role: 'RAM', x: 70, y: 40 },
    { role: 'ST', x: 38, y: 22 }, { role: 'ST', x: 62, y: 22 }
  ]
};

const DEFAULT_NAMES = [
  'Goalkeeper','Left Back','Center Back','Center Back','Right Back',
  'Midfielder','Midfielder','Midfielder','Forward','Striker','Forward'
];

function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
function safeText(v, fallback) {
  const s = String(v == null ? '' : v).trim();
  return s ? s.slice(0, 28) : fallback;
}
function safeNum(v, fallback) {
  const s = String(v == null ? '' : v).trim().slice(0, 3);
  return s || fallback;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) { return null; }
}
function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
}

function defaultPlayers(formationKey) {
  const preset = FORMATIONS[formationKey] || FORMATIONS['4-3-3'];
  return preset.map((p, i) => ({
    role: p.role,
    x: p.x,
    y: p.y,
    name: DEFAULT_NAMES[i] || ('Player ' + (i + 1)),
    number: String(i + 1)
  }));
}

function makeInitialState() {
  const saved = loadState();
  const formation = (saved && FORMATIONS[saved.formation]) ? saved.formation : '4-3-3';
  const base = defaultPlayers(formation);
  let players = base;
  if (saved && Array.isArray(saved.players) && saved.players.length === 11) {
    players = base.map((p, i) => {
      const sp = saved.players[i] || {};
      return { ...p, name: safeText(sp.name, p.name), number: safeNum(sp.number, p.number) };
    });
  }
  const bench = (saved && Array.isArray(saved.bench)) ? saved.bench.slice(0, 12).map((b, i) => ({
    name: safeText(b.name, 'Bench ' + (i + 1)),
    number: safeNum(b.number, String(12 + i))
  })) : [
    { name: 'Sub 1', number: '12' },
    { name: 'Sub 2', number: '13' },
    { name: 'Sub 3', number: '14' }
  ];
  return {
    formation,
    teamName: safeText(saved && saved.teamName, 'My Team'),
    managerName: safeText(saved && saved.managerName, 'Coach'),
    shirtColor: (saved && /^#[0-9a-fA-F]{6}$/.test(saved.shirtColor)) ? saved.shirtColor : '#2563eb',
    numberColor: (saved && /^#[0-9a-fA-F]{6}$/.test(saved.numberColor)) ? saved.numberColor : '#ffffff',
    pitchStyle: (saved && saved.pitchStyle === 'striped') ? 'striped' : 'classic',
    showNumbers: saved ? saved.showNumbers !== false : true,
    players,
    bench
  };
}

function drawPitch(ctx, w, h, style) {
  // grass
  if (style === 'striped') {
    const stripes = 10;
    const sh = h / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#1f8f4d' : '#1a7f44';
      ctx.fillRect(0, i * sh, w, (i + 1) * sh);
    }
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1f8f4d');
    g.addColorStop(1, '#176f3c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  // outer line
  ctx.strokeRect(24, 24, w - 48, h - 48);
  // halfway
  ctx.beginPath(); ctx.moveTo(24, h / 2); ctx.lineTo(w - 24, h / 2); ctx.stroke();
  // center circle
  ctx.beginPath(); ctx.arc(w / 2, h / 2, 70, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(w / 2, h / 2, 3, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  // penalty boxes
  const boxW = w * 0.52;
  const boxH = 120;
  const boxX = (w - boxW) / 2;
  ctx.strokeRect(boxX, 24, boxW, boxH);
  ctx.strokeRect(boxX, h - 24 - boxH, boxW, boxH);
  // 6-yard boxes
  const smW = w * 0.26;
  const smH = 55;
  const smX = (w - smW) / 2;
  ctx.strokeRect(smX, 24, smW, smH);
  ctx.strokeRect(smX, h - 24 - smH, smW, smH);
  // penalty spots
  ctx.beginPath(); ctx.arc(w / 2, 24 + 85, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(w / 2, h - 24 - 85, 3, 0, Math.PI * 2); ctx.fill();
  // arcs
  ctx.beginPath(); ctx.arc(w / 2, 24 + 85, 50, 0.65, Math.PI - 0.65); ctx.stroke();
  ctx.beginPath(); ctx.arc(w / 2, h - 24 - 85, 50, Math.PI + 0.65, -0.65); ctx.stroke();
}

function drawPlayer(ctx, x, y, player, shirtColor, numberColor, showNumbers) {
  // shadow
  ctx.beginPath(); ctx.arc(x + 2, y + 3, 22, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fill();
  // shirt
  ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fillStyle = shirtColor; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2; ctx.stroke();
  // number
  if (showNumbers) {
    ctx.fillStyle = numberColor;
    ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(player.number || ''), x, y + 1);
  }
  // name
  ctx.font = '600 13px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const name = String(player.name || player.role || '');
  const metrics = ctx.measureText(name);
  const pad = 6;
  const bw = Math.max(36, metrics.width + pad * 2);
  const by = y + 28;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  const rx = x - bw / 2;
  const ry = by - 2;
  const rh = 20;
  const r = 6;
  ctx.beginPath();
  ctx.moveTo(rx + r, ry);
  ctx.arcTo(rx + bw, ry, rx + bw, ry + rh, r);
  ctx.arcTo(rx + bw, ry + rh, rx, ry + rh, r);
  ctx.arcTo(rx, ry + rh, rx, ry, r);
  ctx.arcTo(rx, ry, rx + bw, ry, r);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(name, x, by + 2);
  // role small
  ctx.font = '10px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText(String(player.role || ''), x, by + 22);
}

function renderPitchCanvas(canvas, state) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  drawPitch(ctx, w, h, state.pitchStyle);
  // team name
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(state.teamName || 'My Team', w / 2, 30);
  ctx.font = '14px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText((state.formation || '4-3-3') + (state.managerName ? ' • Coach: ' + state.managerName : ''), w / 2, 60);
  // players
  const padX = 50;
  const padTop = 110;
  const padBottom = 70;
  const innerW = w - padX * 2;
  const innerH = h - padTop - padBottom;
  state.players.forEach(p => {
    const x = padX + (clamp(p.x, 5, 95) / 100) * innerW;
    const y = padTop + (clamp(p.y, 5, 95) / 100) * innerH;
    drawPlayer(ctx, x, y, p, state.shirtColor, state.numberColor, state.showNumbers);
  });
  // bench
  if (state.bench && state.bench.length) {
    ctx.font = '12px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    const benchText = 'Bench: ' + state.bench.map(b => (b.number ? b.number + ' ' : '') + b.name).join('  •  ');
    const maxW = w - 80;
    let t = benchText;
    while (ctx.measureText(t).width > maxW && t.length > 10) t = t.slice(0, -2);
    if (t !== benchText) t = t.slice(0, -2) + '…';
    ctx.fillText(t, 40, h - 18);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText(t, 40, h - 19);
  }
  // watermark small
  ctx.font = '11px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText('toolsmaya.com', w - 28, h - 18);
}

export function mount(container) {
  container.textContent = '';
  const state = makeInitialState();

  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:var(--text,#111827);';

  const intro = document.createElement('div');
  intro.style.cssText = 'background:var(--surface,#fff);border:1px solid var(--border,#e5e7eb);border-radius:14px;padding:16px;';
  const t = document.createElement('div');
  t.style.cssText = 'font-size:1.1rem;font-weight:700;margin-bottom:6px;';
  t.textContent = 'Football Formation Builder & Lineup Maker';
  const d = document.createElement('div');
  d.style.cssText = 'font-size:0.85rem;color:var(--muted,#6b7280);line-height:1.6;';
  d.textContent = 'Pick a formation, name your players, customize colors, and export a clean lineup image. Works for football/soccer, futsal-style planning, and social posts. 100% private — runs in your browser.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const layout = document.createElement('div');
  layout.style.cssText = 'display:grid;grid-template-columns:minmax(0,420px) minmax(0,1fr);gap:14px;align-items:start;';

  // Left controls
  const left = document.createElement('div');
  left.style.cssText = 'display:flex;flex-direction:column;gap:14px;min-width:0;';

  const cardStyle = 'background:var(--surface,#fff);border:1px solid var(--border,#e5e7eb);border-radius:14px;padding:14px;min-width:0;';
  const inputStyle = 'width:100%;padding:9px 10px;border:1px solid var(--border-outer,#d1d5db);border-radius:8px;background:var(--bg,#fff);color:var(--text,#111827);font-size:0.88rem;box-sizing:border-box;';
  const labelStyle = 'display:block;font-size:0.78rem;color:var(--muted,#6b7280);margin-bottom:5px;';

  const teamCard = document.createElement('div');
  teamCard.style.cssText = cardStyle;
  const teamHead = document.createElement('div'); teamHead.style.cssText='font-size:0.95rem;font-weight:700;margin-bottom:10px;'; teamHead.textContent='Team & formation';
  teamCard.appendChild(teamHead);
  const teamGrid = document.createElement('div'); teamGrid.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px;';

  function mkInput(labelText, value, type) {
    const w = document.createElement('div');
    const l = document.createElement('label'); l.style.cssText=labelStyle; l.textContent=labelText;
    const i = document.createElement('input'); i.type = type || 'text'; i.value = value; i.style.cssText=inputStyle;
    w.appendChild(l); w.appendChild(i); teamGrid.appendChild(w); return i;
  }
  const teamNameInp = mkInput('Team name', state.teamName, 'text');
  const managerInp = mkInput('Coach / manager', state.managerName, 'text');

  const formWrap = document.createElement('div');
  const formLab = document.createElement('label'); formLab.style.cssText=labelStyle; formLab.textContent='Formation';
  const formSel = document.createElement('select'); formSel.style.cssText=inputStyle;
  Object.keys(FORMATIONS).forEach(k => { const o=document.createElement('option'); o.value=k; o.textContent=k; if(k===state.formation) o.selected=true; formSel.appendChild(o); });
  formWrap.appendChild(formLab); formWrap.appendChild(formSel); teamGrid.appendChild(formWrap);

  const pitchWrap = document.createElement('div');
  const pitchLab = document.createElement('label'); pitchLab.style.cssText=labelStyle; pitchLab.textContent='Pitch style';
  const pitchSel = document.createElement('select'); pitchSel.style.cssText=inputStyle;
  [['classic','Classic'],['striped','Striped']].forEach(([v,lab])=>{ const o=document.createElement('option'); o.value=v; o.textContent=lab; if(v===state.pitchStyle) o.selected=true; pitchSel.appendChild(o); });
  pitchWrap.appendChild(pitchLab); pitchWrap.appendChild(pitchSel); teamGrid.appendChild(pitchWrap);

  const shirtWrap = document.createElement('div');
  const shirtLab = document.createElement('label'); shirtLab.style.cssText=labelStyle; shirtLab.textContent='Shirt color';
  const shirtInp = document.createElement('input'); shirtInp.type='color'; shirtInp.value=state.shirtColor; shirtInp.style.cssText='width:100%;height:40px;padding:4px;border:1px solid var(--border-outer,#d1d5db);border-radius:8px;background:var(--bg,#fff);box-sizing:border-box;';
  shirtWrap.appendChild(shirtLab); shirtWrap.appendChild(shirtInp); teamGrid.appendChild(shirtWrap);

  const numWrap = document.createElement('div');
  const numLab = document.createElement('label'); numLab.style.cssText=labelStyle; numLab.textContent='Number color';
  const numInp = document.createElement('input'); numInp.type='color'; numInp.value=state.numberColor; numInp.style.cssText='width:100%;height:40px;padding:4px;border:1px solid var(--border-outer,#d1d5db);border-radius:8px;background:var(--bg,#fff);box-sizing:border-box;';
  numWrap.appendChild(numLab); numWrap.appendChild(numInp); teamGrid.appendChild(numWrap);

  teamCard.appendChild(teamGrid);

  const toggRow = document.createElement('div'); toggRow.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;';
  const showNumBtn = document.createElement('button'); showNumBtn.type='button';
  function styleToggle(btn, active) { btn.style.cssText='padding:9px 12px;border-radius:8px;border:1px solid '+(active?'var(--accent,#2563eb)':'var(--border-outer,#d1d5db)')+';background:'+(active?'var(--accent,#2563eb)':'var(--bg,#fff)')+';color:'+(active?'#fff':'var(--text,#111827)')+';font-size:0.82rem;font-weight:600;cursor:pointer;'; }
  function syncShowNum() { showNumBtn.textContent = state.showNumbers ? 'Show numbers: ON' : 'Show numbers: OFF'; styleToggle(showNumBtn, state.showNumbers); }
  syncShowNum();
  toggRow.appendChild(showNumBtn);
  teamCard.appendChild(toggRow);
  left.appendChild(teamCard);

  // Players editor
  const playersCard = document.createElement('div');
  playersCard.style.cssText = cardStyle;
  const playersHead = document.createElement('div'); playersHead.style.cssText='font-size:0.95rem;font-weight:700;margin-bottom:10px;'; playersHead.textContent='Players (starting 11)';
  playersCard.appendChild(playersHead);
  const playersList = document.createElement('div'); playersList.style.cssText='display:flex;flex-direction:column;gap:8px;max-height:360px;overflow:auto;padding-right:4px;';
  playersCard.appendChild(playersList);
  left.appendChild(playersCard);

  // Bench
  const benchCard = document.createElement('div');
  benchCard.style.cssText = cardStyle;
  const benchHead = document.createElement('div'); benchHead.style.cssText='display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap;';
  const benchTitle = document.createElement('div'); benchTitle.style.cssText='font-size:0.95rem;font-weight:700;'; benchTitle.textContent='Bench / substitutes';
  const addBenchBtn = document.createElement('button'); addBenchBtn.type='button'; addBenchBtn.textContent='+ Add sub'; addBenchBtn.style.cssText='padding:8px 10px;border-radius:8px;border:1px solid var(--border-outer,#d1d5db);background:var(--bg,#fff);color:var(--text,#111827);font-size:0.8rem;font-weight:600;cursor:pointer;';
  benchHead.appendChild(benchTitle); benchHead.appendChild(addBenchBtn); benchCard.appendChild(benchHead);
  const benchList = document.createElement('div'); benchList.style.cssText='display:flex;flex-direction:column;gap:8px;'; benchCard.appendChild(benchList);
  left.appendChild(benchCard);

  // Actions
  const actionsCard = document.createElement('div'); actionsCard.style.cssText=cardStyle;
  const actionsHead = document.createElement('div'); actionsHead.style.cssText='font-size:0.95rem;font-weight:700;margin-bottom:10px;'; actionsHead.textContent='Export & share';
  actionsCard.appendChild(actionsHead);
  const actionRow = document.createElement('div'); actionRow.style.cssText='display:flex;gap:8px;flex-wrap:wrap;';
  function mkBtn(label, primary) { const b=document.createElement('button'); b.type='button'; b.textContent=label; b.style.cssText='padding:10px 14px;border-radius:8px;border:1px solid '+(primary?'var(--accent,#2563eb)':'var(--border-outer,#d1d5db)')+';background:'+(primary?'var(--accent,#2563eb)':'var(--bg,#fff)')+';color:'+(primary?'#fff':'var(--text,#111827)')+';font-size:0.84rem;font-weight:700;cursor:pointer;'; return b; }
  const downloadBtn = mkBtn('Download PNG', true);
  const copyLinkBtn = mkBtn('Copy share link', false);
  const resetBtn = mkBtn('Reset', false);
  actionRow.appendChild(downloadBtn); actionRow.appendChild(copyLinkBtn); actionRow.appendChild(resetBtn);
  actionsCard.appendChild(actionRow);
  const status = document.createElement('div'); status.style.cssText='margin-top:10px;font-size:0.8rem;color:var(--muted,#6b7280);min-height:1.2em;'; status.textContent='Ready.';
  const progWrap = document.createElement('div'); progWrap.style.cssText='margin-top:8px;display:none;';
  const progTrack = document.createElement('div'); progTrack.style.cssText='width:100%;height:8px;background:#e5e7eb;border-radius:999px;overflow:hidden;';
  const progFill = document.createElement('div'); progFill.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#2563eb,#22c55e);border-radius:999px;transition:width 0.1s linear;';
  progTrack.appendChild(progFill); const progText=document.createElement('div'); progText.style.cssText='font-size:0.74rem;color:var(--muted,#6b7280);margin-top:4px;text-align:right;'; progText.textContent='0%';
  progWrap.appendChild(progTrack); progWrap.appendChild(progText);
  actionsCard.appendChild(progWrap); actionsCard.appendChild(status);
  left.appendChild(actionsCard);

  layout.appendChild(left);

  // Right: canvas
  const right = document.createElement('div'); right.style.cssText='min-width:0;';
  const canvasCard = document.createElement('div'); canvasCard.style.cssText=cardStyle;
  const canvasHead = document.createElement('div'); canvasHead.style.cssText='display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:10px;flex-wrap:wrap;';
  const canvasTitle = document.createElement('div'); canvasTitle.style.cssText='font-size:0.95rem;font-weight:700;'; canvasTitle.textContent='Pitch preview';
  const formationBadge = document.createElement('div'); formationBadge.style.cssText='font-size:0.76rem;padding:4px 10px;border-radius:999px;background:rgba(37,99,235,0.1);color:#1d4ed8;font-weight:700;'; formationBadge.textContent=state.formation;
  canvasHead.appendChild(canvasTitle); canvasHead.appendChild(formationBadge); canvasCard.appendChild(canvasHead);

  const canvasWrap = document.createElement('div'); canvasWrap.style.cssText='width:100%;overflow:auto;border-radius:10px;border:1px solid #d1d5db;background:#0f5132;';
  const canvas = document.createElement('canvas');
  canvas.width = 900; canvas.height = 1200;
  canvas.style.cssText = 'width:100%;height:auto;display:block;max-width:900px;';
  canvasWrap.appendChild(canvas);
  canvasCard.appendChild(canvasWrap);
  const hint = document.createElement('div'); hint.style.cssText='margin-top:8px;font-size:0.75rem;color:var(--muted,#6b7280);line-height:1.5;';
  hint.textContent='Tip: Edit names and numbers on the left. The pitch updates instantly. Download PNG for sharing on WhatsApp, Instagram, or with your team.';
  canvasCard.appendChild(hint);
  right.appendChild(canvasCard);
  layout.appendChild(right);

  root.appendChild(layout);

  const mobileStyle = document.createElement('style');
  mobileStyle.textContent = '@media (max-width: 980px){ .tm-formation-layout{grid-template-columns:1fr !important;} }';
  root.appendChild(mobileStyle);
  layout.className = 'tm-formation-layout';

  container.appendChild(root);

  function persist() {
    saveState({
      formation: state.formation,
      teamName: state.teamName,
      managerName: state.managerName,
      shirtColor: state.shirtColor,
      numberColor: state.numberColor,
      pitchStyle: state.pitchStyle,
      showNumbers: state.showNumbers,
      players: state.players.map(p => ({ name: p.name, number: p.number })),
      bench: state.bench.map(b => ({ name: b.name, number: b.number }))
    });
  }

  function rerender() {
    formationBadge.textContent = state.formation;
    renderPitchCanvas(canvas, state);
    persist();
  }

  function rebuildPlayersForFormation(newFormation, keepNames) {
    const preset = FORMATIONS[newFormation] || FORMATIONS['4-3-3'];
    const old = state.players || [];
    state.formation = newFormation;
    state.players = preset.map((p, i) => ({
      role: p.role, x: p.x, y: p.y,
      name: keepNames && old[i] ? safeText(old[i].name, DEFAULT_NAMES[i] || ('Player ' + (i+1))) : (DEFAULT_NAMES[i] || ('Player ' + (i+1))),
      number: keepNames && old[i] ? safeNum(old[i].number, String(i+1)) : String(i+1)
    }));
    buildPlayersEditor();
    rerender();
  }

  function buildPlayersEditor() {
    playersList.textContent = '';
    state.players.forEach((p, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:grid;grid-template-columns:54px 64px 1fr;gap:8px;align-items:end;';
      const roleWrap = document.createElement('div');
      const roleLab = document.createElement('div'); roleLab.style.cssText='font-size:0.72rem;color:var(--muted,#6b7280);margin-bottom:4px;'; roleLab.textContent='Role';
      const roleVal = document.createElement('div'); roleVal.style.cssText='padding:9px 8px;border:1px solid var(--border,#e5e7eb);border-radius:8px;background:var(--bg,#fff);font-size:0.8rem;font-weight:700;text-align:center;color:var(--text,#111827);'; roleVal.textContent = p.role;
      roleWrap.appendChild(roleLab); roleWrap.appendChild(roleVal);

      const numWrap = document.createElement('div');
      const numLab = document.createElement('label'); numLab.style.cssText=labelStyle; numLab.textContent='#';
      const numInp = document.createElement('input'); numInp.type='text'; numInp.value=p.number; numInp.maxLength=3; numInp.style.cssText=inputStyle;
      numInp.addEventListener('input', () => { state.players[idx].number = safeNum(numInp.value, String(idx+1)); rerender(); });
      numWrap.appendChild(numLab); numWrap.appendChild(numInp);

      const nameWrap = document.createElement('div');
      const nameLab = document.createElement('label'); nameLab.style.cssText=labelStyle; nameLab.textContent='Player name';
      const nameInp = document.createElement('input'); nameInp.type='text'; nameInp.value=p.name; nameInp.maxLength=28; nameInp.placeholder=p.role; nameInp.style.cssText=inputStyle;
      nameInp.addEventListener('input', () => { state.players[idx].name = safeText(nameInp.value, p.role); rerender(); });
      nameWrap.appendChild(nameLab); nameWrap.appendChild(nameInp);

      row.appendChild(roleWrap); row.appendChild(numWrap); row.appendChild(nameWrap);
      playersList.appendChild(row);
    });
  }

  function buildBenchEditor() {
    benchList.textContent = '';
    state.bench.forEach((b, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:grid;grid-template-columns:64px 1fr auto;gap:8px;align-items:end;';
      const numWrap = document.createElement('div');
      const numLab = document.createElement('label'); numLab.style.cssText=labelStyle; numLab.textContent='#';
      const numInp = document.createElement('input'); numInp.type='text'; numInp.value=b.number; numInp.maxLength=3; numInp.style.cssText=inputStyle;
      numInp.addEventListener('input', () => { state.bench[idx].number = safeNum(numInp.value, String(12+idx)); rerender(); });
      numWrap.appendChild(numLab); numWrap.appendChild(numInp);

      const nameWrap = document.createElement('div');
      const nameLab = document.createElement('label'); nameLab.style.cssText=labelStyle; nameLab.textContent='Substitute name';
      const nameInp = document.createElement('input'); nameInp.type='text'; nameInp.value=b.name; nameInp.maxLength=28; nameInp.style.cssText=inputStyle;
      nameInp.addEventListener('input', () => { state.bench[idx].name = safeText(nameInp.value, 'Sub ' + (idx+1)); rerender(); });
      nameWrap.appendChild(nameLab); nameWrap.appendChild(nameInp);

      const remWrap = document.createElement('div');
      const remLab = document.createElement('div'); remLab.style.cssText='font-size:0.72rem;color:transparent;margin-bottom:4px;'; remLab.textContent='.';
      const remBtn = document.createElement('button'); remBtn.type='button'; remBtn.textContent='Remove'; remBtn.style.cssText='padding:9px 10px;border-radius:8px;border:1px solid #fecaca;background:#fff;color:#dc2626;font-size:0.78rem;font-weight:600;cursor:pointer;';
      remBtn.addEventListener('click', () => { state.bench.splice(idx, 1); buildBenchEditor(); rerender(); });
      remWrap.appendChild(remLab); remWrap.appendChild(remBtn);

      row.appendChild(numWrap); row.appendChild(nameWrap); row.appendChild(remWrap);
      benchList.appendChild(row);
    });
  }

  function setStatus(msg) { status.textContent = msg; }

  function runWithProgress(label, work) {
    progWrap.style.display = 'block';
    progFill.style.width = '0%'; progText.textContent = '0%';
    downloadBtn.disabled = true; copyLinkBtn.disabled = true;
    let p = 0;
    const timer = setInterval(() => { p = Math.min(90, p + 15); progFill.style.width = p + '%'; progText.textContent = p + '%'; }, 50);
    setTimeout(() => {
      clearInterval(timer);
      progFill.style.width = '100%'; progText.textContent = '100%';
      try { work(); setStatus(label + ' Done.'); }
      catch (e) { setStatus('Something went wrong. Please try again.'); }
      finally { setTimeout(() => { progWrap.style.display='none'; downloadBtn.disabled=false; copyLinkBtn.disabled=false; }, 300); }
    }, 220);
  }

  // Events
  teamNameInp.addEventListener('input', () => { state.teamName = safeText(teamNameInp.value, 'My Team'); rerender(); });
  managerInp.addEventListener('input', () => { state.managerName = safeText(managerInp.value, ''); rerender(); });
  formSel.addEventListener('change', () => { rebuildPlayersForFormation(formSel.value, true); });
  pitchSel.addEventListener('change', () => { state.pitchStyle = pitchSel.value === 'striped' ? 'striped' : 'classic'; rerender(); });
  shirtInp.addEventListener('input', () => { state.shirtColor = shirtInp.value; rerender(); });
  numInp.addEventListener('input', () => { state.numberColor = numInp.value; rerender(); });
  showNumBtn.addEventListener('click', () => { state.showNumbers = !state.showNumbers; syncShowNum(); rerender(); });

  addBenchBtn.addEventListener('click', () => {
    if (state.bench.length >= 12) { setStatus('Bench limit reached (12 substitutes).'); return; }
    const n = state.bench.length + 12;
    state.bench.push({ name: 'Sub ' + (state.bench.length + 1), number: String(n) });
    buildBenchEditor(); rerender();
  });

  downloadBtn.addEventListener('click', () => {
    runWithProgress('Exporting PNG...', () => {
      renderPitchCanvas(canvas, state);
      const a = document.createElement('a');
      a.download = (state.teamName || 'lineup').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-lineup.png';
      a.href = canvas.toDataURL('image/png');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  });



  resetBtn.addEventListener('click', () => {
    const fresh = { formation: '4-3-3', teamName: 'My Team', managerName: 'Coach', shirtColor: '#2563eb', numberColor: '#ffffff', pitchStyle: 'classic', showNumbers: true, players: defaultPlayers('4-3-3'), bench: [{name:'Sub 1',number:'12'},{name:'Sub 2',number:'13'},{name:'Sub 3',number:'14'}] };
    Object.keys(fresh).forEach(k => { state[k] = fresh[k]; });
    teamNameInp.value = state.teamName; managerInp.value = state.managerName; formSel.value = state.formation; pitchSel.value = state.pitchStyle; shirtInp.value = state.shirtColor; numInp.value = state.numberColor; syncShowNum();
    buildPlayersEditor(); buildBenchEditor(); rerender(); setStatus('Reset to default 4-3-3 lineup.');
  });

  // Share link (actual)
  copyLinkBtn.addEventListener('click', async () => {
    progWrap.style.display = 'block'; progFill.style.width='30%'; progText.textContent='30%';
    try {
      const payload = {
        f: state.formation,
        t: state.teamName,
        m: state.managerName,
        sc: state.shirtColor,
        nc: state.numberColor,
        ps: state.pitchStyle,
        sn: state.showNumbers ? 1 : 0,
        p: state.players.map(p => [p.name, p.number]),
        b: state.bench.map(b => [b.name, b.number])
      };
      const json = JSON.stringify(payload);
      const encoded = btoa(unescape(encodeURIComponent(json)));
      const url = window.location.origin + window.location.pathname + '#lineup=' + encoded;
      progFill.style.width='80%'; progText.textContent='80%';
      await navigator.clipboard.writeText(url);
      progFill.style.width='100%'; progText.textContent='100%';
      setStatus('Share link copied to clipboard.');
    } catch (e) {
      setStatus('Could not copy link. You can still download the PNG.');
    } finally {
      setTimeout(() => { progWrap.style.display='none'; progFill.style.width='0%'; progText.textContent='0%'; }, 300);
    }
  }, { once: false });

  // Load from hash
  function loadFromHash() {
    try {
      const h = window.location.hash || '';
      const m = h.match(/lineup=([^&]+)/);
      if (!m) return;
      const json = decodeURIComponent(escape(atob(m[1])));
      const payload = JSON.parse(json);
      if (payload && typeof payload === 'object') {
        if (FORMATIONS[payload.f]) state.formation = payload.f;
        state.teamName = safeText(payload.t, state.teamName);
        state.managerName = safeText(payload.m, state.managerName);
        if (/^#[0-9a-fA-F]{6}$/.test(payload.sc)) state.shirtColor = payload.sc;
        if (/^#[0-9a-fA-F]{6}$/.test(payload.nc)) state.numberColor = payload.nc;
        state.pitchStyle = payload.ps === 'striped' ? 'striped' : 'classic';
        state.showNumbers = payload.sn !== 0;
        const base = defaultPlayers(state.formation);
        if (Array.isArray(payload.p) && payload.p.length === 11) {
          state.players = base.map((p, i) => {
            const it = payload.p[i] || [];
            return { ...p, name: safeText(it[0], p.name), number: safeNum(it[1], p.number) };
          });
        } else {
          state.players = base;
        }
        if (Array.isArray(payload.b)) {
          state.bench = payload.b.slice(0, 12).map((it, i) => ({ name: safeText(it[0], 'Sub ' + (i+1)), number: safeNum(it[1], String(12+i)) }));
        }
      }
    } catch (e) { /* ignore bad hash */ }
  }

  loadFromHash();
  // sync UI from state
  teamNameInp.value = state.teamName;
  managerInp.value = state.managerName;
  formSel.value = state.formation;
  pitchSel.value = state.pitchStyle;
  shirtInp.value = state.shirtColor;
  numInp.value = state.numberColor;
  syncShowNum();
  buildPlayersEditor();
  buildBenchEditor();
  rerender();
}
