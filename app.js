import { createHyperspace } from './hyperspace.js?v=desktop-actions-v1';
import { shouldUseCommunity, sendCommunity } from './assets/js/community-client.js?v=phase1-disabled-v1';
// Hosting assigns a new content-derived version to the app for each runtime change.
const RUNTIME_VERSION = new URL(import.meta.url).searchParams.get('v');
const PAGE_SIZE = 12;
const hs = createHyperspace({
  open: (t) => openTool(t),
  home: (push) => showDirectory(push),
  getCatColors: (cat) => ({ c1: getCatColor(cat), c2: getCatColor2(cat) })
});

// Hide broken preview tiles without inline event handlers, so the CSP can run
// with script-src 'self' (no 'unsafe-inline').
const hideBrokenPreview = (img) => {
  if (img && img.parentElement) img.parentElement.style.display = 'none';
};
document.addEventListener('error', (event) => {
  const img = event.target;
  if (img instanceof HTMLImageElement && img.hasAttribute('data-hide-on-error')) hideBrokenPreview(img);
}, true);
document.querySelectorAll('img[data-hide-on-error]').forEach((img) => {
  if (img.complete && img.naturalWidth === 0) hideBrokenPreview(img);
});
let catalog = { categories: [], tools: [] };
let activeCategory = 'All';
let activeSort = 'popular';
let searchQuery = '';
let currentPage = 1;
let activeToolSlug = null;
let directoryRenderQueued = false;
let bootComplete = false;
let toolHistoryDepth = 0;
let deferredPrompt = null;
const THEME_KEY = 'toolsmaya_theme';

function applyTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
  }
}
// Slug -> status entry from tool-status.json (shared Beta source of truth).
let betaInfo = new Map();

// A user report marks the tool Beta for 24h only, so a fixed tool does not
// stay Beta forever on that visitor's device.
const LOCAL_ISSUE_TTL_MS = 24 * 60 * 60 * 1000;
const readLocalIssues = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem('toolsmaya_issues') || '[]');
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    return parsed.filter((i) => i && typeof i.slug === 'string' &&
      Number.isFinite(Date.parse(i.at)) && now - Date.parse(i.at) < LOCAL_ISSUE_TTL_MS);
  } catch { return []; }
};
const localIssueSlugs = () => new Set(readLocalIssues().map((i) => i.slug));

function isToolBeta(tool) {
  return tool.status !== 'live' || betaInfo.has(tool.slug) || localIssueSlugs().has(tool.slug);
}

function isToolVisible(tool) {
  return tool.status === 'live' || betaInfo.has(tool.slug) || localIssueSlugs().has(tool.slug);
}

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && window.innerWidth < 900);
}

async function loadToolStatus() {
  try {
    // Optional status metadata must never hold the entire tool catalog and deep-link boot hostage.
    const res = await fetch('/tool-status.json', { cache: 'no-store', signal: AbortSignal.timeout(4000) });
    if (!res.ok) return;
    const data = await res.json();
    betaInfo = new Map(Object.entries(data.tools || {}));
  } catch {
    // The file is optional; local reports still mark a tool Beta.
  }
}

const CAT_COLORS = {
  'Developer & Security': '#7379d6',
  'US Converters': '#cf945f',
  'Image & Media': '#c983b3',
  'Privacy & PDF': '#6bbf9b',
  'US Finance & Tax': '#6d9deb',
  'General Utilities': '#9f7aea',
  'Gaming & Fun': '#7ccf8a',
  'Health & Fitness': '#10b981'
};
const CAT_COLORS_2 = {
  'Developer & Security': '#9f8ff2',
  'US Converters': '#e0a86d',
  'Image & Media': '#d88fc0',
  'Privacy & PDF': '#8ed6b8',
  'US Finance & Tax': '#8bb0f0',
  'General Utilities': '#b49df0',
  'Gaming & Fun': '#8ede9b',
  'Health & Fitness': '#34d399'
};

// Deterministic emoji per category (no lookup table to maintain for 100+ cats).
const CAT_EMOJI_POOL = [
  '🚀','💼','📊','🎨','📱','💻','🔒','💰','📄','🖼️','🎮','🎓','🏥','✈️','🏠','🍕',
  '👗','💄','💍','📸','🎵','📦','⚖️','🏦','💳','📈','₿','💾','🧮','🔬','💊','🐾','🌱',
  '🌤️','☀️','🔌','🔧','⏰','📧','🌐','🔍','🌈','🔤','📁','🗓️','🏏','🃏','🎭','🎁',
  '🛒','🏪','🍽️','🎒','🎯','🏅','🎯','🔥','⭐','💎','🎪','🧩','⚡','🛠️','📡','📶'
];
const getCatEmoji = (cat) => {
  let h = 0;
  for (let i = 0; i < cat.length; i++) h = ((h << 5) - h + cat.charCodeAt(i)) | 0;
  return CAT_EMOJI_POOL[Math.abs(h) % CAT_EMOJI_POOL.length];
};
const toolCountByCat = (cat) =>
  catalog.tools.filter((t) => isToolVisible(t) && t.category === cat).length;
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const getCatColor = (cat) => CAT_COLORS[cat] || '#6366f1';
const getCatColor2 = (cat) => CAT_COLORS_2[cat] || '#ec4899';

const el = (id) => document.getElementById(id);

const SITE_URL = 'https://toolsmaya.com/';
const DEFAULT_TITLE = 'Free PDF, Image & Finance Tools — No Uploads | Tools Maya';
const DEFAULT_DESC = 'Convert PDFs and images, calculate US taxes and loans, format code and more — free browser tools that never upload your files. No sign-up, no limits.';

function setMetaTag(selector, attr, value) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, selector.split('"')[1]);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', value);
}

function trackPageView(title, path) {
  if (!bootComplete) return;
  if (typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_title: title,
    page_location: `${SITE_URL.replace(/\/$/, '')}${path}`,
    page_path: path
  });
}

function applyToolMeta(tool) {
  const toolUrl = `${SITE_URL}tools/${tool.slug}`;
  document.title = `${tool.name} — Free Local Tool | Tools Maya`;
  setMetaTag('meta[name="description"]', 'name', `${tool.description} Runs 100% in your browser with zero uploads.`);
  const canonical = document.head.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = toolUrl;
  setMetaTag('meta[property="og:title"]', 'property', tool.name);
  setMetaTag('meta[property="og:description"]', 'property', tool.description);
  setMetaTag('meta[property="og:url"]', 'property', toolUrl);
  setMetaTag('meta[property="og:image"]', 'property', tool.imageUrl || `${SITE_URL}assets/og/tool-${tool.slug}.webp`);
  injectToolJsonLd(tool, toolUrl);
}

function resetMeta() {
  document.title = DEFAULT_TITLE;
  setMetaTag('meta[name="description"]', 'name', DEFAULT_DESC);
  const canonical = document.head.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = SITE_URL;
  setMetaTag('meta[property="og:title"]', 'property', DEFAULT_TITLE);
  setMetaTag('meta[property="og:description"]', 'property', DEFAULT_DESC);
  setMetaTag('meta[property="og:url"]', 'property', SITE_URL);
}

function injectToolJsonLd(tool, url) {
  const existing = document.head.querySelector('script[type="application/ld+json"][data-tool-jsonld]');
  if (existing) existing.remove();
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE_URL },
      { '@type': 'ListItem', 'position': 2, 'name': tool.category, 'item': SITE_URL + '?category=' + encodeURIComponent(tool.category) },
      { '@type': 'ListItem', 'position': 3, 'name': tool.name, 'item': url }
    ]
  };
  const app = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': tool.name,
    'applicationCategory': tool.category,
    'description': tool.description,
    'url': url,
    'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'USD', 'availability': 'https://schema.org/InStock' },
    'author': { '@type': 'Organization', 'name': 'Tools Maya' },
    'keywords': (tool.name + ' ' + tool.category + ' free online tool').toLowerCase()
  };
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'Is ' + tool.name + ' free to use?',
        'acceptedAnswer': { '@type': 'Answer', 'text': 'Yes. ' + tool.name + ' is 100% free and runs entirely in your browser with no uploads, no sign-up, and no limits.' }
      },
      {
        '@type': 'Question',
        'name': 'Does ' + tool.name + ' send my data to a server?',
        'acceptedAnswer': { '@type': 'Answer', 'text': 'No. Everything is processed locally in your browser. Nothing is uploaded, stored, or shared with any server.' }
      }
    ]
  };
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.dataset.toolJsonld = '1';
  script.textContent = JSON.stringify([breadcrumb, app, faq]);
  document.head.appendChild(script);
}

let tmI18n = null;
function trUi(key, fallback) {
  return (tmI18n && tmI18n.ui && tmI18n.ui[key]) || (typeof window !== 'undefined' && window.__TM_UI__ && window.__TM_UI__[key]) || fallback;
}
function trCat(cat) {
  return (tmI18n && tmI18n.categories && tmI18n.categories[cat]) || cat;
}

let directoryRequest;
function loadDirectory() {
  if (!directoryRequest) {
    directoryRequest = fetch('/tools_catalog_lite.json').then((response) => {
      if (!response.ok) throw new Error('Catalog unavailable');
      return response.json();
    }).catch((error) => {
      directoryRequest = null;
      throw error;
    });
  }
  return directoryRequest;
}

async function init() {
  const initialTheme = localStorage.getItem(THEME_KEY);
  applyTheme(initialTheme === null ? 'dark' : (initialTheme || 'light'));
  const pathLangMatch = typeof window !== 'undefined' && window.location && /^\/(es|pt|hi|fr|de|ar|ja|zh|id|ko|ru|tr|vi|it|pl|nl|sv|da|no|fi|he|cs|el|th)(\/|$)/.exec(window.location.pathname);
  const docLang = typeof document !== 'undefined' && document.documentElement && document.documentElement.lang;
  const lang = (pathLangMatch && pathLangMatch[1]) || (docLang && !docLang.toLowerCase().startsWith('en') ? docLang : '');
  const [directory, , i18nRes] = await Promise.all([
    loadDirectory(),
    loadToolStatus(),
    lang ? fetch(`/i18n/${encodeURIComponent(lang)}.json`, { cache: 'no-store' }).catch(() => null) : Promise.resolve(null)
  ]);
  catalog = directory;
  if (i18nRes && i18nRes.ok) {
    try { tmI18n = await i18nRes.json(); } catch {}
  }
  if (tmI18n && tmI18n.tools) {
    catalog.tools.forEach((t) => {
      const tr = tmI18n.tools[t.slug];
      if (tr) {
        t._enName = t.name;
        if (tr.name) t.name = tr.name;
        if (tr.description) t.description = tr.description;
      }
    });
  }

  const liveCount = catalog.tools.filter((t) => t.status === 'live').length;
  if (el('search-tool-count')) el('search-tool-count').textContent = `${liveCount} ${trUi('toolsWord', 'Tools')}`;
  if (el('search-input')) {
    const sp = trUi('searchPlaceholder', '');
    el('search-input').placeholder = sp || (lang ? `${trUi('toolsWord', 'Tools')} (${liveCount})...` : 'Search tools (e.g. password, fraction, PDF, passport)...');
  }
  const heroH1 = document.querySelector('.hero h1');
  if (heroH1 && trUi('siteTagline', '')) heroH1.textContent = trUi('siteTagline', heroH1.textContent);
  const heroP = document.querySelector('.hero p');
  if (heroP && trUi('privacyNote', '')) heroP.textContent = trUi('privacyNote', heroP.textContent);
  if (lang) {
    const navAll = document.querySelector('.topbar-actions a[href="/tools/"]');
    if (navAll) navAll.textContent = trUi('allTools', navAll.textContent);
    const navAi = el('free-ai-tools-btn');
    if (navAi) navAi.textContent = `✨ ${trUi('freeAiTools', 'Free AI Tools')}`;
    const navBlog = document.querySelector('.topbar-actions a[href="/blog/"]');
    if (navBlog) navBlog.textContent = trUi('blog', navBlog.textContent);
    const navAbout = document.querySelector('.topbar-actions a[href="about.html"]');
    if (navAbout) navAbout.textContent = trUi('about', navAbout.textContent);
    const navContact = document.querySelector('.topbar-actions a[href="contact.html"]');
    if (navContact) navContact.textContent = trUi('contact', navContact.textContent);
    const navInstall = el('install-btn');
    if (navInstall) navInstall.textContent = trUi('installApp', navInstall.textContent);
    const navTheme = el('theme-toggle');
    if (navTheme) navTheme.textContent = trUi('theme', navTheme.textContent);
  }

  renderCategories();
  renderGrid();
  renderHomeLatestBlogs();
  bindEvents();

  const params = new URLSearchParams(window.location.search);
  const pathToolMatch = window.location.pathname.match(/^\/tools\/([a-z0-9-]+)\/?$/i);
  const targetSlug = params.get('tool') || (pathToolMatch ? pathToolMatch[1] : null);
  const targetCat = params.get('cat');
  hs.restore(catalog.tools.filter((t) => isToolVisible(t)));
  if (targetSlug) {
    const match = catalog.tools.find((t) => t.slug === targetSlug && isToolVisible(t));
    if (match) {
      const cleanPath = `/tools/${match.slug}`;
      const stateUrl = params.get('s') ? `${cleanPath}?s=${encodeURIComponent(params.get('s'))}` : cleanPath;
      history.replaceState({ slug: match.slug, depth: 0 }, '', stateUrl);
      openTool(match, false);
    }
  } else if (targetCat) {
    if (targetCat === 'all-categories') {
      viewCategories = true;
      activeCategory = 'All';
      renderCategories();
      renderGrid();
    } else {
      selectCategory(targetCat);
    }
  }
  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme === null ? 'dark' : (savedTheme || 'light'));
  bootComplete = true;
  window.tmOpenToolBySlug = (slug) => {
    const match = catalog.tools.find((t) => t.slug === slug);
    if (match) {
      openTool(match, true);
      return true;
    }
    return false;
  };
  loadSharedToolStats();
  loadSharedToolRatings();
  renderTopSearchShortcuts();
  const hsShortcuts = document.querySelector('.hs-shortcuts');
  if (hsShortcuts) {
    hsShortcuts.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-hs-slug]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const t = catalog.tools.find((x) => x.slug === a.dataset.hsSlug && isToolVisible(x));
      if (t) {
        e.preventDefault();
        openTool(t);
      }
    });
  }
}

