export function mount(container) {
  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .ny-wrap { max-width: 980px; margin: 0 auto; font-family: inherit; color: inherit; }
    .ny-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; align-items: start; }
    .ny-card { background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; padding: 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
    .ny-field { margin-bottom: 12px; }
    .ny-field label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 5px; }
    .ny-field input, .ny-field select { width: 100%; padding: 9px 12px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; font-size: 0.94rem; background: var(--input-bg, #fff); color: inherit; box-sizing: border-box; }
    .ny-btn { padding: 10px 16px; border-radius: 8px; border: none; font-weight: 600; cursor: pointer; font-size: 0.9rem; background: #0f172a; color: #fde047; margin-top: 8px; }
    .ny-canvas { max-width: 100%; height: auto; border-radius: 12px; border: 1px solid var(--border-color, #cbd5e1); }
  `;
  container.appendChild(style);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const wrap = el('div', 'ny-wrap');
  const grid = el('div', 'ny-grid');
  wrap.appendChild(grid);
  container.appendChild(wrap);

  const ctrl = el('div', 'ny-card');
  const makeField = (lbl, inp) => {
    const f = el('div', 'ny-field');
    f.appendChild(el('label', '', lbl));
    f.appendChild(inp);
    return f;
  };

  const nextYr = String(new Date().getFullYear() + 1);
  const yearInput = el('input');
  yearInput.type = 'text';
  yearInput.value = nextYr;

  const titleInput = el('input');
  titleInput.type = 'text';
  titleInput.value = 'Happy New Year!';

  const msgInput = el('input');
  msgInput.type = 'text';
  msgInput.value = 'May this new year bring you health, clarity, and joyful moments.';

  const fromInput = el('input');
  fromInput.type = 'text';
  fromInput.value = 'Warm wishes, Maya';

  const themeSel = el('select');
  [['midnight', 'Midnight Gold Fireworks'], ['emerald', 'Emerald & Champagne'], ['ivory', 'Ivory & Rose Gold']].forEach(([v, t]) => {
    const o = el('option', '', t);
    o.value = v;
    themeSel.appendChild(o);
  });

  ctrl.appendChild(makeField('Theme', themeSel));
  ctrl.appendChild(makeField('Year (Editable)', yearInput));
  ctrl.appendChild(makeField('Headline', titleInput));
  ctrl.appendChild(makeField('Personal Wish', msgInput));
  ctrl.appendChild(makeField('From / Signature', fromInput));

  const dlBtn = el('button', 'ny-btn', 'Download HD PNG');
  ctrl.appendChild(dlBtn);

  const prev = el('div', 'ny-card');
  prev.style.textAlign = 'center';
  const canvas = el('canvas', 'ny-canvas');
  prev.appendChild(canvas);

  grid.appendChild(ctrl);
  grid.appendChild(prev);

  const THEMES = {
    midnight: { bg1: '#0f172a', bg2: '#1e1b4b', accent: '#fde047', text: '#f8fafc' },
    emerald: { bg1: '#064e3b', bg2: '#022c22', accent: '#fcd34d', text: '#ecfdf5' },
    ivory: { bg1: '#fffbeb', bg2: '#fef3c7', accent: '#be123c', text: '#451a03' }
  };

  function draw() {
    const w = 1200;
    const h = 1200;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const t = THEMES[themeSel.value] || THEMES.midnight;

    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, t.bg1);
    g.addColorStop(1, t.bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 10;
    ctx.strokeRect(44, 44, w - 88, h - 88);

    ctx.textAlign = 'center';
    ctx.fillStyle = t.accent;
    ctx.font = 'bold 140px Georgia, serif';
    ctx.fillText(yearInput.value || nextYr, w / 2, 360);

    ctx.fillStyle = t.text;
    ctx.font = 'bold 68px Georgia, serif';
    ctx.fillText(titleInput.value || 'Happy New Year!', w / 2, 520, w - 160);

    ctx.font = '34px system-ui, sans-serif';
    ctx.fillText(msgInput.value || '', w / 2, 680, w - 180);

    ctx.fillStyle = t.accent;
    ctx.font = 'italic 36px Georgia, serif';
    ctx.fillText(fromInput.value || '', w / 2, 980, w - 180);
  }

  dlBtn.addEventListener('click', () => {
    draw();
    const a = document.createElement('a');
    a.download = 'happy-new-year-card-toolsmaya.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  });

  [themeSel, yearInput, titleInput, msgInput, fromInput].forEach(i => {
    i.addEventListener('input', draw);
    i.addEventListener('change', draw);
  });

  draw();
}
