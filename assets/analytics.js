/**
 * Dedicated Tools Maya GA4 property (G-LGFWSSTLJ3, paresh10p@gmail.com)
 * Only loads on real toolsmaya.com pages (skips localhost / file:// / embeds).
 */
(function () {
  var ID = 'G-LGFWSSTLJ3';
  var host = String(location.hostname || '').toLowerCase();
  if (host !== 'toolsmaya.com' && host !== 'www.toolsmaya.com') return;
  // Native ToolRunner sets this Android UA marker and registers ToolsMayaBridge.
  // Native collection is separately opt-in; never start website GA or Clarity
  // inside the app. Normal Android browsers and independent UI IIFEs are unchanged.
  var ua = String(navigator.userAgent || '');
  if (/Android/i.test(ua) && (/\bToolsMayaNativeApp\/1\b/.test(ua) || window.ToolsMayaBridge != null)) return;
  if (window.__tmGaLoaded) return;
  window.__tmGaLoaded = true;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('js', new Date());
  gtag('config', ID, { anonymize_ip: true });

  var injected = false;
  function injectGtag() {
    if (injected) return;
    injected = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(s);

    // Microsoft Clarity tracking (zwgr6t7jpf)
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i + '?ref=bwt';
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', 'zwgr6t7jpf');
  }
  ['pointerdown', 'keydown', 'scroll'].forEach(function (ev) {
    window.addEventListener(ev, injectGtag, { once: true, passive: true });
  });
  window.addEventListener('load', function () {
    setTimeout(injectGtag, 3000);
  });

  // Free GA4 event tracking for live click log. No PII or form values are sent.
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('a,button,[role="button"]') : null;
    if (!el) return;
    var label = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('value') || el.getAttribute('href') || '')
      .replace(/\s+/g, ' ').trim().slice(0, 80) || '(unnamed)';
    var payload = {
      event_category: 'engagement',
      event_label: label,
      page_path: location.pathname,
      send_to: ID
    };
    gtag('event', 'tm_click', payload);
  }, true);
})();

