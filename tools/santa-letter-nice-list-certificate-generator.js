export function mount(container) {
  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .santa-wrap { max-width: 980px; margin: 0 auto; font-family: inherit; color: inherit; }
    .santa-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; align-items: start; }
    .santa-card { background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; padding: 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
    .santa-field { margin-bottom: 12px; }
    .santa-field label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 5px; }
    .santa-field input, .santa-field select, .santa-field textarea { width: 100%; padding: 9px 12px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; font-size: 0.94rem; background: var(--input-bg, #fff); color: inherit; box-sizing: border-box; font-family: inherit; }
    .santa-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
    .santa-btn { padding: 10px 16px; border-radius: 8px; border: none; font-weight: 600; cursor: pointer; font-size: 0.9rem; }
    .santa-btn-primary { background: #b91c1c; color: #fff; }
    .santa-btn-secondary { background: var(--border-color, #e2e8f0); color: inherit; }
    .santa-canvas { max-width: 100%; height: auto; border-radius: 10px; border: 1px solid var(--border-color, #cbd5e1); box-shadow: 0 6px 20px rgba(0,0,0,0.1); }
    .santa-progress-wrap { display: none; margin-top: 10px; }
    .santa-progress-bar { width: 100%; height: 8px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
    .santa-progress-fill { height: 100%; width: 0%; background: #b91c1c; transition: width 0.15s ease; }
    .santa-progress-text { font-size: 0.8rem; margin-top: 4px; opacity: 0.8; }
  `;
  container.appendChild(style);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const wrap = el('div', 'santa-wrap');
  const grid = el('div', 'santa-grid');
  wrap.appendChild(grid);
  container.appendChild(wrap);

  const ctrl = el('div', 'santa-card');
  const makeField = (lbl, inp) => {
    const f = el('div', 'santa-field');
    f.appendChild(el('label', '', lbl));
    f.appendChild(inp);
    return f;
  };

  const modeSel = el('select');
  [['certificate', 'Official Nice-List Certificate'], ['letter', 'Personal Letter from Santa']].forEach(([v, t]) => {
    const o = el('option', '', t);
    o.value = v;
    modeSel.appendChild(o);
  });

  const nameInput = el('input');
  nameInput.type = 'text';
  nameInput.value = 'Aarav Sharma';

  const cityInput = el('input');
  cityInput.type = 'text';
  cityInput.value = 'New Delhi';

  const achievementInput = el('input');
  achievementInput.type = 'text';
  achievementInput.value = 'being kind, helping family, and working hard at school';

  const giftHintInput = el('input');
  giftHintInput.type = 'text';
  giftHintInput.value = 'a special surprise under the tree';

  ctrl.appendChild(makeField('Document Type', modeSel));
  ctrl.appendChild(makeField('Child / Recipient Name', nameInput));
  ctrl.appendChild(makeField('City / Hometown', cityInput));
  ctrl.appendChild(makeField('Good Deed / Reason', achievementInput));
  ctrl.appendChild(makeField('Special Note / Gift Hint', giftHintInput));

  const btnRow = el('div', 'santa-row');
  const dlBtn = el('button', 'santa-btn santa-btn-primary', 'Download Printable PNG');
  const printBtn = el('button', 'santa-btn santa-btn-secondary', 'Print');
  btnRow.appendChild(dlBtn);
  btnRow.appendChild(printBtn);
  ctrl.appendChild(btnRow);

  const progWrap = el('div', 'santa-progress-wrap');
  const progBar = el('div', 'santa-progress-bar');
  const progFill = el('div', 'santa-progress-fill');
  progBar.appendChild(progFill);
  const progText = el('div', 'santa-progress-text', 'Preparing: 0%');
  progWrap.appendChild(progBar);
  progWrap.appendChild(progText);
  ctrl.appendChild(progWrap);

  const prev = el('div', 'santa-card');
  prev.style.textAlign = 'center';
  const canvas = el('canvas', 'santa-canvas');
  prev.appendChild(canvas);

  grid.appendChild(ctrl);
  grid.appendChild(prev);

  function wrapText(ctx, text, x, y, maxW, lineH) {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + ' ';
      if (ctx.measureText(test).width > maxW && i > 0) {
        ctx.fillText(line.trim(), x, curY);
        line = words[i] + ' ';
        curY += lineH;
      } else {
        line = test;
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), x, curY);
  }

  function draw() {
    const w = 1200;
    const h = 1550;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // Parchment background
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(0, 0, w, h);

    // Ornate red & gold border
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 18;
    ctx.strokeRect(36, 36, w - 72, h - 72);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 5;
    ctx.strokeRect(60, 60, w - 120, h - 120);

    const child = nameInput.value.trim() || 'Friend';
    const city = cityInput.value.trim() || 'Your Hometown';
    const deed = achievementInput.value.trim() || 'spreading kindness all year';
    const hint = giftHintInput.value.trim() || 'a special surprise';

    ctx.textAlign = 'center';
    ctx.fillStyle = '#991b1b';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('NORTH POLE • OFFICIAL POST', w / 2, 145);

    if (modeSel.value === 'certificate') {
      ctx.fillStyle = '#b45309';
      ctx.font = 'bold 64px Georgia, serif';
      ctx.fillText('OFFICIAL NICE LIST', w / 2, 260);
      ctx.fillText('CERTIFICATE', w / 2, 335);

      ctx.fillStyle = '#451a03';
      ctx.font = '32px Georgia, serif';
      ctx.fillText('This certifies that', w / 2, 460);

      ctx.fillStyle = '#991b1b';
      ctx.font = 'bold italic 72px Georgia, serif';
      ctx.fillText(child, w / 2, 570, w - 180);

      ctx.fillStyle = '#451a03';
      ctx.font = '30px Georgia, serif';
      ctx.fillText(`of ${city}`, w / 2, 640);

      ctx.font = '32px system-ui, sans-serif';
      wrapText(ctx, `has officially earned a place on Santa's Nice List for ${deed}.`, w / 2, 760, w - 220, 48);
      wrapText(ctx, `The North Pole elves are busy preparing ${hint}. Keep shining bright!`, w / 2, 950, w - 220, 48);
    } else {
      ctx.fillStyle = '#b45309';
      ctx.font = 'bold 56px Georgia, serif';
      ctx.fillText('A Letter From Santa Claus', w / 2, 260);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#451a03';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText(`Dear ${child},`, 130, 400);

      ctx.font = '30px system-ui, sans-serif';
      wrapText(ctx, `Ho! Ho! Ho! Greetings from the snowy North Pole! Mrs. Claus and I were checking the Big Book of Kindness and saw your name shining brightly in ${city}.`, 130, 480, w - 260, 48);
      wrapText(ctx, `I am so proud of you for ${deed}. The elves have been working extra hard in the workshop, and we have noted ${hint} on our sleigh checklist!`, 130, 700, w - 260, 48);
      wrapText(ctx, `Remember to get plenty of sleep on Christmas Eve. Stay kind, stay curious, and keep spreading joy!`, 130, 940, w - 260, 48);
    }

    // Gold Seal
    ctx.beginPath();
    ctx.arc(w / 2, 1210, 85, 0, Math.PI * 2);
    ctx.fillStyle = '#d97706';
    ctx.fill();
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffbeb';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('APPROVED', w / 2, 1205);
    ctx.font = '20px Georgia, serif';
    ctx.fillText('SANTA CLAUS', w / 2, 1238);

    ctx.fillStyle = '#991b1b';
    ctx.font = 'italic 42px Georgia, serif';
    ctx.fillText('— Santa Claus, North Pole', w / 2, 1410);
  }

  dlBtn.addEventListener('click', () => {
    progWrap.style.display = 'block';
    let pct = 0;
    progFill.style.width = '0%';
    progText.textContent = 'Preparing PNG: 0%';
    const t = setInterval(() => {
      pct = Math.min(100, pct + 25);
      progFill.style.width = `${pct}%`;
      progText.textContent = pct < 100 ? `Preparing PNG: ${pct}%` : 'Ready: 100%';
      if (pct >= 100) {
        clearInterval(t);
        draw();
        const a = document.createElement('a');
        a.download = `${modeSel.value}-santa-toolsmaya.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
        setTimeout(() => { progWrap.style.display = 'none'; }, 600);
      }
    }, 45);
  });

  printBtn.addEventListener('click', () => window.print());

  [modeSel, nameInput, cityInput, achievementInput, giftHintInput].forEach(i => {
    i.addEventListener('input', draw);
    i.addEventListener('change', draw);
  });

  draw();
}
