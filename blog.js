/*
 * Blog pages: hide broken OG thumbnails without inline event handlers, so the
 * site can run under a strict Content-Security-Policy (script-src 'self').
 */
(() => {
  const hide = (img) => {
    if (img && img.parentElement) img.parentElement.style.display = 'none';
  };
  document.addEventListener('error', (event) => {
    const img = event.target;
    if (img instanceof HTMLImageElement && img.hasAttribute('data-hide-on-error')) hide(img);
  }, true);
  document.querySelectorAll('img[data-hide-on-error]').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) hide(img);
  });


  // Show the best screenshot for the viewport; fall back to the available variant.
  // Preserve one figure per input/result and avoid hiding unrelated images.
  const screenshotPattern = /\/assets\/story\/[^"'?#]+\/(input|result)-(1280|390)\.(png|webp)$/i;
  const screenshotFigures = [...document.querySelectorAll('figure')].filter((figure) => {
    // Hosting supplies native responsive pictures or device-gated legacy figures.
    // Never probe or overwrite their selected source; that also avoids loading both variants.
    if (figure.matches('[data-maya-screenshot], [data-maya-screenshot-device]') || figure.querySelector('picture')) return false;
    const img = figure.querySelector('img[src]');
    return img && screenshotPattern.test(new URL(img.getAttribute('src'), location.href).pathname);
  });
  if (screenshotFigures.length) {
    const mobileQuery = matchMedia('(max-width: 767px)');
    for (const figure of screenshotFigures) {
      const img = figure.querySelector('img[src]');
      const original = img.getAttribute('src');
      const source = new URL(original, location.href);
      const match = source.pathname.match(screenshotPattern);
      const base = source.pathname.replace(/-(1280|390)\.(png|webp)$/i, '');
      const urls = {
        desktop: base + '-1280.' + match[3],
        mobile: base + '-390.' + match[3]
      };
      figure.dataset.storyScreenshot = match[1];
      figure.dataset.device = 'responsive';
      let requestId = 0;
      const probe = (url) => new Promise((resolve) => {
        const test = new Image();
        test.onload = () => resolve(true);
        test.onerror = () => resolve(false);
        test.src = url;
      });
      const update = async () => {
        const id = ++requestId;
        const preferred = mobileQuery.matches ? urls.mobile : urls.desktop;
        const fallback = mobileQuery.matches ? urls.desktop : urls.mobile;
        const selected = await probe(preferred) ? preferred : (await probe(fallback) ? fallback : original);
        if (id !== requestId) return;
        img.src = selected;
        figure.hidden = false;
      };
      mobileQuery.addEventListener('change', update);
      update();
    }
  }

  /*
   * "Open <tool>" CTA: if the reader arrived from that same tool page, go back
   * instead of pushing a duplicate history entry (keeps back navigation a
   * single step). Delegated listener keeps the markup CSP-safe.
   */
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-open-tool]');
    if (!link) return;
    const slug = link.getAttribute('data-open-tool');
    if (!slug) return;
    if (document.referrer.includes(`?tool=${slug}`)) {
      event.preventDefault();
      history.back();
    }
  });

  // Soft, smooth 1.7s border light-wave on blog PC/mobile screenshots when opened or scrolled into view
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const waveTargets = [...document.querySelectorAll('figure[data-maya-screenshot], figure[data-maya-screenshot-device], figure[data-story-screenshot], figure[data-seo-hero]')];
  if (!reduceMotion && waveTargets.length && 'IntersectionObserver' in window) {
    const playWave = (el) => {
      if (el.dataset.tmWaveCooling === '1') return;
      el.classList.remove('tm-shot-wave');
      void el.offsetWidth;
      el.classList.add('tm-shot-wave');
      el.dataset.tmWaveCooling = '1';
      window.setTimeout(() => {
        el.classList.remove('tm-shot-wave');
      }, 1780);
      window.setTimeout(() => {
        delete el.dataset.tmWaveCooling;
      }, 4200);
    };
    const obs = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) playWave(entry.target);
      }
    }, { threshold: 0.22 });
    waveTargets.forEach((el) => {
      el.classList.add('tm-shot-wave-host');
      obs.observe(el);
    });
  }
})();
