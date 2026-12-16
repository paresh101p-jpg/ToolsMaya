export function mount(container) {
  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .cp-wrap { max-width: 920px; margin: 0 auto; font-family: inherit; color: inherit; }
    .cp-card { background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; padding: 18px; margin-bottom: 16px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
    .cp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
    .cp-field label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 5px; }
    .cp-field input, .cp-field select { width: 100%; padding: 9px 12px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; font-size: 0.94rem; background: var(--input-bg, #fff); color: inherit; box-sizing: border-box; }
    .cp-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
    .cp-btn { padding: 10px 16px; border-radius: 8px; border: none; font-weight: 600; cursor: pointer; font-size: 0.9rem; }
    .cp-btn-primary { background: #b91c1c; color: #fff; }
    .cp-btn-secondary { background: var(--border-color, #e2e8f0); color: inherit; }
    .cp-table-wrap { overflow-x: auto; }
    .cp-table { width: 100%; border-collapse: collapse; min-width: 520px; font-size: 0.9rem; }
    .cp-table th, .cp-table td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--border-color, #e2e8f0); }
    .cp-del { background: transparent; border: 1px solid #ef4444; color: #ef4444; border-radius: 6px; padding: 4px 8px; cursor: pointer; font-size: 0.8rem; }
  `;
  container.appendChild(style);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const wrap = el('div', 'cp-wrap');
  container.appendChild(wrap);

  const card = el('div', 'cp-card');
  const grid = el('div', 'cp-grid');

  const makeField = (lbl, inp) => {
    const f = el('div', 'cp-field');
    f.appendChild(el('label', '', lbl));
    f.appendChild(inp);
    return f;
  };

  const guestInput = el('input');
  guestInput.type = 'text';
  guestInput.placeholder = 'e.g. Priya';

  const catSel = el('select');
  ['Cookies & Desserts', 'Main Dish', 'Side / Salad', 'Drinks & Cider', 'Appetizer'].forEach(c => {
    const o = el('option', '', c);
    o.value = c;
    catSel.appendChild(o);
  });

  const dishInput = el('input');
  dishInput.type = 'text';
  dishInput.placeholder = 'e.g. Gingerbread Cookies';

  const dietInput = el('input');
  dietInput.type = 'text';
  dietInput.placeholder = 'e.g. Nut-free, Vegan';

  grid.appendChild(makeField('Guest Name', guestInput));
  grid.appendChild(makeField('Category', catSel));
  grid.appendChild(makeField('Dish / Cookie', dishInput));
  grid.appendChild(makeField('Allergens / Diet Notes', dietInput));
  card.appendChild(grid);

  const btnRow = el('div', 'cp-row');
  const addBtn = el('button', 'cp-btn cp-btn-primary', 'Add to Sign-Up Sheet');
  const copyBtn = el('button', 'cp-btn cp-btn-secondary', 'Copy Shareable List');
  const csvBtn = el('button', 'cp-btn cp-btn-secondary', 'Download CSV');
  btnRow.appendChild(addBtn);
  btnRow.appendChild(copyBtn);
  btnRow.appendChild(csvBtn);
  card.appendChild(btnRow);
  wrap.appendChild(card);

  const listCard = el('div', 'cp-card');
  const tWrap = el('div', 'cp-table-wrap');
  const table = el('table', 'cp-table');
  const thead = el('thead');
  const hr = el('tr');
  ['Guest', 'Category', 'Dish / Cookie', 'Diet / Allergens', 'Action'].forEach(h => hr.appendChild(el('th', '', h)));
  thead.appendChild(hr);
  const tbody = el('tbody');
  table.appendChild(thead);
  table.appendChild(tbody);
  tWrap.appendChild(table);
  listCard.appendChild(tWrap);
  wrap.appendChild(listCard);

  const items = [
    { guest: 'Maya', cat: 'Cookies & Desserts', dish: 'Classic Sugar Cookies', diet: 'Vegetarian' },
    { guest: 'Alex', cat: 'Drinks & Cider', dish: 'Spiced Apple Cider', diet: 'Gluten-Free, Vegan' }
  ];

  function render() {
    tbody.textContent = '';
    items.forEach((it, idx) => {
      const tr = el('tr');
      tr.appendChild(el('td', '', it.guest));
      tr.appendChild(el('td', '', it.cat));
      tr.appendChild(el('td', '', it.dish));
      tr.appendChild(el('td', '', it.diet || 'None'));
      const tdAct = el('td');
      const del = el('button', 'cp-del', 'Remove');
      del.addEventListener('click', () => {
        items.splice(idx, 1);
        render();
      });
      tdAct.appendChild(del);
      tr.appendChild(tdAct);
      tbody.appendChild(tr);
    });
  }

  addBtn.addEventListener('click', () => {
    const guest = guestInput.value.trim();
    const dish = dishInput.value.trim();
    if (!guest || !dish) return;
    items.push({ guest, cat: catSel.value, dish, diet: dietInput.value.trim() || 'None' });
    guestInput.value = '';
    dishInput.value = '';
    dietInput.value = '';
    render();
  });

  copyBtn.addEventListener('click', async () => {
    const text = items.map(i => `• ${i.guest}: ${i.dish} [${i.cat}] (${i.diet})`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Shareable List'; }, 1400);
    } catch {}
  });

  csvBtn.addEventListener('click', () => {
    const rows = ['Guest,Category,Dish,Diet', ...items.map(i => `"${i.guest}","${i.cat}","${i.dish}","${i.diet}"`)];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'christmas-potluck-sheet.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  render();
}
