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


  /*
   * Editorial screenshots use paired device assets:
   * input-1280.png / result-1280.png (desktop)
   * input-390.png  / result-390.png  (mobile).
   * Never show a desktop screenshot on a mobile viewport or vice versa.
   * Missing assets are hidden instead of displaying broken screenshots.
   */
  const screenshotPattern = /\\/assets\\/story\\/[^"'?#]+\\/(input|result)-(1280|390)\\.(png|webp)$/i;
  const screenshotFigures = [...document.querySelectorAll('figure')].filter((figure) => {
    const img = figure.querySelector('img[src]');
    return img && screenshotPattern.test(new URL(img.getAttribute('src'), location.href).pathname);
  });
  if (screenshotFigures.length) {
    const mobileQuery = matchMedia('(max-width: 767px)');
    for (const figure of screenshotFigures) {
      const img = figure.querySelector('img[src]');
      const source = new URL(img.getAttribute('src'), location.href);
      const match = source.pathname.match(screenshotPattern);
      const base = source.pathname.replace(/-(1280|390)\\.(png|webp)$/i, '');
      figure.dataset.storyScreenshot = match[1];
      figure.dataset.device = 'responsive';
      const desktopUrl = base + '-1280.' + match[3];
      const mobileUrl = base + '-390.' + match[3];
      let requestId = 0;
      const update = () => {
        const id = ++requestId;
        const isMobile = mobileQuery.matches;
        const url = isMobile ? mobileUrl : desktopUrl;
        figure.hidden = true;
        img.onload = () => { if (id === requestId) figure.hidden = false; };
        img.onerror = () => { if (id === requestId) figure.hidden = true; };
        img.src = url;
        if (img.complete && img.naturalWidth > 0) figure.hidden = false;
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
})();
