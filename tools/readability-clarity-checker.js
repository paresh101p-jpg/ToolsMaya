export function mount(container) {
  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .rcc-wrap { max-width: 1020px; margin: 0 auto; font-family: system-ui, -apple-system, sans-serif; color: var(--text, #e2e8f0); }
    .rcc-grid { display: grid; grid-template-columns: 1.35fr 0.85fr; gap: 18px; align-items: start; }
    @media (max-width: 840px) { .rcc-grid { grid-template-columns: 1fr; } }
    .rcc-card { background: var(--card, #111827); border: 1px solid var(--border, #1f2937); border-radius: 14px; padding: 16px; }
    .rcc-toolbar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .rcc-btn { padding: 8px 13px; border-radius: 9px; border: 1px solid var(--border, #374151); background: var(--bg, #1f2937); color: var(--text, #f9fafb); cursor: pointer; font-weight: 600; font-size: 13px; }
    .rcc-btn-primary { background: linear-gradient(135deg, #3b82f6, #8b5cf6); border: none; color: #fff; }
    .rcc-textarea { width: 100%; min-height: 220px; padding: 12px; border-radius: 10px; border: 1px solid var(--border, #374151); background: var(--bg, #0f172a); color: var(--text, #f9fafb); font-size: 14px; line-height: 1.6; resize: vertical; box-sizing: border-box; }
    .rcc-preview { margin-top: 14px; padding: 14px; border-radius: 10px; background: rgba(255,255,255,.03); border: 1px solid var(--border, #1f2937); line-height: 1.75; font-size: 14px; min-height: 120px; white-space: pre-wrap; }
    .rcc-hard { background: rgba(245, 158, 11, 0.22); border-bottom: 2px solid #f59e0b; border-radius: 3px; padding: 1px 2px; }
    .rcc-vhard { background: rgba(239, 68, 68, 0.24); border-bottom: 2px solid #ef4444; border-radius: 3px; padding: 1px 2px; }
    .rcc-adv { background: rgba(59, 130, 246, 0.24); border-radius: 3px; padding: 1px 3px; }
    .rcc-passive { background: rgba(16, 185, 129, 0.24); border-radius: 3px; padding: 1px 3px; }
    .rcc-grade-box { text-align: center; padding: 16px; border-radius: 12px; background: rgba(59, 130, 246, 0.12); border: 1px solid rgba(59, 130, 246, 0.3); margin-bottom: 14px; }
    .rcc-grade-num { font-size: 32px; font-weight: 800; color: #fff; }
    .rcc-grade-sub { font-size: 12px; color: var(--muted, #9ca3af); margin-top: 4px; }
    .rcc-stat-list { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }
    .rcc-stat { background: rgba(255,255,255,.03); border: 1px solid var(--border, #1f2937); border-radius: 10px; padding: 10px; }
    .rcc-stat-k { font-size: 11px; color: var(--muted, #9ca3af); text-transform: uppercase; }
    .rcc-stat-v { font-size: 18px; font-weight: 700; color: #fff; margin-top: 2px; }
    .rcc-pill { display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; border-radius: 8px; font-size: 13px; margin-bottom: 8px; background: rgba(255,255,255,.03); border-left: 4px solid #3b82f6; }
  `;
  container.appendChild(style);

  const wrap = document.createElement('div');
  wrap.className = 'rcc-wrap';
  const grid = document.createElement('div');
  grid.className = 'rcc-grid';

  const left = document.createElement('div');
  left.className = 'rcc-card';

  const toolbar = document.createElement('div');
  toolbar.className = 'rcc-toolbar';
  const sampleBtn = document.createElement('button');
  sampleBtn.className = 'rcc-btn';
  sampleBtn.textContent = 'Load Sample Text';
  const copyBtn = document.createElement('button');
  copyBtn.className = 'rcc-btn rcc-btn-primary';
  copyBtn.textContent = 'Copy Readability Report';
  const clearBtn = document.createElement('button');
  clearBtn.className = 'rcc-btn';
  clearBtn.textContent = 'Clear';
  toolbar.append(sampleBtn, copyBtn, clearBtn);

  const textarea = document.createElement('textarea');
  textarea.className = 'rcc-textarea';
  textarea.placeholder = 'Paste or type your article, email, or blog post here to check readability...';

  const previewLabel = document.createElement('div');
  previewLabel.style.cssText = 'font-size:12px;font-weight:700;color:var(--muted,#9ca3af);margin-top:14px;text-transform:uppercase;';
  previewLabel.textContent = 'Live Highlighted Preview';

  const preview = document.createElement('div');
  preview.className = 'rcc-preview';

  left.append(toolbar, textarea, previewLabel, preview);

  // Right: Stats
  const right = document.createElement('div');
  right.className = 'rcc-card';

  const gradeBox = document.createElement('div');
  gradeBox.className = 'rcc-grade-box';
  const gradeNum = document.createElement('div');
  gradeNum.className = 'rcc-grade-num';
  const gradeSub = document.createElement('div');
  gradeSub.className = 'rcc-grade-sub';
  gradeBox.append(gradeNum, gradeSub);

  const statList = document.createElement('div');
  statList.className = 'rcc-stat-list';
  function makeStat(k) {
    const d = document.createElement('div');
    d.className = 'rcc-stat';
    const kl = document.createElement('div');
    kl.className = 'rcc-stat-k';
    kl.textContent = k;
    const vl = document.createElement('div');
    vl.className = 'rcc-stat-v';
    d.append(kl, vl);
    statList.appendChild(d);
    return vl;
  }

  const vWords = makeStat('Words');
  const vSents = makeStat('Sentences');
  const vEase = makeStat('Reading Ease');
  const vTime = makeStat('Reading Time');

  const pillsBox = document.createElement('div');
  function makePill(label, color) {
    const p = document.createElement('div');
    p.className = 'rcc-pill';
    p.style.borderLeftColor = color;
    const l = document.createElement('span');
    l.textContent = label;
    const c = document.createElement('strong');
    p.append(l, c);
    pillsBox.appendChild(p);
    return c;
  }

  const cHard = makePill('Hard to read sentences', '#f59e0b');
  const cVHard = makePill('Very hard sentences', '#ef4444');
  const cAdv = makePill('Adverbs (-ly)', '#3b82f6');
  const cPassive = makePill('Passive voice', '#10b981');

  right.append(gradeBox, statList, pillsBox);
  grid.append(left, right);
  wrap.appendChild(grid);
  container.appendChild(wrap);

  function countSyllables(word) {
    const w = word.toLowerCase().replace(/[^a-z]/g, '');
    if (w.length <= 3) return 1;
    const cleaned = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
    const m = cleaned.match(/[aeiouy]{1,2}/g);
    return m ? m.length : 1;
  }

  function analyze() {
    const text = textarea.value;
    preview.textContent = '';

    if (!text.trim()) {
      gradeNum.textContent = 'Grade —';
      gradeSub.textContent = 'Paste text to calculate readability';
      vWords.textContent = '0';
      vSents.textContent = '0';
      vEase.textContent = '—';
      vTime.textContent = '0s';
      cHard.textContent = '0';
      cVHard.textContent = '0';
      cAdv.textContent = '0';
      cPassive.textContent = '0';
      return;
    }

    const sentences = text.match(/[^.!?]+[.!?]*/g) || [text];
    const words = text.trim().split(/\s+/).filter(Boolean);
    const totalWords = words.length;
    const totalSents = Math.max(1, sentences.length);
    const totalSyllables = words.reduce((acc, w) => acc + countSyllables(w), 0);

    const fkGrade = Math.max(0, 0.39 * (totalWords / totalSents) + 11.8 * (totalSyllables / Math.max(1, totalWords)) - 15.59);
    const fkEase = Math.min(100, Math.max(0, 206.835 - 1.015 * (totalWords / totalSents) - 84.6 * (totalSyllables / Math.max(1, totalWords))));

    const gradeRounded = Math.round(fkGrade);
    gradeNum.textContent = `Grade ${gradeRounded}`;
    gradeSub.textContent = gradeRounded <= 8 ? 'Good — Easy to read' : gradeRounded <= 11 ? 'OK — Moderate complexity' : 'Dense — Simplify long sentences';

    vWords.textContent = totalWords.toLocaleString();
    vSents.textContent = totalSents.toLocaleString();
    vEase.textContent = `${Math.round(fkEase)}/100`;
    const mins = Math.ceil(totalWords / 220);
    vTime.textContent = totalWords < 110 ? `${Math.max(1, Math.round((totalWords / 220) * 60))}s` : `${mins} min`;

    let hardCount = 0;
    let vhardCount = 0;
    let advCount = 0;
    let passiveCount = 0;

    const passiveRe = /\b(is|are|was|were|be|been|being)\s+\w+(ed|en)\b/i;

    sentences.forEach((sent) => {
      const sWords = sent.trim().split(/\s+/).filter(Boolean);
      const span = document.createElement('span');
      if (sWords.length >= 23) {
        span.className = 'rcc-vhard';
        vhardCount++;
      } else if (sWords.length >= 14) {
        span.className = 'rcc-hard';
        hardCount++;
      }
      if (passiveRe.test(sent)) passiveCount++;

      // Highlight adverbs inside sentence
      const tokens = sent.split(/(\s+)/);
      tokens.forEach((tok) => {
        if (/^[a-zA-Z]{4,}ly[.,!?]*$/.test(tok)) {
          advCount++;
          const adv = document.createElement('span');
          adv.className = 'rcc-adv';
          adv.textContent = tok;
          span.appendChild(adv);
        } else {
          span.appendChild(document.createTextNode(tok));
        }
      });
      preview.appendChild(span);
    });

    cHard.textContent = String(hardCount);
    cVHard.textContent = String(vhardCount);
    cAdv.textContent = String(advCount);
    cPassive.textContent = String(passiveCount);
  }

  sampleBtn.onclick = () => {
    textarea.value = 'Writing clearly is a superpower. Short sentences are easy to read and keep your audience engaged. However, when you write excessively long sentences that contain multiple nested clauses and unnecessary adverbs, readers quickly lose focus and abandon your page. Passive voice can also be spotted when clarity is needed. Keep it crisp!';
    analyze();
  };

  clearBtn.onclick = () => {
    textarea.value = '';
    analyze();
  };

  copyBtn.onclick = () => {
    const report = [
      `Readability: ${gradeNum.textContent} (${gradeSub.textContent})`,
      `Words: ${vWords.textContent} | Sentences: ${vSents.textContent}`,
      `Flesch Reading Ease: ${vEase.textContent} | Reading Time: ${vTime.textContent}`,
      `Hard sentences: ${cHard.textContent} | Very hard: ${cVHard.textContent}`,
      `Adverbs: ${cAdv.textContent} | Passive voice: ${cPassive.textContent}`
    ].join('\n');
    navigator.clipboard?.writeText(report);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => { copyBtn.textContent = 'Copy Readability Report'; }, 1500);
  };

  textarea.addEventListener('input', analyze);
  sampleBtn.onclick();
}