function bindEvents() {
  el('search-input').addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    currentPage = 1;
    renderGrid();

    const drop = el('search-dropdown');
    if (!searchQuery) {
      drop.classList.add('hidden');
      return;
    }
    const matches = catalog.tools
      .filter((t) => isToolVisible(t) && (t.name.toLowerCase().includes(searchQuery) || t.category.toLowerCase().includes(searchQuery)))
      .slice(0, 10);
    drop.innerHTML = matches.length
      ? ''
      : '<div style="padding:10px 14px;font-size:0.85rem;color:var(--muted);">No tools found</div>';
    matches.forEach((t) => {
      const item = document.createElement('div');
      item.style.cssText = 'padding:10px 14px;cursor:pointer;border-bottom:1px solid var(--border-outer);font-size:0.88rem;';
      item.textContent = t.name;
      item.onclick = () => {
        drop.classList.add('hidden');
        el('search-input').value = '';
        searchQuery = '';
        openTool(t);
      };
      drop.appendChild(item);
    });
    drop.classList.remove('hidden');
  });

  const gSearch = el('global-search');
  const gResults = el('global-search-results');
  gSearch?.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    if (!q) {
      gResults.classList.add('hidden');
      return;
    }
    const matches = catalog.tools
      .filter((t) => isToolVisible(t) && (t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)))
      .slice(0, 10);
    gResults.innerHTML = matches.length
      ? ''
      : '<div style="padding:10px;font-size:0.82rem;color:var(--muted);">No tools found</div>';
    matches.forEach((t) => {
      const item = document.createElement('div');
      item.style.cssText = 'padding:9px 12px;cursor:pointer;border-bottom:1px solid var(--border-outer);font-size:0.84rem;';
      item.textContent = t.name;
      item.onclick = () => {
        gResults.classList.add('hidden');
        gSearch.value = '';
        openTool(t);
      };
      gResults.appendChild(item);
    });
    gResults.classList.remove('hidden');
  });

  el('back-btn').addEventListener('click', showDirectory);
  el('home-link').addEventListener('click', (e) => {
    e.preventDefault();
    showDirectory();
  });



  el('theme-toggle').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const nextTheme = isDark ? 'light' : 'dark';
    const commit = () => {
      applyTheme(nextTheme);
      localStorage.setItem(THEME_KEY, nextTheme);
    };
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof document.startViewTransition !== 'function') {
      commit();
      return;
    }
    const rect = btn.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const maxRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const makeWavePath = (rBase, amp, lobes) => {
      const pts = [];
      const steps = 96;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const r = rBase + Math.sin(a * lobes) * amp + Math.cos(a * (lobes + 4)) * (amp * 0.35);
        pts.push(`${(500 + Math.cos(a) * r).toFixed(1)},${(500 + Math.sin(a) * r).toFixed(1)}`);
      }
      return 'M' + pts.join('L') + 'Z';
    };
    const wrap = document.createElement('div');
    wrap.className = 'tm-theme-wave-wrap';
    wrap.style.setProperty('--wx', `${x}px`);
    wrap.style.setProperty('--wy', `${y}px`);
    wrap.style.setProperty('--wd', `${maxRadius * 2.12}px`);
    const strokeColors = nextTheme === 'light'
      ? ['#7dd3fc', '#38bdf8', '#e0f2fe']
      : ['#38bdf8', '#818cf8', '#67e8f9'];
    [0, 140, 280].forEach((delay, idx) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 1000 1000');
      svg.setAttribute('class', 'tm-theme-wave-svg' + (nextTheme === 'light' ? ' to-light' : ''));
      svg.style.setProperty('--wdelay', `${delay}ms`);
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', makeWavePath(455 - idx * 24, 18 - idx * 2, 12 + idx * 2));
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', strokeColors[idx]);
      p.setAttribute('stroke-width', String(14 - idx * 3));
      p.setAttribute('stroke-linejoin', 'round');
      p.setAttribute('stroke-opacity', String(0.85 - idx * 0.18));
      svg.appendChild(p);
      wrap.appendChild(svg);
    });
    document.body.appendChild(wrap);
    window.setTimeout(() => wrap.remove(), 3000);

    const transition = document.startViewTransition(() => commit());
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 2500,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    }).catch(() => {});
  });

  el('report-issue-btn').addEventListener('click', () => {
    logIssue(activeToolSlug, 'User reported layout/functional issue');
    markActiveToolBeta('User report — fix in progress');
    el('report-status').textContent = 'Bug logged. This tool is marked Beta until it is fixed. Thank you!';
  });

  window.addEventListener('error', (e) => {
    // Shared scripts, blocked resources and browser extensions are not tool bugs.
    if (!activeToolSlug || !e.message || !e.filename) return;
    try {
      const source = new URL(e.filename, location.href);
      if (source.origin !== location.origin || source.pathname !== '/tools/' + activeToolSlug + '.js') return;
    } catch { return; }
    if (logIssue(activeToolSlug, e.message)) markActiveToolBeta('Runtime error detected — fix in progress');
  });

  document.addEventListener('hs:closed', () => {
    if (directoryRenderQueued) renderGrid();
  });

  window.addEventListener('popstate', (e) => {
    const pathMatch = window.location.pathname.match(/^\/tools\/([a-z0-9-]+)\/?$/i);
    const slug = new URLSearchParams(window.location.search).get('tool') || (pathMatch ? pathMatch[1] : null);
    if (slug) {
      const match = catalog.tools.find((t) => t.slug === slug && isToolVisible(t));
      if (match) {
        toolHistoryDepth = (e.state && typeof e.state.depth === 'number') ? e.state.depth : 0;
        return openTool(match, false);
      }
    }
    toolHistoryDepth = 0;
    showDirectory(false);
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
  }

  const isStandaloneApp = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  if (isStandaloneApp) el('install-btn')?.classList.add('hidden');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    el('install-btn')?.classList.remove('hidden');
  });

  el('install-btn')?.addEventListener('click', async () => {
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
      alert('Tools Maya is already installed.');
      return;
    }
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
      } catch {}
      deferredPrompt = null;
      el('install-btn')?.classList.add('hidden');
      return;
    }
    if (isMobileDevice()) {
      alert('To install on mobile:\n1. Open the browser menu (⋮)\n2. Tap "Add to Home screen" or "Install app"\n3. Confirm');
    } else {
      alert('To install on desktop:\n1. Open the browser menu (⋮)\n2. Choose "Install app" or "Install this site as an app"\n3. Confirm');
    }
  });
}

function markActiveToolBeta(reason) {
  const slug = activeToolSlug;
  if (!slug) return;
  const badge = el('tool-badge');
  if (badge && badge.textContent !== 'Beta') {
    badge.textContent = 'Beta';
    badge.style.background = 'rgba(245,158,11,0.18)';
    badge.style.color = '#b45309';
    badge.title = `Beta: ${reason}`;
  }
  // Never recreate cards on an error; preserve their DOM identity and paint layers.
  document.querySelectorAll('.tool-card[data-tool-slug]').forEach((card) => {
    if (card.dataset.toolSlug !== slug) return;
    const tags = card.querySelector('.tc-tags');
    if (!tags || tags.querySelector('.tc-chip.beta')) return;
    const chip = document.createElement('span');
    chip.className = 'tc-chip beta';
    chip.textContent = 'Beta';
    tags.prepend(chip);
  });
}

function logIssue(slug, message) {
  if (!slug || !message) return false;
  const issues = readLocalIssues();
  const text = String(message).slice(0, 1000);
  if (issues.some((i) => i.slug === slug && i.message === text)) return false;
  issues.push({
    slug,
    message: text,
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    at: new Date().toISOString()
  });
  try { localStorage.setItem('toolsmaya_issues', JSON.stringify(issues.slice(-200))); }
  catch { /* A storage failure must never generate a second runtime error. */ }
  return true;
}

let showAllCategories = false;
let viewCategories = false; // show ALL categories as cards instead of the tools grid

function selectCategory(cat) {
  if (!cat) cat = 'All';
  bumpCatUsage(cat);
  viewCategories = false;
  activeCategory = cat;
  activeSort = 'popular';
  currentPage = 1;
  renderCategories();
  renderGrid();
  try { history.replaceState(null, '', '?cat=' + encodeURIComponent(cat)); } catch (e) {}
}
window.selectCategory = selectCategory;

function bumpCatUsage(cat) {
  if (!cat || cat === 'All') return;
  const counts = JSON.parse(localStorage.getItem('toolsmaya_cat_clicks') || '{}');
  counts[cat] = (counts[cat] || 0) + 1;
  localStorage.setItem('toolsmaya_cat_clicks', JSON.stringify(counts));
}

function bumpToolUsage(slug) {
  if (!slug) return;
  const counts = JSON.parse(localStorage.getItem('toolsmaya_tool_clicks') || '{}');
  counts[slug] = (counts[slug] || 0) + 1;
  localStorage.setItem('toolsmaya_tool_clicks', JSON.stringify(counts));
}

function renderCategories() {
  const wrap = el('category-tabs');
  const cards = el('category-cards');
  wrap.innerHTML = '';
  if (cards) cards.innerHTML = '';
  const counts = JSON.parse(localStorage.getItem('toolsmaya_cat_clicks') || '{}');

  // ---- View: ALL categories as cards (best UI) ----
  if (viewCategories) {
    el('tools-grid').style.display = 'none';
    el('pagination').style.display = 'none';
    const hdr = el('category-header');
    if (hdr) hdr.classList.add('hidden');
    if (cards) cards.classList.remove('hidden');

    const allCats = [...(catalog.categories || [])].filter(
      (c) => c && c !== 'All' && (toolCountByCat(c) || 0) > 0
    );
    allCats.sort((a, b) => {
      const ca = toolCountByCat(a) || 0;
      const cb = toolCountByCat(b) || 0;
      if (cb !== ca) return cb - ca;
      return a.localeCompare(b);
    });
    if (allCats.length === 0) {
      cards.innerHTML = '<div class="empty-cats">No tools in any category yet. New tools are being added soon.</div>';
    } else {
      allCats.forEach((cat) => cards.appendChild(createCategoryCard(cat)));
    }
    return;
  }

  // ---- Default: chips row + tools grid ----
  if (cards) cards.classList.add('hidden');
  el('tools-grid').style.display = '';
  el('pagination').style.display = '';
  const hdr = el('category-header');
  if (hdr) hdr.classList.add('hidden');

  const addChip = (cat, label, active, sort) => {
    const btn = document.createElement('button');
    btn.className = `cat-tab ${active ? 'active' : ''}`;
    btn.textContent = label;
    if (cat) {
      btn.style.setProperty('--cat-color', getCatColor(cat));
      btn.style.setProperty('--cat-color-2', getCatColor2(cat));
    }
    btn.onclick = () => {
      if (cat && cat !== '__AI__' && cat !== '__FAV__') bumpCatUsage(cat);
      viewCategories = false;
      activeSort = sort || 'popular';
      activeCategory = cat || 'All';
      currentPage = 1;
      renderCategories();
      renderGrid();
    };
    wrap.appendChild(btn);
  };

  const uniqueCats = [...new Set(catalog.tools.filter((t) => isToolVisible(t)).map((t) => t.category))];
  uniqueCats.sort((a, b) => (counts[b] || 0) - (counts[a] || 0));

  addChip('All', trUi('all', 'All'), activeCategory === 'All' && activeSort === 'popular', 'popular');
  addChip(null, trUi('latest', 'Latest'), activeSort === 'latest', 'latest');
  addChip(null, trUi('topTrending', 'Top Trending Tools'), activeSort === 'trending', 'trending');
  const aiCount = catalog.tools.filter((t) => isToolVisible(t) && isAiTool(t)).length;
  addChip('__AI__', `✨ ${trUi('aiTools', 'AI Tools')} (${aiCount})`, activeCategory === '__AI__', 'popular');
  let favCount = 0;
  try {
    const favs = new Set(JSON.parse(localStorage.getItem('toolsmaya_bookmarks') || '[]'));
    favCount = catalog.tools.filter((t) => isToolVisible(t) && favs.has(t.slug)).length;
  } catch {}
  addChip('__FAV__', `❤️ ${trUi('favorites', 'Favorites')} (${favCount})`, activeCategory === '__FAV__', 'popular');

  // "View All Categories" card view at the end of the category list.
  if (uniqueCats.length > 0) {
    const allBtn = document.createElement('button');
    allBtn.className = 'cat-tab view-all-btn';
    allBtn.textContent = `📂 ${trUi('viewAllCats', 'View All Categories')} (${uniqueCats.length})`;
    allBtn.title = 'Browse every category as cards';
    allBtn.onclick = () => {
      viewCategories = true;
      activeCategory = 'All';
      activeSort = 'popular';
      currentPage = 1;
      renderCategories();
      renderGrid();
    };
    wrap.appendChild(allBtn);
  }
}

function createCategoryCard(cat) {
  const count = toolCountByCat(cat);
  const c1 = getCatColor(cat);
  const c2 = getCatColor2(cat);
  const card = document.createElement('div');
  card.className = 'category-card';
  card.dataset.category = cat;
  card.style.setProperty('--cat-color', c1);
  card.style.setProperty('--cat-color-2', c2);
  card.innerHTML = `
    <div class="cc-badge">${getCatEmoji(cat)}</div>
    <h3>${escapeHtml(trCat(cat))}</h3>
    <p class="cc-count">${count} tool${count !== 1 ? 's' : ''}</p>
  `;
  card.onclick = () => {
    bumpCatUsage(cat);
    viewCategories = false;
    activeCategory = cat;
    activeSort = 'popular';
    currentPage = 1;
    renderCategories();
    renderGrid();
  };
  return card;
}

