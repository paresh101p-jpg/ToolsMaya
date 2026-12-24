/*
 * Resume Action Verb Finder — 100% client-side.
 *
 * Paste a weak resume bullet. The tool flags overused weak verbs (helped,
 * worked, did, responsible for…) and suggests strong action verbs grouped by
 * skill (leadership, analytical, creative, technical, communication).
 * Before/after comparison + one-click copy. Nothing is uploaded.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
const btnStyle =
  'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.9rem;cursor:pointer;box-sizing:border-box;min-width:0;';
const btnPrimaryStyle =
  'width:100%;padding:10px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.9rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';
const btnSuggestionStyle =
  'padding:6px 10px;margin:4px 4px 4px 0;border:1px solid var(--border-outer);border-radius:20px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;white-space:nowrap;';

const WEAK_VERBS = [
  'helped', 'worked', 'did', 'assisted', 'responsible for', 'handled',
  'supported', 'managed', 'made', 'went', 'got', 'put', 'said', 'used',
  'helped out', 'took care of', 'was responsible for', 'in charge of'
];

const STRONG_VERBS = {
  leadership: ['Led', 'Directed', 'Spearheaded', 'Oversaw', 'Chaired', 'Supervised', 'Mentored', 'Guided'],
  analytical: ['Analyzed', 'Evaluated', 'Assessed', 'Calculated', 'Measured', 'Audited', 'Forecasted', 'Modeled'],
  creative: ['Designed', 'Crafted', 'Developed', 'Created', 'Conceptualized', 'Illustrated', 'Composed', 'Produced'],
  technical: ['Engineered', 'Programmed', 'Configured', 'Deployed', 'Built', 'Implemented', 'Optimized', 'Debugged'],
  communication: ['Presented', 'Communicated', 'Negotiated', 'Authored', 'Drafted', 'Articulated', 'Conveyed', 'Collaborated']
};

const CATEGORY_LABELS = {
  leadership: 'Leadership',
  analytical: 'Analytical',
  creative: 'Creative',
  technical: 'Technical',
  communication: 'Communication'
};

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

export function mount(container) {
  container.innerHTML = ''; // static shell only; no user data in HTML

  const wrap = el('div'); wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  // --- Controls ---
  const ctrl = el('section'); ctrl.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const h3 = el('h3'); h3.textContent = 'Resume Action Verb Finder';
  h3.style.cssText = 'margin:0 0 8px;font-size:1.05rem;';
  const desc = el('p'); desc.textContent = 'Paste a weak resume bullet. The tool flags weak verbs and suggests strong action verbs grouped by skill. Copy the improved line with one click. Everything stays in your browser.';
  desc.style.cssText = 'font-size:0.85rem;color:var(--muted);margin:0 0 14px;';
  ctrl.appendChild(h3); ctrl.appendChild(desc);

  const textField = el('div');
  const textLab = el('label'); textLab.textContent = 'Your resume bullet'; textLab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
  const textIn = el('textarea'); textIn.id = 'rav-bullet'; textIn.placeholder = 'e.g. Helped the team increase sales by handling customer calls.';
  textIn.rows = 4;
  textIn.style.cssText = inputStyle + ';resize:vertical;';
  textField.appendChild(textLab); textField.appendChild(textIn);
  ctrl.appendChild(textField);
  wrap.appendChild(ctrl);

  // --- Progress bar ---
  const progSec = el('section'); progSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 16px;min-width:0;';
  const ph3 = el('h3'); ph3.textContent = 'Strength score';
  ph3.style.cssText = 'margin:0 0 8px;font-size:1rem;';
  const progTrack = el('div'); progTrack.style.cssText = 'width:100%;height:10px;background:var(--border-outer);border-radius:6px;overflow:hidden;';
  const progBar = el('div'); progBar.id = 'rav-progress-bar'; progBar.style.cssText = 'height:100%;width:0%;background:var(--primary,#6366f1);border-radius:6px;transition:width 0.4s ease;';
  const progTxt = el('div'); progTxt.id = 'rav-progress-text'; progTxt.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:6px;text-align:right;';
  progTrack.appendChild(progBar);
  progSec.appendChild(ph3); progSec.appendChild(progTrack); progSec.appendChild(progTxt);
  wrap.appendChild(progSec);

  // --- Weak verb flags ---
  const flagSec = el('section'); flagSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const fh3 = el('h3'); fh3.textContent = 'Weak verbs found'; fh3.style.cssText = 'margin:0 0 10px;font-size:1rem;';
  const flagOut = el('div'); flagOut.id = 'rav-flags'; flagOut.style.cssText = 'display:grid;gap:6px;min-width:0;';
  flagSec.appendChild(fh3); flagSec.appendChild(flagOut);
  wrap.appendChild(flagSec);

  // --- Suggestions ---
  const sugSec = el('section'); sugSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const sh3 = el('h3'); sh3.textContent = 'Stronger action verbs'; sh3.style.cssText = 'margin:0 0 10px;font-size:1rem;';
  const sugOut = el('div'); sugOut.id = 'rav-suggestions'; sugOut.style.cssText = 'display:grid;gap:10px;min-width:0;';
  sugSec.appendChild(sh3); sugSec.appendChild(sugOut);
  wrap.appendChild(sugSec);

  // --- Before/After ---
  const cmpSec = el('section'); cmpSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const ch3 = el('h3'); ch3.textContent = 'Before & After'; ch3.style.cssText = 'margin:0 0 10px;font-size:1rem;';
  const cmpGrid = el('div'); cmpGrid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:12px;min-width:0;';
  const beforeBox = el('div'); beforeBox.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;';
  const bLab = el('div'); bLab.textContent = 'Before'; bLab.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-bottom:6px;';
  const bText = el('div'); bText.id = 'rav-before'; bText.style.cssText = 'font-size:0.9rem;color:var(--text);white-space:pre-wrap;line-height:1.5;';
  beforeBox.appendChild(bLab); beforeBox.appendChild(bText);
  const afterBox = el('div'); afterBox.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;';
  const aLab = el('div'); aLab.textContent = 'After'; aLab.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-bottom:6px;';
  const aText = el('div'); aText.id = 'rav-after'; aText.style.cssText = 'font-size:0.9rem;color:var(--success,#22c55e);white-space:pre-wrap;line-height:1.5;';
  afterBox.appendChild(aLab); afterBox.appendChild(aText);
  cmpGrid.appendChild(beforeBox); cmpGrid.appendChild(afterBox);
  cmpSec.appendChild(ch3); cmpSec.appendChild(cmpGrid);
  wrap.appendChild(cmpSec);

  // --- Actions ---
  const act = el('div'); act.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;';
  const copyBtn = el('button'); copyBtn.type = 'button'; copyBtn.textContent = '🔗 Copy result link';
  copyBtn.style.cssText = btnStyle;
  copyBtn.addEventListener('click', async () => {
    const url = 'https://toolsmaya.com/?tool=resume-action-verb-finder';
    try { await navigator.clipboard.writeText(url); copyBtn.textContent = '✅ Link copied!'; setTimeout(() => { copyBtn.textContent = '🔗 Copy result link'; }, 1800); } catch (e) { copyBtn.textContent = 'Copy failed.'; setTimeout(() => { copyBtn.textContent = '🔗 Copy result link'; }, 1800); }
  });
  act.appendChild(copyBtn);
  const printBtn = el('button'); printBtn.type = 'button'; printBtn.textContent = '🖨️ Print';
  printBtn.style.cssText = btnStyle;
  printBtn.addEventListener('click', () => { window.print(); });
  act.appendChild(printBtn);
  wrap.appendChild(act);

  let renderScheduled = false;
  function scheduleRender() {
    if (renderScheduled) return;
    renderScheduled = true;
    requestAnimationFrame(() => { renderScheduled = false; render(); });
  }

  function findWeakVerbs(text) {
    const lower = text.toLowerCase();
    const found = [];
    WEAK_VERBS.forEach(v => {
      const re = new RegExp('\\\\b' + v.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&') + '\\\\b', 'gi');
      let m;
      while ((m = re.exec(lower)) !== null) {
        found.push({ verb: m[0], index: m.index });
      }
    });
    return found;
  }

  function compute() {
    const text = textIn.value || '';
    const weak = findWeakVerbs(text);
    // strength score: 100 minus 12 per weak verb, floor 0
    const score = Math.max(0, 100 - weak.length * 12);
    return { text, weak, score };
  }

  function setProgress(pct, text) {
    pct = Math.max(0, Math.min(100, pct));
    progBar.style.width = pct + '%';
    progBar.style.background = pct >= 80 ? 'var(--success,#22c55e)' : pct >= 50 ? 'var(--warning,#f59e0b)' : 'var(--primary,#6366f1)';
    progTxt.textContent = text;
  }

  function render() {
    const c = compute();
    setProgress(c.score, `Strength: ${c.score}/100`);

    // flags
    flagOut.innerHTML = '';
    if (c.weak.length === 0) {
      const empty = el('div'); empty.textContent = 'No weak verbs found — your bullet already uses strong action words.';
      empty.style.cssText = 'color:var(--muted);font-size:0.88rem;padding:8px 0;';
      flagOut.appendChild(empty);
    } else {
      for (const w of c.weak) {
        const chip = el('div'); chip.className = 'rav-weak-chip';
        chip.style.cssText = 'display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:0.85rem;color:var(--danger,#ef4444);';
        const v = el('span'); v.textContent = '"' + w.verb + '"';
        v.style.cssText = 'font-weight:700;';
        const hint = el('span'); hint.textContent = 'Consider replacing'; hint.style.cssText = 'font-size:0.78rem;color:var(--muted);';
        chip.appendChild(v); chip.appendChild(hint); flagOut.appendChild(chip);
      }
    }

    // suggestions
    sugOut.innerHTML = '';
    for (const [cat, verbs] of Object.entries(STRONG_VERBS)) {
      const catSec = el('div');
      const catLab = el('div'); catLab.textContent = CATEGORY_LABELS[cat]; catLab.style.cssText = 'font-size:0.78rem;color:var(--muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;';
      const chipRow = el('div'); chipRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;';
      verbs.forEach(v => {
        const chip = el('button'); chip.type = 'button'; chip.textContent = v;
        chip.style.cssText = btnSuggestionStyle;
        chip.addEventListener('click', () => {
          const cur = textIn.value || '';
          let next = cur;
          if (c.weak.length > 0) {
            // replace the first weak verb (case-insensitive) with the strong verb
            const re = new RegExp('\\\\b' + c.weak[0].verb.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&') + '\\\\b', 'i');
            next = cur.replace(re, v);
          } else {
            next = cur + (cur ? ' ' : '') + v + ' results.';
          }
          textIn.value = next;
          scheduleRender();
        });
        chipRow.appendChild(chip);
      });
      catSec.appendChild(catLab); catSec.appendChild(chipRow); sugOut.appendChild(catSec);
    }

    // before/after
    bText.textContent = c.text;
    // after: use current textarea value after suggestions applied
    const current = textIn.value || c.text;
    aText.textContent = current;
    aText.style.color = c.weak.length > 0 ? 'var(--success,#22c55e)' : 'var(--text)';
  }

  textIn.addEventListener('input', scheduleRender);

  // Seed default
  textIn.value = 'Helped the team increase sales by handling customer calls and was responsible for daily reports.';
  render();
}
