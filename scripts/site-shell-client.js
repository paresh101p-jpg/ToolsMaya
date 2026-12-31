/* Shared public navigation and resilient images; no analytics or paid API. */
(() => {
  const fallback = img => {
    if (!(img instanceof HTMLImageElement) || !img.dataset.tmFallback || img.dataset.tmTried) return;
    img.dataset.tmTried = '1';
    img.removeAttribute('srcset');
    img.src = img.dataset.tmFallback;
  };
  document.addEventListener('error', e => fallback(e.target), true);
  for (const img of document.querySelectorAll('img[data-tm-fallback]')) if (img.complete && !img.naturalWidth) fallback(img);
  if (document.body.dataset.tmHome === '1') {
    const action=new URL(location.href).searchParams.get('tm-action');
    const id=action==='ai'?'free-ai-tools-btn':action==='feedback'?'header-bug-idea-btn':null;
    if(id){
      let attempts=0;
      const open=()=>{
        if(typeof window.tmOpenToolBySlug==='function'){
          const url=new URL(location.href);url.searchParams.delete('tm-action');
          history.replaceState(history.state,'',url);
          document.getElementById(id)?.click();
        }else if(++attempts<40)setTimeout(open,250);
      };
      window.addEventListener('load',open,{once:true});
    }
    return; // preserve app.js navigation controls
  }
  const theme = document.querySelector('#theme-toggle');
  const apply = value => {
    document.documentElement.toggleAttribute('data-tm-dark', value === 'dark');
    if (value === 'dark') document.documentElement.setAttribute('data-theme','dark');
    else document.documentElement.removeAttribute('data-theme');
    theme?.setAttribute('aria-pressed', String(value === 'dark'));
  };
  try { apply(localStorage.getItem('toolsmaya_theme')); } catch {}
  theme?.addEventListener('click', (e) => {
    const value = document.documentElement.getAttribute('data-theme') === 'dark' ? '' : 'dark';
    const commit = () => { apply(value); try { localStorage.setItem('toolsmaya_theme', value); } catch {} };
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof document.startViewTransition !== 'function') {
      commit();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const maxRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const ring = document.createElement('span');
    ring.className = 'tm-theme-wave-ring' + (value === 'dark' ? '' : ' to-light');
    ring.style.setProperty('--wx', `${x}px`);
    ring.style.setProperty('--wy', `${y}px`);
    ring.style.setProperty('--wd', `${maxRadius * 2}px`);
    document.body.appendChild(ring);
    window.setTimeout(() => ring.remove(), 820);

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
          duration: 720,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    }).catch(() => {});
  });
  let installPrompt;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt=e; });
  document.querySelector('#install-btn')?.addEventListener('click', async () => {
    if (installPrompt) { await installPrompt.prompt(); installPrompt=null; }
    else alert('Install Tools Maya from your browser menu using Install app or Add to Home screen.');
  });
})();
