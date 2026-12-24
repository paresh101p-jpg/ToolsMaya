/*
 * YouTube Title Generator — 100% client-side.
 *
 * Enter a video topic or keyword, pick a tone, and get several catchy,
 * click-worthy title ideas with character counts. Nothing is uploaded.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;'; const btnStyle =
  'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.9rem;cursor:pointer;box-sizing:border-box;min-width:0;'; const btnPrimaryStyle =
  'width:100%;padding:10px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.9rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

const TONES = [
  { key: 'clickbait', label: 'Clickbait' },
  { key: 'listicle', label: 'Listicle' },
  { key: 'howto', label: 'How-to' },
  { key: 'question', label: 'Question' },
  { key: 'comparison', label: 'Comparison' }
];

function titleFor(topic, tone) {
  const t = (topic || '').trim();
  if (!t) return '';
  const a = t.charAt(0).toUpperCase() + t.slice(1);
  switch (tone) {
    case 'clickbait':
      return `You Won\'t Believe What Happened With ${a}`;
    case 'listicle':
      return `7 Surprising ${a} Tips You Need To Know`;
    case 'howto':
      return `How To Master ${a} (Step-By-Step Guide)`;
    case 'question':
      return `Is ${a} Worth It? Here\'s The Truth`;
    case 'comparison':
      return `${a} vs Alternatives: Which One Should You Choose?`;
    default:
      return `Everything You Need To Know About ${a}`;
  }
}

export function mount(container) {
  container.innerHTML = ''; // static shell only; no user data in HTML

  const wrap = el('div'); wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;'; container.appendChild(wrap);

  // --- Controls ---
  const ctrl = el('section'); ctrl.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const h3 = el('h3'); h3.textContent = 'YouTube Title Generator'; h3.style.cssText = 'margin:0 0 8px;font-size:1.05rem;';
  const desc = el('p'); desc.textContent = 'Enter your video topic or keyword, pick a tone, and get several click-worthy title ideas with character counts. Everything stays in your browser.'; desc.style.cssText = 'font-size:0.85rem;color:var(--muted);margin:0 0 14px;';
  ctrl.appendChild(h3); ctrl.appendChild(desc);

  const field = (label, placeholder, type) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = label; lab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
    const inEl = el('input'); inEl.type = type || 'text'; inEl.placeholder = placeholder; inEl.style.cssText = inputStyle;
    box.appendChild(lab); box.appendChild(inEl);
    return { box, in: inEl };
  };

  const topic = field('Video topic or keyword', 'e.g. how to bake sourdough bread');
  ctrl.appendChild(topic.box);

  // tone selector
  const toneLab = el('label'); toneLab.textContent = 'Tone'; toneLab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
  const toneRow = el('div'); toneRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';
  let activeTone = 'clickbait';
  const toneBtns = [];
  TONES.forEach(t => {
    const b = el('button'); b.type = 'button'; b.textContent = t.label; b.dataset.tone = t.key;
    b.style.cssText = 'padding:6px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.8rem;cursor:pointer;white-space:nowrap;';
    b.addEventListener('click', () => {
      activeTone = t.key;
      toneBtns.forEach(btn => {
        const isActive = btn.dataset.tone === t.key;
        btn.style.borderColor = isActive ? 'var(--primary,#6366f1)' : 'var(--border-outer)';
        btn.style.background = isActive ? 'var(--primary,#6366f1)' : 'var(--bg)';
        btn.style.color = isActive ? '#fff' : 'var(--text)';
      });
      render();
    });
    toneRow.appendChild(b); toneBtns.push(b);
  });
  // activate first
  toneBtns[0].style.borderColor = 'var(--primary,#6366f1)'; toneBtns[0].style.background = 'var(--primary,#6366f1)'; toneBtns[0].style.color = '#fff';
  ctrl.appendChild(toneLab); ctrl.appendChild(toneRow);
  wrap.appendChild(ctrl);

  // --- Progress bar ---
  const progSec = el('section'); progSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 16px;min-width:0;';
  const ph3 = el('h3'); ph3.textContent = 'Readiness'; ph3.style.cssText = 'margin:0 0 8px;font-size:1rem;';
  const progTrack = el('div'); progTrack.style.cssText = 'width:100%;height:10px;background:var(--border-outer);border-radius:6px;overflow:hidden;';
  const progBar = el('div'); progBar.id = 'yt-progress-bar'; progBar.style.cssText = 'height:100%;width:0%;background:var(--primary,#6366f1);border-radius:6px;transition:width 0.4s ease;';
  const progTxt = el('div'); progTxt.id = 'yt-progress-text'; progTxt.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:6px;text-align:right;';
  progTrack.appendChild(progBar); progSec.appendChild(ph3); progSec.appendChild(progTrack); progSec.appendChild(progTxt); wrap.appendChild(progSec);

  // --- Results ---
  const res = el('section'); res.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const rh3 = el('h3'); rh3.textContent = 'Title ideas'; rh3.style.cssText = 'margin:0 0 10px;font-size:1rem;';
  const out = el('div'); out.id = 'yt-output'; out.className = 'yt-output'; out.style.cssText = 'display:grid;gap:8px;min-width:0;';
  res.appendChild(rh3); res.appendChild(out); wrap.appendChild(res);

  // --- Actions ---
  const act = el('div'); act.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;';
  const copyAllBtn = el('button'); copyAllBtn.type = 'button'; copyAllBtn.textContent = '📋 Copy all titles'; copyAllBtn.style.cssText = btnPrimaryStyle;
  copyAllBtn.addEventListener('click', async () => {
    const titles = Array.from(out.querySelectorAll('.yt-title')).map(el => el.textContent.replace(/ \(\d+ chars\)$/, ''));
    try { await navigator.clipboard.writeText(titles.join('\n')); copyAllBtn.textContent = '✅ Copied!'; setTimeout(() => { copyAllBtn.textContent = '📋 Copy all titles'; }, 1800); } catch (e) { copyAllBtn.textContent = 'Copy failed.'; setTimeout(() => { copyAllBtn.textContent = '📋 Copy all titles'; }, 1800); }
  });
  act.appendChild(copyAllBtn);
  const linkBtn = el('button'); linkBtn.type = 'button'; linkBtn.textContent = '🔗 Copy result link'; linkBtn.style.cssText = btnStyle;
  linkBtn.addEventListener('click', async () => {
    const url = 'https://toolsmaya.com/?tool=youtube-title-generator';
    try { await navigator.clipboard.writeText(url); linkBtn.textContent = '✅ Link copied!'; setTimeout(() => { linkBtn.textContent = '🔗 Copy result link'; }, 1800); } catch (e) { linkBtn.textContent = 'Copy failed.'; setTimeout(() => { linkBtn.textContent = '🔗 Copy result link'; }, 1800); }
  });
  act.appendChild(linkBtn); wrap.appendChild(act);

  let renderScheduled = false;
  function scheduleRender() { if (renderScheduled) return; renderScheduled = true; requestAnimationFrame(() => { renderScheduled = false; render(); }); }

  function render() {
    const t = (topic.in.value || '').trim();
    const ready = t !== '';
    const pct = ready ? 100 : 0;
    setProgress(pct, ready ? 'Titles ready' : 'Enter your video topic — ' + pct + '%');

    out.innerHTML = '';
    if (!ready) {
      const hint = el('div'); hint.textContent = 'Enter your video topic to generate title ideas.'; hint.style.cssText = 'color:var(--muted);font-size:0.88rem;padding:8px 0;'; out.appendChild(hint); return;
    }

    // generate 5 titles, one per tone
    TONES.forEach(tone => {
      const title = titleFor(t, tone.key);
      const card = el('div'); card.className = 'yt-card'; card.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;min-width:0;display:flex;justify-content:space-between;align-items:center;gap:10px;';
      const info = el('div'); info.style.cssText = 'min-width:0;';
      const name = el('div'); name.textContent = tone.label; name.style.cssText = 'font-size:0.78rem;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:2px;';
      const titleEl = el('div'); titleEl.className = 'yt-title'; titleEl.textContent = title; titleEl.style.cssText = 'font-size:0.95rem;font-weight:700;color:var(--text);white-space:pre-wrap;line-height:1.4;';
      const count = el('div'); count.textContent = title.length + ' chars'; count.style.cssText = 'font-size:0.75rem;color:var(--muted);margin-top:2px;';
      info.appendChild(name); info.appendChild(titleEl); info.appendChild(count);
      const copyBtn = el('button'); copyBtn.type = 'button'; copyBtn.textContent = '📋'; copyBtn.title = 'Copy title';
      copyBtn.style.cssText = 'padding:6px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.85rem;cursor:pointer;white-space:nowrap;flex-shrink:0;';
      copyBtn.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(title); copyBtn.textContent = '✅'; setTimeout(() => { copyBtn.textContent = '📋'; }, 1200); } catch (e) { copyBtn.textContent = '✕'; setTimeout(() => { copyBtn.textContent = '📋'; }, 1200); }
      });
      card.appendChild(info); card.appendChild(copyBtn);
      out.appendChild(card);
    });
  }

  function setProgress(pct, text) {
    pct = Math.max(0, Math.min(100, pct));
    progBar.style.width = pct + '%';
    progBar.style.background = pct === 100 ? 'var(--success,#22c55e)' : 'var(--primary,#6366f1)';
    progTxt.textContent = text;
  }

  topic.in.addEventListener('input', scheduleRender);

  // Seed defaults
  topic.in.value = 'how to grow a YouTube channel';
  render();
}
