/*
 * Pomodoro Study Timer — 100% client-side.
 * Focus timer with Pomodoro/Short Break/Long Break, custom durations,
 * task list, daily stats, sound alert, browser notifications, and
 * a live progress ring/bar. No uploads, no sign-up.
 */

const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const primaryBtn = 'padding:12px 16px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:0.95rem;font-weight:800;cursor:pointer;';

const STORAGE_KEY = 'tm_pomodoro_v1';

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function loadState() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
}
function saveState(s) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {} }

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start;flex-wrap:wrap;">
          <div>
            <h3 style="margin:0 0 6px;font-size:1.05rem;">Pomodoro Study Timer</h3>
            <p style="margin:0;font-size:0.86rem;opacity:0.82;line-height:1.55;">Stay focused with Pomodoro sessions, breaks, tasks, and daily stats. Everything saves locally on your device.</p>
          </div>
          <div id="pm-mode-badge" style="padding:8px 12px;border-radius:999px;background:rgba(99,102,241,0.12);color:var(--primary);font-size:0.8rem;font-weight:800;">Focus mode</div>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;" id="pm-modes">
          <button type="button" data-mode="focus" class="pm-mode-btn" style="${smallBtn};background:var(--primary);color:var(--on-primary);border-color:var(--primary);">Focus</button>
          <button type="button" data-mode="short" class="pm-mode-btn" style="${smallBtn}">Short Break</button>
          <button type="button" data-mode="long" class="pm-mode-btn" style="${smallBtn}">Long Break</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;align-items:center;margin-top:16px;">
          <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px;">
            <div style="position:relative;width:min(260px,70vw);aspect-ratio:1/1;">
              <svg viewBox="0 0 120 120" style="width:100%;height:100%;transform:rotate(-90deg);">
                <circle cx="60" cy="60" r="52" fill="none" stroke="var(--border-outer)" stroke-width="10" opacity="0.35"></circle>
                <circle id="pm-ring" cx="60" cy="60" r="52" fill="none" stroke="var(--primary)" stroke-width="10" stroke-linecap="round" stroke-dasharray="326.7256" stroke-dashoffset="326.7256" style="transition:stroke-dashoffset .35s linear;"></circle>
              </svg>
              <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">
                <div id="pm-time" style="font-size:clamp(2rem,8vw,3.2rem);font-weight:900;font-variant-numeric:tabular-nums;line-height:1;">25:00</div>
                <div id="pm-sub" style="margin-top:8px;font-size:0.85rem;opacity:0.75;">Ready to focus</div>
              </div>
            </div>
            <div style="width:100%;max-width:320px;margin-top:10px;">
              <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:4px;"><span id="pm-progress-label">Session progress</span><span id="pm-progress-pct">0%</span></div>
              <div style="height:10px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;"><div id="pm-progress-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--primary),#22c55e);transition:width .35s linear;"></div></div>
            </div>
          </div>

          <div style="min-width:0;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" id="pm-start" style="${primaryBtn};flex:1;min-width:120px;">Start</button>
              <button type="button" id="pm-reset" style="${smallBtn}">Reset</button>
              <button type="button" id="pm-skip" style="${smallBtn}">Skip</button>
            </div>

            <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px;">
              <div style="padding:12px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);text-align:center;">
                <div style="font-size:0.74rem;opacity:0.7;">Pomodoros</div>
                <div id="pm-stat-pomos" style="font-size:1.3rem;font-weight:900;">0</div>
              </div>
              <div style="padding:12px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);text-align:center;">
                <div style="font-size:0.74rem;opacity:0.7;">Focus min</div>
                <div id="pm-stat-mins" style="font-size:1.3rem;font-weight:900;">0</div>
              </div>
              <div style="padding:12px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);text-align:center;">
                <div style="font-size:0.74rem;opacity:0.7;">Tasks done</div>
                <div id="pm-stat-tasks" style="font-size:1.3rem;font-weight:900;">0</div>
              </div>
            </div>

            <div id="pm-current-task" style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);font-size:0.86rem;min-height:44px;">
              <span style="opacity:0.7;">Current task:</span> <strong id="pm-current-task-name">No task selected</strong>
            </div>
            <div id="pm-note" style="margin-top:10px;font-size:0.8rem;color:var(--muted);line-height:1.5;"></div>
          </div>
        </div>
      </section>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;align-items:start;">
        <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <h3 style="margin:0 0 10px;font-size:1.05rem;">Tasks</h3>
          <div style="display:grid;grid-template-columns:1fr 110px;gap:8px;">
            <input id="pm-task-input" type="text" placeholder="What are you working on?" style="${inputStyle};margin-top:0;" maxlength="120" />
            <input id="pm-task-est" type="number" min="1" max="12" value="1" style="${inputStyle};margin-top:0;" title="Estimated pomodoros" />
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
            <button type="button" id="pm-add-task" style="${primaryBtn};padding:10px 14px;">Add Task</button>
            <button type="button" id="pm-clear-done" style="${smallBtn}">Clear done</button>
          </div>
          <div id="pm-task-list" style="margin-top:12px;display:grid;gap:8px;"></div>
        </section>

        <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <h3 style="margin:0 0 10px;font-size:1.05rem;">Settings</h3>
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;">
            <div><label style="font-size:0.78rem;opacity:0.8;">Focus (min)</label><input id="pm-focus-min" type="number" min="1" max="120" value="25" style="${inputStyle}" /></div>
            <div><label style="font-size:0.78rem;opacity:0.8;">Short break</label><input id="pm-short-min" type="number" min="1" max="60" value="5" style="${inputStyle}" /></div>
            <div><label style="font-size:0.78rem;opacity:0.8;">Long break</label><input id="pm-long-min" type="number" min="1" max="60" value="15" style="${inputStyle}" /></div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px;">
            <div><label style="font-size:0.78rem;opacity:0.8;">Long break after (pomodoros)</label><input id="pm-long-every" type="number" min="2" max="8" value="4" style="${inputStyle}" /></div>
            <div style="display:flex;align-items:flex-end;"><button type="button" id="pm-save-settings" style="${smallBtn};width:100%;">Save settings</button></div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;margin-top:14px;">
            <label style="display:flex;align-items:center;gap:8px;font-size:0.88rem;cursor:pointer;"><input type="checkbox" id="pm-auto-breaks" checked style="width:18px;height:18px;accent-color:var(--primary);"/> Auto-start breaks</label>
            <label style="display:flex;align-items:center;gap:8px;font-size:0.88rem;cursor:pointer;"><input type="checkbox" id="pm-auto-focus" style="width:18px;height:18px;accent-color:var(--primary);"/> Auto-start focus after break</label>
            <label style="display:flex;align-items:center;gap:8px;font-size:0.88rem;cursor:pointer;"><input type="checkbox" id="pm-sound" checked style="width:18px;height:18px;accent-color:var(--primary);"/> Sound alert when timer ends</label>
            <label style="display:flex;align-items:center;gap:8px;font-size:0.88rem;cursor:pointer;"><input type="checkbox" id="pm-notify" style="width:18px;height:18px;accent-color:var(--primary);"/> Browser notification</label>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
            <button type="button" id="pm-test-sound" style="${smallBtn}">Test sound</button>
            <button type="button" id="pm-notify-perm" style="${smallBtn}">Enable notifications</button>
            <button type="button" id="pm-reset-stats" style="${smallBtn}">Reset today stats</button>
          </div>
        </section>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const CIRC = 2 * Math.PI * 52;

  const saved = loadState();
  const state = {
    mode: 'focus', // focus | short | long
    running: false,
    endsAt: 0,
    remainingMs: 25 * 60 * 1000,
    totalMs: 25 * 60 * 1000,
    completedPomodoros: 0,
    focusMinutesToday: 0,
    tasksDoneToday: 0,
    day: todayKey(),
    settings: {
      focus: 25, short: 5, long: 15, longEvery: 4,
      autoBreaks: true, autoFocus: false, sound: true, notify: false,
      ...(saved.settings || {})
    },
    tasks: Array.isArray(saved.tasks) ? saved.tasks : [],
    currentTaskId: saved.currentTaskId || null,
  };

  // restore today's stats
  if (saved.day === state.day) {
    state.completedPomodoros = saved.completedPomodoros || 0;
    state.focusMinutesToday = saved.focusMinutesToday || 0;
    state.tasksDoneToday = saved.tasksDoneToday || 0;
  }

  let tickId = null;

  function persist() {
    saveState({
      day: state.day,
      completedPomodoros: state.completedPomodoros,
      focusMinutesToday: state.focusMinutesToday,
      tasksDoneToday: state.tasksDoneToday,
      settings: state.settings,
      tasks: state.tasks,
      currentTaskId: state.currentTaskId,
    });
  }

  function setNote(msg, color) { $('pm-note').textContent = msg; $('pm-note').style.color = color || 'var(--muted)'; }
  function fmt(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0');
  }

  function modeLabel(mode) {
    return mode === 'focus' ? 'Focus' : mode === 'short' ? 'Short Break' : 'Long Break';
  }
  function modeDuration(mode) {
    const m = mode === 'focus' ? state.settings.focus : mode === 'short' ? state.settings.short : state.settings.long;
    return Math.max(1, Number(m) || 1) * 60 * 1000;
  }

  function ensureDay() {
    const t = todayKey();
    if (state.day !== t) {
      state.day = t; state.completedPomodoros = 0; state.focusMinutesToday = 0; state.tasksDoneToday = 0;
      persist();
    }
  }

  function updateModeButtons() {
    container.querySelectorAll('.pm-mode-btn').forEach(btn => {
      const active = btn.dataset.mode === state.mode;
      btn.style.background = active ? 'var(--primary)' : 'var(--bg)';
      btn.style.color = active ? 'var(--on-primary)' : 'var(--text)';
      btn.style.borderColor = active ? 'var(--primary)' : 'var(--border-outer)';
    });
    $('pm-mode-badge').textContent = modeLabel(state.mode) + ' mode';
    $('pm-mode-badge').style.background = state.mode === 'focus' ? 'rgba(99,102,241,0.12)' : 'rgba(34,197,94,0.12)';
    $('pm-mode-badge').style.color = state.mode === 'focus' ? 'var(--primary)' : '#16a34a';
    $('pm-sub').textContent = state.running ? (state.mode === 'focus' ? 'Stay focused…' : 'Take a break…') : (state.mode === 'focus' ? 'Ready to focus' : 'Time for a break');
  }

  function renderStats() {
    ensureDay();
    $('pm-stat-pomos').textContent = String(state.completedPomodoros);
    $('pm-stat-mins').textContent = String(state.focusMinutesToday);
    $('pm-stat-tasks').textContent = String(state.tasksDoneToday);
  }

  function renderCurrentTask() {
    const task = state.tasks.find(t => t.id === state.currentTaskId);
    $('pm-current-task-name').textContent = task ? task.title : 'No task selected';
  }

  function renderTasks() {
    const list = $('pm-task-list');
    if (!state.tasks.length) {
      list.innerHTML = '<div style="padding:12px;border:1px dashed var(--border-outer);border-radius:10px;font-size:0.84rem;opacity:0.7;">No tasks yet. Add what you want to focus on.</div>';
      renderCurrentTask();
      return;
    }
    list.innerHTML = state.tasks.map(t => {
      const active = t.id === state.currentTaskId;
      return `
      <div style="display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid ${active ? 'var(--primary)' : 'var(--border-outer)'};border-radius:10px;background:${active ? 'rgba(99,102,241,0.06)' : 'var(--bg)'};">
        <input type="checkbox" data-action="toggle" data-id="${t.id}" ${t.done ? 'checked' : ''} style="width:18px;height:18px;margin-top:2px;accent-color:var(--primary);cursor:pointer;"/>
        <div style="flex:1;min-width:0;">
          <div style="font-size:0.9rem;font-weight:700;word-break:break-word;${t.done?'text-decoration:line-through;opacity:0.6;':''}">${escapeHtml(t.title)}</div>
          <div style="font-size:0.74rem;opacity:0.7;margin-top:2px;">${t.donePomos||0}/${t.est||1} pomodoros</div>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0;">
          <button type="button" data-action="focus" data-id="${t.id}" style="padding:6px 8px;border-radius:8px;border:1px solid var(--border-outer);background:var(--surface);color:var(--text);font-size:0.72rem;cursor:pointer;">${active?'Active':'Focus'}</button>
          <button type="button" data-action="delete" data-id="${t.id}" style="padding:6px 8px;border-radius:8px;border:1px solid var(--border-outer);background:var(--surface);color:#ef4444;font-size:0.72rem;cursor:pointer;">✕</button>
        </div>
      </div>`;
    }).join('');
    renderCurrentTask();
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function setMode(mode, opts={}) {
    state.mode = mode;
    state.totalMs = modeDuration(mode);
    state.remainingMs = state.totalMs;
    state.running = false;
    state.endsAt = 0;
    clearTick();
    updateModeButtons();
    renderTimer();
    $('pm-start').textContent = 'Start';
    if (!opts.silent) setNote(`${modeLabel(mode)} ready.`, 'var(--muted)');
  }

  function renderTimer() {
    const remaining = Math.max(0, state.remainingMs);
    $('pm-time').textContent = fmt(remaining);
    const total = Math.max(1, state.totalMs);
    const done = Math.min(1, Math.max(0, (total - remaining) / total));
    const pct = Math.round(done * 100);
    $('pm-progress-pct').textContent = pct + '%';
    $('pm-progress-bar').style.width = pct + '%';
    $('pm-progress-label').textContent = state.mode === 'focus' ? 'Focus progress' : 'Break progress';
    $('pm-ring').style.strokeDasharray = String(CIRC);
    $('pm-ring').style.strokeDashoffset = String(CIRC * (1 - done));
    document.title = `${fmt(remaining)} - ${modeLabel(state.mode)} | Tools Maya`;
  }

  function clearTick() { if (tickId) { clearInterval(tickId); tickId = null; } }

  function playSound() {
    if (!state.settings.sound) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;
      [0, 0.18, 0.36].forEach((offset, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = i === 2 ? 880 : 660;
        g.gain.setValueAtTime(0.0001, now + offset);
        g.gain.exponentialRampToValueAtTime(0.18, now + offset + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.16);
        o.connect(g); g.connect(ctx.destination);
        o.start(now + offset); o.stop(now + offset + 0.18);
      });
      setTimeout(()=>{ try{ctx.close();}catch{} }, 1000);
    } catch {}
  }

  function notify(msg) {
    if (!state.settings.notify) return;
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;
    try { new Notification('Tools Maya Timer', { body: msg }); } catch {}
  }

  function completeSession() {
    clearTick();
    state.running = false;
    state.remainingMs = 0;
    renderTimer();
    playSound();
    ensureDay();

    if (state.mode === 'focus') {
      state.completedPomodoros += 1;
      state.focusMinutesToday += Math.round(state.totalMs / 60000);
      const task = state.tasks.find(t => t.id === state.currentTaskId && !t.done);
      if (task) {
        task.donePomos = (task.donePomos || 0) + 1;
        if (task.donePomos >= (task.est || 1)) {
          task.done = true;
          state.tasksDoneToday += 1;
        }
      }
      persist();
      renderStats();
      renderTasks();
      notify('Focus session complete! Time for a break.');
      setNote('Focus session complete. Great work!', 'var(--success)');

      const longEvery = Math.max(2, Number(state.settings.longEvery) || 4);
      const nextMode = (state.completedPomodoros % longEvery === 0) ? 'long' : 'short';
      setMode(nextMode, { silent: true });
      $('pm-sub').textContent = 'Break time!';
      if (state.settings.autoBreaks) startTimer();
      else { $('pm-start').textContent = 'Start Break'; setNote(`${modeLabel(nextMode)} is ready. Press Start.`, 'var(--muted)'); }
    } else {
      persist();
      notify('Break is over! Ready for focus?');
      setNote('Break complete. Ready for another focus session?', 'var(--success)');
      setMode('focus', { silent: true });
      $('pm-sub').textContent = 'Back to focus';
      if (state.settings.autoFocus) startTimer();
      else { $('pm-start').textContent = 'Start Focus'; }
    }
  }

  function tick() {
    if (!state.running) return;
    const remaining = state.endsAt - Date.now();
    state.remainingMs = Math.max(0, remaining);
    renderTimer();
    if (remaining <= 0) completeSession();
  }

  function startTimer() {
    if (state.running) {
      // pause
      state.remainingMs = Math.max(0, state.endsAt - Date.now());
      state.running = false;
      state.endsAt = 0;
      clearTick();
      $('pm-start').textContent = 'Resume';
      $('pm-sub').textContent = 'Paused';
      setNote('Timer paused.', 'var(--muted)');
      renderTimer();
      return;
    }
    if (state.remainingMs <= 0) state.remainingMs = modeDuration(state.mode);
    state.totalMs = state.totalMs || modeDuration(state.mode);
    state.running = true;
    state.endsAt = Date.now() + state.remainingMs;
    $('pm-start').textContent = 'Pause';
    $('pm-sub').textContent = state.mode === 'focus' ? 'Stay focused…' : 'Take a break…';
    setNote(state.mode === 'focus' ? 'Focus started. You got this.' : 'Break started.', 'var(--success)');
    clearTick();
    tickId = setInterval(tick, 250);
    tick();
  }

  function resetTimer() {
    clearTick();
    state.running = false;
    state.endsAt = 0;
    state.totalMs = modeDuration(state.mode);
    state.remainingMs = state.totalMs;
    $('pm-start').textContent = 'Start';
    $('pm-sub').textContent = state.mode === 'focus' ? 'Ready to focus' : 'Time for a break';
    setNote('Timer reset.', 'var(--muted)');
    renderTimer();
  }

  function skipTimer() {
    clearTick();
    state.running = false;
    state.endsAt = 0;
    if (state.mode === 'focus') {
      const longEvery = Math.max(2, Number(state.settings.longEvery) || 4);
      const nextMode = ((state.completedPomodoros + 1) % longEvery === 0) ? 'long' : 'short';
      setMode(nextMode);
      setNote('Skipped to break.', 'var(--muted)');
    } else {
      setMode('focus');
      setNote('Skipped to focus.', 'var(--muted)');
    }
  }

  // mode buttons
  container.querySelectorAll('.pm-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      if (state.running) { setNote('Pause or reset before switching mode.', 'var(--danger)'); return; }
      setMode(mode);
    });
  });

  $('pm-start').addEventListener('click', startTimer);
  $('pm-reset').addEventListener('click', resetTimer);
  $('pm-skip').addEventListener('click', skipTimer);

  // tasks
  function addTask() {
    const title = $('pm-task-input').value.trim();
    if (!title) { setNote('Type a task name first.', 'var(--danger)'); return; }
    const est = Math.max(1, Math.min(12, parseInt($('pm-task-est').value, 10) || 1));
    const task = { id: 't_' + Date.now() + '_' + Math.random().toString(36).slice(2,7), title, est, donePomos: 0, done: false };
    state.tasks.unshift(task);
    if (!state.currentTaskId) state.currentTaskId = task.id;
    $('pm-task-input').value = '';
    $('pm-task-est').value = '1';
    persist(); renderTasks();
    setNote('Task added.', 'var(--success)');
  }
  $('pm-add-task').addEventListener('click', addTask);
  $('pm-task-input').addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ e.preventDefault(); addTask(); } });

  $('pm-task-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;
    const action = btn.dataset.action;
    if (action === 'delete') {
      state.tasks = state.tasks.filter(t => t.id !== id);
      if (state.currentTaskId === id) state.currentTaskId = (state.tasks.find(t=>!t.done) || state.tasks[0] || {}).id || null;
    } else if (action === 'focus') {
      state.currentTaskId = id;
      setNote(`Current task: ${task.title}`, 'var(--muted)');
    }
    persist(); renderTasks();
  });
  $('pm-task-list').addEventListener('change', (e) => {
    const cb = e.target.closest('[data-action="toggle"]');
    if (!cb) return;
    const task = state.tasks.find(t => t.id === cb.dataset.id);
    if (!task) return;
    const wasDone = task.done;
    task.done = !!cb.checked;
    if (task.done && !wasDone) { state.tasksDoneToday += 1; ensureDay(); renderStats(); }
    if (!task.done && wasDone) { state.tasksDoneToday = Math.max(0, state.tasksDoneToday - 1); ensureDay(); renderStats(); }
    persist(); renderTasks();
  });

  $('pm-clear-done').addEventListener('click', () => {
    const before = state.tasks.length;
    state.tasks = state.tasks.filter(t => !t.done);
    if (state.currentTaskId && !state.tasks.find(t=>t.id===state.currentTaskId)) state.currentTaskId = (state.tasks[0]||{}).id || null;
    persist(); renderTasks();
    setNote(before === state.tasks.length ? 'No completed tasks to clear.' : 'Completed tasks cleared.', 'var(--muted)');
  });

  // settings
  function loadSettingsToUI() {
    $('pm-focus-min').value = state.settings.focus;
    $('pm-short-min').value = state.settings.short;
    $('pm-long-min').value = state.settings.long;
    $('pm-long-every').value = state.settings.longEvery;
    $('pm-auto-breaks').checked = !!state.settings.autoBreaks;
    $('pm-auto-focus').checked = !!state.settings.autoFocus;
    $('pm-sound').checked = !!state.settings.sound;
    $('pm-notify').checked = !!state.settings.notify;
  }
  function applySettingsFromUI() {
    state.settings.focus = Math.max(1, Math.min(120, parseInt($('pm-focus-min').value,10)||25));
    state.settings.short = Math.max(1, Math.min(60, parseInt($('pm-short-min').value,10)||5));
    state.settings.long = Math.max(1, Math.min(60, parseInt($('pm-long-min').value,10)||15));
    state.settings.longEvery = Math.max(2, Math.min(8, parseInt($('pm-long-every').value,10)||4));
    state.settings.autoBreaks = $('pm-auto-breaks').checked;
    state.settings.autoFocus = $('pm-auto-focus').checked;
    state.settings.sound = $('pm-sound').checked;
    state.settings.notify = $('pm-notify').checked;
    loadSettingsToUI();
    persist();
    if (!state.running) {
      state.totalMs = modeDuration(state.mode);
      state.remainingMs = state.totalMs;
      renderTimer();
    }
    setNote('Settings saved.', 'var(--success)');
  }
  $('pm-save-settings').addEventListener('click', applySettingsFromUI);
  ['pm-auto-breaks','pm-auto-focus','pm-sound','pm-notify'].forEach(id => $(id).addEventListener('change', applySettingsFromUI));

  $('pm-test-sound').addEventListener('click', () => { const prev = state.settings.sound; state.settings.sound = true; playSound(); state.settings.sound = prev; setNote('Test sound played (if your browser allows audio).', 'var(--muted)'); });
  $('pm-notify-perm').addEventListener('click', async () => {
    if (!('Notification' in window)) { setNote('Notifications are not supported in this browser.', 'var(--danger)'); return; }
    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') { state.settings.notify = true; $('pm-notify').checked = true; persist(); setNote('Notifications enabled.', 'var(--success)'); }
      else { setNote('Notification permission was not granted.', 'var(--danger)'); }
    } catch { setNote('Could not request notification permission.', 'var(--danger)'); }
  });

  $('pm-reset-stats').addEventListener('click', () => {
    state.completedPomodoros = 0; state.focusMinutesToday = 0; state.tasksDoneToday = 0; state.day = todayKey();
    persist(); renderStats();
    setNote("Today's stats reset.", 'var(--muted)');
  });

  // init
  loadSettingsToUI();
  setMode('focus', { silent: true });
  renderStats();
  renderTasks();
  renderTimer();
  updateModeButtons();
  setNote('Set a task, press Start, and focus for one Pomodoro.', 'var(--muted)');
}
