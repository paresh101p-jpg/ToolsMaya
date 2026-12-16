export function mount(container) {
  const AREAS = [
    'Health & Energy',
    'Career & Work',
    'Finances & Savings',
    'Family & Relationships',
    'Personal Growth',
    'Fun & Recreation',
    'Mental Peace',
    'Environment & Home'
  ];

  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .lw-wrap { max-width: 960px; margin: 0 auto; font-family: inherit; color: inherit; }
    .lw-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; align-items: start; }
    .lw-card { background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; padding: 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
    .lw-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 10px; }
    .lw-row label { font-size: 0.9rem; font-weight: 600; flex: 1; }
    .lw-row input[type=range] { flex: 1; }
    .lw-score { font-weight: 700; min-width: 36px; text-align: right; color: #2563eb; }
    .lw-avg { font-size: 1.4rem; font-weight: 700; color: #2563eb; margin-bottom: 10px; }
    .lw-canvas { max-width: 100%; height: auto; }
  `;
  container.appendChild(style);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const wrap = el('div', 'lw-wrap');
  const grid = el('div', 'lw-grid');
  wrap.appendChild(grid);
  container.appendChild(wrap);

  const ctrl = el('div', 'lw-card');
  const scores = AREAS.map(() => 7);

  const avgBox = el('div', 'lw-avg', 'Overall Life Balance: 7.0 / 10');
  ctrl.appendChild(avgBox);

  AREAS.forEach((area, i) => {
    const row = el('div', 'lw-row');
    row.appendChild(el('label', '', area));
    const rng = el('input');
    rng.type = 'range';
    rng.min = '1';
    rng.max = '10';
    rng.value = String(scores[i]);
    const valSpan = el('span', 'lw-score', String(scores[i]));
    rng.addEventListener('input', () => {
      scores[i] = parseInt(rng.value, 10);
      valSpan.textContent = String(scores[i]);
      draw();
    });
    row.appendChild(rng);
    row.appendChild(valSpan);
    ctrl.appendChild(row);
  });

  const prev = el('div', 'lw-card');
  prev.style.textAlign = 'center';
  const canvas = el('canvas', 'lw-canvas');
  prev.appendChild(canvas);

  grid.appendChild(ctrl);
  grid.appendChild(prev);

  function draw() {
    const avg = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
    avgBox.textContent = `Overall Life Balance: ${avg} / 10`;

    const size = 640;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    const maxR = 220;

    ctx.clearRect(0, 0, size, size);

    // Rings
    for (let r = 2; r <= 10; r += 2) {
      ctx.beginPath();
      ctx.arc(cx, cy, (maxR * r) / 10, 0, Math.PI * 2);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Polygon
    ctx.beginPath();
    AREAS.forEach((_, i) => {
      const ang = (Math.PI * 2 * i) / AREAS.length - Math.PI / 2;
      const r = (maxR * scores[i]) / 10;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(37, 99, 235, 0.25)';
    ctx.fill();
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Labels
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    AREAS.forEach((area, i) => {
      const ang = (Math.PI * 2 * i) / AREAS.length - Math.PI / 2;
      const x = cx + Math.cos(ang) * (maxR + 42);
      const y = cy + Math.sin(ang) * (maxR + 42);
      ctx.fillText(area.split(' ')[0], x, y);
    });
  }

  draw();
}
