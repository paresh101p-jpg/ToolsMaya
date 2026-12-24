/*
 * AI Logo Prompt Generator — 100% client-side.
 *
 * Enter brand name, pick industry and style, and get detailed AI image
 * prompts for logo design (Midjourney, DALL-E, Stable Diffusion).
 * Nothing is uploaded — local templates only, no API key required.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
const btnStyle =
  'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.9rem;cursor:pointer;box-sizing:border-box;min-width:0;';
const btnPrimaryStyle =
  'width:100%;padding:10px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.9rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

const INDUSTRIES = [
  { key: 'tech', label: 'Technology' },
  { key: 'food', label: 'Food & Beverage' },
  { key: 'fashion', label: 'Fashion' },
  { key: 'fitness', label: 'Fitness & Wellness' },
  { key: 'finance', label: 'Finance' },
  { key: 'creative', label: 'Creative & Arts' }
];

const STYLES = [
  { key: 'minimalist', label: 'Minimalist' },
  { key: 'modern', label: 'Modern' },
  { key: 'vintage', label: 'Vintage' },
  { key: 'playful', label: 'Playful' },
  { key: 'luxury', label: 'Luxury' }
];

const COLOR_PALETTES = {
  minimalist: '#FFFFFF #F5F5F5 #999999 #333333 #000000',
  modern: '#000000 #FFFFFF #3B82F6 #EF4444 #10B981',
  vintage: '#8B4513 #D2B48C #A0522D #DEB887 #F4A460',
  playful: '#FF6B6B #4ECDC4 #45B7D1 #FFA07A #98D8C8',
  luxury: '#000000 #FFFFFF #D4AF37 #800000 #4A0E4E'
};

function promptFor(brand, industry, style) {
  const b = (brand || '').trim();
  if (!b) return '';
  const industryLabels = {
    tech: 'technology',
    food: 'food and beverage',
    fashion: 'fashion and apparel',
    fitness: 'fitness and wellness',
    finance: 'finance and banking',
    creative: 'creative and arts'
  };
  const ind = industryLabels[industry] || industry;
  const palette = COLOR_PALETTES[style] || '#000000 #FFFFFF';

  return `Professional logo design for ${b}, a ${ind} brand, ${style} style, vector graphics, clean lines, minimalist aesthetic, balanced composition, ${palette}, white background, flat design, scalable, high quality, 4k, logo design, brand identity, symbol mark, wordmark, centered, professional, crisp edges, suitable for print and digital —no shading, no gradient, no complex details—`;
}

export function mount(container) {
  container.innerHTML = ''; // static shell only; no user data in HTML

  const wrap = el('div'); wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;'; container.appendChild(wrap);

  // --- Controls ---
  const ctrl = el('section'); ctrl.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const h3 = el('h3'); h3.textContent = 'AI Logo Prompt Generator'; h3.style.cssText = 'margin:0 0 8px;font-size:1.05rem;';
  const desc = el('p'); desc.textContent = 'Enter your brand name, pick industry and style, and get detailed AI image prompts for logo design. Everything stays in your browser.'; desc.style.cssText = 'font-size:0.85rem;color:var(--muted);margin:0 0 14px;';
  ctrl.appendChild(h3); ctrl.appendChild(desc);

  const field = (label, placeholder, type) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = label; lab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
    const inEl = el('input'); inEl.type = type || 'text'; inEl.placeholder = placeholder; inEl.style.cssText = inputStyle;
    box.appendChild(lab); box.appendChild(inEl);
    return { box, in: inEl };
  };

  const brand = field('Brand name', 'e.g. Nova Studio');
  ctrl.appendChild(brand.box);

  // industry selector
  const indLab = el('label'); indLab.textContent = 'Industry'; indLab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
  const indRow = el('div'); indRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';
  let activeIndustry = 'tech';
  const indBtns = [];
  INDUSTRIES.forEach(v => {
    const b = el('button'); b.type = 'button'; b.textContent = v.label; b.dataset.ind = v.key;
    b.style.cssText = 'padding:6px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.8rem;cursor:pointer;white-space:nowrap;';
    b.addEventListener('click', () => {
      activeIndustry = v.key;
      indBtns.forEach(btn => {
        const isActive = btn.dataset.ind === v.key;
        btn.style.borderColor = isActive ? 'var(--primary,#6366f1)' : 'var(--border-outer)';
        btn.style.background = isActive ? 'var(--primary,#6366f1)' : 'var(--bg)';
        btn.style.color = isActive ? '#fff' : 'var(--text)';
      });
      render();
    });
    indRow.appendChild(b); indBtns.push(b);
  });
  indBtns[0].style.borderColor = 'var(--primary,#6366f1)'; indBtns[0].style.background = 'var(--primary,#6366f1)'; indBtns[0].style.color = '#fff';
  ctrl.appendChild(indLab); ctrl.appendChild(indRow);

  // style selector
  const styleLab = el('label'); styleLab.textContent = 'Style'; styleLab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-top:12px;margin-bottom:6px;';
  const styleRow = el('div'); styleRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';
  let activeStyle = 'minimalist';
  const styleBtns = [];
  STYLES.forEach(v => {
    const b = el('button'); b.type = 'button'; b.textContent = v.label; b.dataset.style = v.key;
    b.style.cssText = 'padding:6px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.8rem;cursor:pointer;white-space:nowrap;';
    b.addEventListener('click', () => {
      activeStyle = v.key;
      styleBtns.forEach(btn => {
        const isActive = btn.dataset.style === v.key;
        btn.style.borderColor = isActive ? 'var(--primary,#6366f1)' : 'var(--border-outer)';
        btn.style.background = isActive ? 'var(--primary,#6366f1)' : 'var(--bg)';
        btn.style.color = isActive ? '#fff' : 'var(--text)';
      });
      render();
    });
    styleRow.appendChild(b); styleBtns.push(b);
  });
  styleBtns[0].style.borderColor = 'var(--primary,#6366f1)'; styleBtns[0].style.background = 'var(--primary,#6366f1)'; styleBtns[0].style.color = '#fff';
  ctrl.appendChild(styleLab); ctrl.appendChild(styleRow);
  wrap.appendChild(ctrl);

  // --- Progress bar ---
  const progSec = el('section'); progSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 16px;min-width:0;';
  const ph3 = el('h3'); ph3.textContent = 'Readiness'; ph3.style.cssText = 'margin:0 0 8px;font-size:1rem;';
  const progTrack = el('div'); progTrack.style.cssText = 'width:100%;height:10px;background:var(--border-outer);border-radius:6px;overflow:hidden;';
  const progBar = el('div'); progBar.id = 'alp-progress-bar'; progBar.style.cssText = 'height:100%;width:0%;background:var(--primary,#6366f1);border-radius:6px;transition:width 0.4s ease;';
  const progTxt = el('div'); progTxt.id = 'alp-progress-text'; progTxt.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:6px;text-align:right;';
  progTrack.appendChild(progBar); progSec.appendChild(ph3); progSec.appendChild(progTrack); progSec.appendChild(progTxt); wrap.appendChild(progSec);

  // --- Result ---
  const res = el('section'); res.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const rh3 = el('h3'); rh3.textContent = 'Your logo prompts'; rh3.style.cssText = 'margin:0 0 10px;font-size:1rem;';
  const out = el('div'); out.id = 'alp-output'; out.className = 'alp-output'; out.style.cssText = 'display:grid;gap:8px;min-width:0;';
  const descBox = el('div'); descBox.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:14px;min-width:0;background:var(--bg);';
  const descText = el('div'); descText.id = 'alp-desc'; descText.style.cssText = 'font-size:0.9rem;color:var(--text);white-space:pre-wrap;line-height:1.6;';
  descBox.appendChild(descText);
  const count = el('div'); count.id = 'alp-count'; count.style.cssText = 'font-size:0.78rem;color:var(--muted);text-align:right;margin-top:6px;';
  res.appendChild(rh3); res.appendChild(descBox); res.appendChild(count); res.appendChild(out);
  wrap.appendChild(res);

  // palette hint
  const palBox = el('div'); palBox.id = 'alp-palette'; palBox.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:8px;';
  res.appendChild(palBox);

  // --- Actions ---
  const act = el('div'); act.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;';
  const copyBtn = el('button'); copyBtn.type = 'button'; copyBtn.textContent = '📋 Copy prompt'; copyBtn.style.cssText = btnPrimaryStyle;
  copyBtn.addEventListener('click', async () => {
    const text = descText.textContent;
    try { await navigator.clipboard.writeText(text); copyBtn.textContent = '✅ Copied!'; setTimeout(() => { copyBtn.textContent = '📋 Copy prompt'; }, 1800); } catch (e) { copyBtn.textContent = 'Copy failed.'; setTimeout(() => { copyBtn.textContent = '📋 Copy prompt'; }, 1800); }
  });
  act.appendChild(copyBtn);
  const linkBtn = el('button'); linkBtn.type = 'button'; linkBtn.textContent = '🔗 Copy result link'; linkBtn.style.cssText = btnStyle;
  linkBtn.addEventListener('click', async () => {
    const url = 'https://toolsmaya.com/?tool=ai-logo-prompt-generator';
    try { await navigator.clipboard.writeText(url); linkBtn.textContent = '✅ Link copied!'; setTimeout(() => { linkBtn.textContent = '🔗 Copy result link'; }, 1800); } catch (e) { linkBtn.textContent = 'Copy failed.'; setTimeout(() => { linkBtn.textContent = '🔗 Copy result link'; }, 1800); }
  });
  act.appendChild(linkBtn); wrap.appendChild(act);

  let renderScheduled = false;
  function scheduleRender() { if (renderScheduled) return; renderScheduled = true; requestAnimationFrame(() => { renderScheduled = false; render(); }); }

  function render() {
    const b = (brand.in.value || '').trim();
    const ready = b !== '';
    const pct = ready ? 100 : 0;
    setProgress(pct, ready ? 'Prompt ready' : 'Enter your brand name — ' + pct + '%');

    out.innerHTML = '';
    if (!ready) {
      const hint = el('div'); hint.textContent = 'Enter your brand name to generate logo prompts.'; hint.style.cssText = 'color:var(--muted);font-size:0.88rem;padding:8px 0;'; out.appendChild(hint); palBox.textContent = ''; return;
    }

    const text = promptFor(b, activeIndustry, activeStyle);
    descText.textContent = text;
    const words = text.split(' ').length;
    count.textContent = words + ' words · ' + text.length + ' chars';

    palBox.textContent = 'Suggested colors: ' + COLOR_PALETTES[activeStyle];
  }

  function setProgress(pct, text) {
    pct = Math.max(0, Math.min(100, pct));
    progBar.style.width = pct + '%';
    progBar.style.background = pct === 100 ? 'var(--success,#22c55e)' : 'var(--primary,#6366f1)';
    progTxt.textContent = text;
  }

  brand.in.addEventListener('input', scheduleRender);

  // Seed defaults
  brand.in.value = 'Nova Studio';
  render();
}
