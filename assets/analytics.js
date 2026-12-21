/**
 * Dedicated Tools Maya GA4 property (G-LGFWSSTLJ3, paresh10p@gmail.com)
 * Also keeps legacy property (G-92DVV1X949) for continuity.
 * Only loads on real toolsmaya.com pages (skips localhost / file:// / embeds).
 */
(function () {
  var IDS = ['G-LGFWSSTLJ3', 'G-92DVV1X949'];
  var host = String(location.hostname || '').toLowerCase();
  if (host !== 'toolsmaya.com' && host !== 'www.toolsmaya.com') return;
  if (window.__tmGaLoaded) return;
  window.__tmGaLoaded = true;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('js', new Date());
  IDS.forEach(function(id){ gtag('config', id, { anonymize_ip: true }); });

  var injected = false;
  function injectGtag() {
    if (injected) return;
    injected = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(IDS[0]);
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
      page_path: location.pathname
    };
    IDS.forEach(function(id){ gtag('event', 'tm_click', payload); });
  }, true);
})();
