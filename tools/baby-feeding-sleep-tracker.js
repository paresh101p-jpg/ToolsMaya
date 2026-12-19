// Baby Feeding, Diaper & Sleep Schedule Tracker — 100% Client-Side
// Built for Tools Maya (toolsmaya.com)

const WAKE_WINDOWS = {
  '0-1m': { label: '0–1 Month (Newborn)', feedEvery: '2–3 hrs', wakeWindow: '45–60 min', dailyTargetMl: 550 },
  '1-3m': { label: '1–3 Months', feedEvery: '2.5–3.5 hrs', wakeWindow: '60–90 min', dailyTargetMl: 750 },
  '3-6m': { label: '3–6 Months', feedEvery: '3–4 hrs', wakeWindow: '1.5–2.5 hrs', dailyTargetMl: 900 },
  '6-9m': { label: '6–9 Months', feedEvery: '3.5–4.5 hrs', wakeWindow: '2–3 hrs', dailyTargetMl: 850 },
  '9-12m': { label: '9–12 Months', feedEvery: '4–5 hrs', wakeWindow: '3–4 hrs', dailyTargetMl: 700 }
};

function esc(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function mount(container) {
  const STORAGE_KEY = 'tm_baby_tracker_v1';
  let state = {
    ageGroup: '1-3m',
    unit: 'ml', // ml | oz
    logs: []
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (saved && Array.isArray(saved.logs)) state = { ...state, ...saved };
  } catch (_) {}

  const styleCard = 'background:var(--card-bg,#fff);border:1px solid var(--border-color,#e5e7eb);border-radius:12px;padding:16px;';
  const styleInput = 'width:100%;padding:8px 10px;border:1px solid var(--border-color,#d1d5db);border-radius:8px;font-size:0.9rem;background:var(--input-bg,#fff);color:var(--text-color,#111827);box-sizing:border-box;';
  const styleBtn = 'padding:8px 14px;border:none;border-radius:8px;font-weight:600;cursor:pointer;font-size:0.88rem;';

  container.textContent = '';
  const root = document.createElement('div');
  root.style.cssText = 'display:grid;gap:16px;width:100%;min-width:0;font-family:inherit;';
  container.appendChild(root);

  const topCard = document.createElement('div');
  topCard.style.cssText = styleCard;
  topCard.innerHTML = `
    <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));align-items:end;">
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Baby Age</label>
        <select id="bf-age" style="${styleInput}">
          ${Object.entries(WAKE_WINDOWS).map(([k, v]) => `<option value="${k}" ${k === state.ageGroup ? 'selected' : ''}>${v.label}</option>`).join('')}
        </select>
      </div>
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Volume Unit</label>
        <select id="bf-unit" style="${styleInput}">
          <option value="ml" ${state.unit === 'ml' ? 'selected' : ''}>Milliliters (ml)</option>
          <option value="oz" ${state.unit === 'oz' ? 'selected' : ''}>Fluid Ounces (oz)</option>
        </select>
      </div>
      <div id="bf-guide" style="padding:8px 12px;border-radius:8px;background:var(--bg-muted,#f9fafb);font-size:0.82rem;"></div>
    </div>
  `;
  root.appendChild(topCard);

  const logCard = document.createElement('div');
  logCard.style.cssText = styleCard;
  logCard.innerHTML = `
    <h3 style="margin:0 0 10px 0;font-size:1rem;">Quick Log</h3>
    <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));align-items:end;">
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Activity Type</label>
        <select id="bf-type" style="${styleInput}">
          <option value="Feed (Bottle)">Feed (Bottle)</option>
          <option value="Feed (Breast)">Feed (Breast)</option>
          <option value="Diaper (Wet)">Diaper (Wet)</option>
          <option value="Diaper (Dirty)">Diaper (Dirty)</option>
          <option value="Sleep / Nap">Sleep / Nap</option>
        </select>
      </div>
      <div>
        <label id="bf-amt-lbl" style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Amount (ml) / Min</label>
        <input id="bf-amt" type="number" min="0" step="1" value="120" style="${styleInput}" />
      </div>
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Notes (optional)</label>
        <input id="bf-note" type="text" placeholder="e.g. Left side, happy" style="${styleInput}" />
      </div>
      <div>
        <button id="bf-add" type="button" style="${styleBtn}width:100%;background:#2563eb;color:#fff;">+ Log Entry</button>
      </div>
    </div>
  `;
  root.appendChild(logCard);

  const summaryCard = document.createElement('div');
  summaryCard.style.cssText = styleCard;
  summaryCard.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
      <h3 style="margin:0;font-size:1rem;">Today's Summary</h3>
      <div style="display:flex;gap:8px;">
        <button id="bf-csv" type="button" style="${styleBtn}background:#10b981;color:#fff;">Export CSV</button>
        <button id="bf-clear" type="button" style="${styleBtn}background:#fee2e2;color:#b91c1c;">Clear Logs</button>
      </div>
    </div>
    <div style="margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;">
        <span id="bf-goal-txt">Daily Feeding Goal</span>
        <span id="bf-goal-pct">0%</span>
      </div>
      <div style="width:100%;height:10px;background:#e5e7eb;border-radius:999px;overflow:hidden;">
        <div id="bf-goal-bar" style="width:0%;height:100%;background:#10b981;transition:width 0.2s;"></div>
      </div>
    </div>
    <div id="bf-stats-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-bottom:12px;"></div>
    <div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;font-size:0.86rem;">
        <thead>
          <tr style="border-bottom:1px solid var(--border-color,#e5e7eb);text-align:left;">
            <th style="padding:6px 4px;">Time</th>
            <th style="padding:6px 4px;">Type</th>
            <th style="padding:6px 4px;">Amount/Dur</th>
            <th style="padding:6px 4px;">Notes</th>
            <th style="padding:6px 4px;"></th>
          </tr>
        </thead>
        <tbody id="bf-tbody"></tbody>
      </table>
    </div>
  `;
  root.appendChild(summaryCard);

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function render() {
    const ww = WAKE_WINDOWS[state.ageGroup] || WAKE_WINDOWS['1-3m'];
    topCard.querySelector('#bf-guide').innerHTML = `<strong>Feed:</strong> ${ww.feedEvery} &nbsp;|&nbsp; <strong>Wake Window:</strong> ${ww.wakeWindow}`;

    let totalMl = 0;
    let feeds = 0;
    let diapers = 0;
    let sleepMin = 0;

    for (const l of state.logs) {
      if (l.type.startsWith('Feed')) {
        feeds += 1;
        totalMl += l.unit === 'oz' ? l.amt * 29.5735 : l.amt;
      } else if (l.type.startsWith('Diaper')) {
        diapers += 1;
      } else if (l.type.startsWith('Sleep')) {
        sleepMin += l.amt;
      }
    }

    const pct = Math.min(100, Math.round((totalMl / ww.dailyTargetMl) * 100));
    summaryCard.querySelector('#bf-goal-pct').textContent = `${pct}%`;
    summaryCard.querySelector('#bf-goal-bar').style.width = `${pct}%`;
    const dispVol = state.unit === 'oz' ? `${(totalMl / 29.5735).toFixed(1)} oz` : `${Math.round(totalMl)} ml`;
    const targetDisp = state.unit === 'oz' ? `${(ww.dailyTargetMl / 29.5735).toFixed(1)} oz` : `${ww.dailyTargetMl} ml`;
    summaryCard.querySelector('#bf-goal-txt').textContent = `Daily Feeding Goal (${dispVol} / ${targetDisp})`;

    summaryCard.querySelector('#bf-stats-grid').innerHTML = `
      <div style="padding:10px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Feeds</div>
        <div style="font-size:1.1rem;font-weight:700;">${feeds} (${dispVol})</div>
      </div>
      <div style="padding:10px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Diapers</div>
        <div style="font-size:1.1rem;font-weight:700;">${diapers}</div>
      </div>
      <div style="padding:10px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Sleep</div>
        <div style="font-size:1.1rem;font-weight:700;">${(sleepMin / 60).toFixed(1)} hrs</div>
      </div>
    `;

    const tbody = summaryCard.querySelector('#bf-tbody');
    tbody.textContent = '';
    state.logs.slice().reverse().forEach((l, revIdx) => {
      const idx = state.logs.length - 1 - revIdx;
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--border-color,#f3f4f6)';
      const valStr = l.type.startsWith('Diaper') ? '—' : l.type.startsWith('Sleep') ? `${l.amt} min` : `${l.amt} ${l.unit}`;
      tr.innerHTML = `
        <td style="padding:6px 4px;">${esc(l.time)}</td>
        <td style="padding:6px 4px;font-weight:500;">${esc(l.type)}</td>
        <td style="padding:6px 4px;">${esc(valStr)}</td>
        <td style="padding:6px 4px;">${esc(l.note || '—')}</td>
        <td style="padding:6px 4px;text-align:right;"><button data-idx="${idx}" type="button" style="background:none;border:none;color:#ef4444;cursor:pointer;font-weight:700;">✕</button></td>
      `;
      tbody.appendChild(tr);
    });
  }

  topCard.querySelector('#bf-age').addEventListener('change', e => { state.ageGroup = e.target.value; save(); render(); });
  topCard.querySelector('#bf-unit').addEventListener('change', e => { state.unit = e.target.value; save(); render(); });

  logCard.querySelector('#bf-add').addEventListener('click', () => {
    const type = logCard.querySelector('#bf-type').value;
    const amt = Math.max(0, Number(logCard.querySelector('#bf-amt').value) || 0);
    const note = logCard.querySelector('#bf-note').value.trim();
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    state.logs.push({ time, type, amt, unit: state.unit, note });
    logCard.querySelector('#bf-note').value = '';
    save();
    render();
  });

  summaryCard.querySelector('#bf-tbody').addEventListener('click', e => {
    const btn = e.target.closest('button[data-idx]');
    if (!btn) return;
    state.logs.splice(Number(btn.getAttribute('data-idx')), 1);
    save();
    render();
  });

  summaryCard.querySelector('#bf-clear').addEventListener('click', () => {
    state.logs = [];
    save();
    render();
  });

  summaryCard.querySelector('#bf-csv').addEventListener('click', () => {
    const rows = [['Time', 'Type', 'Amount', 'Unit', 'Notes']];
    for (const l of state.logs) rows.push([`"${l.time}"`, `"${l.type}"`, l.amt, l.unit, `"${l.note || ''}"`]);
    const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'baby-feeding-sleep-log.csv';
    a.click();
  });

  render();
}