(function () {
  function mountFloatingShare() {
    if (!document.body || document.getElementById('tm-float-share')) return;
    var btn = document.createElement('button');
    btn.id = 'tm-float-share';
    btn.type = 'button';
    btn.className = 'tm-float-share';
    btn.setAttribute('aria-label', 'Share this page');
    btn.innerHTML =
      '<span class="tm-float-share-ico" aria-hidden="true">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
          '<circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle>' +
          '<line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>' +
        '</svg>' +
      '</span>' +
      '<span class="tm-float-share-lbl">Share</span>';

    var lbl = btn.querySelector('.tm-float-share-lbl');
    btn.addEventListener('click', async function () {
      var url = location.href;
      if (navigator.share) {
        try {
          await navigator.share({ title: document.title, url: url });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      try {
        await navigator.clipboard.writeText(url);
      } catch (_) {
        var inp = document.createElement('input');
        inp.value = url;
        document.body.appendChild(inp);
        inp.select();
        document.execCommand('copy');
        inp.remove();
      }
      lbl.textContent = 'Copied!';
      setTimeout(function () { lbl.textContent = 'Share'; }, 1800);
    });
    document.body.appendChild(btn);
  }
  function loadMayaJarvis() {
    if (document.getElementById('tm-maya-script') || window.__tmMayaJarvisLoaded) return;
    var s = document.createElement('script');
    s.id = 'tm-maya-script';
    s.defer = true;
    s.src = '/assets/maya-jarvis.js?v=20261227b';
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { mountFloatingShare(); loadMayaJarvis(); mountPersistentDock(); });
  } else {
    mountFloatingShare();
    loadMayaJarvis();
    mountPersistentDock();
  }
  function mountPersistentDock() {
    if (!document.body || document.getElementById('tool-view')) return;
    var DOCK_KEY = 'toolsmaya_minimized_dock';
    function renderDock() {
      var list = [];
      try {
        var raw = JSON.parse(localStorage.getItem(DOCK_KEY) || '[]');
        if (Array.isArray(raw)) list = raw.filter(function (x) { return x && typeof x.slug === 'string' && typeof x.name === 'string'; });
      } catch (_) {}
      var dock = document.getElementById('tm-persistent-dock');
      if (!list.length) {
        if (dock) dock.remove();
        return;
      }
      if (!dock) {
        dock = document.createElement('nav');
        dock.id = 'tm-persistent-dock';
        dock.className = 'hs-dock tm-cross-dock';
        dock.setAttribute('aria-label', 'Minimized tools');
        document.body.appendChild(dock);
      }
      dock.textContent = '';
      list.slice(0, 6).forEach(function (item) {
        var a = document.createElement('a');
        a.className = 'hs-tool-tab';
        a.href = '/?tool=' + encodeURIComponent(item.slug);
        a.textContent = item.name;
        a.title = 'Open ' + item.name;
        a.style.setProperty('--cat-color', item.c1 || '#6366f1');
        a.style.setProperty('--cat-color-2', item.c2 || '#ec4899');
        dock.appendChild(a);
      });
    }
    renderDock();
    window.addEventListener('storage', function (e) { if (e.key === DOCK_KEY) renderDock(); });
    window.addEventListener('pageshow', renderDock);
  }
  (function initScrollFade() {
    var timer = 0;
    var onScroll = function () {
      document.documentElement.classList.add('tm-scrolling');
      clearTimeout(timer);
      timer = setTimeout(function () {
        document.documentElement.classList.remove('tm-scrolling');
      }, 320);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', function (e) {
      if (e.target && e.target.id === 'tool-view') onScroll();
    }, { passive: true, capture: true });
  })();

  function initMobileNavToggle() {
    var btn = document.getElementById('tm-nav-toggle');
    var hdr = btn && btn.closest('header.topbar');
    if (!btn || !hdr) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = hdr.classList.toggle('is-nav-open');
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', function (e) {
      if (!hdr.classList.contains('is-nav-open')) return;
      if (!hdr.contains(e.target) || e.target.closest('.topbar-actions a, .topbar-actions button')) {
        hdr.classList.remove('is-nav-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && hdr.classList.contains('is-nav-open')) {
        hdr.classList.remove('is-nav-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMobileNavToggle);
  else initMobileNavToggle();

  function initDesktopScrollShortcuts() {
    if (!document.body || document.getElementById('tm-scroll-nav')) return;
    if (/^\/stories\//.test(location.pathname)) return;
    var box = document.createElement('div');
    box.id = 'tm-scroll-nav';
    box.className = 'tm-scroll-nav';
    box.setAttribute('aria-label', 'Scroll shortcuts');
    box.innerHTML =
      '<button type="button" id="tm-scroll-up" title="Scroll up" aria-label="Scroll up">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>' +
      '</button>' +
      '<button type="button" id="tm-scroll-dn" title="Scroll down" aria-label="Scroll down">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>' +
      '</button>';
    document.body.appendChild(box);
    var step = function () { return Math.max(260, Math.round(window.innerHeight * 0.62)); };
    document.getElementById('tm-scroll-up').onclick = function () {
      window.scrollBy({ top: -step(), behavior: 'smooth' });
    };
    document.getElementById('tm-scroll-dn').onclick = function () {
      window.scrollBy({ top: step(), behavior: 'smooth' });
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDesktopScrollShortcuts);
  else initDesktopScrollShortcuts();
})();


/* ToolsMaya V7.2 shared UI reveal. Runs once per element per page load.
   No navigation, popup, tool calculations or layout event handlers changed. */
(function(){
 if(window.__tmNeonUIV72)return;
 window.__tmNeonUIV72=true;
 var selector='.tool-card,.tool-tile,.category-card,.blog-card,.article-card,.feature-card,.related-tool-card,.faq-item,.section-card,.tool-section,.blog-section,article section,main > section,.tools-grid > *,.tool-grid > *,.blog-grid > *';
 function boot(){
  if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var observed=new WeakSet();
  var io=new IntersectionObserver(function(entries){
   entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('tm-neon-arrived');io.unobserve(e.target)}});
  },{threshold:.08,rootMargin:'0px 0px -20px 0px'});
  function scan(root){
   if(root.nodeType!==1&&root.nodeType!==9)return;
   if(root.nodeType===1&&root.matches(selector)&&!observed.has(root)){observed.add(root);io.observe(root)}
   root.querySelectorAll(selector).forEach(function(el){if(!observed.has(el)){observed.add(el);io.observe(el)}});
  }
  scan(document);
  var mo=new MutationObserver(function(changes){changes.forEach(function(c){c.addedNodes.forEach(scan)})});
  mo.observe(document.body,{childList:true,subtree:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
