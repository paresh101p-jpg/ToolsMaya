/*
 * Instagram Caption Generator — 100% client-side.
 *
 * Enter a post topic, pick a vibe, and get several catchy Instagram
 * captions with emojis and hashtags. Nothing is uploaded.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;'; const btnStyle =
  'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.9rem;cursor:pointer;box-sizing:border-box;min-width:0;'; const btnPrimaryStyle =
  'width:100%;padding:10px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.9rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

const VIBES = [
  { key: 'funny', label: 'Funny' },
  { key: 'aesthetic', label: 'Aesthetic' },
  { key: 'motivational', label: 'Motivational' },
  { key: 'short', label: 'Short' },
  { key: 'question', label: 'Question' }
];

function captionFor(topic, vibe) {
  const t = (topic || '').trim();
  if (!t) return '';
  const a = t.charAt(0).toUpperCase() + t.slice(1);
  switch (vibe) {
    case 'funny':
      return `When you realize ${a} is actually this good 😂\n\nMe: I should post about this\nAlso me: *posts 10 stories about it*\n\n#${t.split(' ').join('')} #Funny #Relatable #LOL`;
    case 'aesthetic':
      return `Lost in the magic of ${a} ✨\n\nSoft moments, golden light, and good vibes only.\n\n#${t.split(' ').join('')} #Aesthetic #Vibes #Soft #Dreamy`;
    case 'motivational':
      return `Your ${a} journey starts right here 💪\n\nEvery expert was once a beginner. Keep going — you are closer than you think.\n\n#${t.split(' ').join('')} #Motivation #Goals #Mindset #Growth`;
    case 'short':
      return `${a} vibes only ✨\n\n#${t.split(' ').join('')} #Short #Sweet #Vibes`;
    case 'question':
      return `What is your favorite thing about ${a}? 👇\n\nLet us know in the comments!\n\n#${t.split(' ').join('')} #Question #Engagement #Community`;
    default:
      return `Everything you need to know about ${a} 📸\n\n#${t.split(' ').join('')} #Guide #Tips #Learn`;
  }
}

export function mount(container) {
  container.innerHTML = ''; // static shell only; no user data in HTML

  const wrap = el('div'); wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;'; container.appendChild(wrap);

  // --- Controls ---
  const ctrl = el('section'); ctrl.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const h3 = el('h3'); h3.textContent = 'Instagram Caption Generator'; h3.style.cssText = 'margin:0 0 8px;font-size:1.05rem;';
  const desc = el('p'); desc.textContent = 'Enter your post topic, pick a vibe, and get several catchy Instagram captions with emojis and hashtags. Everything stays in your browser.'; desc.style.cssText = 'font-size:0.85rem;color:var(--muted);margin:0 0 14px;';
  ctrl.appendChild(h3); ctrl.appendChild(desc);

  const field = (label, placeholder, type) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = label; lab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
    const inEl = el('input'); inEl.type = type || 'text'; inEl.placeholder = placeholder; inEl.style.cssText = inputStyle;
    box.appendChild(lab); box.appendChild(inEl);
    return { box, in: inEl };
  };

  const topic = field('Post topic', 'e.g. morning coffee routine');
  ctrl.appendChild(topic.box);

  // vibe selector
  const vibeLab = el('label'); vibeLab.textContent = 'Vibe'; vibeLab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
  const vibeRow = el('div'); vibeRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';
  let activeVibe = 'funny';
  const vibeBtns = [];
  VIBES.forEach(v => {
    const b = el('button'); b.type = 'button'; b.textContent = v.label; b.dataset.vibe = v.key;
    b.style.cssText = 'padding:6px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.8rem;cursor:pointer;white-space:nowrap;';
    b.addEventListener('click', () => {
      activeVibe = v.key;
      vibeBtns.forEach(btn => {
        const isActive = btn.dataset.vibe === v.key;
        btn.style.borderColor = isActive ? 'var(--primary,#6366f1)' : 'var(--border-outer)';
        btn.style.background = isActive ? 'var(--primary,#6366f1)' : 'var(--bg)';
        btn.style.color = isActive ? '#fff' : 'var(--text)';
      });
      render();
    });
    vibeRow.appendChild(b); vibeBtns.push(b);
  });
  vibeBtns[0].style.borderColor = 'var(--primary,#6366f1)'; vibeBtns[0].style.background = 'var(--primary,#6366f1)'; vibeBtns[0].style.color = '#fff';
  ctrl.appendChild(vibeLab); ctrl.appendChild(vibeRow);
  wrap.appendChild(ctrl);

  // --- Progress bar ---
  const progSec = el('section'); progSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 16px;min-width:0;';
  const ph3 = el('h3'); ph3.textContent = 'Readiness'; ph3.style.cssText = 'margin:0 0 8px;font-size:1rem;';
  const progTrack = el('div'); progTrack.style.cssText = 'width:100%;height:10px;background:var(--border-outer);border-radius:6px;overflow:hidden;';
  const progBar = el('div'); progBar.id = 'ig-progress-bar'; progBar.style.cssText = 'height:100%;width:0%;background:var(--primary,#6366f1);border-radius:6px;transition:width 0.4s ease;';
  const progTxt = el('div'); progTxt.id = 'ig-progress-text'; progTxt.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:6px;text-align:right;';
  progTrack.appendChild(progBar); progSec.appendChild(ph3); progSec.appendChild(progTrack); progSec.appendChild(progTxt); wrap.appendChild(progSec);

  // --- Results ---
  const res = el('section'); res.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const rh3 = el('h3'); rh3.textContent = 'Caption ideas'; rh3.style.cssText = 'margin:0 0 10px;font-size:1rem;';
  const out = el('div'); out.id = 'ig-output'; out.className = 'ig-output'; out.style.cssText = 'display:grid;gap:8px;min-width:0;';
  res.appendChild(rh3); res.appendChild(out); wrap.appendChild(res);

  // --- Actions ---
  const act = el('div'); act.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;';
  const copyAllBtn = el('button'); copyAllBtn.type = 'button'; copyAllBtn.textContent = '📋 Copy all captions'; copyAllBtn.style.cssText = btnPrimaryStyle;
  copyAllBtn.addEventListener('click', async () => {
    const caps = Array.from(out.querySelectorAll('.ig-caption')).map(el => el.textContent.replace(/ \(\d+ chars\)$/, ''));
    try { await navigator.clipboard.writeText(caps.join('\n\n---\n\n')); copyAllBtn.textContent = '✅ Copied!'; setTimeout(() => { copyAllBtn.textContent = '📋 Copy all captions'; }, 1800); } catch (e) { copyAllBtn.textContent = 'Copy failed.'; setTimeout(() => { copyAllBtn.textContent = '📋 Copy all captions'; }, 1800); }
  });
  act.appendChild(copyAllBtn);
  const linkBtn = el('button'); linkBtn.type = 'button'; linkBtn.textContent = '🔗 Copy result link'; linkBtn.style.cssText = btnStyle;
  linkBtn.addEventListener('click', async () => {
    const url = 'https://toolsmaya.com/?tool=instagram-caption-generator';
    try { await navigator.clipboard.writeText(url); linkBtn.textContent = '✅ Link copied!'; setTimeout(() => { linkBtn.textContent = '🔗 Copy result link'; }, 1800); } catch (e) { linkBtn.textContent = 'Copy failed.'; setTimeout(() => { linkBtn.textContent = '🔗 Copy result link'; }, 1800); }
  });
  act.appendChild(linkBtn); wrap.appendChild(act);

  let renderScheduled = false;
  function scheduleRender() { if (renderScheduled) return; renderScheduled = true; requestAnimationFrame(() => { renderScheduled = false; render(); }); }

  function render() {
    const t = (topic.in.value || '').trim();
    const ready = t !== '';
    const pct = ready ? 100 : 0;
    setProgress(pct, ready ? 'Captions ready' : 'Enter your post topic — ' + pct + '%');

    out.innerHTML = '';
    if (!ready) {
      const hint = el('div'); hint.textContent = 'Enter your post topic to generate caption ideas.'; hint.style.cssText = 'color:var(--muted);font-size:0.88rem;padding:8px 0;'; out.appendChild(hint); return;
    }

    VIBES.forEach(vibe => {
      const caption = captionFor(t, vibe.key);
      const card = el('div'); card.className = 'ig-card'; card.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;min-width:0;display:flex;justify-content:space-between;align-items:center;gap:10px;';
      const info = el('div'); info.style.cssText = 'min-width:0;';
      const name = el('div'); name.textContent = vibe.label; name.style.cssText = 'font-size:0.78rem;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:2px;';
      const capEl = el('div'); capEl.className = 'ig-caption'; capEl.textContent = caption; capEl.style.cssText = 'font-size:0.9rem;font-weight:700;color:var(--text);white-space:pre-wrap;line-height:1.4;';
      const count = el('div'); count.textContent = caption.length + ' chars'; count.style.cssText = 'font-size:0.75rem;color:var(--muted);margin-top:2px;';
      info.appendChild(name); info.appendChild(capEl); info.appendChild(count);
      const copyBtn = el('button'); copyBtn.type = 'button'; copyBtn.textContent = '📋'; copyBtn.title = 'Copy caption';
      copyBtn.style.cssText = 'padding:6px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.85rem;cursor:pointer;white-space:nowrap;flex-shrink:0;';
      copyBtn.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(caption); copyBtn.textContent = '✅'; setTimeout(() => { copyBtn.textContent = '📋'; }, 1200); } catch (e) { copyBtn.textContent = '✕'; setTimeout(() => { copyBtn.textContent = '📋'; }, 1200); }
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
  topic.in.value = 'morning coffee routine';
  render();
}