function isAiTool(t) {
  const hay = `${t.name || ''} ${t.category || ''} ${t.slug || ''} ${t.description || ''}`;
  return /\bAI\b/i.test(hay);
}

function getFilteredTools() {
  let favSet = new Set();
  try { favSet = new Set(JSON.parse(localStorage.getItem('toolsmaya_bookmarks') || '[]')); } catch {}
  let filtered = catalog.tools.filter((t) => {
    if (!isToolVisible(t)) return false;
    const isBeta = isToolBeta(t);
    const matchCat =
      activeCategory === 'All' ||
      (activeCategory === '__FAV__'
        ? favSet.has(t.slug)
        : activeCategory === '__AI__'
          ? isAiTool(t)
          : activeCategory === 'Beta'
            ? isBeta
            : t.category === activeCategory);
    const matchSearch =
      !searchQuery ||
      t.name.toLowerCase().includes(searchQuery) ||
      t.description.toLowerCase().includes(searchQuery);
    return matchCat && matchSearch;
  });

  const clicks = JSON.parse(localStorage.getItem('toolsmaya_tool_clicks') || '{}');

  if (activeSort === 'latest') {
    const indexMap = new Map(catalog.tools.map((t, i) => [t.slug, i]));
    filtered.sort((a, b) => {
      const dateDiff = new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
      if (dateDiff !== 0) return dateDiff;
      return (indexMap.get(b.slug) ?? 0) - (indexMap.get(a.slug) ?? 0);
    });
  } else {
    filtered.sort((a, b) => {
      const scoreB = (sharedToolViews[b.slug] || 0) + (clicks[b.slug] || 0);
      const scoreA = (sharedToolViews[a.slug] || 0) + (clicks[a.slug] || 0);
      return scoreB - scoreA;
    });
    if (activeSort === 'trending') filtered = filtered.slice(0, 50);
  }

  return filtered;
}

function createToolCard(tool, issueSlugs) {
  const isBeta = isToolBeta(tool);
  const card = document.createElement('div');
  card.className = `tool-card ${tool.status === 'pending' ? 'pending' : ''}`;
  card.dataset.toolSlug = tool.slug;
  card.style.setProperty('--cat-color', getCatColor(tool.category));
  card.style.setProperty('--cat-color-2', getCatColor2(tool.category));
  card.innerHTML = `
      <div class="tc-top">
        <span class="tc-ico">${tool.icon || ''}</span>
        <span class="tc-tags">
          ${isBeta ? '<span class="tc-chip beta">Beta</span>' : ''}
          <span class="tc-chip">${trCat(tool.category)}</span>
        </span>
        <span class="tc-open" style="margin-left:auto;white-space:nowrap;">${trUi('open', 'Open')} <span class="tc-arrow">&rarr;</span></span>
      </div>
      <h3>${tool.name}</h3>
      <p>${tool.description}</p>
      <div class="tc-meta-row" style="margin-top:auto;padding-top:8px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:0.75rem;color:var(--text-muted,#94a3b8);font-weight:500;">
        <span class="tc-views" data-slug="${tool.slug}"></span>
        <span style="display:inline-flex;align-items:center;gap:8px;">
          <span class="tc-rating" data-slug="${tool.slug}" style="color:#f59e0b;font-weight:600;white-space:nowrap;"></span>
          <button type="button" class="tc-fav-btn" data-slug="${tool.slug}" aria-label="Toggle favorite" style="background:none;border:none;padding:0 2px;cursor:pointer;font-size:1rem;line-height:1;">🤍</button>
        </span>
      </div>
    `;
  const viewsEl = card.querySelector('.tc-views');
  if (viewsEl && typeof loadToolViews === 'function') loadToolViews(tool.slug, viewsEl);
  const ratingEl = card.querySelector('.tc-rating');
  if (ratingEl && typeof applyCardRating === 'function') applyCardRating(tool.slug, ratingEl);
  const favBtn = card.querySelector('.tc-fav-btn');
  if (favBtn) {
    const BM_KEY = 'toolsmaya_bookmarks';
    const getFavs = () => { try { return JSON.parse(localStorage.getItem(BM_KEY) || '[]'); } catch { return []; } };
    const syncFavBtn = (btn) => {
      const saved = getFavs().includes(tool.slug);
      btn.textContent = saved ? '❤️' : '🤍';
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      btn.title = saved ? 'Remove from Favorites' : 'Add to Favorites';
    };
    syncFavBtn(favBtn);
    favBtn.onclick = (e) => {
      e.stopPropagation();
      const list = getFavs();
      const idx = list.indexOf(tool.slug);
      if (idx >= 0) list.splice(idx, 1);
      else list.push(tool.slug);
      try { localStorage.setItem(BM_KEY, JSON.stringify(list)); } catch {}
      document.querySelectorAll(`.tc-fav-btn[data-slug="${tool.slug}"]`).forEach(syncFavBtn);
      if (typeof renderCategories === 'function') renderCategories();
      if (activeCategory === '__FAV__' && typeof renderGrid === 'function') renderGrid();
    };
  }
  if (isToolVisible(tool)) {
    card.onclick = () => openTool(tool);
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.addEventListener('keydown', (e) => {
      if (e.target === card && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        openTool(tool);
      }
    });
  }
  return card;
}

function renderHomeLatestBlogs() {
  const wrap = el('home-latest-blogs');
  if (!wrap) return;
  const indexMap = new Map(catalog.tools.map((t, i) => [t.slug, i]));
  const latest = catalog.tools
    .filter((t) => isToolVisible(t))
    .sort((a, b) => {
      const dateDiff = new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
      if (dateDiff !== 0) return dateDiff;
      return (indexMap.get(b.slug) ?? 0) - (indexMap.get(a.slug) ?? 0);
    })
    .slice(0, 4);

  wrap.innerHTML = '';
  latest.forEach((t) => {
    const c1 = getCatColor(t.category);
    const c2 = getCatColor2(t.category);
    const card = document.createElement('a');
    card.href = `/blog/${t.slug}`;
    card.className = 'tool-card';
    card.style.cssText = `text-decoration:none;color:inherit;--cat-color:${c1};--cat-color-2:${c2};padding:0;overflow:hidden;display:flex;flex-direction:column;`;
    card.innerHTML = `
      <div style="width:100%;aspect-ratio:1200/630;overflow:hidden;background:#0f172a;border-bottom:1px solid var(--border-outer);">
        <img src="${t.imageUrl || `/assets/og/tool-${t.slug}.webp`}" alt="${t.name}" width="1200" height="630" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;display:block;" data-hide-on-error />
      </div>
      <div style="padding:14px;display:flex;flex-direction:column;gap:6px;flex:1;">
        <div>
          <span class="cat-tab active" style="--cat-color:${c1};--cat-color-2:${c2};font-size:0.72rem;padding:3px 9px;display:inline-block;">${t.category}</span>
        </div>
        <h3 style="margin:2px 0;font-size:1rem;">${t.name}</h3>
        <p style="font-size:0.82rem;margin-bottom:6px;flex:1;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${t.description}</p>
        <span class="btn-primary btn-sm" style="display:inline-flex;align-items:center;justify-content:space-between;margin-top:auto;"><span>Read Guide</span><span>&rarr;</span></span>
      </div>
    `;
    wrap.appendChild(card);
  });
}

function renderGrid() {
  // Do not repaint the directory behind an open or closing tool window.
  if (document.body.classList.contains('hs-open')) {
    directoryRenderQueued = true;
    return;
  }
  directoryRenderQueued = false;
  // Category cards view owns the screen; nothing to render in the tools grid.
  if (viewCategories) {
    el('tools-grid').innerHTML = '';
    el('pagination').innerHTML = '';
    return;
  }

  const filtered = getFilteredTools();
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  // Category header when viewing a single category's tools.
  const header = el('category-header');
  const hTitle = el('category-header-title');
  const hCount = el('category-header-count');
  if (activeCategory && activeCategory !== 'All') {
    header.classList.remove('hidden');
    hTitle.textContent = activeCategory === '__FAV__'
      ? `❤️ ${trUi('favorites', 'Favorites')}`
      : activeCategory === '__AI__'
        ? `✨ ${trUi('aiTools', 'AI Tools')}`
        : activeCategory;
    hCount.textContent = `${filtered.length} tool${filtered.length !== 1 ? 's' : ''}`;
    el('back-to-categories').onclick = () => {
      viewCategories = true;
      activeCategory = 'All';
      activeSort = 'popular';
      currentPage = 1;
      renderCategories();
      renderGrid();
    };
  } else {
    header.classList.add('hidden');
  }

  const grid = el('tools-grid');
  grid.innerHTML = '';

  // Empty state for a category that has no tools yet.
  if (activeCategory && activeCategory !== 'All' && filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.style.cssText = 'grid-column:1/-1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 12px;color:var(--muted);';
    if (activeCategory === '__FAV__') {
      empty.innerHTML = `
        <div style="font-size:2.4rem;margin-bottom:10px;">❤️</div>
        <p style="margin:0 0 8px;font-size:1rem;font-weight:600;color:var(--text);">No favorite tools yet.</p>
        <p style="margin:0;font-size:0.88rem;">Tap the <b>🤍 heart</b> on any tool card (or inside a tool) to save it here.</p>
      `;
    } else {
      empty.innerHTML = `
        <div style="font-size:2.4rem;margin-bottom:10px;">📭</div>
        <p style="margin:0 0 8px;font-size:1rem;font-weight:600;color:var(--text);">No tools in <b>${escapeHtml(activeCategory)}</b> yet.</p>
        <p style="margin:0;font-size:0.88rem;">Add the first tool in this category, or browse <b>${escapeHtml(activeCategory)}</b> guides on the blog.</p>
      `;
    }
    grid.appendChild(empty);
    el('pagination').innerHTML = '';
    return;
  }

  const loggedIssues = JSON.parse(localStorage.getItem('toolsmaya_issues') || '[]');
  const issueSlugs = new Set(loggedIssues.map((i) => i.slug));

  pageItems.forEach((tool) => {
    grid.appendChild(createToolCard(tool, issueSlugs));
  });

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  const wrap = el('pagination');
  wrap.innerHTML = '';
  if (totalPages <= 1) return;

  const makeBtn = (label, page, isActive = false, isDisabled = false) => {
    const btn = document.createElement('button');
    btn.className = `cat-tab ${isActive ? 'active' : ''}`;
    btn.textContent = label;
    btn.disabled = isDisabled;
    if (!isDisabled) {
      btn.onclick = () => {
        currentPage = page;
        renderGrid();
      };
    }
    return btn;
  };

  if (currentPage > 1) {
    wrap.appendChild(makeBtn('‹ Prev', currentPage - 1));
  }

  let start = 1;
  let end = Math.min(9, totalPages);
  if (currentPage > 9) {
    const block = Math.floor((currentPage - 6) / 10);
    start = block * 10 + 6;
    end = Math.min(totalPages, start + 9);
  }

  for (let i = start; i <= end; i++) {
    wrap.appendChild(makeBtn(String(i), i, i === currentPage));
  }

  if (currentPage < totalPages) {
    wrap.appendChild(makeBtn('Next ›', currentPage + 1));
  }
}

