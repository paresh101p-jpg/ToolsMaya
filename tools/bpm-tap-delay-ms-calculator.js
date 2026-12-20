export function mount(container) {
  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const topRow = document.createElement('div');
  topRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;';

  const bpmWrap = document.createElement('label');
  bpmWrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;min-width:140px;';
  bpmWrap.textContent = 'Tempo (BPM)';
  const bpmInp = document.createElement('input');
  bpmInp.type = 'number';
  bpmInp.min = '30';
  bpmInp.max = '300';
  bpmInp.step = '0.5';
  bpmInp.value = '120';
  bpmInp.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:18px;font-weight:700;';
  bpmWrap.appendChild(bpmInp);

  const tapBtn = document.createElement('button');
  tapBtn.type = 'button';
  tapBtn.className = 'btn btn-primary';
  tapBtn.textContent = 'Tap Tempo';
  tapBtn.style.padding = '11px 20px';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn';
  copyBtn.textContent = 'Copy Delay Sheet';

  topRow.append(bpmWrap, tapBtn, copyBtn);

  const tableWrap = document.createElement('div');
  tableWrap.style.cssText = 'overflow-x:auto;border:1px solid var(--border,#cbd5e1);border-radius:10px;';

  root.append(topRow, tableWrap);
  container.appendChild(root);

  let taps = [];
  let lastSummary = '';

  const notes = [
    ['1/1 (Whole)', 4],
    ['1/2 (Half)', 2],
    ['1/4 (Quarter)', 1],
    ['1/8 (Eighth)', 0.5],
    ['1/16 (Sixteenth)', 0.25],
    ['1/32 (Thirty-second)', 0.125],
    ['1/64 (Pre-delay)', 0.0625]
  ];

  const update = () => {
    const bpm = Math.max(30, Math.min(300, Number(bpmInp.value) || 120));
    const qMs = 60000 / bpm;

    tableWrap.textContent = '';
    const tbl = document.createElement('table');
    tbl.style.cssText = 'width:100%;border-collapse:collapse;font-size:13px;';
    const thead = document.createElement('thead');
    const htr = document.createElement('tr');
    for (const h of ['Note Value', 'Straight (ms)', 'Dotted (ms)', 'Triplet (ms)', 'LFO (Hz)']) {
      const th = document.createElement('th');
      th.textContent = h;
      th.style.cssText = 'text-align:left;padding:10px 12px;border-bottom:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.1));';
      htr.appendChild(th);
    }
    thead.appendChild(htr);

    const tbody = document.createElement('tbody');
    const lines = [`BPM Delay & Pre-Delay Sheet (${bpm} BPM)`];

    for (const [label, mult] of notes) {
      const straight = qMs * mult;
      const dotted = straight * 1.5;
      const triplet = straight * (2 / 3);
      const hz = 1000 / straight;

      const tr = document.createElement('tr');
      for (const cell of [label, `${straight.toFixed(1)} ms`, `${dotted.toFixed(1)} ms`, `${triplet.toFixed(1)} ms`, `${hz.toFixed(2)} Hz`]) {
        const td = document.createElement('td');
        td.textContent = cell;
        td.style.cssText = 'padding:8px 12px;border-bottom:1px solid var(--border,#e2e8f0);font-variant-numeric:tabular-nums;';
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
      lines.push(`${label}: ${straight.toFixed(1)} ms | Dotted: ${dotted.toFixed(1)} ms | Triplet: ${triplet.toFixed(1)} ms`);
    }

    tbl.append(thead, tbody);
    tableWrap.appendChild(tbl);
    lastSummary = lines.join('\n');
  };

  tapBtn.onclick = () => {
    const now = performance.now();
    if (taps.length && now - taps[taps.length - 1] > 2000) taps = [];
    taps.push(now);
    if (taps.length > 8) taps.shift();
    if (taps.length >= 2) {
      const intervals = [];
      for (let i = 1; i < taps.length; i++) intervals.push(taps[i] - taps[i - 1]);
      const avgMs = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      bpmInp.value = (60000 / avgMs).toFixed(1);
      update();
    }
  };

  bpmInp.oninput = update;

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Delay Sheet'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
