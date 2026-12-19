// Private Period, Cycle & Symptom Tracker — 100% Client-Side
// Built for Tools Maya (toolsmaya.com)

function esc(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function mount(container) {
  const STORAGE_KEY = 'tm_period_tracker_v1';
  const today = new Date().toISOString().slice(0, 10);
  let state = {
    lastStart: addDays(today, -10),
    cycleLen: 28,
    periodLen: 5,
    logs: []
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (saved && saved.lastStart) state = { ...state, ...saved };
  } catch (_) {}

  const styleCard = 'background:var(--card-bg,#fff);border:1px solid var(--border-color,#e5e7eb);border-radius:12px;padding:16px;';
  const styleInput = 'width:100%;padding:8px 10px;border:1px solid var(--border-color,#d1d5db);border-radius:8px;font-size:0.9rem;background:var(--input-bg,#fff);color:var(--text-color,#111827);box-sizing:border-box;';
  const styleBtn = 'padding:8px 14px;border:none;border-radius:8px;font-weight:600;cursor:pointer;font-size:0.88rem;';

  container.textContent = '';
  const root = document.createElement('div');
  root.style.cssText = 'display:grid;gap:16px;width:100%;min-width:0;font-family:inherit;';
  container.appendChild(root);

  const setupCard = document.createElement('div');
  setupCard.style.cssText = styleCard;
  setupCard.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
      <h3 style="margin:0;font-size:1rem;">Cycle Settings (100% Local & Private)</h3>
      <span style="font-size:0.78rem;color:#10b981;font-weight:600;">No cloud sync — stays on your device</span>
    </div>
    <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));">
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Last Period Start</label><input id="pt-start" type="date" value="${esc(state.lastStart)}" style="${styleInput}" /></div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Cycle Length (days)</label><input id="pt-clen" type="number" min="20" max="45" value="${state.cycleLen}" style="${styleInput}" /></div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Period Duration (days)</label><input id="pt-plen" type="number" min="2" max="10" value="${state.periodLen}" style="${styleInput}" /></div>
    </div>
    <div id="pt-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-top:14px;"></div>
  `;
  root.appendChild(setupCard);

  const logCard = document.createElement('div');
  logCard.style.cssText = styleCard;
  logCard.innerHTML = `
    <h3 style="margin:0 0 10px 0;font-size:1rem;">Log Daily Symptoms & Flow</h3>
    <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));align-items:end;">
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Date</label><input id="pt-ldate" type="date" value="${today}" style="${styleInput}" /></div>
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Flow</label>
        <select id="pt-flow" style="${styleInput}">
          <option value="None">None</option>
          <option value="Spotting">Spotting</option>
          <option value="Light">Light</option>
          <option value="Medium">Medium</option>
          <option value="Heavy">Heavy</option>
        </select>
      </div>
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Mood / Energy</label>
        <select id="pt-mood" style="${styleInput}">
          <option value="Calm / Balanced">Calm / Balanced</option>
          <option value="High Energy">High Energy</option>
          <option value="Tired / Low">Tired / Low</option>
          <option value="Irritable / PMS">Irritable / PMS</option>
          <option value="Cramps / Bloated">Cramps / Bloated</option>
        </select>
      </div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Notes</label><input id="pt-note" type="text" placeholder="Optional note" style="${styleInput}" /></div>
      <div><button id="pt-add" type="button" style="${styleBtn}width:100%;background:#db2777;color:#fff;">+ Save Log</button></div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin:14px 0 8px 0;flex-wrap:wrap;gap:8px;">
      <strong style="font-size:0.9rem;">Recent Logs</strong>
      <div style="display:flex;gap:8px;">
        <button id="pt-csv" type="button" style="${styleBtn}background:#10b981;color:#fff;">Export CSV</button>
        <button id="pt-clear" type="button" style="${styleBtn}background:#fee2e2;color:#b91c1c;">Clear</button>
      </div>
    </div>
    <div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;font-size:0.86rem;">
        <thead>
          <tr style="border-bottom:1px solid var(--border-color,#e5e7eb);text-align:left;">
            <th style="padding:6px 4px;">Date</th>
            <th style="padding:6px 4px;">Flow</th>
            <th style="padding:6px 4px;">Mood / Symptom</th>
            <th style="padding:6px 4px;">Notes</th>
            <th style="padding:6px 4px;"></th>
          </tr>
        </thead>
        <tbody id="pt-tbody"></tbody>
      </table>
    </div>
  `;
  root.appendChild(logCard);

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function render() {
    const nextPeriod = addDays(state.lastStart, state.cycleLen);
    const ovulation = addDays(nextPeriod, -14);
    const fertileStart = addDays(ovulation, -5);
    const fertileEnd = addDays(ovulation, 1);

    const diffDays = Math.floor((new Date(today + 'T00:00:00') - new Date(state.lastStart + 'T00:00:00')) / 86400000);
    const cycleDay = ((diffDays % state.cycleLen) + state.cycleLen) % state.cycleLen + 1;
    let phase = 'Luteal Phase';
    if (cycleDay <= state.periodLen) phase = 'Menstrual Phase';
    else if (cycleDay < state.cycleLen - 15) phase = 'Follicular Phase';
    else if (cycleDay <= state.cycleLen - 12) phase = 'Ovulation Window';

    setupCard.querySelector('#pt-cards').innerHTML = `
      <div style="padding:12px;border-radius:8px;background:#fdf2f8;border:1px solid #fbcfe8;text-align:center;">
        <div style="font-size:0.75rem;color:#be185d;">Current Cycle Day</div>
        <div style="font-size:1.15rem;font-weight:800;color:#be185d;">Day ${cycleDay} (${phase})</div>
      </div>
      <div style="padding:12px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Next Period</div>
        <div style="font-size:1.1rem;font-weight:700;">${esc(nextPeriod)}</div>
      </div>
      <div style="padding:12px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Est. Ovulation</div>
        <div style="font-size:1.1rem;font-weight:700;">${esc(ovulation)}</div>
      </div>
      <div style="padding:12px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Fertile Window</div>
        <div style="font-size:0.95rem;font-weight:700;">${esc(fertileStart)} → ${esc(fertileEnd)}</div>
      </div>
    `;

    const tbody = logCard.querySelector('#pt-tbody');
    tbody.textContent = '';
    state.logs.slice().reverse().forEach((l, revIdx) => {
      const idx = state.logs.length - 1 - revIdx;
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--border-color,#f3f4f6)';
      tr.innerHTML = `
        <td style="padding:6px 4px;">${esc(l.date)}</td>
        <td style="padding:6px 4px;font-weight:500;">${esc(l.flow)}</td>
        <td style="padding:6px 4px;">${esc(l.mood)}</td>
        <td style="padding:6px 4px;">${esc(l.note || '—')}</td>
        <td style="padding:6px 4px;text-align:right;"><button data-idx="${idx}" type="button" style="background:none;border:none;color:#ef4444;cursor:pointer;font-weight:700;">✕</button></td>
      `;
      tbody.appendChild(tr);
    });
  }

  setupCard.querySelector('#pt-start').addEventListener('change', e => { if (e.target.value) { state.lastStart = e.target.value; save(); render(); } });
  setupCard.querySelector('#pt-clen').addEventListener('input', e => { state.cycleLen = Math.max(20, Math.min(45, Number(e.target.value) || 28)); save(); render(); });
  setupCard.querySelector('#pt-plen').addEventListener('input', e => { state.periodLen = Math.max(2, Math.min(10, Number(e.target.value) || 5)); save(); render(); });

  logCard.querySelector('#pt-add').addEventListener('click', () => {
    state.logs.push({
      date: logCard.querySelector('#pt-ldate').value || today,
      flow: logCard.querySelector('#pt-flow').value,
      mood: logCard.querySelector('#pt-mood').value,
      note: logCard.querySelector('#pt-note').value.trim()
    });
    logCard.querySelector('#pt-note').value = '';
    save();
    render();
  });

  logCard.querySelector('#pt-tbody').addEventListener('click', e => {
    const btn = e.target.closest('button[data-idx]');
    if (!btn) return;
    state.logs.splice(Number(btn.getAttribute('data-idx')), 1);
    save();
    render();
  });

  logCard.querySelector('#pt-clear').addEventListener('click', () => { state.logs = []; save(); render(); });

  logCard.querySelector('#pt-csv').addEventListener('click', () => {
    const rows = [['Date', 'Flow', 'Mood/Symptom', 'Notes']];
    for (const l of state.logs) rows.push([l.date, `"${l.flow}"`, `"${l.mood}"`, `"${l.note || ''}"`]);
    const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'cycle-symptom-log.csv';
    a.click();
  });

  render();
}
