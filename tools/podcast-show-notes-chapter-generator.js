export function mount(container) {
  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;';

  const makeField = (label, val, multiline = false) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    wrap.textContent = label;
    const el = document.createElement(multiline ? 'textarea' : 'input');
    if (!multiline) el.type = 'text';
    else el.rows = 3;
    el.value = val;
    el.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:13px;';
    wrap.appendChild(el);
    return { wrap, el };
  };

  const titleF = makeField('Episode Title', 'Ep. 42: Bootstrapping Privacy-First Web Tools');
  const guestF = makeField('Guest Name & Role', 'Maya Patel — Indie Product Builder');
  const summaryF = makeField('Episode Summary', 'How to research low-competition SaaS alternatives, ship fast client-side tools, and grow organic search traffic.', true);
  const takeF = makeField('Key Takeaways (one per line)', 'Focus on paid-tool alternatives with clear intent.\nKeep processing 100% in the browser.\nShip consistent SEO guides with every tool.', true);

  grid.append(titleF.wrap, guestF.wrap, summaryF.wrap, takeF.wrap);

  const chapHdr = document.createElement('div');
  chapHdr.style.cssText = 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;';
  const chapTitle = document.createElement('strong');
  chapTitle.textContent = 'Timestamp Chapters (YouTube & Spotify Ready)';
  const addChapBtn = document.createElement('button');
  addChapBtn.type = 'button';
  addChapBtn.className = 'btn';
  addChapBtn.textContent = '+ Add Chapter';
  chapHdr.append(chapTitle, addChapBtn);

  const chapList = document.createElement('div');
  chapList.style.cssText = 'display:flex;flex-direction:column;gap:8px;';

  const chapters = [
    { time: '00:00', title: 'Intro & Guest Welcome' },
    { time: '04:15', title: 'Finding Paid-First Tool Ideas' },
    { time: '14:30', title: 'Client-Side Privacy & Speed' },
    { time: '26:10', title: 'SEO & Growth Takeaways' }
  ];

  const outBox = document.createElement('textarea');
  outBox.readOnly = true;
  outBox.rows = 12;
  outBox.style.cssText = 'width:100%;font-family:monospace;font-size:12px;padding:12px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:#0f172a;color:#e2e8f0;';

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy Show Notes';
  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.className = 'btn';
  dlBtn.textContent = 'Download .MD';
  btnRow.append(copyBtn, dlBtn);

  const renderChapters = () => {
    chapList.textContent = '';
    chapters.forEach((c, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:grid;grid-template-columns:100px 1fr auto;gap:8px;align-items:center;';
      const tInp = document.createElement('input');
      tInp.value = c.time;
      tInp.placeholder = '00:00';
      tInp.style.cssText = 'padding:8px;border-radius:6px;border:1px solid var(--border,#cbd5e1);font-family:monospace;font-size:13px;';
      tInp.oninput = () => { c.time = tInp.value.trim(); update(); };

      const nInp = document.createElement('input');
      nInp.value = c.title;
      nInp.placeholder = 'Chapter title';
      nInp.style.cssText = 'padding:8px;border-radius:6px;border:1px solid var(--border,#cbd5e1);font-size:13px;';
      nInp.oninput = () => { c.title = nInp.value; update(); };

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn';
      delBtn.textContent = '×';
      delBtn.onclick = () => { chapters.splice(idx, 1); renderChapters(); update(); };

      row.append(tInp, nInp, delBtn);
      chapList.appendChild(row);
    });
  };

  const update = () => {
    const takeaways = takeF.el.value.split('\n').map(s => s.trim()).filter(Boolean).map(s => `- ${s}`).join('\n');
    const chapLines = chapters.filter(c => c.time && c.title).map(c => `${c.time} ${c.title}`).join('\n');

    outBox.value = `# ${titleF.el.value.trim()}
**Guest:** ${guestF.el.value.trim()}

## Episode Summary
${summaryF.el.value.trim()}

## Key Takeaways
${takeaways}

## Chapters
${chapLines}`;
  };

  addChapBtn.onclick = () => {
    chapters.push({ time: '30:00', title: 'New Chapter' });
    renderChapters();
    update();
  };

  for (const f of [titleF, guestF, summaryF, takeF]) f.el.oninput = update;

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(outBox.value);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Show Notes'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  dlBtn.onclick = () => {
    const blob = new Blob([outBox.value], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'podcast-show-notes.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  root.append(grid, chapHdr, chapList, outBox, btnRow);
  container.appendChild(root);

  renderChapters();
  update();
}
