/*
 * AI Paragraph Generator — 100% client-side.
 *
 * Enter a topic or prompt, pick a tone, and get a ready-to-use paragraph.
 * Nothing is uploaded — local templates only, no API key required.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
const btnStyle =
  'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.9rem;cursor:pointer;box-sizing:border-box;min-width:0;';
const btnPrimaryStyle =
  'width:100%;padding:10px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.9rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

const TONES = [
  { key: 'professional', label: 'Professional' },
  { key: 'casual', label: 'Casual' },
  { key: 'persuasive', label: 'Persuasive' },
  { key: 'informative', label: 'Informative' },
  { key: 'creative', label: 'Creative' }
];

function paragraphFor(topic, tone) {
  const t = (topic || '').trim();
  if (!t) return '';
  const a = t.charAt(0).toUpperCase() + t.slice(1);
  switch (tone) {
    case 'professional':
      return `Regarding ${a}, it is important to approach the subject with clarity and purpose. This paragraph outlines the key considerations and presents them in a structured, professional manner suitable for business or formal communication. Readers will find the information organized and actionable, supporting informed decision-making.\n\nPlease let us know if you would like additional details or have specific requirements. We are here to assist.`;
    case 'casual':
      return `So, here is the deal with ${a}. It is actually pretty straightforward once you break it down, and there is no need to overthink it. Just take it one step at a time and you will be fine.\n\nHope that helps — feel free to reach out if you have any questions!`;
    case 'persuasive':
      return `You should seriously consider ${a} because it offers real value that is hard to ignore. The benefits speak for themselves, and acting now puts you ahead of the curve. Do not miss out on this opportunity.\n\nTake the next step today and see the difference for yourself.`;
    case 'informative':
      return `${a} refers to a concept worth understanding clearly. It involves several key points that work together to deliver meaningful results. Knowing how it works helps you make better choices and avoid common pitfalls.\n\nKeep these details in mind as you move forward.`;
    case 'creative':
      return `Imagine a world where ${a} comes alive in vibrant color and unexpected ways. It sparks curiosity, invites exploration, and turns the ordinary into something memorable. There is magic in the details if you look closely enough.\n\nLet your imagination lead the way.`;
    default:
      return `${a} is worth exploring. It brings together useful ideas and practical insights that you can apply right away. The more you learn, the more you can do with it.\n\nStart where you are and build from there.`;
  }
}

export function mount(container) {
  container.innerHTML = ''; // static shell only; no user data in HTML

  const wrap = el('div'); wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;'; container.appendChild(wrap);

  // --- Controls ---
  const ctrl = el('section'); ctrl.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const h3 = el('h3'); h3.textContent = 'AI Paragraph Generator'; h3.style.cssText = 'margin:0 0 8px;font-size:1.05rem;';
  const desc = el('p'); desc.textContent = 'Enter your topic or prompt, pick a tone, and get a ready-to-use paragraph in seconds. Everything stays in your browser.'; desc.style.cssText = 'font-size:0.85rem;color:var(--muted);margin:0 0 14px;';
  ctrl.appendChild(h3); ctrl.appendChild(desc);

  const field = (label, placeholder, type) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = label; lab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
    const inEl = el('input'); inEl.type = type || 'text'; inEl.placeholder = placeholder; inEl.style.cssText = inputStyle;
    box.appendChild(lab); box.appendChild(inEl);
    return { box, in: inEl };
  };

  const topic = field('Topic or prompt', 'e.g. benefits of morning exercise');
  ctrl.appendChild(topic.box);

  // tone selector
  const toneLab = el('label'); toneLab.textContent = 'Tone'; toneLab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
  const toneRow = el('div'); toneRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';
  let activeTone = 'professional';
  const toneBtns = [];
  TONES.forEach(v => {
    const b = el('button'); b.type = 'button'; b.textContent = v.label; b.dataset.tone = v.key;
    b.style.cssText = 'padding:6px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.8rem;cursor:pointer;white-space:nowrap;';
    b.addEventListener('click', () => {
      activeTone = v.key;
      toneBtns.forEach(btn => {
        const isActive = btn.dataset.tone === v.key;
        btn.style.borderColor = isActive ? 'var(--primary,#6366f1)' : 'var(--border-outer)';
        btn.style.background = isActive ? 'var(--primary,#6366f1)' : 'var(--bg)';
        btn.style.color = isActive ? '#fff' : 'var(--text)';
      });
      render();
    });
    toneRow.appendChild(b); toneBtns.push(b);
  });
  toneBtns[0].style.borderColor = 'var(--primary,#6366f1)'; toneBtns[0].style.background = 'var(--primary,#6366f1)'; toneBtns[0].style.color = '#fff';
  ctrl.appendChild(toneLab); ctrl.appendChild(toneRow);
  wrap.appendChild(ctrl);

  // --- Progress bar ---
  const progSec = el('section'); progSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 16px;min-width:0;';
  const ph3 = el('h3'); ph3.textContent = 'Readiness'; ph3.style.cssText = 'margin:0 0 8px;font-size:1rem;';
  const progTrack = el('div'); progTrack.style.cssText = 'width:100%;height:10px;background:var(--border-outer);border-radius:6px;overflow:hidden;';
  const progBar = el('div'); progBar.id = 'ap-progress-bar'; progBar.style.cssText = 'height:100%;width:0%;background:var(--primary,#6366f1);border-radius:6px;transition:width 0.4s ease;';
  const progTxt = el('div'); progTxt.id = 'ap-progress-text'; progTxt.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:6px;text-align:right;';
  progTrack.appendChild(progBar); progSec.appendChild(ph3); progSec.appendChild(progTrack); progSec.appendChild(progTxt); wrap.appendChild(progSec);

  // --- Result ---
  const res = el('section'); res.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const rh3 = el('h3'); rh3.textContent = 'Your paragraph'; rh3.style.cssText = 'margin:0 0 10px;font-size:1rem;';
  const out = el('div'); out.id = 'ap-output'; out.className = 'ap-output'; out.style.cssText = 'display:grid;gap:8px;min-width:0;';
  const descBox = el('div'); descBox.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:14px;min-width:0;background:var(--bg);';
  const descText = el('div'); descText.id = 'ap-desc'; descText.style.cssText = 'font-size:0.9rem;color:var(--text);white-space:pre-wrap;line-height:1.6;';
  descBox.appendChild(descText);
  const count = el('div'); count.id = 'ap-count'; count.style.cssText = 'font-size:0.78rem;color:var(--muted);text-align:right;margin-top:6px;';
  res.appendChild(rh3); res.appendChild(descBox); res.appendChild(count); res.appendChild(out);
  wrap.appendChild(res);

  // --- Actions ---
  const act = el('div'); act.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;';
  const copyBtn = el('button'); copyBtn.type = 'button'; copyBtn.textContent = '📋 Copy paragraph'; copyBtn.style.cssText = btnPrimaryStyle;
  copyBtn.addEventListener('click', async () => {
    const text = descText.textContent;
    try { await navigator.clipboard.writeText(text); copyBtn.textContent = '✅ Copied!'; setTimeout(() => { copyBtn.textContent = '📋 Copy paragraph'; }, 1800); } catch (e) { copyBtn.textContent = 'Copy failed.'; setTimeout(() => { copyBtn.textContent = '📋 Copy paragraph'; }, 1800); }
  });
  act.appendChild(copyBtn);
  const linkBtn = el('button'); linkBtn.type = 'button'; linkBtn.textContent = '🔗 Copy result link'; linkBtn.style.cssText = btnStyle;
  linkBtn.addEventListener('click', async () => {
    const url = 'https://toolsmaya.com/?tool=ai-paragraph-generator';
    try { await navigator.clipboard.writeText(url); linkBtn.textContent = '✅ Link copied!'; setTimeout(() => { linkBtn.textContent = '🔗 Copy result link'; }, 1800); } catch (e) { linkBtn.textContent = 'Copy failed.'; setTimeout(() => { linkBtn.textContent = '🔗 Copy result link'; }, 1800); }
  });
  act.appendChild(linkBtn); wrap.appendChild(act);

  let renderScheduled = false;
  function scheduleRender() { if (renderScheduled) return; renderScheduled = true; requestAnimationFrame(() => { renderScheduled = false; render(); }); }

  function render() {
    const t = (topic.in.value || '').trim();
    const ready = t !== '';
    const pct = ready ? 100 : 0;
    setProgress(pct, ready ? 'Paragraph ready' : 'Enter your topic — ' + pct + '%');

    out.innerHTML = '';
    if (!ready) {
      const hint = el('div'); hint.textContent = 'Enter your topic to generate a paragraph.'; hint.style.cssText = 'color:var(--muted);font-size:0.88rem;padding:8px 0;'; out.appendChild(hint); return;
    }

    const text = paragraphFor(t, activeTone);
    descText.textContent = text;
    const words = text.split(' ').length;
    count.textContent = words + ' words · ' + text.length + ' chars · ~' + Math.ceil(words / 200) + ' min read';
  }

  function setProgress(pct, text) {
    pct = Math.max(0, Math.min(100, pct));
    progBar.style.width = pct + '%';
    progBar.style.background = pct === 100 ? 'var(--success,#22c55e)' : 'var(--primary,#6366f1)';
    progTxt.textContent = text;
  }

  topic.in.addEventListener('input', scheduleRender);

  // Seed defaults
  topic.in.value = 'benefits of morning exercise';
  render();
}
