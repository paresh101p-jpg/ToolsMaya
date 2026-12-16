export function mount(container) {
  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .we-wrap { max-width: 960px; margin: 0 auto; font-family: inherit; color: inherit; }
    .we-card { background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; padding: 18px; margin-bottom: 16px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
    .we-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
    .we-field label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 5px; }
    .we-field textarea, .we-field input { width: 100%; padding: 9px 12px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; font-size: 0.94rem; background: var(--input-bg, #fff); color: inherit; box-sizing: border-box; font-family: inherit; }
    .we-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; align-items: center; }
    .we-btn { padding: 10px 16px; border-radius: 8px; border: none; font-weight: 600; cursor: pointer; font-size: 0.9rem; }
    .we-btn-primary { background: #16a34a; color: #fff; }
    .we-btn-secondary { background: var(--border-color, #e2e8f0); color: inherit; }
    .we-turn-box { padding: 16px; border-radius: 12px; background: rgba(22,163,74,0.1); border: 1px solid rgba(22,163,74,0.3); margin-bottom: 14px; }
    .we-list { list-style: none; padding: 0; margin: 0; }
    .we-item { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; padding: 10px 12px; border-bottom: 1px solid var(--border-color, #e2e8f0); }
    .we-badge { padding: 3px 9px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; background: #e2e8f0; color: #0f172a; }
    .we-badge-active { background: #16a34a; color: #fff; }
  `;
  container.appendChild(style);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const wrap = el('div', 'we-wrap');
  container.appendChild(wrap);

  const setupCard = el('div', 'we-card');
  const grid = el('div', 'we-grid');

  const namesArea = el('textarea');
  namesArea.rows = 4;
  namesArea.value = 'Maya\nAlex\nPriya\nSam\nJordan\nElena';

  const maxStealsInput = el('input');
  maxStealsInput.type = 'number';
  maxStealsInput.min = '1';
  maxStealsInput.max = '10';
  maxStealsInput.value = '3';

  const f1 = el('div', 'we-field');
  f1.appendChild(el('label', '', 'Players (one per line)'));
  f1.appendChild(namesArea);

  const f2 = el('div', 'we-field');
  f2.appendChild(el('label', '', 'Max Steals Per Gift'));
  f2.appendChild(maxStealsInput);

  grid.appendChild(f1);
  grid.appendChild(f2);
  setupCard.appendChild(grid);

  const btnRow = el('div', 'we-row');
  const startBtn = el('button', 'we-btn we-btn-primary', 'Shuffle & Start Game');
  const nextBtn = el('button', 'we-btn we-btn-secondary', 'Next Turn');
  const stealBtn = el('button', 'we-btn we-btn-secondary', 'Record a Steal (+1)');
  btnRow.appendChild(startBtn);
  btnRow.appendChild(nextBtn);
  btnRow.appendChild(stealBtn);
  setupCard.appendChild(btnRow);
  wrap.appendChild(setupCard);

  const boardCard = el('div', 'we-card');
  const turnBox = el('div', 'we-turn-box');
  const list = el('ul', 'we-list');
  boardCard.appendChild(turnBox);
  boardCard.appendChild(list);
  wrap.appendChild(boardCard);

  let order = [];
  let currentIdx = 0;
  let steals = {};

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function render() {
    const maxSteals = parseInt(maxStealsInput.value, 10) || 3;
    turnBox.textContent = '';
    if (!order.length) {
      turnBox.appendChild(el('strong', '', 'Add players and click "Shuffle & Start Game".'));
      return;
    }
    const activePlayer = order[currentIdx] || 'Game Complete!';
    turnBox.appendChild(el('div', '', `Current Turn (${Math.min(currentIdx + 1, order.length)} / ${order.length}):`));
    const big = el('div', '', activePlayer);
    big.style.fontSize = '1.4rem';
    big.style.fontWeight = '700';
    big.style.marginTop = '4px';
    turnBox.appendChild(big);

    list.textContent = '';
    order.forEach((name, idx) => {
      const li = el('li', 'we-item');
      const left = el('span', '', `${idx + 1}. ${name}`);
      if (idx === currentIdx) left.style.fontWeight = '700';
      const right = el('span', idx === currentIdx ? 'we-badge we-badge-active' : 'we-badge',
        idx < currentIdx ? `Done • Steals: ${steals[name] || 0}` :
        idx === currentIdx ? `Active • Steals: ${steals[name] || 0}/${maxSteals}` : 'Waiting');
      li.appendChild(left);
      li.appendChild(right);
      list.appendChild(li);
    });
  }

  function startGame() {
    const players = namesArea.value.split('\n').map(s => s.trim()).filter(Boolean);
    order = shuffle(players);
    currentIdx = 0;
    steals = {};
    render();
  }

  startBtn.addEventListener('click', startGame);
  nextBtn.addEventListener('click', () => {
    if (currentIdx < order.length - 1) currentIdx++;
    render();
  });
  stealBtn.addEventListener('click', () => {
    const p = order[currentIdx];
    if (!p) return;
    const maxSteals = parseInt(maxStealsInput.value, 10) || 3;
    steals[p] = Math.min(maxSteals, (steals[p] || 0) + 1);
    render();
  });

  startGame();
}