const FS_PROJECT = 'toolsmaya-web-46cb8';
// Public Firebase web API key (not a secret). Firebase web keys are shipped in
// client code by design; access is controlled by Firestore security rules.
const FS_KEY = 'AIzaSyCMdrcC0VJlAt4TRbcyoHZzpE2uVlmKEDQ';
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${FS_PROJECT}/databases/(default)/documents`;
const HOUR = 3600000;
const attempts = new Map(), downloads = new Map();
function readLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function saveLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
async function serialized(key, task) {
  return navigator.locks?.request ? navigator.locks.request(key, task) : task();
}
// Reserve before network I/O, including on first launch and failed requests.
function downloadOnce(file, hours, accept) {
  const key = 'tm_attempt_' + file;
  if (!downloads.has(key)) {
    const request = serialized(key, async () => {
      const now = Date.now();
      const last = Math.max(attempts.get(key) || 0, Number(readLocal(key, 0)) || 0);
      if (last && now - last < hours * HOUR) return null;
      attempts.set(key, now);
      saveLocal(key, now);
      const res = await fetch('/assets/' + file + '.json', {
        signal: globalThis.AbortSignal?.timeout?.(15000)
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!Number.isSafeInteger(data?.generatedAt) || data.generatedAt < 0) return null;
      return accept(data);
    }).catch(() => null).finally(() => downloads.delete(key));
    downloads.set(key, request);
  }
  return downloads.get(key);
}
function validMap(obj, test) {
  return !!obj && typeof obj === 'object' && !Array.isArray(obj) &&
    Object.entries(obj).every(([key, value]) => /^[a-z0-9_-]+$/i.test(key) && test(value));
}
let sharedToolViews = {};
try { sharedToolViews = JSON.parse(localStorage.getItem('tm_cached_stats') || '{}'); } catch {}

function isBotVisitor() {
  try {
    if (navigator.webdriver) return true;
    const ua = navigator.userAgent || '';
    return /bot|crawl|spider|slurp|bingpreview|headless|lighthouse|pagespeed/i.test(ua);
  } catch {
    return false;
  }
}

// Native Maya records the active tool view itself. Avoid also recording a web
// view from its embedded Android WebView; normal Android browsers still count.
function isNativeMayaWebView() {
  try {
    const ua = navigator.userAgent || '';
    return /Android/i.test(ua) &&
      (/\bToolsMayaNativeApp\/1\b/.test(ua) || globalThis.ToolsMayaBridge != null);
  } catch { return false; }
}

const useCommunityGateway = () => shouldUseCommunity({native:isNativeMayaWebView()});
function rememberCommunitySuggestion(id,name) {
  const saved=readLocal('tm_my_suggestions',[]);
  if(!saved.some(x=>x?.id===id))saveLocal('tm_my_suggestions',[...saved,{id,name}].slice(-20));
}
let communityCachedTotals=readLocal('tm_cached_community_totals',{stats:{},ratings:{}});
if(!validMap(communityCachedTotals?.stats,n=>Number.isSafeInteger(n)&&n>=0)||!validMap(communityCachedTotals?.ratings,r=>Number.isSafeInteger(r?.count)&&r.count>0&&Number.isSafeInteger(r.sum)&&r.sum>=r.count&&r.sum<=5*r.count))communityCachedTotals={stats:{},ratings:{}};
let statsSnapshotPromise = null;
async function loadStatsSnapshot() {
  if (!statsSnapshotPromise) {
    statsSnapshotPromise = downloadOnce('stats-snapshot', 6, data => {
      if (!validMap(data.stats, n => Number.isSafeInteger(n) && n >= 0) ||
          !validMap(data.ratings, v => Number.isSafeInteger(v?.count) && v.count > 0 &&
            Number.isFinite(v.sum) && v.sum >= v.count && v.sum <= 5 * v.count)) return null;
      const component=data.sources?.community;
      if(component&&validMap(component.stats,n=>Number.isSafeInteger(n)&&n>=0)&&validMap(component.ratings,r=>Number.isSafeInteger(r?.count)&&r.count>0&&Number.isSafeInteger(r.sum)&&r.sum>=r.count&&r.sum<=5*r.count)){communityCachedTotals={stats:component.stats,ratings:component.ratings};saveLocal('tm_cached_community_totals',communityCachedTotals);}
      for (const [slug, views] of Object.entries(data.stats)) {
        sharedToolViews[slug] = Math.max(sharedToolViews[slug] || 0, views);
      }
      for (const [slug, info] of Object.entries(data.ratings)) {
        if (info.count >= (sharedToolRatings[slug]?.count || 0)) sharedToolRatings[slug] = info;
      }
      saveLocal('tm_cached_stats', sharedToolViews);
      saveLocal('tm_cached_ratings', sharedToolRatings);
      return data;
    }).finally(() => { statsSnapshotPromise = null; });
  }
  return statsSnapshotPromise;
}

function renderTopSearchShortcuts() {
  const box = document.querySelector('.hs-shortcuts');
  if (!box || !catalog || !Array.isArray(catalog.tools)) return;
  let clicks = {};
  try { clicks = JSON.parse(localStorage.getItem('toolsmaya_tool_clicks') || '{}'); } catch {}
  const ranked = catalog.tools
    .filter((t) => isToolVisible(t))
    .map((t) => ({ tool: t, score: (sharedToolViews[t.slug] || 0) + (clicks[t.slug] || 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  if (!ranked.length) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  box.hidden = false;
  box.innerHTML = ranked.map(({ tool, score }) => {
    const shortName = tool.name.replace(/\s*\([^)]*\)\s*/g, '').split(/\s*[—–|-]\s*/)[0].trim() || tool.name;
    return `<a href="/?tool=${encodeURIComponent(tool.slug)}" data-hs-slug="${escapeHtml(tool.slug)}" title="${escapeHtml(tool.name)} (${(sharedToolViews[tool.slug] || 0).toLocaleString()} views)">${escapeHtml(shortName)}</a>`;
  }).join('');
}

async function loadSharedToolStats() {
  try {
    renderTopSearchShortcuts();
    const snap = await loadStatsSnapshot();
    if (snap) {
      renderTopSearchShortcuts();
      if (typeof renderGrid === 'function') renderGrid();
    }
  } catch {}
}

function loadToolViews(slug, el) {
  const count = sharedToolViews[slug];
  if (count > 0) el.textContent = `👁 ${count.toLocaleString()} views`;
}

// --- Real User Ratings & Reviews (Firestore REST, Spark Free Tier Friendly) ---
let sharedToolRatings = {};
try { sharedToolRatings = JSON.parse(localStorage.getItem('tm_cached_ratings') || '{}'); } catch {}

function ratingColor(val) {
  const n = Number(val) || 0;
  if (n >= 4.0) return '#16a34a';
  if (n >= 3.0) return '#d97706';
  return '#dc2626';
}

function applyCardRating(slug, node) {
  const info = sharedToolRatings[slug];
  if (!info || !info.count || info.count < 1) {
    node.textContent = '';
    return;
  }
  const avg = info.sum / info.count;
  node.textContent = `★ ${avg.toFixed(1)} (${info.count})`;
  node.style.color = ratingColor(avg);
}

function syncTopToolRating(slug) {
  const titleEl = el('active-tool-title');
  if (!titleEl) return;
  let badge = document.getElementById('active-tool-rating-badge');
  if (!badge) {
    badge = document.createElement('span');
    badge.id = 'active-tool-rating-badge';
    badge.style.cssText = 'display:inline-flex;align-items:center;gap:4px;margin-left:10px;padding:3px 10px;border-radius:999px;font-size:0.82rem;font-weight:700;vertical-align:middle;white-space:nowrap;color:#ffffff;letter-spacing:0.01em;box-shadow:0 2px 8px rgba(22,163,74,0.25);';
  }
  if (badge.parentElement !== titleEl) {
    titleEl.appendChild(badge);
  }
  const info = sharedToolRatings[slug];
  if (!info || !info.count || info.count < 1) {
    badge.textContent = '';
    badge.style.display = 'none';
    document.dispatchEvent(new Event('tm:rating-updated'));
    return;
  }
  const avg = info.sum / info.count;
  badge.style.display = 'inline-flex';
  badge.style.background = ratingColor(avg);
  badge.style.color = '#ffffff';
  badge.textContent = `★ ${avg.toFixed(1)} (${info.count})`;
  document.dispatchEvent(new Event('tm:rating-updated'));
}

async function loadSharedToolRatings() {
  try {
    const snap = await loadStatsSnapshot();
    if (snap) {
      document.querySelectorAll('.tc-rating[data-slug]').forEach((node) => {
        applyCardRating(node.getAttribute('data-slug'), node);
      });
      if (activeToolSlug) syncTopToolRating(activeToolSlug);
    }
  } catch {}
}

// Firestore increments return the new totals. Reuse them instead of reading
// both documents every time a visitor opens a tool.
async function committedTotals(response, index) {
  try {
    const result = await response.json();
    return result.writeResults[index].transformResults.map(value =>
      Number(value.integerValue ?? value.doubleValue));
  } catch {
    return [];
  }
}

function injectAggregateRatingSchema(tool, stats, reviews) {
  const existing = document.getElementById('tm-rating-jsonld');
  if (existing) existing.remove();
  if (!stats || !stats.count || stats.count < 1) return;
  const avg = Number((stats.sum / stats.count).toFixed(1));
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    url: `https://toolsmaya.com/tools/${tool.slug}`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (browser-based)',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: avg,
      ratingCount: stats.count,
      bestRating: 5,
      worstRating: 1
    }
  };
  if (Array.isArray(reviews) && reviews.length > 0) {
    const withText = reviews.filter((r) => r.comment && r.comment.trim().length > 0).slice(0, 5);
    if (withText.length > 0) {
      schema.review = withText.map((r) => ({
        '@type': 'Review',
        author: { '@type': 'Person', name: r.name || 'Anonymous' },
        reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 },
        reviewBody: r.comment
      }));
    }
  }
  const script = document.createElement('script');
  script.id = 'tm-rating-jsonld';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schema);
  document.head.appendChild(script);
}

const reviewRequests = new Map();

function fetchToolReviews(slug) {
  if (!slug || isBotVisitor()) return Promise.resolve([]);
  if (reviewRequests.has(slug)) return reviewRequests.get(slug);
  const request = readReviews(slug, () => reviewRequests.get(slug) === request).finally(() => {
    if (reviewRequests.get(slug) === request) reviewRequests.delete(slug);
  });
  reviewRequests.set(slug, request);
  return request;
}

function validReview(r) {
  return Number.isInteger(r?.rating) && r.rating >= 1 && r.rating <= 5 &&
    typeof r.name === 'string' && typeof r.comment === 'string' &&
    typeof r.createdAt === 'string' && Number.isFinite(Date.parse(r.createdAt));
}
let reviewSnapshot;
function cachedReviews(slug) {
  const cached = readLocal('tm_reviews_' + slug, {});
  return Array.isArray(cached.items) ? cached.items : [];
}
function storeReviews(slug, items, generatedAt) {
  saveLocal('tm_reviews_' + slug, { items, generatedAt, until: Date.now() + 168 * HOUR });
}
async function readReviews(slug, isCurrent) {
  const snapshot = await downloadOnce('reviews-snapshot', 12, data => {
    if (!validMap(data.reviews, list => Array.isArray(list) && list.every(validReview))) return null;
    if (data.generatedAt < readLocal('tm_review_snapshot', {}).generatedAt) return null;
    reviewSnapshot = data;
    saveLocal('tm_review_snapshot', data);
    return data;
  }) || reviewSnapshot || readLocal('tm_review_snapshot', {});
  const cached = readLocal('tm_reviews_' + slug, {});
  const items = snapshot.reviews?.[slug];
  if (!isCurrent() || !Array.isArray(items) || !items.length || snapshot.generatedAt < (cached.generatedAt || 0) ||
      (snapshot.generatedAt === cached.generatedAt && cached.until > Date.now())) return cachedReviews(slug);
  const list = items.slice(0, 15);
  storeReviews(slug, list, snapshot.generatedAt);
  return list;
}

let fullFeaturesMapPromise = null;
const featureGroups = new Map();
async function getToolFullFeatures(slug) {
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) return [];
  const key = slug[0];
  const version = catalog.featureVersions?.[key];
  const url = '/assets/tool-features/' + key + '.json' + (version ? '?v=' + encodeURIComponent(version) : '');
  if (!featureGroups.has(url)) {
    featureGroups.set(url, fetch(url).then((r) => r.ok ? r.json() : null).catch(() => null));
  }
  const group = await featureGroups.get(url);
  if (Array.isArray(group?.[slug])) return group[slug];
  // Older offline installs can still use their cached full catalog.
  if (version) return [];

  if (!fullFeaturesMapPromise) {
    fullFeaturesMapPromise = fetch('/tools_catalog.json')
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        const map = {};
        if (data && Array.isArray(data.tools)) {
          data.tools.forEach((t) => {
            if (t.slug && Array.isArray(t.features) && t.features.length > 0) {
              map[t.slug] = t.features;
            }
          });
        }
        return map;
      })
      .catch(() => ({}));
  }
  return fullFeaturesMapPromise.then((map) => map[slug] || []);
}

function attachToolOverview(tool, workspace) {
  if (!tool || !workspace) return;
  const old = workspace.querySelector('.tm-overview-box');
  if (old) old.remove();

  const box = document.createElement('section');
  box.className = 'tm-overview-box';
  box.setAttribute('aria-label', `About ${tool.name}`);
  box.style.cssText = 'margin-top:20px;padding:18px;border:1px solid var(--border-outer,rgba(148,163,184,0.28));border-radius:14px;background:var(--card-bg,rgba(255,255,255,0.03));';

  const heading = document.createElement('h3');
  heading.textContent = `About ${tool.name}`;
  heading.style.cssText = 'margin:0 0 8px;font-size:1.02rem;';
  box.appendChild(heading);

  if (tool.description) {
    const desc = document.createElement('p');
    desc.textContent = tool.description;
    desc.style.cssText = 'margin:0 0 12px;font-size:0.88rem;line-height:1.55;opacity:0.9;';
    box.appendChild(desc);
  }

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-bottom:14px;';

  // Quick 3-step How to Use
  const stepsCol = document.createElement('div');
  const stepsTitle = document.createElement('strong');
  stepsTitle.textContent = 'Quick How to Use';
  stepsTitle.style.cssText = 'display:block;font-size:0.86rem;margin-bottom:6px;';
  stepsCol.appendChild(stepsTitle);
  const ol = document.createElement('ol');
  ol.style.cssText = 'margin:0;padding-left:18px;font-size:0.84rem;line-height:1.55;opacity:0.9;';
  [
    `Enter your inputs or select options in ${tool.name}.`,
    'View instant results calculated locally in your browser.',
    'Copy, export, or bookmark this tool for quick access.'
  ].forEach((txt) => {
    const li = document.createElement('li');
    li.textContent = txt;
    ol.appendChild(li);
  });
  stepsCol.appendChild(ol);
  grid.appendChild(stepsCol);

  // Key Features from tools_catalog.json
  const feats = Array.isArray(tool.features) ? tool.features.filter(Boolean).slice(0, 6) : [];
  const featCol = document.createElement('div');
  const featTitle = document.createElement('strong');
  featTitle.textContent = 'Key Features';
  featTitle.style.cssText = 'display:block;font-size:0.86rem;margin-bottom:6px;';
  featCol.appendChild(featTitle);
  const ul = document.createElement('ul');
  ul.style.cssText = 'margin:0;padding-left:18px;font-size:0.84rem;line-height:1.55;opacity:0.9;';
  const fillFeatures = (arr) => {
    ul.textContent = '';
    arr.slice(0, 6).forEach((f) => {
      const li = document.createElement('li');
      li.textContent = f;
      ul.appendChild(li);
    });
  };
  if (feats.length > 0) {
    fillFeatures(feats);
  } else {
    fillFeatures([
      '100% client-side — no file or data upload',
      'Free forever with no sign-up required',
      'Fast and mobile-friendly on any device'
    ]);
    getToolFullFeatures(tool.slug).then((realFeats) => {
      if (realFeats.length > 0 && ul.isConnected) fillFeatures(realFeats);
    });
  }
  featCol.appendChild(ul);
  grid.appendChild(featCol);

  box.appendChild(grid);

  const foot = document.createElement('div');
  foot.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-top:10px;border-top:1px solid var(--border-outer,rgba(148,163,184,0.2));font-size:0.82rem;';

  const privacy = document.createElement('span');
  privacy.textContent = '🔒 Runs 100% locally in your browser. Zero uploads.';
  privacy.style.cssText = 'color:#10b981;font-weight:500;';

  const guide = document.createElement('a');
  guide.href = `/blog/${tool.slug}`;
  guide.textContent = 'Read Full Guide & FAQs →';
  guide.style.cssText = 'font-weight:600;text-decoration:none;color:#6366f1;';

  foot.appendChild(privacy);
  foot.appendChild(guide);
  box.appendChild(foot);

  workspace.appendChild(box);
}

