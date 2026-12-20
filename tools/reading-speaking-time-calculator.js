export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inputCard = document.createElement('div');
  inputCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const lbl = document.createElement('label');
  lbl.textContent = 'Paste Your Script, Article, or Speech';
  lbl.style.cssText = labelStyle;

  const textarea = document.createElement('textarea');
  textarea.rows = 7;
  textarea.placeholder = 'Paste your blog post, YouTube script, or keynote speech here...';
  textarea.value = 'Welcome to Tools Maya! Every calculation here runs 100% locally in your browser with zero tracking, zero ads, and instant results.';
  textarea.style.cssText = inputStyle + 'resize:vertical;line-height:1.5;';

  const speedRow = document.createElement('div');
  speedRow.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const l = document.createElement('label');
    l.textContent = labelText;
    l.style.cssText = labelStyle;
    box.appendChild(l);
    box.appendChild(el);
    return box;
  }

  function makeNumberInput(val, min, max, step) {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.value = String(val);
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.style.cssText = inputStyle;
    return inp;
  }

  const readWpmInp = makeNumberInput(225, 50, 600, 5);
  const speakWpmInp = makeNumberInput(135, 50, 300, 5);

  speedRow.appendChild(makeField('Reading Speed (WPM)', readWpmInp));
  speedRow.appendChild(makeField('Speaking Speed (WPM)', speakWpmInp));

  inputCard.appendChild(lbl);
  inputCard.appendChild(textarea);
  inputCard.appendChild(speedRow);

  const resultsCard = document.createElement('div');
  resultsCard.style.cssText = cardStyle;

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:14px;';

  function makeStat(title) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.25rem;font-weight:700;color:var(--text,#f3f4f6);';
    box.appendChild(t);
    box.appendChild(v);
    return { box, valEl: v };
  }

  const wordsStat = makeStat('Total Words');
  const readStat = makeStat('Silent Reading Time');
  const speakStat = makeStat('Speaking / Video Time');
  const charsStat = makeStat('Characters');

  [wordsStat, readStat, speakStat, charsStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Time Estimate';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  resultsCard.appendChild(grid);
  resultsCard.appendChild(actions);

  wrap.appendChild(inputCard);
  wrap.appendChild(resultsCard);
  container.replaceChildren(wrap);

  let lastSummary = '';

  function fmtTime(minsFloat) {
    const totalSec = Math.round(minsFloat * 60);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  }

  function calculate() {
    const text = textarea.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const chars = textarea.value.length;
    const readWpm = Math.max(50, Number(readWpmInp.value) || 225);
    const speakWpm = Math.max(50, Number(speakWpmInp.value) || 135);

    const readStr = fmtTime(words / readWpm);
    const speakStr = fmtTime(words / speakWpm);

    wordsStat.valEl.textContent = words.toLocaleString('en-US');
    readStat.valEl.textContent = readStr;
    speakStat.valEl.textContent = speakStr;
    charsStat.valEl.textContent = chars.toLocaleString('en-US');

    lastSummary = [
      `Script & Reading Time Estimate`,
      `Words: ${words} | Characters: ${chars}`,
      `Reading Time (${readWpm} WPM): ${readStr}`,
      `Speaking Time (${speakWpm} WPM): ${speakStr}`,
    ].join('\n');
  }

  [textarea, readWpmInp, speakWpmInp].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  calculate();
}
