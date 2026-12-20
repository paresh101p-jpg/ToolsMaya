const HOOKS = [
  'Stop scrolling — nobody tells you this about {topic}...',
  'I tested {topic} for 30 days so you don’t have to.',
  'Here are 3 mistakes ruining your {topic} results:',
  'If you still do {topic} the old way, watch this.',
  'The 10-second trick that completely changed my {topic}.'
];

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

function fmtSec(sec) {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m > 0 ? `${m}m ${r}s` : `${r}s`;
}

export function mount(container) {
  const wrap = el('div', 'max-width:880px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  const paceRow = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;');

  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const paceSel = el('select', inputCss);
  [['130', 'Slow / Calm (130 WPM)'], ['155', 'Natural / Clear (155 WPM)'], ['180', 'Fast / Energetic (180 WPM)'], ['205', 'Ultra-Fast Shorts (205 WPM)']].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v; if (v === '155') o.selected = true;
    paceSel.appendChild(o);
  });

  const targetSel = el('select', inputCss);
  [['15', '15s Reel / Hook'], ['30', '30s Short'], ['45', '45s Short'], ['60', '60s Max Short'], ['90', '90s Reel']].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v; if (v === '60') o.selected = true;
    targetSel.appendChild(o);
  });

  paceRow.append(field('Speaking Pace', paceSel), field('Target Video Length', targetSel));

  const scriptArea = el('textarea', inputCss + 'resize:vertical;font-family:inherit;line-height:1.6;min-height:160px;');
  scriptArea.value = 'Stop scrolling — nobody tells you this about morning focus. If you check your phone in the first ten minutes, your brain stays reactive all day. Instead, drink a glass of water, get two minutes of sunlight, and write down one priority task. Try it tomorrow and follow for more simple habits.';

  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;');
  function makeKpi(title) {
    const b = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const t = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', title);
    const v = el('div', 'font-size:1.2rem;font-weight:800;', '-');
    b.append(t, v);
    return { b, v };
  }
  const kWords = makeKpi('Word Count');
  const kTime = makeKpi('Est. Speaking Time');
  const kFit = makeKpi('Target Fit');
  const kHook = makeKpi('First 3s Hook Words');
  kpiGrid.append(kWords.b, kTime.b, kFit.b, kHook.b);

  const noteBox = el('div', 'padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;');
  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'TikTok & Shorts Script Hook Timer'), paceRow, el('label', labelCss, 'Paste Your Video Script'), scriptArea, kpiGrid, noteBox);

  // Hook ideas card
  const hookCard = el('div', cardCss + 'display:grid;gap:10px;');
  const topicIn = el('input', inputCss); topicIn.type = 'text'; topicIn.value = 'productivity';
  const hookList = el('div', 'display:grid;gap:8px;');
  hookCard.append(el('div', 'font-size:0.95rem;font-weight:700;', 'Instant 3-Second Viral Hook Ideas'), field('Your Video Topic', topicIn), hookList);

  wrap.append(inCard, hookCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side creator script timer. Zero uploads, zero sign-up.'));
  container.replaceChildren(wrap);

  function calc() {
    const words = scriptArea.value.trim().split(/\s+/).filter(Boolean);
    const wpm = Number(paceSel.value) || 155;
    const target = Number(targetSel.value) || 60;
    const secs = (words.length / wpm) * 60;
    const hookWords = Math.round((wpm / 60) * 3);
    const diff = target - secs;

    kWords.v.textContent = String(words.length);
    kTime.v.textContent = fmtSec(secs);
    kHook.v.textContent = `~${hookWords} words`;
    if (diff >= 0) {
      kFit.v.textContent = `${fmtSec(diff)} spare`;
      kFit.v.style.color = '#22c55e';
    } else {
      kFit.v.textContent = `${fmtSec(Math.abs(diff))} over`;
      kFit.v.style.color = '#ef4444';
    }

    const preview = words.slice(0, hookWords).join(' ');
    noteBox.textContent = preview ? `Your 0–3s Hook: "${preview}${words.length > hookWords ? '…' : ''}"` : 'Start typing your script above to see your 0–3s hook preview.';
  }

  function renderHooks() {
    const topic = (topicIn.value || 'this topic').trim();
    hookList.replaceChildren();
    HOOKS.forEach((tpl) => {
      const text = tpl.replaceAll('{topic}', topic);
      const row = el('div', 'display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 12px;border-radius:9px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-size:0.9rem;');
      const cp = el('button', 'padding:5px 10px;border-radius:7px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-size:0.75rem;cursor:pointer;flex-shrink:0;', 'Copy');
      cp.type = 'button';
      cp.addEventListener('click', () => {
        navigator.clipboard.writeText(text).then(() => {
          cp.textContent = '✓';
          setTimeout(() => { cp.textContent = 'Copy'; }, 900);
        }).catch(() => {});
      });
      row.append(el('span', '', text), cp);
      hookList.appendChild(row);
    });
  }

  scriptArea.addEventListener('input', calc);
  paceSel.addEventListener('change', calc);
  targetSel.addEventListener('change', calc);
  topicIn.addEventListener('input', renderHooks);

  calc();
  renderHooks();
}
