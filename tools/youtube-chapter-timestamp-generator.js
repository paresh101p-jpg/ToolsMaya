/*
 * YouTube Chapter & Timestamp Generator — 100% client-side.
 * Build YouTube video chapters (MM:SS Chapter Title) for long-form videos.
 * Add chapter rows, preview live, export in YouTube description format.
 * Nothing uploads, no API key, no sign-up.
 */

const STORAGE_KEY = 'ytc:state';
const STORAGE_VERSION = 1;

function escHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function copyText(text, btn) {
  const old = btn.textContent;
  try {
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 900);
    }).catch(() => {});
  } catch (_) { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  } catch (_) { /* clipboard blocked */ }
}

function downloadText(text, name) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
  } catch (_) { /* download blocked */ }
}

function toSeconds(mmss) {
  const m = String(mmss).match(/^(\d{1,3}):(\d{2})$/);
  if (!m) return null;
  const minutes = parseInt(m[1], 10);
  const seconds = parseInt(m[2], 10);
  if (seconds >= 60) return null;
  return minutes * 60 + seconds;
}

function toMMSS(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function defaultState() {
  return { chapters: [], version: STORAGE_VERSION };
}

export function mount(container) {
  const saved = localStorage.getItem(STORAGE_KEY);
  let state = defaultState();
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.version === STORAGE_VERSION && Array.isArray(parsed.chapters)) {
        state.chapters = parsed.chapters;
      }
    } catch (_) { /* ignore bad saved state */ }
  }

  const style = `
    .ytc-wrap{display:grid;gap:14px;width:100%;min-width:0}
    .ytc-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}
    .ytc-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}
    .ytc-col{flex:1 1 200px;min-width:0}
    label{font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;}
    input,select,textarea{width:100%;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;}
    textarea{resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}
    .ytc-btn{padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;min-width:0}
    .ytc-btn.primary{background:var(--accent);color:#fff;border-color:transparent}
    .ytc-btn.secondary{background:var(--bg);border-color:var(--border-outer)}
    .ytc-btn.danger{background:#fee2e2;color:#991b1b;border-color:#fecaca}
    .ytc-btn.small{padding:6px 10px;font-size:0.8rem}
    table.ytc-table{width:100%;border-collapse:collapse;font-size:0.88rem;min-width:0}
    table.ytc-table th{text-align:left;color:var(--muted);font-size:0.78rem;padding:8px 6px;border-bottom:1px solid var(--border-outer);}
    table.ytc-table td{padding:8px 6px;border-bottom:1px solid var(--border-outer);vertical-align:top;}
    table.ytc-table tr:last-child td{border-bottom:none;}
    .ytc-result{background:#0b1120;border:1px solid var(--border-outer);border-radius:10px;padding:12px 14px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.86rem;line-height:1.55;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0}
    .ytc-empty{color:var(--muted);font-size:0.86rem;text-align:center;padding:30px 0;}
    .ytc-hint{font-size:0.78rem;color:var(--muted);margin-top:6px;}
    .ytc-link{font-family:ui-monospace,monospace;font-size:0.8rem;word-break:break-all;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:8px 10px;min-width:0}
    .ytc-warn{color:#dc2626;font-size:0.8rem;margin-top:4px;display:none;}
    @media (max-width:480px){.ytc-card{padding:12px}}
  `;

  const chaptersHtml = state.chapters.map((c, i) => {
    const timeEsc = escHtml(c.time || '');
    const titleEsc = escHtml(c.title || '');
    return `
      <tr data-index="${i}">
        <td><input class="ytc-time" type="text" value="${timeEsc}" placeholder="MM:SS" maxlength="8" data-index="${i}"></td>
        <td><input class="ytc-title" type="text" value="${titleEsc}" placeholder="Chapter title" data-index="${i}"></td>
        <td style="width:56px;text-align:right;"><button class="ytc-btn small danger ytc-remove" data-index="${i}" title="Remove chapter">×</button></td>
      </tr>`;
  }).join('');

  container.innerHTML = `
    <style>${style}</style>
    <div class="ytc-wrap">
      <section class="ytc-card">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.55;">
          <strong>YouTube Chapter &amp; Timestamp Generator</strong> — build video chapters for long-form YouTube
          videos. Add time + title rows, preview live, and export in YouTube description format
          (<em>MM:SS Chapter Title</em>). 100% local, nothing uploads.
        </p>
      </section>

      <section class="ytc-card">
        <div class="ytc-row" style="margin-bottom:10px;">
          <div class="ytc-col" style="flex:1 1 260px;">
            <label>Start time</label>
            <input id="ytc-new-time" type="text" placeholder="MM:SS" maxlength="8">
          </div>
          <div class="ytc-col" style="flex:2 1 300px;">
            <label>Chapter title</label>
            <input id="ytc-new-title" type="text" placeholder="e.g. Introduction">
          </div>
          <button id="ytc-add" class="ytc-btn primary">Add chapter</button>
        </div>
        <p id="ytc-warn" class="ytc-warn">Use MM:SS format (e.g. 01:30). Seconds must be 00–59.</p>
        <table class="ytc-table">
          <thead>
            <tr><th>Time</th><th>Chapter title</th><th></th></tr>
          </thead>
          <tbody id="ytc-chapter-rows">${chaptersHtml}</tbody>
        </table>
        <div class="ytc-row" style="margin-top:10px;">
          <button id="ytc-add-row" class="ytc-btn secondary">+ Add row</button>
          <button id="ytc-clear" class="ytc-btn danger">Clear all</button>
        </div>
        <p class="ytc-hint">Tip: YouTube requires at least 3 chapters and the first chapter must start at 00:00.</p>
      </section>

      <section class="ytc-card">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.86rem;">YouTube description export (copy &amp; paste into your video description):</p>
        <div id="ytc-result-out" class="ytc-result" style="display:none;"></div>
        <div id="ytc-empty" class="ytc-empty">Add chapters above to see the export.</div>
        <div class="ytc-row" style="margin-top:10px;">
          <button id="ytc-copy" class="ytc-btn primary">Copy export</button>
          <button id="ytc-download" class="ytc-btn secondary">Download .txt</button>
        </div>
      </section>

      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> 100% client-side. All chapter building happens in your browser — nothing is uploaded or stored on a server.
        </p>
      </section>
    </div>`;

  const q = (s) => container.querySelector(s);
  const newTime = q('#ytc-new-time');
  const newTitle = q('#ytc-new-title');
  const addBtn = q('#ytc-add');
  const addRowBtn = q('#ytc-add-row');
  const clearBtn = q('#ytc-clear');
  const tbody = q('#ytc-chapter-rows');
  const resultOut = q('#ytc-result-out');
  const emptyOut = q('#ytc-empty');
  const warn = q('#ytc-warn');

  const saveState = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  };

  const sortChapters = () => {
    state.chapters.sort((a, b) => {
      const ta = toSeconds(a.time) || 0;
      const tb = toSeconds(b.time) || 0;
      return ta - tb;
    });
  };

  const render = () => {
    sortChapters();
    const rows = state.chapters.map((c, i) => {
      const timeEsc = escHtml(c.time || '');
      const titleEsc = escHtml(c.title || '');
      return `
        <tr data-index="${i}">
          <td><input class="ytc-time" type="text" value="${timeEsc}" placeholder="MM:SS" maxlength="8" data-index="${i}"></td>
          <td><input class="ytc-title" type="text" value="${titleEsc}" placeholder="Chapter title" data-index="${i}"></td>
          <td style="width:56px;text-align:right;"><button class="ytc-btn small danger ytc-remove" data-index="${i}" title="Remove chapter">×</button></td>
        </tr>`;
    }).join('');
    tbody.innerHTML = rows;

    const valid = state.chapters.every(c => toSeconds(c.time) !== null && c.title.trim().length > 0);
    const hasChapters = state.chapters.length > 0;
    resultOut.style.display = (hasChapters && valid) ? '' : 'none';
    emptyOut.style.display = (hasChapters && valid) ? 'none' : '';

    if (hasChapters && valid) {
      const lines = state.chapters.map(c => toMMSS(toSeconds(c.time)) + ' ' + c.title.trim());
      resultOut.textContent = lines.join('\n');
    }

    warn.style.display = valid ? 'none' : '';
    saveState();
  };

  const wireRow = (row) => {
    const idx = parseInt(row.getAttribute('data-index'), 10);
    const timeIn = row.querySelector('.ytc-time');
    const titleIn = row.querySelector('.ytc-title');
    const removeBtn = row.querySelector('.ytc-remove');

    timeIn.addEventListener('input', () => { state.chapters[idx].time = timeIn.value; render(); });
    titleIn.addEventListener('input', () => { state.chapters[idx].title = titleIn.value; render(); });
    removeBtn.addEventListener('click', () => {
      state.chapters.splice(idx, 1);
      render();
    });
  };

  state.chapters.forEach((_, i) => wireRow(tbody.children[i]));

  addBtn.addEventListener('click', () => {
    const t = newTime.value.trim();
    const title = newTitle.value.trim();
    if (!t || !title) return;
    if (toSeconds(t) === null) {
      warn.style.display = '';
      return;
    }
    warn.style.display = 'none';
    state.chapters.push({ time: t, title });
    newTime.value = '';
    newTitle.value = '';
    render();
    const last = tbody.lastElementChild;
    if (last) wireRow(last);
  });

  newTime.addEventListener('keypress', (e) => { if (e.key === 'Enter') addBtn.click(); });
  newTitle.addEventListener('keypress', (e) => { if (e.key === 'Enter') addBtn.click(); });

  addRowBtn.addEventListener('click', () => {
    state.chapters.push({ time: '', title: '' });
    render();
    const last = tbody.lastElementChild;
    if (last) wireRow(last);
  });

  clearBtn.addEventListener('click', () => {
    state.chapters = [];
    render();
  });

  q('#ytc-copy').addEventListener('click', () => {
    const text = resultOut.textContent;
    if (text.trim().length > 0) copyText(text, q('#ytc-copy'));
  });

  q('#ytc-download').addEventListener('click', () => {
    const text = resultOut.textContent;
    if (text.trim().length > 0) downloadText(text, 'youtube-chapters.txt');
  });

  render();
}
