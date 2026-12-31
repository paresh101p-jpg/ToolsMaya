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
    const strokeColors = value === 'dark'
      ? ['#38bdf8', '#818cf8', '#67e8f9']
      : ['#7dd3fc', '#38bdf8', '#e0f2fe'];
    [0, 140, 280].forEach((delay, idx) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 1000 1000');
      svg.setAttribute('class', 'tm-theme-wave-svg' + (value === 'dark' ? '' : ' to-light'));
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
  const installBtn = document.querySelector('#install-btn');
  const isStandalone = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (isStandalone && installBtn) installBtn.hidden = true;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  const showIosGuide = () => {
    let modal = document.getElementById('tm-ios-install-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'tm-ios-install-modal';
      modal.className = 'tm-ios-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.innerHTML = '<div class="tm-ios-card"><h3>Install Tools Maya on iPhone</h3><p>Use Tools Maya like a full-screen app — works fast &amp; offline:</p><ol><li>Tap the <strong>Share (↑)</strong> icon in Safari.</li><li>Scroll down and tap <strong>Add to Home Screen</strong>.</li><li>Tap <strong>Add</strong> in the top-right corner.</li></ol><button type="button" class="tm-ios-close">Got it</button></div>';
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('.tm-ios-close')) modal.hidden = true;
      });
      document.body.appendChild(modal);
    }
    modal.hidden = false;
  };
  let installPrompt;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
  installBtn?.addEventListener('click', async () => {
    if (installPrompt) { await installPrompt.prompt(); installPrompt = null; }
    else if (isIOS) showIosGuide();
    else alert('Install Tools Maya from your browser menu using Install app or Add to Home screen.');
  });
})();
