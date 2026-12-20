export function mount(container) {
  const powerWords = ['secret', 'truth', 'mistake', 'stop', 'never', 'free', 'fast', 'how', 'why', 'best', 'proven', 'hack', 'guide', 'top', 'warning', 'shocking', 'actually', 'without', 'simple', 'step'];

  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const titleWrap = document.createElement('label');
  titleWrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
  titleWrap.textContent = 'Video Title (YouTube / Reels / Shorts)';
  const titleInp = document.createElement('input');
  titleInp.type = 'text';
  titleInp.value = '5 Secret Habits That Actually Changed My Morning Routine (No Paid Apps)';
  titleInp.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
  titleWrap.appendChild(titleInp);

  const thumbRow = document.createElement('div');
  thumbRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const fileInp = document.createElement('input');
  fileInp.type = 'file';
  fileInp.accept = 'image/*';
  fileInp.style.display = 'none';
  const pickBtn = document.createElement('button');
  pickBtn.type = 'button';
  pickBtn.className = 'btn';
  pickBtn.textContent = 'Preview Optional Thumbnail (16:9)';
  pickBtn.onclick = () => fileInp.click();
  thumbRow.append(fileInp, pickBtn);

  const cards = document.createElement('div');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;';
  const makeCard = (t) => {
    const c = document.createElement('div');
    c.style.cssText = 'padding:12px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));';
    const l = document.createElement('div');
    l.style.cssText = 'font-size:12px;opacity:.75;font-weight:600;';
    l.textContent = t;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:20px;font-weight:700;margin-top:4px;';
    c.append(l, v);
    return { c, v };
  };
  const cScore = makeCard('CTR Hook Score');
  const cLen = makeCard('Character Count');
  const cMob = makeCard('Mobile Truncation');
  const cPower = makeCard('Power Words');
  cards.append(cScore.c, cLen.c, cMob.c, cPower.c);

  const previewGrid = document.createElement('div');
  previewGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;';

  const makePreview = (label) => {
    const box = document.createElement('div');
    box.style.cssText = 'border:1px solid var(--border,#cbd5e1);border-radius:12px;padding:12px;background:var(--surface-2,rgba(148,163,184,.06));';
    const lbl = document.createElement('div');
    lbl.style.cssText = 'font-size:11px;font-weight:700;opacity:.7;margin-bottom:8px;';
    lbl.textContent = label;
    const thumb = document.createElement('div');
    thumb.style.cssText = 'aspect-ratio:16/9;border-radius:8px;background:linear-gradient(135deg,#1e293b,#0f172a);display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:12px;overflow:hidden;margin-bottom:8px;';
    thumb.textContent = '16:9 Thumbnail Preview';
    const tOut = document.createElement('div');
    tOut.style.cssText = 'font-size:14px;font-weight:700;line-height:1.3;';
    box.append(lbl, thumb, tOut);
    return { box, thumb, tOut };
  };

  const deskPrev = makePreview('DESKTOP FEED PREVIEW (60 CHARS)');
  const mobPrev = makePreview('MOBILE FEED PREVIEW (45 CHARS)');
  previewGrid.append(deskPrev.box, mobPrev.box);

  const tipsBox = document.createElement('div');
  tipsBox.style.cssText = 'padding:12px 14px;border-radius:10px;background:rgba(16,185,129,.12);color:#047857;font-size:13px;font-weight:600;';

  root.append(titleWrap, thumbRow, cards, previewGrid, tipsBox);
  container.appendChild(root);

  let thumbUrl = null;
  fileInp.onchange = () => {
    const f = fileInp.files && fileInp.files[0];
    if (!f) return;
    if (thumbUrl) URL.revokeObjectURL(thumbUrl);
    thumbUrl = URL.createObjectURL(f);
    for (const p of [deskPrev, mobPrev]) {
      p.thumb.textContent = '';
      const img = document.createElement('img');
      img.src = thumbUrl;
      img.alt = 'Thumbnail preview';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;';
      p.thumb.appendChild(img);
    }
  };

  const update = () => {
    const t = titleInp.value.trim();
    const len = t.length;
    const words = t.toLowerCase().split(/\s+/).filter(Boolean);
    const matchedPower = words.filter(w => powerWords.includes(w.replace(/[^a-z]/g, '')));
    const hasNumber = /\d/.test(t);
    const hasBrackets = /[()[\]]/.test(t);

    let score = 40;
    if (len >= 35 && len <= 60) score += 25;
    else if (len > 0 && len < 75) score += 10;
    if (hasNumber) score += 15;
    if (matchedPower.length > 0) score += Math.min(15, matchedPower.length * 8);
    if (hasBrackets) score += 5;
    score = Math.min(100, score);

    cScore.v.textContent = `${score}/100`;
    cLen.v.textContent = `${len} chars`;
    cMob.v.textContent = len <= 45 ? 'Fits Cleanly' : `Cuts at 45 (${len - 45} hidden)`;
    cPower.v.textContent = String(matchedPower.length);

    deskPrev.tOut.textContent = len > 60 ? `${t.slice(0, 60)}...` : t;
    mobPrev.tOut.textContent = len > 45 ? `${t.slice(0, 45)}...` : t;

    const tips = [];
    if (len > 60) tips.push('Shorten under 60 characters to avoid desktop truncation.');
    if (!hasNumber) tips.push('Add a specific number (e.g. 5, 7, 2026) to boost CTR.');
    if (matchedPower.length === 0) tips.push('Include a curiosity/power word (Secret, Mistake, Proven, How).');
    tipsBox.textContent = tips.length ? `Tips: ${tips.join(' ')}` : 'Strong title! Fits cleanly on desktop and has solid curiosity hooks.';
  };

  titleInp.oninput = update;
  update();
}
