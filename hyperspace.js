import { pulseNeon, pulseAction } from './preview-effects.js?v=neon-v7';
// Shared adaptive window manager — original tool modules mount unmodified.
export function createHyperspace({ open, home, getCatColors }) {
  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n };
  const view = document.getElementById('tool-view');
  const stage = make('div', 'hs-stage'); stage.hidden = true;
  const backdrop = make('div', 'hs-backdrop');
  const win = make('section', 'hs-window'); win.setAttribute('role', 'dialog'); win.setAttribute('aria-modal', 'true'); win.setAttribute('aria-labelledby', 'active-tool-title');
  const bar = make('div', 'hs-windowbar');
  const barRow = make('div', 'hs-windowbar-row');
  const barCrumbSlot = make('div', 'hs-windowbar-crumb');
  const barMain = make('div', 'hs-bar-main');
  const barTitleWrap = make('div', 'hs-bar-title-wrap');
  const barDescWrap = make('div', 'hs-bar-desc-wrap');
  const label = make('span', 'hs-window-label', 'ToolsMaya');
  const ratingBadge = make('span', 'hs-window-rating'); ratingBadge.id = 'hs-window-rating'; ratingBadge.hidden = true;
  const descInline = make('span', 'hs-window-desc');
  const moreBtn = make('button', 'hs-desc-more', 'More'); moreBtn.type = 'button'; moreBtn.setAttribute('aria-expanded', 'false');
  const descDrawer = make('div', 'hs-desc-drawer'); descDrawer.hidden = true;
  const toggleDesc = () => {
    const expanded = bar.classList.toggle('is-desc-expanded');
    descDrawer.hidden = !expanded;
    moreBtn.textContent = expanded ? 'Less' : 'More';
    moreBtn.setAttribute('aria-expanded', String(expanded));
  };
  moreBtn.addEventListener('click', toggleDesc);
  const controls = make('div', 'hs-window-controls');
  const btn = (name, txt, cls, handler) => { const b = make('button', cls, txt); b.type = 'button'; b.title = name; b.setAttribute('aria-label', name); b.addEventListener('click', handler); return b };
  const minimize = btn('Minimize tool', '−', 'hs-minimize', () => home(true));
  const maximize = btn('Maximize tool', '□', 'hs-maximize', () => { win.classList.toggle('hs-max'); const full = win.classList.contains('hs-max'); maximize.textContent = full ? '▣' : '□'; maximize.title = full ? 'Restore window' : 'Maximize tool'; maximize.setAttribute('aria-label', maximize.title); draw(); pulseNeon(win); pulseNeon(dock); pulseNeon(findTab(dock, active)); });
  const close = btn('Close tool', '×', 'hs-close', () => closeActive());
  controls.append(minimize, maximize, close);
  barTitleWrap.append(label, ratingBadge);
  barDescWrap.append(descInline, moreBtn);
  barMain.append(barTitleWrap, barDescWrap);
  barRow.append(barMain, controls);
  bar.append(barRow, barCrumbSlot, descDrawer);
  const syncBarBreadcrumb = () => {
    const crumb = document.getElementById('active-tool-breadcrumb');
    if (crumb && crumb.parentElement !== barCrumbSlot) {
      barCrumbSlot.replaceChildren(crumb);
    }
  };
  const syncBarRating = () => {
    const src = document.getElementById('active-tool-rating-badge');
    const txt = (src?.textContent || '').trim();
    if (txt && src.style.display !== 'none') {
      ratingBadge.textContent = txt;
      ratingBadge.style.background = src.style.background || src.style.backgroundColor || '';
      ratingBadge.hidden = false;
    } else {
      ratingBadge.textContent = '';
      ratingBadge.hidden = true;
    }
  };
  document.addEventListener('tm:rating-updated', syncBarRating);
  // The scrolling tool workspace has its own overflow container (some tools
  // need horizontal scrolling), so sticky positioning inside it cannot pin
  // shared actions to the window. Keep the real bar in this non-scrolling
  // flex sibling on desktop, and put it back in its original place elsewhere.
  const actionsDock = make('div', 'hs-action-dock');
  actionsDock.hidden = true;
  actionsDock.setAttribute('role', 'group');
  actionsDock.setAttribute('aria-label', 'Tool actions');
  const desktopActions = matchMedia('(min-width: 769px) and (hover: hover) and (pointer: fine)');
  // The app canonicalizes deep-link query parameters before selecting a tool.
  // Capture this initial embed signal now; a real iframe is also an embed.
  const embeddedPage = new URLSearchParams(location.search).get('embed') === '1' || window.self !== window.top;
  let dockedActions = null;
  function restoreActions() {
    if (dockedActions) {
      const { anchor, actions } = dockedActions;
      if (anchor.parentNode) anchor.replaceWith(actions);
      else actions.remove();
      dockedActions = null;
    }
    actionsDock.hidden = true;
  }
  function syncActions() {
    const workspace = active && cache.get(active)?.node;
    // Phones/tablets remain in-content even with an attached mouse. iPadOS
    // may advertise a Mac desktop UA but identifies itself by touch points;
    // Windows touchscreen PCs can still use the dock with a fine pointer.
    const ua = navigator.userAgent || '';
    const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const native = /\bToolsMayaNativeApp\/1\b/.test(ua) || globalThis.ToolsMayaBridge != null;
    if (!workspace || !desktopActions.matches || mobile || native || embeddedPage || stage.classList.contains('is-embedded')) {
      restoreActions(); return;
    }
    if (dockedActions?.workspace === workspace) return;
    restoreActions();
    const actions = workspace.querySelector(':scope > .maya-share-bar');
    if (!actions) return;
    const anchor = document.createComment('Tool actions return here on mobile');
    actions.replaceWith(anchor);
    actionsDock.append(actions);
    dockedActions = { anchor, actions, workspace };
    actionsDock.hidden = false;
  }
  if (desktopActions.addEventListener) desktopActions.addEventListener('change', syncActions);
  else desktopActions.addListener?.(syncActions);
  win.append(bar, view, actionsDock); stage.append(backdrop, win); document.body.append(stage);
  const dock = make('nav', 'hs-dock'); dock.hidden = true; dock.setAttribute('aria-label', 'Minimized tools'); document.body.append(dock);
  const rootNodes = [...document.body.children].filter(n => !['SCRIPT', 'STYLE', 'LINK'].includes(n.tagName) && n !== stage && n !== dock && n.id !== 'tm-maya-drawer');
  rootNodes.forEach(n => n.classList.add('hs-root-content'));
  const topbar = document.querySelector('.topbar');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let minimizeAnimation = null, pendingHide = null;
  let openAnimation = null;
  function cancelMinimize() {
    const running = minimizeAnimation; minimizeAnimation = null;
    if (running) { running.onfinish = null; running.cancel() }
    const opening = openAnimation; openAnimation = null;
    if (opening) { opening.onfinish = null; opening.cancel() }
    pendingHide = null;
    stage.classList.remove('is-minimizing');
    document.body.classList.remove('hs-minimizing');
    win.inert = false;
  }
  function findOriginRect(slug) {
    const card = document.querySelector(`[data-tool-slug="${slug}"], [data-slug="${slug}"], .tool-card[href*="tool=${slug}"]`);
    const el = card || (previous && previous.isConnected && previous !== document.body ? previous : null);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  }
  function springOpenFrom(slug) {
    if (reduce.matches) return;
    const from = findOriginRect(slug);
    const to = win.getBoundingClientRect();
    if (!to.width || !to.height) return;
    let dx = 0, dy = 26, sx = 0.82, sy = 0.78;
    if (from) {
      dx = from.left + from.width / 2 - (to.left + to.width / 2);
      dy = from.top + from.height / 2 - (to.top + to.height / 2);
      sx = Math.max(0.18, Math.min(0.9, from.width / to.width));
      sy = Math.max(0.16, Math.min(0.9, from.height / to.height));
    }
    const move = (x, y, xs, ys) => `translate3d(${x}px,${y}px,0) scale(${xs},${ys})`;
    openAnimation = win.animate([
      { transform: move(dx, dy, sx, sy), opacity: 0.7, easing: 'cubic-bezier(.22,1,.36,1)' },
      { transform: move(dx * 0.06, dy * 0.06, 1.032, 0.968), opacity: 1, offset: 0.58, easing: 'cubic-bezier(.34,1.35,.5,1)' },
      { transform: move(0, 0, 0.988, 1.012), opacity: 1, offset: 0.8, easing: 'cubic-bezier(.25,.9,.4,1)' },
      { transform: move(0, 0, 1, 1), opacity: 1 }
    ], { duration: 960, easing: 'linear' });
    openAnimation.onfinish = () => { openAnimation = null; };
  }
  function waveCloseInto(slug, startTransform, startOpacity, finish) {
    const to = win.getBoundingClientRect();
    const origin = findOriginRect(slug);
    const cx = to.left + to.width / 2;
    const cy = to.top + to.height / 2;
    const dx = origin ? origin.left + origin.width / 2 - cx : 0;
    const dy = origin ? origin.top + origin.height / 2 - cy : 22;
    const move = (x, y, xs, ys) => `translate3d(${x}px,${y}px,0) scale(${xs},${ys})`;
    // Subtle GPU-only wave ring expanding as the popup rubber-shrinks
    const wave = make('span', 'hs-close-wave');
    wave.style.setProperty('--cx', `${cx}px`);
    wave.style.setProperty('--cy', `${cy}px`);
    wave.style.setProperty('--wd', `${Math.max(to.width, to.height) * 1.1}px`);
    document.body.append(wave);
    setTimeout(() => wave.remove(), 480);
    minimizeAnimation = win.animate([
      { transform: startTransform === 'none' ? move(0, 0, 1, 1) : startTransform, opacity: startOpacity, easing: 'cubic-bezier(.4,0,.2,1)' },
      { transform: move(dx * 0.08, dy * 0.08, 1.038, 0.95), opacity: 0.95, offset: 0.22, easing: 'cubic-bezier(.42,0,.78,.28)' },
      { transform: move(dx * 0.55, dy * 0.55, 0.42, 0.52), opacity: 0.55, offset: 0.65, easing: 'cubic-bezier(.4,0,1,1)' },
      { transform: move(dx, dy, 0.14, 0.14), opacity: 0 }
    ], { duration: 420, easing: 'linear', fill: 'forwards' });
    minimizeAnimation.onfinish = finish;
    return true;
  }
  function findTab(container, slug) { return [...container.querySelectorAll(':scope > button[data-tool-slug]')].find(b => b.dataset.toolSlug === slug) }
  // Transform the actual popup, not a detached label. Center-to-center travel
  // and elastic rubber stretch make it snap cleanly into the real dock tab.
  function minimizeInto(target, startTransform, startOpacity, finish) {
    const from = win.getBoundingClientRect(), to = target.getBoundingClientRect();
    if (!from.width || !from.height || !to.width || !to.height) return false;
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const sx = to.width / from.width, sy = to.height / from.height;
    const midX = Math.min(.44, Math.max(.26, sx * 1.18));
    const midY = Math.min(.52, Math.max(.34, sy * 1.48));
    const move = (x, y, xScale, yScale) => `translate3d(${x}px,${y}px,0) scale(${xScale},${yScale})`;
    const end = move(dx, dy, sx, sy);
    minimizeAnimation = win.animate([
      { transform: startTransform === 'none' ? move(0, 0, 1, 1) : startTransform, opacity: startOpacity, easing: 'cubic-bezier(.34,1.3,.5,1)' },
      { transform: move(dx * .05, dy * .05, 1.03, .955), opacity: 1, offset: .18, easing: 'cubic-bezier(.32,.04,.5,.95)' },
      { transform: move(dx * .68, dy * .68, midX, midY), opacity: .98, offset: .66, easing: 'cubic-bezier(.2,.7,.3,1)' },
      { transform: end, opacity: .9, offset: .9 },
      { transform: end, opacity: 0 }
    ], { duration: 560, easing: 'linear', fill: 'forwards' });
    minimizeAnimation.onfinish = finish;
    return true;
  }
  let active = null, previous = null, serial = 0, timer = 0, oldScroll = 0, lastMinimized = null, openOverflow = null;
  const cache = new Map();
  const DOCK_KEY = 'toolsmaya_minimized_dock';
  function readDock() {
    try {
      const raw = JSON.parse(localStorage.getItem(DOCK_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter(x => x && typeof x.slug === 'string' && typeof x.name === 'string') : [];
    } catch { return [] }
  }
  function colorsFor(tool) {
    if (typeof getCatColors === 'function' && tool?.category) return getCatColors(tool.category);
    return { c1: '#6366f1', c2: '#ec4899' };
  }
  function saveDock() {
    try {
      const list = [...cache.values()].map(x => ({ slug: x.tool.slug, name: x.tool.name, c1: x.c1, c2: x.c2 }));
      if (list.length) localStorage.setItem(DOCK_KEY, JSON.stringify(list));
      else localStorage.removeItem(DOCK_KEY);
    } catch { }
  }
  const compactNames = /^(percentage-calculator|fraction-to-decimal|tip-calculator|age-calculator|word-counter|unit-converter|strong-password-generator|qr-code-generator)$/;
  function closeOverflow(refocus = false) {
    if (!openOverflow) return;
    const { menu, toggle } = openOverflow; openOverflow = null;
    menu.hidden = true; toggle.setAttribute('aria-expanded', 'false');
    if (refocus && toggle.isConnected) toggle.focus({ preventScroll: true });
  }
  // Keep active/just-minimized tools in sight; extra tools live in a compact
  // disclosure list instead of pushing the bar into horizontal overflow.
  function drawStrip(container, preferred, width, isDock) {
    const entries = [...cache.entries()];
    const available = Math.max(160, width - 24);
    const minChip = innerWidth < 661 ? 78 : 143;
    let slots = Math.max(1, Math.floor(available / minChip));
    if (entries.length > slots) slots = Math.max(1, Math.floor((available - (innerWidth < 661 ? 62 : 78)) / minChip));
    const visible = entries.slice(0, slots);
    const priority = entries.find(([slug]) => slug === preferred);
    if (priority && !visible.some(([slug]) => slug === preferred)) visible[visible.length - 1] = priority;
    const visibleIds = new Set(visible.map(([slug]) => slug));
    const hidden = entries.filter(([slug]) => !visibleIds.has(slug));
    const makeToolButton = ([slug, item], inMenu = false) => {
      const button = btn((isDock ? 'Open ' : 'Open ') + item.tool.name, item.tool.name, inMenu ? 'hs-overflow-item' : 'hs-tool-tab', () => {
        closeOverflow(); open(item.tool);
      });
      button.dataset.toolSlug = slug;
      button.style.setProperty('--cat-color', item.c1 || '#6366f1');
      button.style.setProperty('--cat-color-2', item.c2 || '#ec4899');
      if (!inMenu && isDock && slug === active) button.setAttribute('aria-current', 'true');
      if (!inMenu && isDock && slug === preferred) button.classList.add('hs-dock-recent');
      return button;
    };
    container.replaceChildren(...visible.map(entry => makeToolButton(entry)));
    if (hidden.length) {
      const menu = make('div', 'hs-overflow-menu'); menu.hidden = true;
      menu.id = isDock ? 'hs-dock-overflow' : 'hs-tabs-overflow';
      menu.setAttribute('role', 'group'); menu.setAttribute('aria-label', 'More open tools');
      const toggle = btn('Show ' + hidden.length + ' more tools', '+' + hidden.length + ' More', 'hs-overflow-toggle', () => {
        const wasOpen = openOverflow?.menu === menu;
        closeOverflow();
        if (wasOpen) return;
        menu.hidden = false; toggle.setAttribute('aria-expanded', 'true'); openOverflow = { toggle, menu };
        menu.querySelector('button')?.focus({ preventScroll: true });
      });
      toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-controls', menu.id);
      hidden.forEach(entry => menu.append(makeToolButton(entry, true)));
      container.append(toggle, menu);
    }
  }
  function drawDock() {
    const viewport = Math.max(160, innerWidth - 22);
    const dockWidth = Math.min(viewport, Math.min(1400, Math.max(168, cache.size * 176 + 16)));
    dock.style.setProperty('--hs-dock-width', dockWidth + 'px');
    drawStrip(dock, active || lastMinimized, dockWidth, true);
    dock.hidden = cache.size === 0;
    document.body.classList.toggle('hs-has-dock', cache.size > 0);
  }
  function draw() {
    closeOverflow();
    drawDock();
  }
  let lastViewport = innerWidth, resizeFrame = 0;
  window.addEventListener('resize', () => {
    if (lastViewport === innerWidth) return;
    lastViewport = innerWidth;
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0; if (pendingHide) pendingHide(); draw();
      if (stage.hidden) pulseNeon(findTab(dock, lastMinimized));
    });
  }, { passive: true });
  document.addEventListener('pointerdown', e => {
    if (openOverflow && !openOverflow.menu.contains(e.target) && !openOverflow.toggle.contains(e.target)) closeOverflow();
  }, { passive: true, capture: true });
  // Only one connected tool subtree. Detached subtrees retain entered data and listeners.
  function select(tool) {
    const slug = tool.slug;
    let item = cache.get(slug);
    const current = document.getElementById('tool-workspace');
    if (!item) {
      const node = make('div', 'tool-workspace'); node.id = 'tool-workspace';
      const cols = colorsFor(tool);
      item = { tool, node, loaded: false, scroll: 0, c1: cols.c1, c2: cols.c2 }; cache.set(slug, item);
    }
    saveDock();
    restoreActions();
    if (current !== item.node) { if (active && cache.has(active)) cache.get(active).scroll = view.scrollTop; current.replaceWith(item.node) }
    const wasVisible = !stage.hidden;
    if (!wasVisible) { previous = document.activeElement; oldScroll = window.scrollY }
    clearTimeout(timer); cancelMinimize(); clearTilt(); active = slug; serial++;
    label.textContent = tool.name;
    const descTxt = (tool.description || '').trim();
    descInline.textContent = descTxt;
    descInline.title = descTxt;
    descDrawer.textContent = descTxt;
    moreBtn.hidden = !descTxt;
    bar.classList.remove('is-desc-expanded');
    descDrawer.hidden = true;
    moreBtn.textContent = 'More';
    moreBtn.setAttribute('aria-expanded', 'false');
    requestAnimationFrame(() => { syncBarRating(); syncBarBreadcrumb(); });
    win.classList.toggle('hs-compact', compactNames.test(slug)); win.classList.remove('hs-max');
    if (!compactNames.test(slug) && /designer|redactor|editor|builder|studio|floor-plan|spreadsheet|pdf|image-resiz/i.test(slug)) win.classList.add('hs-max');
    maximize.textContent = win.classList.contains('hs-max') ? '▣' : '□'; maximize.title = win.classList.contains('hs-max') ? 'Restore window' : 'Maximize tool'; maximize.setAttribute('aria-label', maximize.title);
    stage.hidden = false; view.classList.remove('hidden'); document.body.classList.add('hs-open'); document.dispatchEvent(new Event('hs:opening'));
    rootNodes.forEach(n => { n.inert = true }); stage.classList.toggle('is-embedded', new URLSearchParams(location.search).get('embed') === '1');
    if (!wasVisible) { requestAnimationFrame(() => { if (!stage.hidden && active) { stage.classList.add('is-visible'); springOpenFrom(slug); } }) } else stage.classList.add('is-visible');
    draw(); syncActions(); view.scrollTop = item.scroll || 0; win.scrollTop = 0; close.focus({ preventScroll: true });
    const selectedTab = findTab(dock, slug);
    pulseNeon(win); pulseNeon(dock); pulseNeon(selectedTab); pulseNeon(topbar);
    return { workspace: item.node, loaded: item.loaded, token: serial };
  }
  function isCurrent(token) { return token === serial && active !== null }
  function loaded(token) { if (isCurrent(token)) { cache.get(active).loaded = true; syncActions(); } }
  function hide() {
    if (stage.hidden || active === null) return;
    const closingSlug = active;
    document.dispatchEvent(new Event('hs:closing'));
    const retained = cache.get(closingSlug);
    if (retained) { retained.scroll = view.scrollTop; lastMinimized = closingSlug } else if (lastMinimized === closingSlug) lastMinimized = null;
    saveDock();
    const computed = getComputedStyle(win);
    const startTransform = computed.transform, startOpacity = Number(computed.opacity);
    active = null; serial++; clearTimeout(timer); closeOverflow();
    // Keep the popup content and its tab strip intact while it travels.
    drawDock();
    const target = findTab(dock, closingSlug);
    const finish = () => {
      if (pendingHide !== finish || active !== null) return;
      clearTimeout(timer);
      stage.hidden = true; view.classList.add('hidden');
      restoreActions(); cancelMinimize();
      document.body.classList.remove('hs-open'); rootNodes.forEach(n => { n.inert = false });
      document.dispatchEvent(new Event('hs:closed'));
      if (previous?.isConnected) previous.focus({ preventScroll: true }); window.scrollTo(0, oldScroll);
      pulseNeon(topbar);
      const arrived = findTab(dock, closingSlug);
      if (arrived) { pulseNeon(dock); pulseNeon(arrived) }
    };
    pendingHide = finish;
    let traveling = false;
    if (retained && target && !reduce.matches) {
      stage.classList.add('is-minimizing');
      document.body.classList.add('hs-minimizing');
      win.inert = true;
      stage.classList.remove('is-visible');
      traveling = minimizeInto(target, startTransform, startOpacity, finish);
    } else if (!retained && !reduce.matches) {
      stage.classList.add('is-minimizing');
      document.body.classList.add('hs-minimizing');
      win.inert = true;
      stage.classList.remove('is-visible');
      traveling = waveCloseInto(closingSlug, startTransform, startOpacity, finish);
    } else stage.classList.remove('is-visible');
    // Fallback covers background tabs and browsers that throttle animation callbacks.
    timer = setTimeout(finish, reduce.matches ? 0 : traveling ? 640 : 380);
  }
  function closeActive() {
    if (!active) { hide(); return }
    const slug = active, item = cache.get(slug);
    restoreActions();
    if (item) { item.node.replaceChildren(); cache.delete(slug) }
    saveDock();
    home(true);
  }
  window.addEventListener('storage', e => {
    if (e.key !== DOCK_KEY) return;
    const allowed = new Set(readDock().map(x => x.slug));
    for (const slug of [...cache.keys()]) {
      if (slug !== active && !allowed.has(slug)) cache.delete(slug);
    }
    draw();
  });
  let knownTools = null;
  const syncFromStorage = () => {
    if (!knownTools) return;
    restore(knownTools);
  };
  const restoreWithCatalog = (tools) => {
    knownTools = tools;
    const bySlug = new Map((tools || []).map(t => [t.slug, t]));
    const saved = readDock();
    const allowed = new Set(saved.map(x => x.slug));
    for (const slug of [...cache.keys()]) {
      if (slug !== active && !allowed.has(slug)) cache.delete(slug);
    }
    let changed = false;
    for (const entry of saved) {
      const tool = bySlug.get(entry.slug);
      if (!tool || cache.has(tool.slug)) continue;
      const node = make('div', 'tool-workspace'); node.id = 'tool-workspace';
      const cols = colorsFor(tool);
      if (!entry.c1 || !entry.c2) changed = true;
      cache.set(tool.slug, { tool, node, loaded: false, scroll: 0, c1: entry.c1 || cols.c1, c2: entry.c2 || cols.c2 });
      if (!lastMinimized) lastMinimized = tool.slug;
    }
    if (changed) saveDock();
    draw();
  };
  function restore(tools) { restoreWithCatalog(tools) }
  window.addEventListener('pageshow', syncFromStorage);
  backdrop.addEventListener('click', () => home(true));
  window.addEventListener('keydown', e => {
    if (openOverflow) {
      if (e.key === 'Escape') { e.preventDefault(); closeOverflow(true); return }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const items = [...openOverflow.menu.querySelectorAll('button')];
        const current = items.indexOf(document.activeElement);
        const next = (current + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        e.preventDefault(); items[next]?.focus(); return;
      }
    }
    if (stage.hidden || !active) return;
    if (e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); home(true); return }
    if (e.key !== 'Tab') return;
    const f = [...win.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]')].filter(n => n.getClientRects().length > 0);
    if (f.length) { if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus() } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus() } }
  });
  // Keep all header navigation links visible directly inside the sticky topbar.
  // One-shot feedback only for intentional actions, not typing/dragging or runtime errors.
  document.addEventListener('click', e => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    if (stage.hidden && target.closest('.topbar button,.topbar a,.topbar summary,#view-controls button,#category-tabs button,#pagination button,[data-hs-slug]')) {
      pulseNeon(topbar);
    } else if (!stage.hidden && active && target.closest('#tool-workspace button,#tool-workspace input[type="button"],#tool-workspace input[type="submit"],#tool-workspace a[download],.tool-footer button,.tool-footer a,.hs-action-dock button,.hs-action-dock a')) {
      pulseNeon(win);
      const action = target.closest('button,input[type="button"],input[type="submit"],a');
      pulseAction(action);
    }
  }, { capture: true });
  // Real pointer perspective, no animation loop, touch and reduced-motion friendly.
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  let tilted = null, frame = 0, point = null;
  function clearTilt() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; point = null;
    if (tilted) tilted.style.transform = '';
    tilted = null;
  }
  document.addEventListener('pointermove', e => {
    if (!fine.matches || reduce.matches || !stage.hidden) return;
    const card = e.target.closest('#tools-grid .tool-card');
    if (tilted && tilted !== card) tilted.style.transform = '';
    tilted = card; if (!card) return; point = { x: e.clientX, y: e.clientY }; if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; if (!tilted || !stage.hidden) return; const b = tilted.getBoundingClientRect(); const x = Math.max(-7, Math.min(7, (point.x - b.left - b.width / 2) / b.width * 12)); const y = Math.max(-7, Math.min(7, -(point.y - b.top - b.height / 2) / b.height * 12)); tilted.style.transform = 'translateY(-4px) rotateX(' + y + 'deg) rotateY(' + x + 'deg)' });
  }, { passive: true });
  // 1-second colored laser border trace when hovering/focusing directory cards.
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || reduce.matches || !stage.hidden || !(e.target instanceof Element)) return;
    const card = e.target.closest('#tools-grid .tool-card, #home-latest-blogs .tool-card, #category-cards .category-card');
    if (card && !card.contains(e.relatedTarget)) pulseNeon(card, { duration: 1000, card: true });
  }, { passive: true });
  document.addEventListener('focusin', e => {
    if (reduce.matches || !stage.hidden || !(e.target instanceof Element)) return;
    const card = e.target.closest('#tools-grid .tool-card, #home-latest-blogs .tool-card, #category-cards .category-card');
    if (card) pulseNeon(card, { duration: 1000, card: true });
  }, { passive: true });
  document.addEventListener('pointerout', e => { if (tilted && !tilted.contains(e.relatedTarget)) clearTilt() });
  const hero = document.querySelector('.hs-hero'), heroFx = hero?.querySelector('.hs-hero-fx'), heroArt = hero?.querySelector('.hs-art'), heroGlow = hero?.querySelector('.hs-hero-glow');
  if (hero && heroArt) {
    const starCols = ['#38bdf8', '#818cf8', '#ec4899', '#34d399', '#f59e0b', '#a855f7'];
    let lastStar = 0;
    hero.addEventListener('pointermove', e => {
      if (!fine.matches || reduce.matches || !stage.hidden) return;
      const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const rx = ((y / r.height) - 0.5) * -14, ry = ((x / r.width) - 0.5) * 16;
      heroArt.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
      if (heroGlow) { heroGlow.style.left = x + 'px'; heroGlow.style.top = y + 'px'; }
      if (!heroFx) return;
      const now = performance.now();
      if (now - lastStar < 28) return;
      lastStar = now;
      const st = document.createElement('span'), col = starCols[Math.floor(Math.random() * starCols.length)], sz = 7 + Math.random() * 5;
      st.className = 'hs-trail-star';
      st.style.left = x + 'px'; st.style.top = y + 'px'; st.style.width = sz + 'px'; st.style.height = sz + 'px';
      st.style.background = col; st.style.boxShadow = `0 0 10px ${col}`;
      st.style.setProperty('--tx', Math.round((Math.random() - 0.5) * 30) + 'px');
      st.style.setProperty('--ty', Math.round((Math.random() - 0.5) * 30) + 'px');
      heroFx.appendChild(st);
      setTimeout(() => st.remove(), 690);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { heroArt.style.transform = ''; });
  }
  return { select, hide, isCurrent, loaded, restore };
}
