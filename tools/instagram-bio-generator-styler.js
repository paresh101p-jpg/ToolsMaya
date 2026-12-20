const BIO_TEMPLATES = {
  creator: [
    'Creating daily {niche} magic ✨\nHelping you grow smarter every day\n👇 Free resources below',
    '{name} | {niche} Creator 🎥\nSimple tips • Real results • Zero fluff\n📩 Collabs: {email}',
    'Turning {niche} ideas into reality 🚀\nNew Reels every week\n🔗 Check the link below'
  ],
  business: [
    'Official {name} ✨\nPremium {niche} built for everyday life\n🛒 Shop the latest drop below',
    'Trusted {niche} experts 💼\nHelping 10K+ customers save time & money\n👇 Book / Order here',
    '{name} — Modern {niche}\nFast shipping • Quality guaranteed\n📩 DM us for support'
  ],
  personal: [
    '{name} 🌿\nCoffee • Travel • {niche}\nDocumenting the little moments',
    'Dreaming big, staying grounded ✨\nLover of {niche} & late-night ideas\n📍 Living in the moment',
    'Just here for good vibes & {niche} 😊\nSharing life one frame at a time'
  ],
  spiritual: [
    '{name} 🙏\nDaily {niche} wisdom & peaceful thoughts\n✨ Spread kindness wherever you go',
    'Finding calm in a busy world 🪷\n{niche} • Gratitude • Devotion\n👇 Read daily notes below'
  ]
};

function mapChars(str, upperStart, lowerStart) {
  return Array.from(str).map((ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCodePoint(upperStart + (code - 65));
    if (code >= 97 && code <= 122) return String.fromCodePoint(lowerStart + (code - 97));
    return ch;
  }).join('');
}

const FONT_STYLES = [
  ['Normal', (s) => s],
  ['Bold Serif', (s) => mapChars(s, 0x1D400, 0x1D41A)],
  ['Bold Sans', (s) => mapChars(s, 0x1D5D4, 0x1D5EE)],
  ['Italic Sans', (s) => mapChars(s, 0x1D608, 0x1D622)],
  ['Monospace', (s) => mapChars(s, 0x1D670, 0x1D68A)]
];

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(container) {
  const wrap = el('div', 'max-width:880px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;');

  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const catSel = el('select', inputCss);
  [['creator', 'Creator / Influencer'], ['business', 'Brand / Business'], ['personal', 'Personal / Aesthetic'], ['spiritual', 'Spiritual / Quotes']].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v; catSel.appendChild(o);
  });
  const nameIn = el('input', inputCss); nameIn.type = 'text'; nameIn.value = 'Maya';
  const nicheIn = el('input', inputCss); nicheIn.type = 'text'; nicheIn.value = 'Tech & Design';
  const emailIn = el('input', inputCss); emailIn.type = 'text'; emailIn.value = 'hello@example.com';

  grid.append(field('Profile Type', catSel), field('Name / Brand', nameIn), field('Niche / Topic', nicheIn), field('Contact Email', emailIn));
  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Instagram Bio Generator & Font Styler'), grid);

  // Templates output
  const tplCard = el('div', cardCss + 'display:grid;gap:10px;');
  const tplList = el('div', 'display:grid;gap:10px;');
  tplCard.append(el('div', 'font-size:0.95rem;font-weight:700;', 'Ready-to-Use Bios (150-char friendly)'), tplList);

  // Font styler
  const fontCard = el('div', cardCss + 'display:grid;gap:10px;');
  const fontIn = el('input', inputCss); fontIn.type = 'text'; fontIn.value = 'Digital Creator & Dreamer';
  const fontList = el('div', 'display:grid;gap:8px;');
  fontCard.append(el('div', 'font-size:0.95rem;font-weight:700;', 'Stylish Unicode Font Styler'), fontIn, fontList);

  wrap.append(inCard, tplCard, fontCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side. Instant copy for Instagram, TikTok, and X bios.'));
  container.replaceChildren(wrap);

  function renderBios() {
    const tpls = BIO_TEMPLATES[catSel.value] || BIO_TEMPLATES.creator;
    const name = (nameIn.value || 'You').trim();
    const niche = (nicheIn.value || 'content').trim();
    const email = (emailIn.value || 'hello@example.com').trim();
    tplList.replaceChildren();

    tpls.forEach((tpl) => {
      const bio = tpl.replaceAll('{name}', name).replaceAll('{niche}', niche).replaceAll('{email}', email);
      const box = el('div', 'padding:12px 14px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));display:grid;gap:8px;');
      box.appendChild(el('div', 'white-space:pre-line;font-size:0.92rem;line-height:1.5;', bio));
      const foot = el('div', 'display:flex;justify-content:space-between;align-items:center;gap:8px;');
      const lenColor = bio.length > 150 ? '#ef4444' : 'var(--text-muted,#9aa4b2)';
      foot.appendChild(el('span', `font-size:0.76rem;color:${lenColor};`, `${bio.length}/150 chars`));
      const cp = el('button', 'padding:5px 12px;border-radius:7px;border:none;background:var(--accent,#6366f1);color:#fff;font-size:0.78rem;font-weight:700;cursor:pointer;', 'Copy Bio');
      cp.type = 'button';
      cp.addEventListener('click', () => {
        navigator.clipboard.writeText(bio).then(() => {
          cp.textContent = 'Copied!';
          setTimeout(() => { cp.textContent = 'Copy Bio'; }, 1000);
        }).catch(() => {});
      });
      foot.appendChild(cp);
      box.appendChild(foot);
      tplList.appendChild(box);
    });
  }

  function renderFonts() {
    const txt = fontIn.value || '';
    fontList.replaceChildren();
    FONT_STYLES.forEach(([label, fn]) => {
      const styled = fn(txt);
      const row = el('div', 'display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 12px;border-radius:9px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
      const left = el('div', 'display:grid;gap:2px;min-width:0;');
      left.append(el('span', 'font-size:0.72rem;color:var(--text-muted,#9aa4b2);', label), el('span', 'font-size:0.95rem;word-break:break-word;', styled));
      const cp = el('button', 'padding:5px 10px;border-radius:7px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-size:0.75rem;cursor:pointer;flex-shrink:0;', 'Copy');
      cp.type = 'button';
      cp.addEventListener('click', () => {
        navigator.clipboard.writeText(styled).then(() => {
          cp.textContent = '✓';
          setTimeout(() => { cp.textContent = 'Copy'; }, 900);
        }).catch(() => {});
      });
      row.append(left, cp);
      fontList.appendChild(row);
    });
  }

  [catSel, nameIn, nicheIn, emailIn].forEach((n) => {
    n.addEventListener('input', renderBios);
    n.addEventListener('change', renderBios);
  });
  fontIn.addEventListener('input', renderFonts);

  renderBios();
  renderFonts();
}
