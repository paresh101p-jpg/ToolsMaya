import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const CATALOG_PATH = path.join(ROOT, 'data', 'prompts_catalog.json');
const PROMPTS_DATA_DIR = path.join(ROOT, 'data', 'prompts');
const PROMPTS_OUT_DIR = path.join(ROOT, 'prompts');
const HUB_OUT_PATH = path.join(ROOT, 'blog', 'images-prompt.html');

if (!fs.existsSync(PROMPTS_DATA_DIR)) fs.mkdirSync(PROMPTS_DATA_DIR, { recursive: true });
if (!fs.existsSync(PROMPTS_OUT_DIR)) fs.mkdirSync(PROMPTS_OUT_DIR, { recursive: true });

const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHubPage() {
  const groups = ['All', ...new Set(catalog.map(c => c.group))];
  const liveCount = catalog.filter(c => c.totalCount > 0).length;
  const totalPrompts = catalog.reduce((sum, c) => sum + (c.totalCount || 0), 0);

  const cardsHtml = catalog.map((c, idx) => {
    const pct = Math.min(100, Math.round(((c.totalCount || 0) / (c.target || 200)) * 100));
    const isLive = (c.totalCount || 0) > 0;
    const badgeClass = isLive ? 'badge-live' : 'badge-soon';
    const badgeText = isLive ? `${c.totalCount}/${c.target} Live` : `0/${c.target} Upcoming`;
    return `
      <a href="/prompts/${esc(c.slug)}.html" class="cat-card" data-group="${esc(c.group)}" data-title="${esc(c.title.toLowerCase())} ${esc(c.region.toLowerCase())}">
        <div class="cat-top">
          <span class="cat-num">#${idx + 1}</span>
          <span class="cat-badge ${badgeClass}">${badgeText}</span>
        </div>
        <h3 class="cat-title">${esc(c.title)}</h3>
        <div class="cat-meta">
          <span>${esc(c.group)}</span>
          <span>•</span>
          <span>${esc(c.region)}</span>
        </div>
        <div class="cat-bar"><div class="cat-fill" style="width:${pct}%"></div></div>
      </a>`;
  }).join('\n');

  const filterBtns = groups.map((g, i) =>
    `<button class="filter-btn${i === 0 ? ' active' : ''}" data-filter="${esc(g)}">${esc(g)}</button>`
  ).join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Images Prompt — Top 100+ Global AI Photo Prompt Categories | Tools Maya</title>
  <meta name="description" content="Explore 100+ global AI image prompt categories for Men & Women. Copy face-preserving prompts for New Year, Christmas, Diwali, LinkedIn, Travel, Anime & more." />
  <link rel="canonical" href="https://toolsmaya.com/blog/images-prompt.html" />
  <style>
    :root { --bg:#0b0f19; --card:#131a2a; --border:#1f2a44; --text:#f1f5f9; --muted:#94a3b8; --accent:#6366f1; --accent2:#22d3ee; --green:#10b981; }
    * { box-sizing:border-box; margin:0; padding:0; }
    body { font-family: system-ui, -apple-system, sans-serif; background:var(--bg); color:var(--text); line-height:1.6; }
    a { color:inherit; text-decoration:none; }
    .nav { display:flex; justify-content:space-between; align-items:center; padding:16px 24px; border-bottom:1px solid var(--border); background:rgba(11,15,25,0.9); position:sticky; top:0; z-index:50; backdrop-filter:blur(10px); }
    .brand { font-weight:800; font-size:1.2rem; background:linear-gradient(90deg,var(--accent),var(--accent2)); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
    .nav-links { display:flex; gap:18px; font-size:0.95rem; color:var(--muted); }
    .nav-links a:hover { color:var(--text); }
    .hero { max-width:1200px; margin:0 auto; padding:48px 20px 28px; text-align:center; }
    .hero h1 { font-size:clamp(1.8rem,4vw,3rem); font-weight:800; margin-bottom:12px; }
    .hero p { color:var(--muted); max-width:720px; margin:0 auto 24px; }
    .stats { display:flex; justify-content:center; gap:16px; flex-wrap:wrap; margin-bottom:28px; }
    .stat-box { background:var(--card); border:1px solid var(--border); padding:10px 18px; border-radius:12px; font-size:0.9rem; }
    .stat-box strong { color:var(--accent2); font-size:1.1rem; }
    .controls { max-width:1200px; margin:0 auto 24px; padding:0 20px; }
    .search-input { width:100%; padding:14px 18px; border-radius:12px; border:1px solid var(--border); background:var(--card); color:var(--text); font-size:1rem; margin-bottom:16px; outline:none; }
    .search-input:focus { border-color:var(--accent); }
    .filters { display:flex; gap:8px; flex-wrap:wrap; }
    .filter-btn { background:var(--card); border:1px solid var(--border); color:var(--muted); padding:8px 14px; border-radius:999px; cursor:pointer; font-size:0.85rem; transition:0.2s; }
    .filter-btn.active, .filter-btn:hover { background:var(--accent); color:#fff; border-color:var(--accent); }
    .grid { max-width:1200px; margin:0 auto 60px; padding:0 20px; display:grid; grid-template-columns:repeat(auto-fill,minmax(270px,1fr)); gap:16px; }
    .cat-card { background:var(--card); border:1px solid var(--border); border-radius:16px; padding:18px; display:flex; flex-direction:column; gap:10px; transition:transform 0.2s, border-color 0.2s; }
    .cat-card:hover { transform:translateY(-3px); border-color:var(--accent); }
    .cat-top { display:flex; justify-content:space-between; align-items:center; }
    .cat-num { font-size:0.8rem; color:var(--muted); font-weight:700; }
    .cat-badge { font-size:0.75rem; padding:3px 10px; border-radius:999px; font-weight:600; }
    .badge-live { background:rgba(16,185,129,0.15); color:var(--green); border:1px solid rgba(16,185,129,0.3); }
    .badge-soon { background:rgba(148,163,184,0.1); color:var(--muted); border:1px solid var(--border); }
    .cat-title { font-size:1.05rem; font-weight:700; }
    .cat-meta { font-size:0.82rem; color:var(--muted); display:flex; gap:6px; flex-wrap:wrap; }
    .cat-bar { height:6px; background:#1e293b; border-radius:999px; overflow:hidden; margin-top:auto; }
    .cat-fill { height:100%; background:linear-gradient(90deg,var(--accent),var(--accent2)); }
    .guide { max-width:900px; margin:0 auto 60px; padding:24px; background:var(--card); border:1px solid var(--border); border-radius:16px; }
    .guide h2 { margin-bottom:10px; font-size:1.3rem; }
    .guide ol { padding-left:20px; color:var(--muted); }
    .guide li { margin-bottom:6px; }
    footer { text-align:center; padding:24px; border-top:1px solid var(--border); color:var(--muted); font-size:0.85rem; }
  </style>
</head>
<body>
  <nav class="nav">
    <a href="/" class="brand">Tools Maya</a>
    <div class="nav-links">
      <a href="/">Tools</a>
      <a href="/blog/">Blog</a>
      <a href="/blog/images-prompt.html" style="color:#fff;font-weight:600;">Images Prompt</a>
    </div>
  </nav>

  <section class="hero">
    <h1>World's Top ${catalog.length}+ AI Image Prompt Categories</h1>
    <p>Browse curated, face-preserving AI photo prompts for Men &amp; Women across global festivals, travel landmarks, fashion, and studio portraits. Upload your photo to ChatGPT, Gemini, Midjourney, or Flux and paste any prompt in 1 click.</p>
    <div class="stats">
      <div class="stat-box"><strong>${catalog.length}</strong> Categories</div>
      <div class="stat-box"><strong>${liveCount}</strong> Live Categories</div>
      <div class="stat-box"><strong>${totalPrompts}</strong> Total Prompts</div>
    </div>
  </section>

  <section class="controls">
    <input type="text" id="searchInput" class="search-input" placeholder="Search 100+ categories (e.g. New Year, Christmas, Diwali, LinkedIn, Anime, Paris)..." />
    <div class="filters">${filterBtns}</div>
  </section>

  <section class="grid" id="catGrid">
    ${cardsHtml}
  </section>

  <section class="guide">
    <h2>How to Use These AI Image Prompts With Your Own Photo</h2>
    <ol>
      <li>Open any category above and pick a style you love (Men or Women).</li>
      <li>Click <strong>Copy Prompt</strong> (1-click copy).</li>
      <li>Open <strong>ChatGPT, Google Gemini, Midjourney, or Flux</strong>, upload your clear selfie/portrait, and paste the prompt.</li>
      <li>Every prompt includes face-preservation instructions so the AI keeps your exact face and identity.</li>
    </ol>
  </section>

  <footer>© 2026 Tools Maya • Free AI Image Prompts &amp; Online Utilities</footer>

  <script>
    const searchInput = document.getElementById('searchInput');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.cat-card');
    let activeGroup = 'All';

    function applyFilter() {
      const q = searchInput.value.trim().toLowerCase();
      cards.forEach(card => {
        const g = card.getAttribute('data-group');
        const t = card.getAttribute('data-title');
        const matchGroup = activeGroup === 'All' || g === activeGroup;
        const matchQuery = !q || t.includes(q);
        card.style.display = (matchGroup && matchQuery) ? 'flex' : 'none';
      });
    }

    searchInput.addEventListener('input', applyFilter);
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeGroup = btn.getAttribute('data-filter');
        applyFilter();
      });
    });
  </script>
</body>
</html>`;

  fs.writeFileSync(HUB_OUT_PATH, html, 'utf8');
  console.log('Built hub:', HUB_OUT_PATH);
}

function buildCategoryPage(cat) {
  const dataFile = path.join(PROMPTS_DATA_DIR, `${cat.slug}.json`);
  let items = [];
  if (fs.existsSync(dataFile)) {
    items = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  }

  const cardsHtml = items.length > 0 ? items.map((item, i) => `
    <article class="prompt-card" data-gender="${esc(item.gender || 'all')}">
      <div class="img-wrap">
        <img src="${esc(item.imageUrl)}" alt="${esc(cat.title)} AI Prompt #${i + 1}" loading="lazy" />
        <span class="gender-tag">${esc((item.gender || 'All').toUpperCase())}</span>
      </div>
      <div class="card-body">
        <p class="prompt-text" id="p-${i}">${esc(item.prompt)}</p>
        <button class="copy-btn" data-target="p-${i}">Copy Prompt</button>
      </div>
    </article>`).join('\n') : `
    <div class="empty-state">
      <h2>Prompts Coming Soon for ${esc(cat.title)}</h2>
      <p>This category is queued in our MayaPrompt pipeline (Target: ${cat.target} unique Men &amp; Women prompts). Check back soon or explore live categories!</p>
      <a href="/blog/images-prompt.html" class="back-btn">Browse All 100+ Categories</a>
    </div>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(cat.title)} AI Photo Prompts (Men &amp; Women) | Tools Maya</title>
  <meta name="description" content="Copy ${items.length || cat.target} unique ${esc(cat.title)} AI photo prompts for Men and Women. Works with ChatGPT, Gemini, Midjourney &amp; Flux using your own photo." />
  <link rel="canonical" href="https://toolsmaya.com/prompts/${esc(cat.slug)}.html" />
  <style>
    :root { --bg:#0b0f19; --card:#131a2a; --border:#1f2a44; --text:#f1f5f9; --muted:#94a3b8; --accent:#6366f1; --accent2:#22d3ee; }
    * { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); line-height:1.5; }
    a { color:inherit; text-decoration:none; }
    .nav { display:flex; justify-content:space-between; align-items:center; padding:16px 24px; border-bottom:1px solid var(--border); background:rgba(11,15,25,0.9); position:sticky; top:0; z-index:50; backdrop-filter:blur(10px); }
    .brand { font-weight:800; font-size:1.2rem; background:linear-gradient(90deg,var(--accent),var(--accent2)); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
    .hero { max-width:1100px; margin:0 auto; padding:36px 20px 20px; }
    .breadcrumb { font-size:0.85rem; color:var(--muted); margin-bottom:10px; }
    .hero h1 { font-size:clamp(1.6rem,3.5vw,2.5rem); font-weight:800; margin-bottom:8px; }
    .hero p { color:var(--muted); margin-bottom:18px; }
    .tabs { display:flex; gap:10px; flex-wrap:wrap; margin-bottom:24px; }
    .tab-btn { background:var(--card); border:1px solid var(--border); color:var(--muted); padding:8px 16px; border-radius:999px; cursor:pointer; font-size:0.9rem; }
    .tab-btn.active { background:var(--accent); color:#fff; border-color:var(--accent); }
    .grid { max-width:1200px; margin:0 auto 60px; padding:0 20px; display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:20px; }
    .prompt-card { background:var(--card); border:1px solid var(--border); border-radius:16px; overflow:hidden; display:flex; flex-direction:column; }
    .img-wrap { position:relative; aspect-ratio:1/1; background:#0f172a; }
    .img-wrap img { width:100%; height:100%; object-fit:cover; display:block; }
    .gender-tag { position:absolute; top:10px; right:10px; background:rgba(11,15,25,0.8); color:#fff; font-size:0.72rem; font-weight:700; padding:4px 10px; border-radius:999px; border:1px solid var(--border); }
    .card-body { padding:16px; display:flex; flex-direction:column; gap:12px; flex:1; }
    .prompt-text { font-size:0.88rem; color:var(--muted); display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; overflow:hidden; }
    .copy-btn { margin-top:auto; width:100%; padding:10px; border-radius:10px; border:none; background:var(--accent); color:#fff; font-weight:600; cursor:pointer; transition:0.2s; }
    .copy-btn:hover { opacity:0.9; }
    .empty-state { grid-column:1/-1; text-align:center; padding:60px 20px; background:var(--card); border:1px solid var(--border); border-radius:16px; }
    .empty-state p { color:var(--muted); max-width:560px; margin:10px auto 20px; }
    .back-btn { display:inline-block; padding:10px 20px; background:var(--accent); color:#fff; border-radius:10px; font-weight:600; }
    footer { text-align:center; padding:24px; border-top:1px solid var(--border); color:var(--muted); font-size:0.85rem; }
  </style>
</head>
<body>
  <nav class="nav">
    <a href="/" class="brand">Tools Maya</a>
    <a href="/blog/images-prompt.html" style="color:var(--muted);font-size:0.95rem;">← All 100+ Categories</a>
  </nav>

  <section class="hero">
    <div class="breadcrumb"><a href="/blog/images-prompt.html">Images Prompt</a> / ${esc(cat.group)} / ${esc(cat.title)}</div>
    <h1>${esc(cat.title)} — AI Photo Prompts</h1>
    <p>Upload your photo to ChatGPT, Gemini, Midjourney, or Flux and paste any prompt below. (${items.length}/${cat.target} prompts live)</p>
    <div class="tabs">
      <button class="tab-btn active" data-gender="all">All</button>
      <button class="tab-btn" data-gender="men">Men</button>
      <button class="tab-btn" data-gender="women">Women</button>
    </div>
  </section>

  <section class="grid" id="promptGrid">
    ${cardsHtml}
  </section>

  <footer>© 2026 Tools Maya • <a href="/blog/images-prompt.html">Images Prompt Hub</a></footer>

  <script>
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const g = btn.getAttribute('data-gender');
        document.querySelectorAll('.prompt-card').forEach(card => {
          const cg = card.getAttribute('data-gender');
          card.style.display = (g === 'all' || cg === g) ? 'flex' : 'none';
        });
      });
    });

    document.querySelectorAll('.copy-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const el = document.getElementById(btn.getAttribute('data-target'));
        if (!el) return;
        await navigator.clipboard.writeText(el.textContent);
        const orig = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => btn.textContent = orig, 1500);
      });
    });
  </script>
</body>
</html>`;

  fs.writeFileSync(path.join(PROMPTS_OUT_DIR, `${cat.slug}.html`), html, 'utf8');
}

const args = process.argv.slice(2);
const slugArg = args.find(a => a.startsWith('--slug='));

buildHubPage();

if (slugArg) {
  const targetSlug = slugArg.split('=')[1];
  const cat = catalog.find(c => c.slug === targetSlug);
  if (cat) {
    buildCategoryPage(cat);
    console.log('Built category:', targetSlug);
  } else {
    console.error('Slug not found:', targetSlug);
  }
} else {
  catalog.forEach(buildCategoryPage);
  console.log(`Built all ${catalog.length} category pages.`);
}