function attachToolReviews(tool, workspace) {
  if (!tool || !workspace) return;
  const old = workspace.querySelector('.tm-reviews-box');
  if (old) old.remove();

  const box = document.createElement('section');
  box.className = 'tm-reviews-box';
  box.setAttribute('aria-label', 'User Ratings and Reviews');
  box.style.cssText = 'margin-top:24px;padding:18px;border:1px solid var(--border-outer,rgba(148,163,184,0.28));border-radius:14px;background:var(--card-bg,rgba(255,255,255,0.03));';

  const header = document.createElement('div');
  header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;';

  const title = document.createElement('h3');
  title.textContent = 'Ratings & Reviews';
  title.style.cssText = 'margin:0;font-size:1.05rem;';

  const summary = document.createElement('div');
  let reviewVersion = 0;
  const curStats = sharedToolRatings[tool.slug];
  if (curStats && curStats.count > 0) {
    const avg = curStats.sum / curStats.count;
    summary.textContent = `★ ${avg.toFixed(1)} / 5 (${curStats.count} ${curStats.count === 1 ? 'review' : 'reviews'})`;
    summary.style.cssText = `font-size:0.84rem;font-weight:700;padding:4px 12px;border-radius:999px;background:${ratingColor(avg)};color:#ffffff;box-shadow:0 2px 8px rgba(22,163,74,0.22);`;
  } else {
    summary.textContent = 'Be the first to rate this tool';
    summary.style.cssText = 'font-size:0.86rem;font-weight:600;color:var(--text-muted,#64748b);';
  }

  header.appendChild(title);
  header.appendChild(summary);
  box.appendChild(header);

  const ratedKey = 'tm_rated_' + tool.slug;
  const alreadyRated = localStorage.getItem(ratedKey) === '1';

  const formWrap = document.createElement('div');
  formWrap.style.cssText = 'display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:10px;background:rgba(148,163,184,0.08);margin-bottom:16px;';

  if (alreadyRated) {
    const thanks = document.createElement('p');
    thanks.textContent = 'Thank you for rating this tool! Your feedback helps others.';
    thanks.style.cssText = 'margin:0;font-size:0.88rem;color:#10b981;font-weight:500;';
    formWrap.appendChild(thanks);
  } else {
    let selected = 0;
    const starLabels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent!'];
    const starRow = document.createElement('div');
    starRow.style.cssText = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;';
    starRow.setAttribute('role', 'radiogroup');
    starRow.setAttribute('aria-label', 'Rate 1 to 5 stars');

    const starPrefix = document.createElement('span');
    starPrefix.textContent = 'Your Rating:';
    starPrefix.style.cssText = 'font-size:0.84rem;font-weight:600;color:var(--text-muted,#64748b);margin-right:4px;';
    starRow.appendChild(starPrefix);

    const starButtons = [];
    const starLabelEl = document.createElement('span');
    starLabelEl.style.cssText = 'font-size:0.82rem;font-weight:700;margin-left:6px;';

    const paintStars = (val) => {
      const col = ratingColor(val);
      starButtons.forEach((b, idx) => {
        const active = idx < val;
        b.textContent = active ? '★' : '☆';
        b.style.color = active ? col : 'var(--text-muted,#94a3b8)';
        b.style.transform = active ? 'scale(1.08)' : 'scale(1)';
        b.setAttribute('aria-checked', idx + 1 === selected ? 'true' : 'false');
      });
      starLabelEl.textContent = val > 0 ? starLabels[val] : '';
      starLabelEl.style.color = val > 0 ? col : '';
    };

    for (let i = 1; i <= 5; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '☆';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-label', `${i} star${i > 1 ? 's' : ''}`);
      btn.style.cssText = 'background:none;border:none;font-size:1.75rem;cursor:pointer;padding:2px 3px;line-height:1;color:var(--text-muted,#94a3b8);transition:transform 0.12s,color 0.12s;';
      btn.onmouseenter = () => paintStars(i);
      btn.onmouseleave = () => paintStars(selected);
      btn.onclick = () => { selected = i; paintStars(selected); };
      starButtons.push(btn);
      starRow.appendChild(btn);
    }
    starRow.appendChild(starLabelEl);

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.maxLength = 60;
    nameInput.placeholder = 'Public display name (optional)';
    nameInput.style.cssText = 'padding:9px 12px;border-radius:8px;border:1px solid var(--border-outer,rgba(148,163,184,0.35));background:var(--surface,#ffffff);color:inherit;font-size:0.88rem;';

    const commentInput = document.createElement('textarea');
    commentInput.maxLength = 500;
    commentInput.rows = 2;
    commentInput.dataset.kiloGrammarAttached = '1';
    commentInput.placeholder = 'Public review (no personal contact details)...';
    commentInput.style.cssText = 'padding:9px 12px;border-radius:8px;border:1px solid var(--border-outer,rgba(148,163,184,0.35));background:var(--surface,#ffffff);color:inherit;font-size:0.88rem;resize:vertical;';

    const actionRow = document.createElement('div');
    actionRow.style.cssText = 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;';

    const submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.className = 'btn-primary btn-sm';
    submitBtn.textContent = 'Submit Review';
    submitBtn.style.cssText = 'padding:8px 18px;font-weight:700;border-radius:8px;opacity:1;cursor:pointer;';

    const statusEl = document.createElement('span');
    statusEl.style.cssText = 'font-size:0.82rem;';

    actionRow.appendChild(submitBtn);
    actionRow.appendChild(statusEl);

    formWrap.appendChild(starRow);
    formWrap.appendChild(nameInput);
    formWrap.appendChild(commentInput);
    formWrap.appendChild(actionRow);

    submitBtn.onclick = async () => {
      if (selected < 1 || selected > 5) {
        statusEl.textContent = 'Please select 1 to 5 stars first.';
        statusEl.style.color = '#ef4444';
        return;
      }
      submitBtn.disabled = true;
      statusEl.textContent = 'Submitting...';
      statusEl.style.color = 'var(--text-muted,#94a3b8)';
      const cleanName = (nameInput.value || '').trim().slice(0, 60) || 'Anonymous';
      const cleanComment = (commentInput.value || '').trim().slice(0, 500);
      const revId = `${tool.slug}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`.slice(0, 120);
      const revDoc = `projects/${FS_PROJECT}/databases/(default)/documents/tool_reviews/${revId}`;
      const statDoc = `projects/${FS_PROJECT}/databases/(default)/documents/tool_rating_stats/${tool.slug}`;

      try {
        if (useCommunityGateway()) {
          await sendCommunity('rating', {slug:tool.slug,rating:selected,name:cleanName,comment:cleanComment});
          try { localStorage.setItem(ratedKey, '1'); } catch {}
          formWrap.textContent='';
          const notice=document.createElement('p');notice.textContent='Thank you! Your review was received. Public totals update with the next verified snapshot.';notice.style.color='#10b981';formWrap.appendChild(notice);
          return;
        }
        const res = await fetch(`${FS_BASE}:commit?key=${encodeURIComponent(FS_KEY)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            writes: [
              {
                update: {
                  name: revDoc,
                  fields: {
                    slug: { stringValue: tool.slug },
                    rating: { integerValue: String(selected) },
                    name: { stringValue: cleanName },
                    comment: { stringValue: cleanComment }
                  }
                },
                currentDocument: { exists: false },
                updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }]
              },
              {
                update: {
                  name: statDoc,
                  fields: { slug: { stringValue: tool.slug } }
                },
                updateMask: { fieldPaths: ['slug'] },
                updateTransforms: [
                  { fieldPath: 'ratingSum', increment: { integerValue: String(selected) } },
                  { fieldPath: 'ratingCount', increment: { integerValue: '1' } },
                  { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }
                ]
              }
            ]
          })
        });
        if (!res.ok) throw new Error('Failed');

        try { localStorage.setItem(ratedKey, '1'); } catch {}
        const prev = sharedToolRatings[tool.slug] || { sum: 0, count: 0 };
        const [sum, count] = await committedTotals(res, 1);
        // Firestore returns legacy totals; merge the separately known gateway component.
        // Retain a larger last-good total rather than inventing another increment.
        const overlay=communityCachedTotals.ratings[tool.slug]||{sum:0,count:0};
        const mergedCount=count+overlay.count,mergedSum=sum+overlay.sum;
        const next = sum > 0 && count > 0
          ? (mergedCount>=prev.count?{sum:mergedSum,count:mergedCount}:prev)
          : (prev.count>0?prev:{sum:selected,count:1});
        reviewVersion++;
        reviewRequests.delete(tool.slug);

        sharedToolRatings[tool.slug] = next;
        try { localStorage.setItem('tm_cached_ratings', JSON.stringify(sharedToolRatings)); } catch {}
        const nextAvg = next.sum / next.count;
        summary.textContent = `★ ${nextAvg.toFixed(1)} / 5 (${next.count} ${next.count === 1 ? 'review' : 'reviews'})`;
        summary.style.color = ratingColor(nextAvg);
        document.querySelectorAll(`.tc-rating[data-slug="${tool.slug}"]`).forEach((node) => {
          applyCardRating(tool.slug, node);
        });
        syncTopToolRating(tool.slug);

        formWrap.textContent = '';
        const thanks = document.createElement('p');
        thanks.textContent = 'Thank you! Your review has been posted.';
        thanks.style.cssText = 'margin:0;font-size:0.88rem;color:#10b981;font-weight:500;';
        formWrap.appendChild(thanks);

        const newItem = { rating: selected, name: cleanName, comment: cleanComment, createdAt: new Date().toISOString() };
        storeReviews(tool.slug, [newItem, ...cachedReviews(tool.slug)].slice(0, 15), Date.now());
        listWrap.prepend(renderReviewItem(newItem));
        emptyMsg.style.display = 'none';
        if (box.isConnected) injectAggregateRatingSchema(tool, next, [newItem]);
      } catch {
        submitBtn.disabled = false;
        statusEl.textContent = 'Could not submit right now. Please try again.';
        statusEl.style.color = '#ef4444';
      }
    };
  }

  box.appendChild(formWrap);

  const listWrap = document.createElement('div');
  listWrap.style.cssText = 'display:flex;flex-direction:column;gap:10px;';

  const emptyMsg = document.createElement('p');
  emptyMsg.setAttribute('role', 'status');
  emptyMsg.style.cssText = 'margin:0;font-size:0.85rem;color:var(--text-muted,#94a3b8);';
  listWrap.appendChild(emptyMsg);
  box.appendChild(listWrap);

  workspace.appendChild(box);

  const renderReviewItem = (r) => {
    const item = document.createElement('div');
    item.style.cssText = 'padding:10px 12px;border-radius:10px;border:1px solid var(--border-outer,rgba(148,163,184,0.2));';
    const top = document.createElement('div');
    top.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;';
    const who = document.createElement('strong');
    who.textContent = r.name || 'Anonymous';
    who.style.cssText = 'font-size:0.86rem;';
    const stars = document.createElement('span');
    stars.textContent = '★'.repeat(Math.max(1, Math.min(5, r.rating))) + '☆'.repeat(Math.max(0, 5 - r.rating));
    stars.style.cssText = `color:${ratingColor(r.rating)};font-size:0.85rem;letter-spacing:1px;`;
    top.appendChild(who);
    top.appendChild(stars);
    item.appendChild(top);
    if (r.comment) {
      const p = document.createElement('p');
      p.textContent = r.comment;
      p.style.cssText = 'margin:0;font-size:0.85rem;line-height:1.45;opacity:0.9;';
      item.appendChild(p);
    }
    return item;
  };

  const showReviews = document.createElement('button');
  showReviews.type = 'button';
  showReviews.className = 'btn-ghost btn-sm';
  showReviews.textContent = 'Read reviews';
  box.insertBefore(showReviews, listWrap);
  injectAggregateRatingSchema(tool, curStats, []);
  if (!curStats && statsSnapshotPromise) {
    statsSnapshotPromise.then(() => {
      const info = sharedToolRatings[tool.slug];
      if (!box.isConnected || !info?.count || reviewVersion) return;
      const average = info.sum / info.count;
      summary.textContent = `★ ${average.toFixed(1)} / 5 (${info.count} ${info.count === 1 ? 'review' : 'reviews'})`;
      if (activeToolSlug === tool.slug) injectAggregateRatingSchema(tool, info, []);
    });
  }
  showReviews.onclick = async () => {
    const version = reviewVersion;
    showReviews.disabled = true;
    showReviews.textContent = 'Loading reviews…';
    const reviews = await fetchToolReviews(tool.slug);
    if (!box.isConnected) return;
    showReviews.disabled = false;
    if (version !== reviewVersion || !reviews) {
      showReviews.textContent = reviews ? 'Read reviews' : 'Could not load reviews. Try again';
      return;
    }
    showReviews.remove();
    listWrap.textContent = '';
    if (reviews.length) {
      reviews.forEach((r) => listWrap.appendChild(renderReviewItem(r)));
    } else {
      emptyMsg.style.display = '';
      emptyMsg.textContent = 'No reviews yet.';
      listWrap.appendChild(emptyMsg);
    }
    injectAggregateRatingSchema(tool, sharedToolRatings[tool.slug], reviews);
  };
}

let cancelView = () => {};
function startActiveView(slug) {
  cancelView();
  if (isBotVisitor() || isNativeMayaWebView()) return;
  let remaining = 10000, started, timer;
  function pause() {
    clearTimeout(timer);
    if (started != null) remaining -= performance.now() - started;
    started = null;
  }
  function resume() {
    pause();
    if (document.hidden || activeToolSlug !== slug) return;
    started = performance.now();
    timer = setTimeout(() => {
      stop();
      if (!document.hidden && activeToolSlug === slug) void incrementSharedWebView(slug);
    }, Math.ceil(remaining));
  }
  function stop() {
    pause();
    document.removeEventListener('visibilitychange', resume);
    window.removeEventListener('pagehide', stop);
  }
  cancelView = stop;
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('pagehide', stop);
  resume();
}
async function reserveWrite(key, limit) {
  return serialized(key, () => {
    const now = Date.now();
    const old = readLocal(key, []);
    const recent = (Array.isArray(old) ? old : [old]).filter(t => now - t < 24 * HOUR);
    if (recent.length >= limit) return false;
    return saveLocal(key, [...recent, now]);
  }).catch(() => false);
}
async function incrementSharedWebView(slug) {
  if (!slug || isBotVisitor() || isNativeMayaWebView() || !(await reserveWrite('tm_view_ts_' + slug, 1))) return;
  if (useCommunityGateway()) {
    // Counts refresh from the merged CDN snapshot. Never fall back to a public database write.
    try { await sendCommunity('view',{slug}); } catch {}
    return;
  }
  const docName = `projects/${FS_PROJECT}/databases/(default)/documents/tool_stats/${slug}`;
  fetch(`${FS_BASE}:commit?key=${encodeURIComponent(FS_KEY)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      writes: [{
        update: { name: docName, fields: { slug: { stringValue: slug } } },
        updateMask: { fieldPaths: ['slug'] },
        updateTransforms: [
          { fieldPath: 'views', increment: { integerValue: '1' } },
          { fieldPath: 'webViews', increment: { integerValue: '1' } },
          { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }
        ]
      }]
    })
  }).then(async (res) => {
    if (!res.ok) return;
    const [legacyViews] = await committedTotals(res, 0);
    if (!Number.isSafeInteger(legacyViews) || legacyViews < 1) return;
    const views=Math.max(legacyViews+(communityCachedTotals.stats[slug]||0),sharedToolViews[slug]||0);
    sharedToolViews[slug] = views;
    localStorage.setItem('tm_cached_stats', JSON.stringify(sharedToolViews));
    sessionStorage.setItem('tm_views_' + slug, String(views));
    document.querySelectorAll(`.tc-views[data-slug="${slug}"]`).forEach((node) => {
      node.textContent = `👁 ${views.toLocaleString()} views`;
    });
  }).catch(() => {});
}

async function openTool(tool, push = true) {
  cancelView();
  void loadSharedToolRatings();
  if (push) {
    toolHistoryDepth++;
    history.pushState({ slug: tool.slug, depth: toolHistoryDepth }, '', `/tools/${tool.slug}`);
  }
  bumpCatUsage(tool.category);
  bumpToolUsage(tool.slug);
  activeToolSlug = tool.slug;
  applyToolMeta(tool);
  trackPageView(`${tool.name} — Tools Maya tool`, `/tools/${tool.slug}`);
  const selected = hs.select(tool);
  const toolView = el('tool-view');
  toolView.classList.remove('hidden');
  toolView.style.setProperty('--cat-color', getCatColor(tool.category));
  toolView.style.setProperty('--cat-color-2', getCatColor2(tool.category));
  const beta = isToolBeta(tool);
  const badge = el('tool-badge');
  if (badge) {
    badge.textContent = beta ? 'Beta' : 'Runs Locally';
    badge.style.background = beta ? 'rgba(245,158,11,0.18)' : '';
    badge.style.color = beta ? '#b45309' : '';
    const info = betaInfo.get(tool.slug);
    badge.title = beta
      ? `Beta: ${info ? info.reason : 'issue reported, fix in progress'}`
      : 'Tool runs locally in your browser';
  }
function syncToolBreadcrumb(tool) {
  const titleEl = el('active-tool-title');
  if (!titleEl || !tool) return;
  let nav = document.getElementById('active-tool-breadcrumb');
  if (!nav) {
    nav = document.createElement('nav');
    nav.id = 'active-tool-breadcrumb';
    nav.setAttribute('aria-label', 'Breadcrumb');
    nav.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:8px;font-size:0.8rem;color:var(--text-muted,#94a3b8);';
    titleEl.insertAdjacentElement('beforebegin', nav);
  }
  nav.textContent = '';

  const makeLink = (label, onClick) => {
    const a = document.createElement('a');
    a.href = '#';
    a.textContent = label;
    a.style.cssText = 'color:inherit;text-decoration:none;opacity:0.85;cursor:pointer;';
    a.onmouseenter = () => { a.style.textDecoration = 'underline'; };
    a.onmouseleave = () => { a.style.textDecoration = 'none'; };
    a.onclick = (e) => {
      e.preventDefault();
      onClick();
    };
    return a;
  };
  const sep = () => {
    const s = document.createElement('span');
    s.textContent = '›';
    s.style.opacity = '0.5';
    return s;
  };
  const goDirectory = (opts) => {
    showDirectory(true);
    viewCategories = Boolean(opts && opts.viewCategories);
    activeCategory = (opts && opts.category) || 'All';
    activeSort = 'popular';
    currentPage = 1;
    renderCategories();
    renderGrid();
    try {
      if (opts && opts.category && opts.category !== 'All') {
        history.replaceState(null, '', '?cat=' + encodeURIComponent(opts.category));
      } else if (opts && opts.viewCategories) {
        history.replaceState(null, '', '?cat=all-categories');
      } else {
        history.replaceState({}, '', '/');
      }
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  nav.appendChild(makeLink('Home', () => goDirectory({ category: 'All' })));
  nav.appendChild(sep());
  nav.appendChild(makeLink('Tools', () => goDirectory({ viewCategories: true, category: 'All' })));
  nav.appendChild(sep());
  nav.appendChild(makeLink(trCat(tool.category), () => goDirectory({ category: tool.category })));
  nav.appendChild(sep());
  const cur = document.createElement('span');
  cur.textContent = tool.name;
  cur.style.cssText = 'font-weight:600;color:var(--text,inherit);opacity:1;';
  cur.setAttribute('aria-current', 'page');
  nav.appendChild(cur);

  // SEO BreadcrumbList JSON-LD
  const oldLd = document.getElementById('tm-breadcrumb-jsonld');
  if (oldLd) oldLd.remove();
  const ld = document.createElement('script');
  ld.id = 'tm-breadcrumb-jsonld';
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://toolsmaya.com/' },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: 'https://toolsmaya.com/?cat=all-categories' },
      { '@type': 'ListItem', position: 3, name: tool.category, item: `https://toolsmaya.com/?cat=${encodeURIComponent(tool.category)}` },
      { '@type': 'ListItem', position: 4, name: tool.name, item: `https://toolsmaya.com/tools/${tool.slug}` }
    ]
  });
  document.head.appendChild(ld);
}

  el('active-tool-title').textContent = tool.name;
  syncToolBreadcrumb(tool);
  syncTopToolRating(tool.slug);
  el('active-tool-desc').textContent = tool.description;
  const guideLink = el('tool-guide-link');
  if (guideLink) {
    guideLink.href = `/blog/${tool.slug}`;
    guideLink.setAttribute('aria-label', `How to use ${tool.name} — read the guide`);
  }
  const bmBtn = el('tool-bookmark-btn');
  if (bmBtn) {
    const BM_KEY = 'toolsmaya_bookmarks';
    const getBm = () => { try { return JSON.parse(localStorage.getItem(BM_KEY) || '[]'); } catch { return []; } };
    const syncBm = () => {
      const saved = getBm().includes(tool.slug);
      bmBtn.textContent = saved ? '★ Bookmarked' : '☆ Bookmark';
      bmBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    };
    syncBm();
    bmBtn.onclick = () => {
      const list = getBm();
      const idx = list.indexOf(tool.slug);
      if (idx >= 0) list.splice(idx, 1);
      else list.push(tool.slug);
      try { localStorage.setItem(BM_KEY, JSON.stringify(list)); } catch {}
      syncBm();
    };
  }
  el('report-status').textContent = '';
  renderRelatedTools(tool);

  const { workspace, loaded, token } = selected;
  if (!loaded) {
    const loading = document.createElement('p');
    loading.textContent = 'Loading tool...';
    workspace.replaceChildren(loading);
    try {
      const moduleURL = new URL(`/tools/${tool.slug}.js`, location.origin);
      if (RUNTIME_VERSION) moduleURL.searchParams.set('v', RUNTIME_VERSION);
      const mod = await import(moduleURL.href);
      if (!hs.isCurrent(token)) return;
      workspace.replaceChildren();
      mod.mount(workspace);
      attachShareAndEmbed(tool, workspace);
      attachToolOverview(tool, workspace);
      attachToolReviews(tool, workspace);
      hs.loaded(token);
    } catch (err) {
      if (!hs.isCurrent(token)) return;
      const message = document.createElement('p');
      message.textContent = 'Failed to load tool.';
      workspace.replaceChildren(message);
      logIssue(tool.slug, err.message);
      return;
    }
  }
  if (activeToolSlug === tool.slug) startActiveView(tool.slug);
}

function attachShareAndEmbed(tool, workspace) {
  const params = new URLSearchParams(location.search);
  const rawState = params.get('s');
  if (rawState) {
    const restoreState = () => {
      try {
        const vals = JSON.parse(decodeURIComponent(escape(atob(rawState))));
        const fields = workspace.querySelectorAll('input, select, textarea');
        fields.forEach((f, i) => {
          if (vals[i] === undefined) return;
          if (f.type === 'checkbox' || f.type === 'radio') f.checked = Boolean(vals[i]);
          else f.value = vals[i];
          f.dispatchEvent(new Event('input', { bubbles: true }));
          f.dispatchEvent(new Event('change', { bubbles: true }));
        });
      } catch {}
    };
    restoreState();
    requestAnimationFrame(restoreState);
  }

  const bar = document.createElement('div');
  bar.className = 'maya-share-bar';

  const uniformBtnStyle = (bg, color, border) =>
    `height:44px;padding:4px 6px;font-size:0.74rem;font-weight:700;line-height:1.15;text-align:center;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:normal;width:100%;box-sizing:border-box;cursor:pointer;text-decoration:none;background:var(--card-bg,#ffffff);color:${color};border:2px solid ${border};box-shadow:0 1px 3px rgba(0,0,0,0.06);transition:transform 0.15s ease,opacity 0.15s ease;`;

  const shareBtn = document.createElement('button');
  shareBtn.type = 'button';
  shareBtn.style.cssText = uniformBtnStyle('rgba(79,70,229,0.14)', '#3730a3', '#4f46e5');
  shareBtn.textContent = '🔗 Copy Result Link';
  shareBtn.onclick = async () => {
    let url = `${location.origin}/tools/${tool.slug}`;
    try {
      const vals = [...workspace.querySelectorAll('input, select, textarea')].map(f =>
        (f.type === 'checkbox' || f.type === 'radio') ? f.checked : f.value
      );
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(vals))));
      url = `${location.origin}/tools/${tool.slug}?s=${encodeURIComponent(encoded)}`;
    } catch {}
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch {}
    }
    if (!copied) {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try { copied = document.execCommand('copy'); } catch {}
      ta.remove();
    }
    shareBtn.textContent = copied ? '✅ Link Copied!' : '❌ Copy Failed';
    setTimeout(() => { shareBtn.textContent = '🔗 Copy Result Link'; }, 2000);
  };

  const shareToolBtn = document.createElement('button');
  shareToolBtn.type = 'button';
  shareToolBtn.style.cssText = uniformBtnStyle('rgba(2,132,199,0.14)', '#075985', '#0284c7');
  shareToolBtn.textContent = '📤 Share';
  shareToolBtn.onclick = async () => {
    const url = `${location.origin}/tools/${tool.slug}`;
    if (navigator.share) {
      try { await navigator.share({ title: tool.name, url }); return; } catch {}
    }
    navigator.clipboard?.writeText(url);
    shareToolBtn.textContent = '✅ Shared Link Copied!';
    setTimeout(() => { shareToolBtn.textContent = '📤 Share'; }, 2000);
  };

  const suggestBtn = document.createElement('button');
  suggestBtn.type = 'button';
  suggestBtn.style.cssText = uniformBtnStyle('rgba(124,58,237,0.14)', '#5b21b6', '#7c3aed');
  suggestBtn.textContent = '🐞 Bug / Idea';
  suggestBtn.onclick = () => openSuggestModal(tool);

  const guideLink = document.createElement('a');
  guideLink.href = `/blog/${tool.slug}`;
  guideLink.style.cssText = uniformBtnStyle('rgba(5,150,105,0.14)', '#065f46', '#059669');
  guideLink.textContent = '📖 How to Work';
  guideLink.setAttribute('aria-label', `How to use ${tool.name} — read the guide`);

  const BM_KEY = 'toolsmaya_bookmarks';
  const getBm = () => { try { return JSON.parse(localStorage.getItem(BM_KEY) || '[]'); } catch { return []; } };
  const bookmarkBtn = document.createElement('button');
  bookmarkBtn.type = 'button';
  bookmarkBtn.style.cssText = uniformBtnStyle('rgba(217,119,6,0.14)', '#92400e', '#d97706');
  const syncWorkspaceBm = () => {
    const saved = getBm().includes(tool.slug);
    bookmarkBtn.textContent = saved ? '★ Bookmarked' : '⭐ Bookmark';
    bookmarkBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    const footerBm = document.getElementById('tool-bookmark-btn');
    if (footerBm && activeToolSlug === tool.slug) {
      footerBm.textContent = saved ? '★ Bookmarked' : '☆ Bookmark';
      footerBm.setAttribute('aria-pressed', saved ? 'true' : 'false');
    }
  };
  syncWorkspaceBm();
  bookmarkBtn.onclick = () => {
    const list = getBm();
    const idx = list.indexOf(tool.slug);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(tool.slug);
    try { localStorage.setItem(BM_KEY, JSON.stringify(list)); } catch {}
    syncWorkspaceBm();
  };

  const footerGuide = document.getElementById('tool-guide-link');
  const footerBookmark = document.getElementById('tool-bookmark-btn');
  const reportBtn = document.getElementById('report-issue-btn');
  if (footerGuide) footerGuide.style.display = 'none';
  if (footerBookmark) footerBookmark.style.display = 'none';
  if (reportBtn) reportBtn.style.display = 'none';

  [guideLink, shareBtn, bookmarkBtn, shareToolBtn, suggestBtn].forEach((node) => {
    if (node) bar.appendChild(node);
  });
  workspace.appendChild(bar);
}

