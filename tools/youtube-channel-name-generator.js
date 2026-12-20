const PREFIXES = {
  tech: ['Byte', 'Logic', 'Next', 'Pixel', 'Core', 'Nova', 'Cloud', 'Code', 'Signal', 'Stack'],
  gaming: ['Shadow', 'Apex', 'Critical', 'Hyper', 'Neon', 'Rogue', 'Pixel', 'Clutch', 'Turbo', 'Zero'],
  finance: ['Smart', 'Wealth', 'Steady', 'Clear', 'Prime', 'Daily', 'Compounded', 'Bright', 'True', 'Bold'],
  cooking: ['Flavor', 'Spice', 'Golden', 'Cozy', 'Fresh', 'Table', 'Savory', 'Rustic', 'Sweet', 'Crisp'],
  spiritual: ['Divine', 'Sacred', 'Inner', 'Serene', 'Bhakti', 'Peace', 'Soul', 'Eternal', 'Lotus', 'Grace'],
  vlog: ['Daily', 'Simply', 'Beyond', 'Wander', 'Vibe', 'Sunny', 'Real', 'Urban', 'Modern', 'Open']
};

const SUFFIXES = {
  tech: ['Lab', 'Studio', 'Decoded', 'HQ', 'Daily', 'Simplified', 'Hub', 'Bytes', 'Pulse', 'Forge'],
  gaming: ['Arena', 'Plays', 'GG', 'Zone', 'Nation', 'Ops', 'Quest', 'Stream', 'Squad', 'TV'],
  finance: ['Blueprint', 'Ledger', 'Mind', 'Path', 'Edge', 'Brief', 'Guide', 'Works', 'Compass', 'Lab'],
  cooking: ['Kitchen', 'Bites', 'Bowl', 'Table', 'Pantry', 'Craft', 'Plates', 'Spoon', 'Delights', 'Room'],
  spiritual: ['Vibes', 'Wisdom', 'Path', 'Light', 'Sanctuary', 'Echo', 'Thoughts', 'Flow', 'Darshan', 'Aura'],
  vlog: ['Diaries', 'Life', 'Lens', 'Moments', 'Journey', 'Tales', 'World', 'Notes', 'Chronicles', 'Unfiltered']
};

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

function toHandle(name) {
  return '@' + name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30);
}

export function mount(container) {
  const wrap = el('div', 'max-width:880px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;');

  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const nicheSel = el('select', inputCss);
  [
    ['tech', 'Tech & AI'],
    ['gaming', 'Gaming & Esports'],
    ['finance', 'Finance & Investing'],
    ['cooking', 'Cooking & Recipes'],
    ['spiritual', 'Spiritual & Devotional'],
    ['vlog', 'Lifestyle & Vlogs']
  ].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v;
    nicheSel.appendChild(o);
  });

  const kwIn = el('input', inputCss); kwIn.type = 'text'; kwIn.placeholder = 'Optional keyword (e.g. Maya)';
  const countSel = el('select', inputCss);
  ['8', '12', '16', '24'].forEach((n) => {
    const o = el('option', '', `${n} ideas`); o.value = n; if (n === '12') o.selected = true;
    countSel.appendChild(o);
  });

  grid.append(field('Channel Niche', nicheSel), field('Core Keyword (Optional)', kwIn), field('Ideas Count', countSel));

  const btnRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const genBtn = el('button', 'padding:10px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Generate Channel Names');
  genBtn.type = 'button';
  const copyAllBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Copy All');
  copyAllBtn.type = 'button';
  btnRow.append(genBtn, copyAllBtn);

  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'YouTube Channel Name & @Handle Generator'), grid, btnRow);

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const outGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;');
  outCard.append(el('div', 'font-size:0.95rem;font-weight:700;', 'Brandable Name Ideas'), outGrid);

  wrap.append(inCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side name brainstormer. Verify final handle availability directly on YouTube.'));
  container.replaceChildren(wrap);

  let lastIdeas = [];

  function generate() {
    const niche = nicheSel.value;
    const pre = PREFIXES[niche] || PREFIXES.tech;
    const suf = SUFFIXES[niche] || SUFFIXES.tech;
    const kw = (kwIn.value || '').trim().replace(/\s+/g, ' ');
    const count = Number(countSel.value) || 12;

    const seen = new Set();
    const list = [];
    for (let attempt = 0; attempt < 200 && list.length < count; attempt++) {
      const p = pre[Math.floor(Math.random() * pre.length)];
      const s = suf[Math.floor(Math.random() * suf.length)];
      let name = '';
      if (kw) {
        const cap = kw.charAt(0).toUpperCase() + kw.slice(1);
        name = attempt % 2 === 0 ? `${cap} ${s}` : `${p} ${cap}`;
      } else {
        name = `${p} ${s}`;
      }
      if (!seen.has(name)) {
        seen.add(name);
        list.push({ name, handle: toHandle(name) });
      }
    }

    lastIdeas = list;
    outGrid.replaceChildren();
    list.forEach((item) => {
      const card = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));display:flex;justify-content:space-between;align-items:center;gap:8px;');
      const left = el('div', 'display:grid;gap:2px;min-width:0;');
      left.append(
        el('div', 'font-weight:700;font-size:0.95rem;', item.name),
        el('div', 'font-family:monospace;font-size:0.78rem;color:var(--text-muted,#9aa4b2);', item.handle)
      );
      const cp = el('button', 'padding:5px 10px;border-radius:7px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-size:0.75rem;cursor:pointer;flex-shrink:0;', 'Copy');
      cp.type = 'button';
      cp.addEventListener('click', () => {
        navigator.clipboard.writeText(`${item.name} (${item.handle})`).then(() => {
          cp.textContent = '✓';
          setTimeout(() => { cp.textContent = 'Copy'; }, 900);
        }).catch(() => {});
      });
      card.append(left, cp);
      outGrid.appendChild(card);
    });
  }

  genBtn.addEventListener('click', generate);
  nicheSel.addEventListener('change', generate);
  countSel.addEventListener('change', generate);
  copyAllBtn.addEventListener('click', () => {
    const txt = lastIdeas.map((i) => `${i.name} (${i.handle})`).join('\n');
    navigator.clipboard.writeText(txt).then(() => {
      copyAllBtn.textContent = 'Copied!';
      setTimeout(() => { copyAllBtn.textContent = 'Copy All'; }, 1200);
    }).catch(() => {});
  });

  generate();
}
