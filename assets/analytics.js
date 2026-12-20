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
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(IDS[0]);
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('js', new Date());
  IDS.forEach(function(id){ gtag('config', id, { anonymize_ip: true }); });
})();