function openSuggestModal(tool) {
  const existing = document.getElementById('maya-suggest-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'maya-suggest-modal';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.65);backdrop-filter:blur(4px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';

  const card = document.createElement('div');
  card.style.cssText = 'background:var(--bg,#111827);color:var(--text,#f9fafb);border:1px solid var(--border,rgba(255,255,255,0.15));border-radius:16px;max-width:460px;width:100%;padding:22px;box-shadow:0 20px 50px rgba(0,0,0,0.4);';

  const header = document.createElement('div');
  header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;';
  const title = document.createElement('h3');
  title.textContent = '🐞 Bug Report & Suggestion';
  title.style.cssText = 'margin:0;font-size:1.15rem;font-weight:700;';
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '✕';
  closeBtn.style.cssText = 'background:transparent;border:none;color:var(--text,#f9fafb);font-size:1.2rem;cursor:pointer;padding:4px 8px;';
  closeBtn.onclick = () => overlay.remove();
  header.append(title, closeBtn);

  const tabs = document.createElement('div');
  tabs.style.cssText = `display:grid;grid-template-columns:${tool ? '1fr 1fr 1fr' : '1fr 1fr'};gap:8px;margin-bottom:14px;`;
  const tabNew = document.createElement('button');
  tabNew.type = 'button';
  tabNew.textContent = 'New Tool';
  const tabThis = document.createElement('button');
  tabThis.type = 'button';
  tabThis.textContent = 'Update Tool';
  if (!tool) tabThis.style.display = 'none';
  const tabBug = document.createElement('button');
  tabBug.type = 'button';
  tabBug.textContent = 'Report Bug';

  let mode = tool ? 'this' : 'new';
  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:2px solid #475569;font-weight:600;background:var(--card-bg,rgba(255,255,255,0.05));color:var(--text,#f9fafb);font-size:0.92rem;margin-bottom:12px;';

  const descInput = document.createElement('textarea');
  descInput.rows = 4;
  descInput.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:2px solid #475569;font-weight:600;background:var(--card-bg,rgba(255,255,255,0.05));color:var(--text,#f9fafb);font-size:0.92rem;margin-bottom:12px;resize:vertical;';

  const emailInput = document.createElement('input');
  emailInput.type = 'email';
  emailInput.placeholder = "Optional email (for owner contact)";
  emailInput.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:2px solid #475569;font-weight:600;background:var(--card-bg,rgba(255,255,255,0.05));color:var(--text,#f9fafb);font-size:0.92rem;margin-bottom:14px;';

  const statusMsg = document.createElement('div');
  statusMsg.style.cssText = 'font-size:0.88rem;margin-bottom:10px;min-height:20px;font-weight:600;';

  const syncTabs = () => {
    const activeStyle = 'padding:9px 8px;border-radius:10px;font-size:0.83rem;font-weight:700;cursor:pointer;background:#7c3aed;color:#fff;border:1.5px solid #8b5cf6;';
    const idleStyle = 'padding:9px 8px;border-radius:10px;font-size:0.83rem;font-weight:600;cursor:pointer;background:transparent;color:var(--text,#f9fafb);border:1.5px solid var(--border,rgba(128,128,128,0.3));';
    tabNew.style.cssText = mode === 'new' ? activeStyle : idleStyle;
    tabThis.style.cssText = mode === 'this' ? activeStyle : idleStyle;
    tabBug.style.cssText = mode === 'bug' ? activeStyle : idleStyle;
    if ((mode === 'this' || mode === 'bug') && tool) {
      nameInput.value = tool.name || '';
      nameInput.readOnly = true;
      nameInput.style.opacity = '0.8';
      descInput.placeholder = mode === 'bug'
        ? 'Describe the bug or issue you found in this tool...'
        : 'What should be fixed or added to this tool?';
    } else {
      nameInput.value = '';
      nameInput.readOnly = false;
      nameInput.style.opacity = '1';
      nameInput.placeholder = mode === 'bug' ? 'Which tool or page has the bug?' : 'Enter new tool name...';
      descInput.placeholder = mode === 'bug'
        ? 'Describe the bug or issue you found...'
        : 'Describe what kind of tool you want and its features...';
    }
  };

  tabNew.onclick = () => { mode = 'new'; syncTabs(); };
  tabThis.onclick = () => { mode = 'this'; syncTabs(); };
  tabBug.onclick = () => { mode = 'bug'; syncTabs(); };
  tabs.append(tabNew, tabThis, tabBug);
  syncTabs();

  const submitBtn = document.createElement('button');
  submitBtn.type = 'button';
  submitBtn.textContent = 'Submit Suggestion';
  submitBtn.style.cssText = 'width:100%;padding:12px;border-radius:10px;border:none;background:linear-gradient(135deg,#6366f1,#7c3aed);color:#fff;font-size:0.95rem;font-weight:700;cursor:pointer;box-shadow:0 6px 16px rgba(124,58,237,0.28);';

  submitBtn.onclick = async () => {
    const tName = nameInput.value.trim();
    const details = descInput.value.trim();
    const userEmail = emailInput.value.trim();
    if (!tName || !details) {
      statusMsg.style.color = '#f43f5e';
      statusMsg.textContent = 'Please fill in both Tool Name and Details.';
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    statusMsg.textContent = '';

    const typeLabel = mode === 'new' ? 'NEW TOOL SUGGESTION' : mode === 'bug' ? 'BUG REPORT' : 'EXISTING TOOL UPDATE / FIX';
    const subject = `[Tools Maya] ${mode === 'new' ? 'New Tool' : mode === 'bug' ? 'Bug Report' : 'Update Tool'}: ${tName}`;

    try {
      if (useCommunityGateway()) {
        const result=await sendCommunity('suggestion',{toolName:tName,type:mode==='this'?'update':mode,email:userEmail,message:details});
        rememberCommunitySuggestion('gw_'+result.id,tName);
        statusMsg.style.color='#10b981';statusMsg.textContent='Submitted to the owner for review.';submitBtn.textContent='Submitted ✓';setTimeout(()=>overlay.remove(),1800);return;
      }
      const sugId = 'sug_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      const approveUrl = `https://toolsmaya.com/admin-suggestion-approve?id=${encodeURIComponent(sugId)}`;
      const payload = {
        _subject: subject,
        _template: 'table',
        type: typeLabel,
        tool_name: tName,
        page_url: location.href,
        email: userEmail || 'Not provided',
        message: details,
        review_and_mark_live: approveUrl
      };

      const res = await fetch('https://formsubmit.co/ajax/Paresh101p@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === 'false' || data.success === false) {
        throw new Error(`HTTP ${res.status}`);
      }
      await backupSuggestion(sugId, tName, mode, userEmail, details);
      statusMsg.style.color = '#10b981';
      statusMsg.textContent = '✅ Submit ho gaya! Thank you for your suggestion.';
      submitBtn.textContent = 'Submitted ✓';
      setTimeout(() => overlay.remove(), 1800);
    } catch (err) {
      statusMsg.style.color = '#f43f5e';
      statusMsg.textContent = 'Could not send right now. Please try again.';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Suggestion';
    }
  };

  const etaNote = document.createElement('div');
  etaNote.style.cssText = 'margin-top:12px;padding:10px 12px;border-radius:10px;background:rgba(99,102,241,0.08);border:1px solid rgba(99,102,241,0.2);font-size:0.8rem;line-height:1.5;color:var(--text-muted,#475569);text-align:center;';
  etaNote.innerHTML = '⏱️ <strong>Fast Turnaround:</strong> Any new tool or improvement you suggest will be reviewed and added within <strong>24–48 hours</strong>. Please check back soon to try it out!';

  card.append(header, tabs, nameInput, descInput, emailInput, statusMsg, submitBtn, etaNote);
  overlay.appendChild(card);
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  document.body.appendChild(overlay);
}

function openReportModal(tool) {
  const existing = document.getElementById('maya-report-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'maya-report-modal';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.65);backdrop-filter:blur(4px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';

  const card = document.createElement('div');
  card.style.cssText = 'background:var(--bg,#111827);color:var(--text,#f9fafb);border:1px solid var(--border,rgba(255,255,255,0.15));border-radius:16px;max-width:460px;width:100%;padding:22px;box-shadow:0 20px 50px rgba(0,0,0,0.4);';

  const header = document.createElement('div');
  header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;';
  const title = document.createElement('h3');
  title.textContent = '🐞 Report Bug / Layout Issue';
  title.style.cssText = 'margin:0;font-size:1.15rem;font-weight:700;';
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '✕';
  closeBtn.style.cssText = 'background:transparent;border:none;color:var(--text,#f9fafb);font-size:1.2rem;cursor:pointer;padding:4px 8px;';
  closeBtn.onclick = () => overlay.remove();
  header.append(title, closeBtn);

  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.value = tool.name || '';
  nameInput.readOnly = true;
  nameInput.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:2px solid #475569;font-weight:600;background:var(--card-bg,rgba(255,255,255,0.05));color:var(--text,#f9fafb);font-size:0.92rem;margin-bottom:12px;opacity:0.8;';

  const descInput = document.createElement('textarea');
  descInput.rows = 4;
  descInput.placeholder = 'Describe the bug or layout issue in this tool...';
  descInput.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:2px solid #475569;font-weight:600;background:var(--card-bg,rgba(255,255,255,0.05));color:var(--text,#f9fafb);font-size:0.92rem;margin-bottom:12px;resize:vertical;';

  const emailInput = document.createElement('input');
  emailInput.type = 'email';
  emailInput.placeholder = "Optional email (for owner contact)";
  emailInput.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:2px solid #475569;font-weight:600;background:var(--card-bg,rgba(255,255,255,0.05));color:var(--text,#f9fafb);font-size:0.92rem;margin-bottom:14px;';

  const statusMsg = document.createElement('div');
  statusMsg.style.cssText = 'font-size:0.88rem;margin-bottom:10px;min-height:20px;font-weight:600;';

  const submitBtn = document.createElement('button');
  submitBtn.type = 'button';
  submitBtn.textContent = 'Submit Bug Report';
  submitBtn.style.cssText = 'width:100%;padding:11px;border-radius:10px;border:none;background:#e11d48;color:#fff;font-size:0.95rem;font-weight:700;cursor:pointer;';

  submitBtn.onclick = async () => {
    const details = descInput.value.trim();
    const userEmail = emailInput.value.trim();
    if (!details) {
      statusMsg.style.color = '#f43f5e';
      statusMsg.textContent = 'Please describe the bug or issue.';
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    statusMsg.textContent = '';

    try {
      if (useCommunityGateway()) {
        const result=await sendCommunity('suggestion',{toolName:tool.name,type:'bug',email:userEmail,message:details});
        rememberCommunitySuggestion('gw_'+result.id,tool.name);
        statusMsg.style.color='#10b981';statusMsg.textContent='Bug report submitted to the owner.';submitBtn.textContent='Submitted ✓';setTimeout(()=>overlay.remove(),1800);return;
      }
      const res = await fetch('https://formsubmit.co/ajax/Paresh101p@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: `[Tools Maya] Bug Report: ${tool.name}`,
          _template: 'table',
          type: 'BUG / LAYOUT ISSUE REPORT',
          tool_name: tool.name,
          page_url: location.href,
          email: userEmail || 'Not provided',
          message: details
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === 'false' || data.success === false) {
        throw new Error(`HTTP ${res.status}`);
      }
      const sugId = 'sug_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      await backupSuggestion(sugId, tool.name, 'bug', userEmail, details);
      statusMsg.style.color = '#10b981';
      statusMsg.textContent = '✅ Bug report submit ho gaya! Thank you.';
      submitBtn.textContent = 'Submitted ✓';
      setTimeout(() => overlay.remove(), 1800);
    } catch {
      statusMsg.style.color = '#f43f5e';
      statusMsg.textContent = 'Could not send right now. Please try again.';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Bug Report';
    }
  };

  card.append(header, nameInput, descInput, emailInput, statusMsg, submitBtn);
  overlay.appendChild(card);
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  document.body.appendChild(overlay);
}

function renderRelatedTools(current) {
  const others = catalog.tools.filter((t) => isToolVisible(t) && t.slug !== current.slug);
  const sameCat = others.filter((t) => t.category === current.category);
  const diffCat = others.filter((t) => t.category !== current.category);
  const picks = [...sameCat, ...diffCat].slice(0, 4);

  const grid = el('related-tools-grid');
  grid.innerHTML = '';
  const loggedIssues = JSON.parse(localStorage.getItem('toolsmaya_issues') || '[]');
  const issueSlugs = new Set(loggedIssues.map((i) => i.slug));
  picks.forEach((t) => {
    grid.appendChild(createToolCard(t, issueSlugs));
  });
}

function showDirectory(push = true) {
  const cameFromTool = Boolean(activeToolSlug);
  if (push && new URLSearchParams(window.location.search).has('tool')) {
    history.replaceState({}, '', window.location.pathname || '/');
  }
  toolHistoryDepth = 0;
  cancelView();
  activeToolSlug = null;
  resetMeta();
  if (cameFromTool) trackPageView(DEFAULT_TITLE, '/');
  hs.hide();
}

init();

// Backward-compatible alias for older tools referencing KiloShare
if (typeof window !== 'undefined' && window.MayaShare && !window.KiloShare) {
  window.KiloShare = window.MayaShare;
}

// Load shared Free AI Key Bar across all pages
if (!window.ToolsMayaAI && !document.querySelector('script[src*="ai-provider.js"]')) { const s = document.createElement('script'); s.src = '/ai-provider.js'; s.defer = true; document.head.appendChild(s); }

// Global fast date-input enhancer across all tools: type DD-MM-YYYY or pick Today/Calendar
(function initGlobalDateEnhancer() {
  function enhanceDateInput(inp) {
    if (!inp || inp.dataset.tmDateEnhanced) return;
    inp.dataset.tmDateEnhanced = '1';
    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex;gap:6px;align-items:center;margin-top:4px;flex-wrap:wrap;';
    const txt = document.createElement('input');
    txt.type = 'text';
    txt.placeholder = 'DD-MM-YYYY';
    txt.style.cssText = 'width:120px;padding:4px 8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.78rem;';
    const syncTextFromDate = () => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(inp.value)) {
        const [y, m, d] = inp.value.split('-');
        txt.value = `${d}-${m}-${y}`;
      } else {
        txt.value = '';
      }
    };
    syncTextFromDate();
    inp.addEventListener('change', syncTextFromDate);
    txt.addEventListener('input', () => {
      const raw = txt.value.trim();
      const digits = raw.replace(/\D/g, '');
      const m = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/) || (digits.length === 8 ? [null, digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)] : null);
      if (m) {
        const iso = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
        if (inp.value !== iso) {
          inp.value = iso;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    });
    const todayBtn = document.createElement('button');
    todayBtn.type = 'button';
    todayBtn.textContent = 'Today';
    todayBtn.style.cssText = 'padding:4px 8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--surface);color:var(--text);font-size:0.74rem;cursor:pointer;';
    todayBtn.addEventListener('click', () => {
      const now = new Date();
      const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      inp.value = iso;
      syncTextFromDate();
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    });
    bar.appendChild(txt);
    bar.appendChild(todayBtn);
    inp.insertAdjacentElement('afterend', bar);
  }
  const scan = () => document.querySelectorAll('#tool-workspace input[type="date"]').forEach(enhanceDateInput);
  const ws = document.getElementById('tool-workspace');
  if (ws && typeof MutationObserver !== 'undefined') {
    new MutationObserver(scan).observe(ws, { childList: true, subtree: true });
  }
  scan();
  document.addEventListener('click', (e) => {
    if (e.target.closest('#header-bug-idea-btn')) {
      const curTool = activeToolSlug ? catalog.tools.find((t) => t.slug === activeToolSlug) || null : null;
      openSuggestModal(curTool);
    }
  });
})();


async function backupSuggestion(id, name, type, email, message) {
  if (!(await reserveWrite('tm_suggestion_writes', 2))) return;
  try {
    const res = await fetch(`${FS_BASE}/suggestions?documentId=${encodeURIComponent(id)}&key=${encodeURIComponent(FS_KEY)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: {
        toolName: { stringValue: name }, type: { stringValue: type === 'this' ? 'update' : type },
        status: { stringValue: 'pending' }, email: { stringValue: email || '' }, message: { stringValue: message }
      } })
    });
    if (!res.ok) return;
    const saved = readLocal('tm_my_suggestions', []);
    saveLocal('tm_my_suggestions', [...saved, { id, name }].slice(-20));
  } catch {}
}

(async function checkSuggestionNotifications() {
  try {
    const seen = new Set(readLocal('tm_seen_suggestions', []));
    const list = readLocal('tm_my_suggestions', []).filter(item => item?.id && !seen.has(item.id));
    if (!list.length || isBotVisitor()) return;
    let live = readLocal('tm_live_suggestions', {});
    if (list.some(item => !live[item.id])) {
      const data = await downloadOnce('suggestions-status', 12, snapshot => {
        if (!validMap(snapshot.live, v => v?.status === 'live' && typeof v.toolUrl === 'string' &&
            /^\/\?tool=[a-z0-9-]*$/.test(v.toolUrl))) return null;
        const merged = { ...readLocal('tm_live_suggestions', {}), ...snapshot.live };
        saveLocal('tm_live_suggestions', merged);
        return merged;
      });
      live = data || readLocal('tm_live_suggestions', live);
    }
    for (const item of list) {
      const tUrl = live[item.id]?.toolUrl;
      if (live[item.id]?.status === 'live') {
        const b = document.createElement('div');
        b.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:99999;max-width:360px;background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;padding:16px 18px;border-radius:18px;box-shadow:0 16px 40px rgba(79,70,229,0.38);border:1px solid rgba(255,255,255,0.22);font-size:0.88rem;line-height:1.5;display:flex;gap:12px;align-items:flex-start;';
        let finalUrl = tUrl === "/?tool=" ? "" : tUrl;
        if (!finalUrl && typeof catalog !== 'undefined' && Array.isArray(catalog.tools)) {
          const q = (item.name || '').toLowerCase();
          const match = catalog.tools.find(t => (t.name || '').toLowerCase().includes(q) || q.includes((t.name || '').toLowerCase()));
          if (match) finalUrl = `/?tool=${encodeURIComponent(match.slug)}`;
        }
        const safeName = (item.name || 'Your Tool').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
        const isSafeUrl = finalUrl && (finalUrl.startsWith('/') || finalUrl.startsWith('https://'));
        const safeHref = isSafeUrl ? finalUrl.replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])) : '/tools/';
        const linkHtml = `<div style="margin-top:10px;"><a href="${safeHref}" style="display:inline-block;padding:6px 14px;background:#fff;color:#4f46e5;border-radius:10px;font-weight:700;text-decoration:none;font-size:0.82rem;box-shadow:0 4px 12px rgba(0,0,0,0.12);">Open Tool &rarr;</a></div>`;
        b.innerHTML = `<div style="width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;font-size:1.15rem;flex-shrink:0;">✨</div><div style="flex:1;"><div style="font-weight:700;font-size:0.9rem;margin-bottom:2px;">Maya from Tools Maya <span style="font-weight:500;opacity:0.85;font-size:0.78rem;">• just now</span></div><div>Hey! Good news 🎉 I've just made <b>${safeName}</b> live for you, just like you asked!</div>${linkHtml}</div><button style="background:transparent;border:none;color:rgba(255,255,255,0.8);font-size:1.1rem;cursor:pointer;padding:0;line-height:1;">✕</button>`;
        b.querySelector('button').onclick = () => {
          b.remove();
          seen.add(item.id);
          localStorage.setItem('tm_seen_suggestions', JSON.stringify([...seen]));
        };
        document.body.appendChild(b);
        break;
      }
    }
  } catch (e) {}
  document.addEventListener('click', (e) => {
    if (e.target.closest('#header-bug-idea-btn')) {
      const curTool = activeToolSlug ? catalog.tools.find((t) => t.slug === activeToolSlug) || null : null;
      openSuggestModal(curTool);
    }
  });
})();

