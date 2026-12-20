function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

function getRank(cps) {
  if (cps >= 12) return 'Cyborg (Insane!)';
  if (cps >= 9) return 'Esports Pro';
  if (cps >= 7) return 'Speedy Gamer';
  if (cps >= 5) return 'Average Human';
  return 'Warming Up';
}

export function mount(container) {
  const wrap = el('div', 'max-width:820px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';

  // Tabs
  const tabRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const tabCps = el('button', 'padding:10px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'CPS Click Speed Test');
  tabCps.type = 'button';
  const tabReact = el('button', 'padding:10px 18px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;', 'Reaction Time Test');
  tabReact.type = 'button';
  tabRow.append(tabCps, tabReact);

  // CPS Panel
  const cpsCard = el('div', cardCss + 'display:grid;gap:14px;text-align:center;');
  const durRow = el('div', 'display:flex;justify-content:center;gap:8px;flex-wrap:wrap;');
  let duration = 5;
  const durBtns = [1, 5, 10, 30, 60].map((sec) => {
    const b = el('button', `padding:7px 14px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.2));background:${sec === 5 ? 'var(--accent,#6366f1)' : 'transparent'};color:#fff;font-weight:600;cursor:pointer;`, `${sec}s`);
    b.type = 'button';
    b.addEventListener('click', () => {
      duration = sec;
      durBtns.forEach((btn, i) => { btn.style.background = [1, 5, 10, 30, 60][i] === sec ? 'var(--accent,#6366f1)' : 'transparent'; });
      resetCps();
    });
    durRow.appendChild(b);
    return b;
  });

  const statsRow = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;');
  function statBox(label, val) {
    const box = el('div', 'padding:10px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const l = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);', label);
    const v = el('div', 'font-size:1.35rem;font-weight:800;', val);
    box.append(l, v);
    return { box, v };
  }
  const sTime = statBox('Time Left', '5.0s');
  const sClicks = statBox('Clicks', '0');
  const sCps = statBox('Live CPS', '0.0');
  const bestStored = Number(localStorage.getItem('tm_best_cps') || '0');
  const sBest = statBox('Best CPS', bestStored.toFixed(1));
  statsRow.append(sTime.box, sClicks.box, sCps.box, sBest.box);

  const clickPad = el('button', 'width:100%;min-height:185px;border-radius:14px;border:2px dashed rgba(99,102,241,0.55);background:rgba(99,102,241,0.12);color:var(--text,#f3f4f6);font-size:1.25rem;font-weight:800;cursor:pointer;user-select:none;touch-action:manipulation;', 'CLICK OR TAP HERE TO START');
  clickPad.type = 'button';

  const cpsResult = el('div', 'font-size:0.95rem;color:var(--text-muted,#9aa4b2);', 'Pick a duration and click the pad as fast as you can.');
  const resetCpsBtn = el('button', 'padding:9px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:center;', 'Reset CPS Test');
  resetCpsBtn.type = 'button';

  cpsCard.append(durRow, statsRow, clickPad, cpsResult, resetCpsBtn);

  // Reaction Panel
  const reactCard = el('div', cardCss + 'display:none;gap:14px;text-align:center;');
  const reactPad = el('button', 'width:100%;min-height:210px;border-radius:14px;border:none;background:#334155;color:#fff;font-size:1.35rem;font-weight:800;cursor:pointer;user-select:none;touch-action:manipulation;', 'CLICK TO START REACTION TEST');
  reactPad.type = 'button';

  const rStats = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;');
  const rLast = statBox('Last Result', '-');
  const rAvg = statBox('Average (Last 5)', '-');
  const bestMsStored = Number(localStorage.getItem('tm_best_ms') || '0');
  const rBest = statBox('Best Time', bestMsStored > 0 ? `${bestMsStored} ms` : '-');
  rStats.append(rLast.box, rAvg.box, rBest.box);
  const rNote = el('div', 'font-size:0.88rem;color:var(--text-muted,#9aa4b2);', 'Wait for the pad to turn green, then click instantly!');
  reactCard.append(rStats, reactPad, rNote);

  wrap.append(tabRow, cpsCard, reactCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side gaming benchmark. High scores saved locally in your browser.'));
  container.replaceChildren(wrap);

  // CPS logic
  let cpsState = 'idle'; // idle | running | done
  let clicks = 0;
  let startTs = 0;
  let timer = null;

  function resetCps() {
    clearInterval(timer);
    cpsState = 'idle';
    clicks = 0;
    sTime.v.textContent = `${duration.toFixed(1)}s`;
    sClicks.v.textContent = '0';
    sCps.v.textContent = '0.0';
    clickPad.textContent = 'CLICK OR TAP HERE TO START';
    cpsResult.textContent = 'Pick a duration and click the pad as fast as you can.';
  }

  clickPad.addEventListener('click', () => {
    if (cpsState === 'done') return;
    if (cpsState === 'idle') {
      cpsState = 'running';
      startTs = performance.now();
      clicks = 1;
      sClicks.v.textContent = '1';
      clickPad.textContent = 'KEEP CLICKING!';
      timer = setInterval(() => {
        const elapsed = (performance.now() - startTs) / 1000;
        const left = Math.max(0, duration - elapsed);
        sTime.v.textContent = `${left.toFixed(1)}s`;
        const live = elapsed > 0 ? clicks / elapsed : clicks;
        sCps.v.textContent = live.toFixed(1);
        if (left <= 0) {
          clearInterval(timer);
          cpsState = 'done';
          const finalCps = clicks / duration;
          sCps.v.textContent = finalCps.toFixed(2);
          clickPad.textContent = `DONE! ${finalCps.toFixed(2)} CPS`;
          cpsResult.textContent = `Score: ${clicks} clicks in ${duration}s — Rank: ${getRank(finalCps)}`;
          const prev = Number(localStorage.getItem('tm_best_cps') || '0');
          if (finalCps > prev) {
            localStorage.setItem('tm_best_cps', finalCps.toFixed(2));
            sBest.v.textContent = finalCps.toFixed(2);
          }
        }
      }, 50);
    } else {
      clicks += 1;
      sClicks.v.textContent = String(clicks);
    }
  });
  resetCpsBtn.addEventListener('click', resetCps);

  // Reaction logic
  let rState = 'idle'; // idle | wait | go
  let rTimeout = null;
  let rStart = 0;
  let rHistory = [];

  reactPad.addEventListener('click', () => {
    if (rState === 'idle') {
      rState = 'wait';
      reactPad.style.background = '#dc2626';
      reactPad.textContent = 'WAIT FOR GREEN...';
      const delay = 1400 + Math.random() * 2600;
      rTimeout = setTimeout(() => {
        rState = 'go';
        rStart = performance.now();
        reactPad.style.background = '#16a34a';
        reactPad.textContent = 'CLICK NOW!';
      }, delay);
    } else if (rState === 'wait') {
      clearTimeout(rTimeout);
      rState = 'idle';
      reactPad.style.background = '#334155';
      reactPad.textContent = 'TOO SOON! Click to try again';
    } else if (rState === 'go') {
      const ms = Math.round(performance.now() - rStart);
      rState = 'idle';
      rHistory.unshift(ms);
      if (rHistory.length > 5) rHistory = rHistory.slice(0, 5);
      const avg = Math.round(rHistory.reduce((a, b) => a + b, 0) / rHistory.length);
      rLast.v.textContent = `${ms} ms`;
      rAvg.v.textContent = `${avg} ms`;
      const prevBest = Number(localStorage.getItem('tm_best_ms') || '0');
      if (prevBest === 0 || ms < prevBest) {
        localStorage.setItem('tm_best_ms', String(ms));
        rBest.v.textContent = `${ms} ms`;
      }
      reactPad.style.background = '#4f46e5';
      reactPad.textContent = `${ms} ms! Click to play again`;
    }
  });

  // Tab switch
  tabCps.addEventListener('click', () => {
    cpsCard.style.display = 'grid';
    reactCard.style.display = 'none';
    tabCps.style.background = 'var(--accent,#6366f1)';
    tabCps.style.color = '#fff';
    tabReact.style.background = 'transparent';
    tabReact.style.color = 'var(--text,#f3f4f6)';
  });
  tabReact.addEventListener('click', () => {
    cpsCard.style.display = 'none';
    reactCard.style.display = 'grid';
    tabReact.style.background = 'var(--accent,#6366f1)';
    tabReact.style.color = '#fff';
    tabCps.style.background = 'transparent';
    tabCps.style.color = 'var(--text,#f3f4f6)';
  });
}
