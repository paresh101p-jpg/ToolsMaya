/*
 * YouTube Description Generator — 100% client-side.
 *
 * Enter your video title and topic. The tool drafts an SEO-friendly
 * YouTube description with intro, key points, timestamp placeholder,
 * suggested hashtags, and a call-to-action. Nothing is uploaded.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;'; const btnStyle =
  'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.9rem;cursor:pointer;box-sizing:border-box;min-width:0;'; const btnPrimaryStyle =
  'width:100%;padding:10px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.9rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

function descriptionFor(title, topic) {
  const t = (title || '').trim();
  const top = (topic || '').trim();
  const subject = top || t;
  const lines = [];
  lines.push(`In this video, we dive deep into ${subject}. ${t ? 'Whether you are new to ' + t + ' or looking to level up, this guide walks you through everything you need to know.' : 'Everything you need to know, explained step by step.'}`);
  lines.push('');
  lines.push('📌 What you will learn:');
  lines.push('• The basics of ' + subject + ' and why it matters');
  lines.push('• A step-by-step walkthrough you can follow along');
  lines.push('• Common mistakes to avoid and pro tips for better results');
  lines.push('');
  lines.push('⏱️ Timestamps:');
  lines.push('0:00 Intro');
  lines.push('0:45 What is ' + subject + '?');
  lines.push('2:10 Step-by-step guide');
  lines.push('5:00 Common mistakes');
  lines.push('7:30 Final thoughts');
  lines.push('');
  lines.push('🔖 Hashtags: #' + subject.split(' ').join('') + ' #YouTube #Tutorial #Guide #HowTo');
  lines.push('');
  lines.push('🔔 If you found this helpful, please like, subscribe, and hit the bell for more videos on ' + subject + '.');
  lines.push('');
  lines.push('💬 Let us know in the comments what you want to see next!');
  return lines.join('\n');
}

export function mount(container) {
  container.innerHTML = ''; // static shell only; no user data in HTML

  const wrap = el('div'); wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;'; container.appendChild(wrap);

  // --- Controls ---
  const ctrl = el('section'); ctrl.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const h3 = el('h3'); h3.textContent = 'YouTube Description Generator'; h3.style.cssText = 'margin:0 0 8px;font-size:1.05rem;';
  const desc = el('p'); desc.textContent = 'Enter your video title and topic to generate an SEO-friendly YouTube description with timestamps, hashtags, and a call-to-action. Everything stays in your browser.'; desc.style.cssText = 'font-size:0.85rem;color:var(--muted);margin:0 0 14px;';
  ctrl.appendChild(h3); ctrl.appendChild(desc);

  const field = (label, placeholder, type) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = label; lab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
    const inEl = el('input'); inEl.type = type || 'text'; inEl.placeholder = placeholder; inEl.style.cssText = inputStyle;
    box.appendChild(lab); box.appendChild(inEl);
    return { box, in: inEl };
  };

  const title = field('Video title', 'e.g. How to grow a YouTube channel in 2026');
  const topic = field('Video topic / keyword', 'e.g. YouTube growth, channel tips');
  ctrl.appendChild(title.box); ctrl.appendChild(topic.box);
  wrap.appendChild(ctrl);

  // --- Progress bar ---
  const progSec = el('section'); progSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 16px;min-width:0;';
  const ph3 = el('h3'); ph3.textContent = 'Readiness'; ph3.style.cssText = 'margin:0 0 8px;font-size:1rem;';
  const progTrack = el('div'); progTrack.style.cssText = 'width:100%;height:10px;background:var(--border-outer);border-radius:6px;overflow:hidden;';
  const progBar = el('div'); progBar.id = 'yd-progress-bar'; progBar.style.cssText = 'height:100%;width:0%;background:var(--primary,#6366f1);border-radius:6px;transition:width 0.4s ease;';
  const progTxt = el('div'); progTxt.id = 'yd-progress-text'; progTxt.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:6px;text-align:right;';
  progTrack.appendChild(progBar); progSec.appendChild(ph3); progSec.appendChild(progTrack); progSec.appendChild(progTxt); wrap.appendChild(progSec);

  // --- Result ---
  const res = el('section'); res.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const rh3 = el('h3'); rh3.textContent = 'Your YouTube description'; rh3.style.cssText = 'margin:0 0 10px;font-size:1rem;';
  const out = el('div'); out.id = 'yd-output'; out.className = 'yd-output'; out.style.cssText = 'display:grid;gap:8px;min-width:0;';
  const descBox = el('div'); descBox.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:14px;min-width:0;background:var(--bg);';
  const descText = el('div'); descText.id = 'yd-desc'; descText.style.cssText = 'font-size:0.9rem;color:var(--text);white-space:pre-wrap;line-height:1.6;';
  descBox.appendChild(descText);
  const count = el('div'); count.id = 'yd-count'; count.style.cssText = 'font-size:0.78rem;color:var(--muted);text-align:right;margin-top:6px;';
  res.appendChild(rh3); res.appendChild(descBox); res.appendChild(count); res.appendChild(out);
  wrap.appendChild(res);

  // --- Actions ---
  const act = el('div'); act.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;';
  const copyBtn = el('button'); copyBtn.type = 'button'; copyBtn.textContent = '📋 Copy description'; copyBtn.style.cssText = btnPrimaryStyle;
  copyBtn.addEventListener('click', async () => {
    const text = descText.textContent;
    try { await navigator.clipboard.writeText(text); copyBtn.textContent = '✅ Copied!'; setTimeout(() => { copyBtn.textContent = '📋 Copy description'; }, 1800); } catch (e) { copyBtn.textContent = 'Copy failed.'; setTimeout(() => { copyBtn.textContent = '📋 Copy description'; }, 1800); }
  });
  act.appendChild(copyBtn);
  const linkBtn = el('button'); linkBtn.type = 'button'; linkBtn.textContent = '🔗 Copy result link'; linkBtn.style.cssText = btnStyle;
  linkBtn.addEventListener('click', async () => {
    const url = 'https://toolsmaya.com/?tool=youtube-description-generator';
    try { await navigator.clipboard.writeText(url); linkBtn.textContent = '✅ Link copied!'; setTimeout(() => { linkBtn.textContent = '🔗 Copy result link'; }, 1800); } catch (e) { linkBtn.textContent = 'Copy failed.'; setTimeout(() => { linkBtn.textContent = '🔗 Copy result link'; }, 1800); }
  });
  act.appendChild(linkBtn); wrap.appendChild(act);

  let renderScheduled = false;
  function scheduleRender() { if (renderScheduled) return; renderScheduled = true; requestAnimationFrame(() => { renderScheduled = false; render(); }); }

  function render() {
    const t = (title.in.value || '').trim();
    const top = (topic.in.value || '').trim();
    const ready = t !== '' || top !== '';
    const pct = ready ? 100 : 0;
    setProgress(pct, ready ? 'Description ready' : 'Enter your video title or topic — ' + pct + '%');

    out.innerHTML = '';
    if (!ready) {
      const hint = el('div'); hint.textContent = 'Enter your video title or topic to generate a description.'; hint.style.cssText = 'color:var(--muted);font-size:0.88rem;padding:8px 0;'; out.appendChild(hint); return;
    }

    const text = descriptionFor(t, top);
    descText.textContent = text;
    count.textContent = text.length + ' characters';
  }

  function setProgress(pct, text) {
    pct = Math.max(0, Math.min(100, pct));
    progBar.style.width = pct + '%';
    progBar.style.background = pct === 100 ? 'var(--success,#22c55e)' : 'var(--primary,#6366f1)';
    progTxt.textContent = text;
  }

  title.in.addEventListener('input', scheduleRender);
  topic.in.addEventListener('input', scheduleRender);

  // Seed defaults
  title.in.value = 'How to grow a YouTube channel in 2026';
  topic.in.value = 'YouTube growth, channel tips';
  render();
}