// Old mail links only navigate. Opening a link must never approve a suggestion.
(function redirectLegacySuggestionApproval() {
  const id = new URLSearchParams(location.search).get('approve_sug');
  if (id === null) return;
  location.replace('/admin-suggestion-approve?id=' + encodeURIComponent(id));
})();


// === Tool Grid & List View Controls (4/6/8 Grid + 1/2 List) ===
(function initViewControls() {
  const grid = document.getElementById('tools-grid');
  const controls = document.getElementById('view-controls');
  if (!grid || !controls) return;

  const savedMode = localStorage.getItem('tm_grid_mode') || 'grid';
  const savedCols = localStorage.getItem('tm_grid_cols') || '4';

  function applyLayout(mode, cols) {
    grid.setAttribute('data-mode', mode);
    grid.setAttribute('data-cols', cols);
    controls.querySelectorAll('.vc-btn').forEach((btn) => {
      const match = btn.getAttribute('data-mode') === mode && btn.getAttribute('data-cols') === cols;
      btn.classList.toggle('active', match);
    });
    localStorage.setItem('tm_grid_mode', mode);
    localStorage.setItem('tm_grid_cols', cols);
  }

  controls.addEventListener('click', (e) => {
    const btn = e.target.closest('.vc-btn');
    if (!btn) return;
    applyLayout(btn.getAttribute('data-mode'), btn.getAttribute('data-cols'));
  });

  if (window.innerWidth <= 768 && savedCols !== '1' && savedCols !== '2') {
    applyLayout('list', '2');
  } else {
    applyLayout(savedMode, savedCols);
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('#header-bug-idea-btn')) {
      const curTool = activeToolSlug ? catalog.tools.find((t) => t.slug === activeToolSlug) || null : null;
      openSuggestModal(curTool);
    }
  });
})();

