export function mount(container) {
  const sample = {
    project: 'Website Redesign Project',
    members: ['Project Manager', 'Designer', 'Developer', 'Marketing Lead'],
    tasks: [
      { name: 'Define project scope', roles: ['A', 'C', 'C', 'R'] },
      { name: 'Create wireframes', roles: ['A', 'R', 'C', 'I'] },
      { name: 'Build frontend pages', roles: ['A', 'C', 'R', 'I'] },
      { name: 'QA and launch', roles: ['A', 'I', 'R', 'C'] },
    ]
  };

  let project = sample.project;
  let members = [...sample.members];
  let tasks = sample.tasks.map(t => ({ name: t.name, roles: [...t.roles] }));

  const roleOptions = ['', 'R', 'A', 'C', 'I'];
  const roleLabels = { '': '—', R: 'R', A: 'A', C: 'C', I: 'I' };
  const roleColors = { '': '#f8fafc', R: '#dbeafe', A: '#dcfce7', C: '#fef3c7', I: '#f3e8ff' };

  container.innerHTML = `
    <div class="tm-raci" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;">
      <style>
        .tm-raci *{box-sizing:border-box}
        .tm-raci .card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
        .tm-raci h2{margin:0 0 6px;font-size:1.35rem}
        .tm-raci p.sub{margin:0 0 14px;color:#475569;font-size:.95rem;line-height:1.5}
        .tm-raci label{display:block;font-size:.82rem;font-weight:600;color:#334155;margin-bottom:4px}
        .tm-raci input[type=text]{width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:.95rem;background:#fff;color:#0f172a}
        .tm-raci input[type=text]:focus,.tm-raci select:focus{outline:2px solid #bfdbfe;border-color:#60a5fa}
        .tm-raci .row{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}
        .tm-raci .row > div{flex:1;min-width:180px}
        .tm-raci .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:.9rem;cursor:pointer}
        .tm-raci .btn:hover{background:#f8fafc}
        .tm-raci .btn.primary{background:#2563eb;color:#fff;border-color:#2563eb}
        .tm-raci .btn.primary:hover{background:#1d4ed8}
        .tm-raci .btn.danger{color:#b91c1c;border-color:#fecaca;background:#fff}
        .tm-raci .btn.small{padding:6px 10px;font-size:.8rem}
        .tm-raci .btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
        .tm-raci .table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid #e2e8f0;border-radius:12px}
        .tm-raci table{width:100%;border-collapse:collapse;min-width:720px}
        .tm-raci th,.tm-raci td{padding:8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:.88rem;vertical-align:middle}
        .tm-raci th{background:#f8fafc;color:#334155;font-size:.76rem;text-transform:uppercase;letter-spacing:.03em}
        .tm-raci th.task-col,.tm-raci td.task-col{text-align:left;min-width:220px}
        .tm-raci td select{width:100%;min-width:64px;padding:8px 6px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;font-weight:700;text-align:center}
        .tm-raci .member-head{display:flex;gap:6px;align-items:center;justify-content:center}
        .tm-raci .member-head input{min-width:120px;font-size:.82rem;padding:7px 8px}
        .tm-raci .task-name{width:100%;min-width:180px}
        .tm-raci .legend{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;font-size:.82rem;color:#475569}
        .tm-raci .pill{display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border-radius:999px;border:1px solid #e2e8f0;background:#f8fafc}
        .tm-raci .dot{width:10px;height:10px;border-radius:999px;display:inline-block}
        .tm-raci .status{margin-top:10px;font-size:.85rem;line-height:1.5}
        .tm-raci .status.ok{color:#166534}
        .tm-raci .status.warn{color:#b45309}
        .tm-raci .summary-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:12px}
        .tm-raci .stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px}
        .tm-raci .stat .k{font-size:.72rem;color:#64748b;text-transform:uppercase;letter-spacing:.04em}
        .tm-raci .stat .v{font-size:1.2rem;font-weight:800;color:#0f172a;margin-top:2px}
        .tm-raci .progress-wrap{margin-top:10px;display:none}
        .tm-raci .progress-bar{width:100%;height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden}
        .tm-raci .progress-fill{height:100%;width:0%;background:linear-gradient(90deg,#2563eb,#60a5fa);transition:width .15s}
        .tm-raci .progress-text{font-size:.8rem;color:#334155;margin-top:4px;font-weight:600}
        .tm-raci .error{color:#b91c1c;font-size:.85rem;margin-top:8px;min-height:1.2em}
        @media (max-width:900px){.tm-raci .summary-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media (max-width:560px){.tm-raci .summary-grid{grid-template-columns:1fr 1fr}.tm-raci h2{font-size:1.15rem}}
      </style>
      <div class="card">
        <h2>RACI Matrix Generator & Responsibility Chart</h2>
        <p class="sub">Map who is Responsible, Accountable, Consulted, and Informed for every task. Build a clear RACI chart in your browser — no sign-up, no upload.</p>
        <div class="row">
          <div style="flex:2;min-width:240px;">
            <label for="raci-project">Project / Team Name</label>
            <input id="raci-project" type="text" value="" placeholder="e.g. Website Redesign Project" />
          </div>
          <div style="flex:1;min-width:180px;">
            <label>&nbsp;</label>
            <button class="btn" id="raci-add-member" type="button">+ Add Team Member</button>
          </div>
          <div style="flex:1;min-width:180px;">
            <label>&nbsp;</label>
            <button class="btn" id="raci-add-task" type="button">+ Add Task</button>
          </div>
        </div>
        <div class="legend">
          <span class="pill"><span class="dot" style="background:#3b82f6"></span><strong>R</strong> Responsible (does the work)</span>
          <span class="pill"><span class="dot" style="background:#22c55e"></span><strong>A</strong> Accountable (owns the outcome)</span>
          <span class="pill"><span class="dot" style="background:#f59e0b"></span><strong>C</strong> Consulted (gives input)</span>
          <span class="pill"><span class="dot" style="background:#a855f7"></span><strong>I</strong> Informed (kept updated)</span>
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div style="font-weight:700;color:#0f172a;">RACI Chart</div>
          <div style="font-size:.82rem;color:#64748b;">Tip: each task should have exactly one A (Accountable).</div>
        </div>
        <div class="table-wrap">
          <table id="raci-table">
            <thead id="raci-thead"></thead>
            <tbody id="raci-tbody"></tbody>
          </table>
        </div>
        <div class="btn-row">
          <button class="btn primary" id="raci-csv" type="button">Download CSV</button>
          <button class="btn" id="raci-copy" type="button">Copy Summary</button>
          <button class="btn" id="raci-print" type="button">Print Chart</button>
          <button class="btn danger" id="raci-reset" type="button">Reset Sample</button>
        </div>
        <div class="progress-wrap" id="raci-progress-wrap" aria-live="polite">
          <div class="progress-bar"><div class="progress-fill" id="raci-progress-fill"></div></div>
          <div class="progress-text" id="raci-progress-text">0%</div>
        </div>
        <div class="status" id="raci-status"></div>
        <div class="error" id="raci-error"></div>
      </div>

      <div class="card">
        <div style="font-weight:700;color:#0f172a;margin-bottom:10px;">Summary</div>
        <div class="summary-grid">
          <div class="stat"><div class="k">Tasks</div><div class="v" id="raci-stat-tasks">0</div></div>
          <div class="stat"><div class="k">Team Members</div><div class="v" id="raci-stat-members">0</div></div>
          <div class="stat"><div class="k">Assignments</div><div class="v" id="raci-stat-assign">0</div></div>
          <div class="stat"><div class="k">Tasks Missing A</div><div class="v" id="raci-stat-missing">0</div></div>
        </div>
        <div class="note" style="margin-top:10px;color:#64748b;font-size:.82rem;line-height:1.5;" id="raci-note">A healthy RACI chart usually has one Accountable person per task and at least one Responsible person doing the work.</div>
      </div>
    </div>
  `;
  const $ = (id) => container.querySelector('#' + id);
  const thead = $('raci-thead');
  const tbody = $('raci-tbody');
  const statusEl = $('raci-status');
  const errEl = $('raci-error');
  const progressWrap = $('raci-progress-wrap');
  const progressFill = $('raci-progress-fill');
  const progressText = $('raci-progress-text');
  const projectInput = $('raci-project');
  projectInput.value = project;

  function showProgress(pct, label) {
    progressWrap.style.display = 'block';
    progressFill.style.width = Math.max(0, Math.min(100, pct)) + '%';
    progressText.textContent = label || (Math.round(pct) + '%');
  }
  function hideProgress() {
    progressWrap.style.display = 'none';
    progressFill.style.width = '0%';
    progressText.textContent = '0%';
  }
  function escapeHtml(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  function normalize() {
    // ensure roles arrays match members length
    tasks.forEach(t => {
      while (t.roles.length < members.length) t.roles.push('');
      if (t.roles.length > members.length) t.roles = t.roles.slice(0, members.length);
    });
  }

  function getStats() {
    normalize();
    let assignments = 0;
    let missingA = 0;
    let multiA = 0;
    let missingR = 0;
    tasks.forEach(t => {
      let aCount = 0;
      let rCount = 0;
      t.roles.forEach(r => {
        if (r) assignments++;
        if (r === 'A') aCount++;
        if (r === 'R') rCount++;
      });
      if (aCount === 0) missingA++;
      if (aCount > 1) multiA++;
      if (rCount === 0) missingR++;
    });
    return { assignments, missingA, multiA, missingR };
  }

  function render() {
    normalize();
    project = projectInput.value;
    // head
    thead.textContent = '';
    const hr = document.createElement('tr');
    const thTask = document.createElement('th');
    thTask.className = 'task-col';
    thTask.textContent = 'Task / Deliverable';
    hr.appendChild(thTask);
    members.forEach((m, mi) => {
      const th = document.createElement('th');
      const wrap = document.createElement('div');
      wrap.className = 'member-head';
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.value = m;
      inp.placeholder = 'Member name';
      inp.dataset.memberIndex = String(mi);
      inp.addEventListener('input', (e) => {
        members[mi] = e.target.value;
        updateStatusOnly();
      });
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn danger small';
      del.textContent = '✕';
      del.title = 'Remove member';
      del.addEventListener('click', () => {
        if (members.length <= 1) { errEl.textContent = 'At least one team member is required.'; return; }
        members.splice(mi, 1);
        tasks.forEach(t => t.roles.splice(mi, 1));
        render();
      });
      wrap.appendChild(inp);
      wrap.appendChild(del);
      th.appendChild(wrap);
      hr.appendChild(th);
    });
    const thAct = document.createElement('th');
    thAct.textContent = 'Action';
    hr.appendChild(thAct);
    thead.appendChild(hr);

    // body
    tbody.textContent = '';
    tasks.forEach((task, ti) => {
      const tr = document.createElement('tr');
      const tdName = document.createElement('td');
      tdName.className = 'task-col';
      const nameInp = document.createElement('input');
      nameInp.type = 'text';
      nameInp.className = 'task-name';
      nameInp.value = task.name;
      nameInp.placeholder = 'Task name';
      nameInp.dataset.taskIndex = String(ti);
      nameInp.addEventListener('input', (e) => { tasks[ti].name = e.target.value; updateStatusOnly(); });
      tdName.appendChild(nameInp);
      tr.appendChild(tdName);

      members.forEach((_, mi) => {
        const td = document.createElement('td');
        const sel = document.createElement('select');
        sel.dataset.taskIndex = String(ti);
        sel.dataset.memberIndex = String(mi);
        roleOptions.forEach(opt => {
          const o = document.createElement('option');
          o.value = opt;
          o.textContent = roleLabels[opt];
          if ((task.roles[mi] || '') === opt) o.selected = true;
          sel.appendChild(o);
        });
        sel.style.background = roleColors[task.roles[mi] || ''] || '#fff';
        sel.addEventListener('change', (e) => {
          tasks[ti].roles[mi] = e.target.value;
          e.target.style.background = roleColors[e.target.value] || '#fff';
          updateStatusOnly();
        });
        td.appendChild(sel);
        tr.appendChild(td);
      });

      const tdAct = document.createElement('td');
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn danger small';
      del.textContent = '✕';
      del.title = 'Remove task';
      del.addEventListener('click', () => {
        if (tasks.length <= 1) { errEl.textContent = 'At least one task is required.'; return; }
        tasks.splice(ti, 1);
        render();
      });
      tdAct.appendChild(del);
      tr.appendChild(tdAct);

      tbody.appendChild(tr);
    });

    errEl.textContent = '';
    updateStatusOnly();
  }

  function updateStatusOnly() {
    const stats = getStats();
    $('raci-stat-tasks').textContent = String(tasks.length);
    $('raci-stat-members').textContent = String(members.length);
    $('raci-stat-assign').textContent = String(stats.assignments);
    $('raci-stat-missing').textContent = String(stats.missingA);
    const parts = [];
    if (stats.missingA > 0) parts.push(`${stats.missingA} task(s) have no Accountable (A).`);
    if (stats.multiA > 0) parts.push(`${stats.multiA} task(s) have more than one Accountable (A).`);
    if (stats.missingR > 0) parts.push(`${stats.missingR} task(s) have no Responsible (R).`);
    if (parts.length === 0) {
      statusEl.className = 'status ok';
      statusEl.textContent = 'Looks good: every task has an Accountable owner and at least one Responsible person.';
    } else {
      statusEl.className = 'status warn';
      statusEl.textContent = 'Check: ' + parts.join(' ');
    }
  }
  $('raci-add-member').addEventListener('click', () => {
    const n = members.length + 1;
    members.push('Member ' + n);
    tasks.forEach(t => t.roles.push(''));
    render();
  });

  $('raci-add-task').addEventListener('click', () => {
    tasks.push({ name: 'New task', roles: members.map(() => '') });
    render();
  });

  $('raci-reset').addEventListener('click', () => {
    project = sample.project;
    members = [...sample.members];
    tasks = sample.tasks.map(t => ({ name: t.name, roles: [...t.roles] }));
    projectInput.value = project;
    render();
  });

  projectInput.addEventListener('input', () => { project = projectInput.value; });

  async function downloadCSV() {
    normalize();
    const lines = [];
    lines.push(['Project', project || ''].map(v => `"${String(v).replace(/"/g,'""')}"`).join(','));
    lines.push([]);
    const header = ['Task / Deliverable', ...members];
    lines.push(header.map(v => `"${String(v).replace(/"/g,'""')}"`).join(','));
    for (let i = 0; i < tasks.length; i++) {
      const t = tasks[i];
      const row = [t.name || '', ...members.map((_, mi) => t.roles[mi] || '')];
      lines.push(row.map(v => `"${String(v).replace(/"/g,'""')}"`).join(','));
      const pct = Math.round(((i + 1) / Math.max(1, tasks.length)) * 90);
      showProgress(pct, `Preparing CSV... ${pct}%`);
      if (i % 10 === 0) await new Promise(res => setTimeout(res, 0));
    }
    showProgress(100, 'Done! 100%');
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'raci-matrix.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setTimeout(hideProgress, 1200);
  }

  $('raci-csv').addEventListener('click', () => {
    downloadCSV().catch(() => { showProgress(100, 'Error — please try again.'); setTimeout(hideProgress, 1500); });
  });

  $('raci-copy').addEventListener('click', async () => {
    normalize();
    const stats = getStats();
    const lines = [];
    lines.push(`RACI Matrix: ${project || 'Untitled Project'}`);
    lines.push(`Tasks: ${tasks.length} | Members: ${members.length} | Assignments: ${stats.assignments}`);
    lines.push('');
    tasks.forEach(t => {
      const parts = members.map((m, mi) => (t.roles[mi] ? `${m}=${t.roles[mi]}` : null)).filter(Boolean);
      lines.push(`- ${t.name || '(Untitled task)'}: ${parts.join(', ') || 'No assignments'}`);
    });
    const text = lines.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      const btn = $('raci-copy');
      const old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 1200);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position='fixed'; ta.style.left='-9999px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch {}
      document.body.removeChild(ta);
    }
  });

  $('raci-print').addEventListener('click', async () => {
    showProgress(10, 'Preparing chart... 10%');
    await new Promise(res => setTimeout(res, 60));
    normalize();
    showProgress(60, 'Formatting... 60%');
    await new Promise(res => setTimeout(res, 60));
    const header = '<tr><th style="padding:8px;border:1px solid #cbd5e1;text-align:left;background:#f8fafc;">Task / Deliverable</th>' +
      members.map(m => `<th style="padding:8px;border:1px solid #cbd5e1;background:#f8fafc;">${escapeHtml(m || '')}</th>`).join('') + '</tr>';
    const rowsHtml = tasks.map(t => {
      const cells = members.map((_, mi) => {
        const v = t.roles[mi] || '';
        const bg = roleColors[v] || '#fff';
        return `<td style="padding:8px;border:1px solid #cbd5e1;text-align:center;font-weight:700;background:${bg};">${escapeHtml(v || '—')}</td>`;
      }).join('');
      return `<tr><td style="padding:8px;border:1px solid #cbd5e1;">${escapeHtml(t.name || '')}</td>${cells}</tr>`;
    }).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>RACI Matrix</title>
      <style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px;color:#0f172a}
      h1{font-size:20px;margin:0 0 6px} p{color:#475569;margin:0 0 14px}
      table{width:100%;border-collapse:collapse} .legend{margin-top:14px;font-size:12px;color:#475569}</style></head>
      <body>
      <h1>RACI Matrix</h1>
      <p>${escapeHtml(project || 'Untitled Project')} — Generated locally by ToolsMaya.com</p>
      <table><thead>${header}</thead><tbody>${rowsHtml}</tbody></table>
      <div class="legend"><strong>R</strong> = Responsible &nbsp; <strong>A</strong> = Accountable &nbsp; <strong>C</strong> = Consulted &nbsp; <strong>I</strong> = Informed</div>
      </body></html>`;
    showProgress(100, 'Opening print preview... 100%');
    const w = window.open('', '_blank');
    if (w) {
      w.document.open(); w.document.write(html); w.document.close(); w.focus();
      setTimeout(() => { try { w.print(); } catch {} }, 250);
    } else {
      errEl.textContent = 'Pop-up blocked. Please allow pop-ups to print the chart.';
    }
    setTimeout(hideProgress, 1200);
  });

  render();
}
