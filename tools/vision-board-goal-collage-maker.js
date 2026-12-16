export function mount(container) {
  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .vb-wrap { max-width: 980px; margin: 0 auto; font-family: inherit; color: inherit; }
    .vb-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; align-items: start; }
    .vb-card { background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; padding: 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
    .vb-field { margin-bottom: 12px; }
    .vb-field label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 5px; }
    .vb-field input, .vb-field select { width: 100%; padding: 9px 12px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; font-size: 0.94rem; background: var(--input-bg, #fff); color: inherit; box-sizing: border-box; }
    .vb-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
    .vb-btn { padding: 10px 16px; border-radius: 8px; border: none; font-weight: 600; cursor: pointer; font-size: 0.9rem; }
    .vb-btn-primary { background: #2563eb; color: #fff; }
    .vb-btn-secondary { background: var(--border-color, #e2e8f0); color: inherit; }
    .vb-canvas { max-width: 100%; height: auto; border-radius: 12px; border: 1px solid var(--border-color, #cbd5e1); }
  `;
  container.appendChild(style);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const wrap = el('div', 'vb-wrap');
  const grid = el('div', 'vb-grid');
  wrap.appendChild(grid);
  container.appendChild(wrap);

  const ctrl = el('div', 'vb-card');
  const makeField = (lbl, inp) => {
    const f = el('div', 'vb-field');
    f.appendChild(el('label', '', lbl));
    f.appendChild(inp);
    return f;
  };

  const titleInput = el('input');
  titleInput.type = 'text';
  titleInput.value = 'My New Year Vision Board';

  const goals = [
    'Health & Daily Movement',
    'Financial Freedom & Savings',
    'Career & Creative Growth',
    'Travel & New Adventures',
    'Family, Friends & Peace',
    'Deep Learning & Reading'
  ];

  const goalInputs = goals.map((g, i) => {
    const inp = el('input');
    inp.type = 'text';
    inp.value = g;
    ctrl.appendChild(makeField(`Goal Tile ${i + 1}`, inp));
    return inp;
  });

  const themeSel = el('select');
  [['pastel', 'Soft Pastel'], ['dark', 'Midnight Gold'], ['ocean', 'Ocean Breeze']].forEach(([v, t]) => {
    const o = el('option', '', t);
    o.value = v;
    themeSel.appendChild(o);
  });

  ctrl.insertBefore(makeField('Board Theme', themeSel), ctrl.firstChild);
  ctrl.insertBefore(makeField('Board Title', titleInput), ctrl.firstChild);

  const btnRow = el('div', 'vb-row');
  const dlBtn = el('button', 'vb-btn vb-btn-primary', 'Download HD PNG');
  btnRow.appendChild(dlBtn);
  ctrl.appendChild(btnRow);

  const prev = el('div', 'vb-card');
  prev.style.textAlign = 'center';
  const canvas = el('canvas', 'vb-canvas');
  prev.appendChild(canvas);

  grid.appendChild(ctrl);
  grid.appendChild(prev);

  const PALETTES = {
    pastel: { bg: '#fdf2f8', title: '#831843', cards: ['#fce7f3', '#e0e7ff', '#dcfce7', '#fef3c7', '#f3e8ff', '#cffafe'], text: '#1e293b' },
    dark: { bg: '#0f172a', title: '#fde047', cards: ['#1e293b', '#1e293b', '#1e293b', '#1e293b', '#1e293b', '#1e293b'], text: '#f8fafc' },
    ocean: { bg: '#ecfeff', title: '#164e63', cards: ['#cffafe', '#e0f2fe', '#dbeafe', '#d1fae5', '#e0e7ff', '#f0fdfa'], text: '#0f172a' }
  };

  function draw() {
    const w = 1200;
    const h = 1400;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const p = PALETTES[themeSel.value] || PALETTES.pastel;

    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.fillStyle = p.title;
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText(titleInput.value || 'My Vision Board', w / 2, 110, w - 100);

    const cols = 2;
    const pad = 60;
    const gap = 32;
    const cardW = (w - pad * 2 - gap) / cols;
    const cardH = 340;

    goalInputs.forEach((inp, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = pad + col * (cardW + gap);
      const y = 175 + row * (cardH + gap);

      ctx.fillStyle = p.cards[i % p.cards.length];
      ctx.fillRect(x, y, cardW, cardH);
      ctx.strokeStyle = p.title;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, cardW, cardH);

      ctx.fillStyle = p.title;
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText(`0${i + 1}`, x + cardW / 2, y + 70);

      ctx.fillStyle = p.text;
      ctx.font = 'bold 32px system-ui, sans-serif';
      ctx.fillText(inp.value || `Goal ${i + 1}`, x + cardW / 2, y + 185, cardW - 40);
    });
  }

  dlBtn.addEventListener('click', () => {
    draw();
    const a = document.createElement('a');
    a.download = 'vision-board-toolsmaya.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  });

  [titleInput, themeSel, ...goalInputs].forEach(i => {
    i.addEventListener('input', draw);
    i.addEventListener('change', draw);
  });

  draw();
}