// === Category Sidebar (Top 30 + Show More/Less) ===
(function initCategorySidebar() {
  const sidebar = document.getElementById('cat-sidebar');
  const layout = sidebar && sidebar.closest('.cat-layout');
  if (!sidebar || !layout) return;

  let expanded = false;
  let cachedCats = null;
  let cachedCounts = {};

  async function renderSidebar() {
    if (!cachedCats) {
      try {
        let list = (typeof catalog !== 'undefined' && catalog && Array.isArray(catalog.tools) && catalog.tools.length) ? catalog.tools : null;
        if (!list) {
          const data = await loadDirectory();
          list = Array.isArray(data) ? data : (data.tools || []);
        }
        cachedCounts = {};
        list.forEach((t) => {
          if (t.category) cachedCounts[t.category] = (cachedCounts[t.category] || 0) + 1;
        });
        cachedCats = Object.keys(cachedCounts);
      } catch (e) {
        return;
      }
    }
    const cats = cachedCats;
    const visible = expanded ? cats : cats.slice(0, 30);

    sidebar.innerHTML = visible.map((cat) => {
      const isActive = typeof activeCategory !== 'undefined' && activeCategory === cat;
      const cnt = cachedCounts[cat] || 0;
      return `<button type="button" class="cat-sidebar-item${isActive ? ' active' : ''}" data-cat="${cat}"><span>${cat}</span><span style="opacity:.7;font-size:.75rem;">${cnt}</span></button>`;
    }).join('') + (cats.length > 30
      ? `<button type="button" class="cat-sidebar-toggle" id="cat-sidebar-more">${expanded ? 'Show Less ▲' : `Show More (${cats.length - 30}) ▼`}</button>`
      : '');
  }

  sidebar.addEventListener('click', (e) => {
    const moreBtn = e.target.closest('#cat-sidebar-more');
    if (moreBtn) {
      expanded = !expanded;
      renderSidebar();
      return;
    }
    const item = e.target.closest('.cat-sidebar-item');
    if (item) {
      const cat = item.getAttribute('data-cat');
      const cards = Array.from(document.querySelectorAll('#category-cards .category-card'));
      const match = cards.find((c) => {
        const title = c.querySelector('h3, .cat-card-title');
        return (c.getAttribute('data-category') === cat) || (title && title.textContent.trim().startsWith(cat));
      });
      if (match) {
        match.click();
      } else if (typeof selectCategory === 'function') {
        selectCategory(cat);
      }
      renderSidebar();
    }
  });

  function syncSidebar() {
    const cardsEl = document.getElementById('category-cards');
    const inAllCategories = Boolean(viewCategories || (cardsEl && !cardsEl.classList.contains('hidden')));
    const inRealCategory = Boolean(
      activeCategory &&
      activeCategory !== 'All' &&
      activeCategory !== '__FAV__' &&
      activeCategory !== '__AI__'
    );
    const show = inAllCategories || inRealCategory;
    sidebar.classList.toggle('hidden', !show);
    layout.classList.toggle('has-sidebar', show);
    if (show) renderSidebar();
  }

  // Show sidebar when View All Categories or a specific category is active
  const observer = new MutationObserver(syncSidebar);

  ['category-cards', 'category-header'].forEach((id) => {
    const target = document.getElementById(id);
    if (target) observer.observe(target, { attributes: true, attributeFilter: ['class'] });
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('.view-all-btn, #back-to-categories, .cat-sidebar-item, #category-tabs .cat-tab')) {
      setTimeout(syncSidebar, 50);
    }
  });

  syncSidebar();
  document.addEventListener('click', (e) => {
    if (e.target.closest('#header-bug-idea-btn')) {
      const curTool = activeToolSlug ? catalog.tools.find((t) => t.slug === activeToolSlug) || null : null;
      openSuggestModal(curTool);
    }
  });
})();

// === Persist Category Page in URL (?cat=...) across Refresh ===
(function initCategoryUrlSync() {
  const params = new URLSearchParams(window.location.search);
  const initialCat = params.get('cat');

  document.addEventListener('click', (e) => {
    const sideItem = e.target.closest('.cat-sidebar-item');
    if (sideItem) {
      const cat = sideItem.getAttribute('data-cat');
      if (cat) history.replaceState(null, '', '?cat=' + encodeURIComponent(cat));
      return;
    }
    const viewAll = e.target.closest('.view-all-btn');
    if (viewAll) {
      history.replaceState(null, '', '?cat=all-categories');
      return;
    }
    const backBtn = e.target.closest('#back-to-categories');
    if (backBtn) {
      history.replaceState(null, '', '?cat=all-categories');
      return;
    }
    const tab = e.target.closest('#category-tabs .cat-tab:not(.view-all-btn)');
    if (tab && window.location.search.includes('cat=')) {
      history.replaceState(null, '', window.location.pathname);
    }
  });

  if (initialCat) {
    const timer = setInterval(() => {
      const ready = (typeof catalog !== 'undefined' && catalog && Array.isArray(catalog.tools) && catalog.tools.length > 0);
      if (ready) {
        clearInterval(timer);
        if (initialCat === 'all-categories') {
          const viewAllBtn = document.querySelector('.view-all-btn');
          if (viewAllBtn) viewAllBtn.click();
        } else if (typeof selectCategory === 'function') {
          selectCategory(initialCat);
        } else {
          // fallback: set category directly
          activeCategory = initialCat;
          viewCategories = false;
          renderCategories();
          renderGrid();
        }
      }
    }, 80);
    setTimeout(() => clearInterval(timer), 8000);
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('#header-bug-idea-btn')) {
      const curTool = activeToolSlug ? catalog.tools.find((t) => t.slug === activeToolSlug) || null : null;
      openSuggestModal(curTool);
    }
  });
})();
