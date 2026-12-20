(async function () {
  const catGrid = document.getElementById('pr-cat-grid');
  const controls = document.getElementById('pr-controls');
  const grid = document.getElementById('pr-grid');
  const search = document.getElementById('pr-search');
  const titleEl = document.getElementById('pr-title');
  const subEl = document.getElementById('pr-subtitle');
  const modalBg = document.getElementById('pr-modal-bg');
  const modalClose = document.getElementById('pr-modal-close');
  const pmImg = document.getElementById('pm-img');
  const pmSec = document.getElementById('pm-sec');
  const pmCat = document.getElementById('pm-cat');
  const pmPrompt = document.getElementById('pm-prompt');
  const pmCopy = document.getElementById('pm-copy');

  let items = [];
  try {
    const res = await fetch('/prompts/prompts_data.json?v=1');
    if (res.ok) items = await res.json();
  } catch (e) {}

  const seoSection = document.querySelector('.pr-seo');

  const catMap = new Map();
  items.forEach(it => {
    const c = (it.category || 'Trending').trim();
    if (!catMap.has(c)) catMap.set(c, []);
    catMap.get(c).push(it);
  });

  const CATEGORIES = [];
  for (const [cname, list] of catMap.entries()) {
    if (list.length < 3) continue;
    const slug = cname.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    CATEGORIES.push({
      id: slug,
      title: cname,
      desc: `Explore ${list.length} unique 9:16 reference-photo AI prompts for Men, Women, and Couples in ${cname}.`,
      seoLong: [
        `Hi, I am Maya! Explore our curated ${cname} 9:16 AI image prompt collection with ${list.length} unique, reference-ready prompts for Men, Women, and Couples.`,
        `Every prompt in ${cname} is crafted for Google Flow, Gemini, and Nano Banana to preserve 100% of your real facial features, hairstyle, and exact body proportions while placing you into a realistic 8K cinematic scene.`,
        `Pro Tip: Use the Men, Women, and Couple tabs above to filter by subject, click any image to preview full screen, and copy the exact prompt in 1 click.`
      ],
      filter: i => (i.category || '').trim() === cname
    });
  }
  CATEGORIES.sort((a, b) => items.filter(b.filter).length - items.filter(a.filter).length);
  CATEGORIES.push({
    id: 'all',
    title: '🌟 All Trending Prompts',
    desc: `Browse all ${items.length} 9:16 AI image prompts across every category for Men, Women, and Couples.`,
    seoLong: [
      'Explore the complete Tools Maya 9:16 AI Image Prompt Library in one place. Every prompt is researched from today’s top global and Indian social media trends and written to preserve 100% of your real face and likeness from your reference photo.',
      'Use the All, Men, Women, and Couple tabs or the search bar above to instantly jump to any outfit, festival, travel destination, or cinematic style.'
    ],
    filter: () => true
  });

  function copyText(text, btn) {
    navigator.clipboard.writeText(text).then(() => {
      const orig = btn.textContent;
      btn.textContent = '✓ Copied!';
      btn.classList.add('copied');
      setTimeout(() => { btn.textContent = orig; btn.classList.remove('copied'); }, 1500);
    });
  }

  const params = new URLSearchParams(location.search);
  const catId = params.get('cat');
  const activeCat = CATEGORIES.find(c => c.id === catId);

  const globalSearchWrap = document.getElementById('pr-global-search-wrap');
  const globalSearch = document.getElementById('pr-global-search');

  let activeObserver = null;

  function renderPromptCards(list) {
    if (activeObserver) {
      activeObserver.disconnect();
      activeObserver = null;
    }
    grid.innerHTML = '';
    const PAGE_SIZE = 24;
    let offset = 0;

    const appendBatch = () => {
      const slice = list.slice(offset, offset + PAGE_SIZE);
      if (!slice.length) return;
      const frag = document.createDocumentFragment();
      slice.forEach((it, idx) => {
        const isTop = offset === 0 && idx < 6;
        const card = document.createElement('article');
        card.className = 'pr-card';
        const longAlt = `${it.section} 9:16 AI Image Prompt for ${it.category} — ${it.prompt}`;
        card.innerHTML = `
          <div class="pr-img-wrap">
            <img src="${it.catboxUrl}" alt="${longAlt.replace(/"/g, '&quot;')}" loading="${isTop ? 'eager' : 'lazy'}" decoding="async"${isTop ? ' fetchpriority="high"' : ''} />
            <span class="pr-badge">${it.section}</span>
          </div>
          <div class="pr-body">
            <h2 class="pr-cat">${it.category}</h2>
            <p class="pr-snippet">${it.prompt}</p>
            <div class="pr-actions">
              <button type="button" class="pr-copy">📋 Copy Prompt</button>
              <button type="button" class="pr-view">View</button>
            </div>
          </div>
        `;
        const openModal = () => {
          pmImg.src = it.catboxUrl;
          pmImg.alt = it.category;
          pmSec.textContent = it.section + ' · 9:16 Reel Prompt';
          pmCat.textContent = it.category;
          pmPrompt.textContent = it.prompt;
          pmCopy.onclick = () => copyText(it.prompt, pmCopy);
          modalBg.classList.add('open');
        };
        card.querySelector('.pr-img-wrap').onclick = openModal;
        card.querySelector('.pr-view').onclick = openModal;
        const copyBtn = card.querySelector('.pr-copy');
        copyBtn.onclick = () => copyText(it.prompt, copyBtn);
        frag.appendChild(card);
      });
      grid.appendChild(frag);
      offset += slice.length;
    };

    appendBatch();

    if (offset < list.length) {
      const sentinel = document.createElement('div');
      sentinel.style.cssText = 'grid-column:1/-1;height:1px;';
      grid.appendChild(sentinel);
      activeObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          sentinel.remove();
          appendBatch();
          if (offset < list.length) grid.appendChild(sentinel);
          else { activeObserver.disconnect(); activeObserver = null; }
        }
      }, { rootMargin: '600px' });
      activeObserver.observe(sentinel);
    }
  }

  if (!activeCat) {
    function renderHome(q) {
      const term = (q || '').trim().toLowerCase();
      if (!term) {
        catGrid.style.display = 'grid';
        grid.style.display = 'none';
        catGrid.innerHTML = '';
        CATEGORIES.forEach(c => {
          const list = items.filter(c.filter);
          if (!list.length) return;
          const card = document.createElement('a');
          card.className = 'pr-cat-card';
          card.href = `/prompts/?cat=${encodeURIComponent(c.id)}`;
          card.innerHTML = `
            <img src="${list[0].catboxUrl}" alt="${c.title} — ${c.desc} 9:16 AI Image Prompts for Men, Women and Couples by Tools Maya" loading="lazy" />
            <div class="pr-cat-card-body">
              <h2>${c.title}</h2>
              <p>${c.desc}</p>
              <div class="pr-cat-foot">
                <span>${list.length} Prompts</span>
                <span>Open Category &rarr;</span>
              </div>
            </div>
          `;
          catGrid.appendChild(card);
        });
      } else {
        catGrid.style.display = 'none';
        grid.style.display = 'grid';
        const matched = items.filter(it => (it.category + ' ' + it.prompt + ' ' + it.section).toLowerCase().includes(term));
        renderPromptCards(matched);
      }
    }
    if (globalSearch) globalSearch.addEventListener('input', () => renderHome(globalSearch.value));
    renderHome('');
  } else {
    if (globalSearchWrap) globalSearchWrap.style.display = 'none';
    catGrid.style.display = 'none';
    controls.style.display = 'flex';
    grid.style.display = 'grid';
    titleEl.textContent = activeCat.title;
    subEl.textContent = activeCat.desc;
    document.title = `${activeCat.title} — 9:16 Reference AI Prompts | Tools Maya`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', `${activeCat.title}: ${activeCat.desc} Copy-paste 9:16 reference-photo AI prompts for Men, Women, and Couples by Maya.`);
    if (seoSection && activeCat.seoLong) {
      seoSection.innerHTML = `
        <h2>${activeCat.title} — Complete Guide by Maya</h2>
        ${activeCat.seoLong.map(p => `<p>${p}</p>`).join('')}
        <p style="margin-top:14px;"><a href="/blog/trending-ai-image-prompts-guide.html" style="font-weight:700;color:#6366f1;text-decoration:none;">📖 Read Full AI Image Prompts Blog Guide &rarr;</a></p>
      `;
    }

    const baseList = items.filter(activeCat.filter);
    let activeSec = 'All';
    const secTabs = document.getElementById('pr-sec-tabs');
    if (secTabs) {
      secTabs.querySelectorAll('button').forEach(b => {
        const sec = b.dataset.sec;
        const cnt = sec === 'All' ? baseList.length : baseList.filter(i => i.section === sec).length;
        b.textContent = `${sec} (${cnt})`;
        b.onclick = () => {
          activeSec = sec;
          secTabs.querySelectorAll('button').forEach(btn => {
            const on = btn === b;
            btn.style.background = on ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : '';
            btn.style.color = on ? '#fff' : '';
            btn.style.borderColor = on ? 'transparent' : '';
          });
          renderItems();
        };
      });
    }
    function renderItems() {
      const q = (search.value || '').trim().toLowerCase();
      const filtered = baseList.filter(it => (activeSec === 'All' || it.section === activeSec) && (!q || (it.category + ' ' + it.prompt + ' ' + it.section).toLowerCase().includes(q)));
      grid.innerHTML = '';
      filtered.forEach(it => {
        const card = document.createElement('article');
        card.className = 'pr-card';
        const longAlt = `${it.section} 9:16 AI Image Prompt for ${it.category} — ${it.prompt}`;
        card.innerHTML = `
          <div class="pr-img-wrap">
            <img src="${it.catboxUrl}" alt="${longAlt.replace(/"/g, '&quot;')}" loading="lazy" />
            <span class="pr-badge">${it.section}</span>
          </div>
          <div class="pr-body">
            <h2 class="pr-cat">${it.category}</h2>
            <p class="pr-snippet">${it.prompt}</p>
            <div class="pr-actions">
              <button type="button" class="pr-copy">📋 Copy Prompt</button>
              <button type="button" class="pr-view">View</button>
            </div>
          </div>
        `;
        const openModal = () => {
          pmImg.src = it.catboxUrl;
          pmImg.alt = it.category;
          pmSec.textContent = it.section + ' · 9:16 Reel Prompt';
          pmCat.textContent = it.category;
          pmPrompt.textContent = it.prompt;
          pmCopy.onclick = () => copyText(it.prompt, pmCopy);
          modalBg.classList.add('open');
        };
        card.querySelector('.pr-img-wrap').onclick = openModal;
        card.querySelector('.pr-view').onclick = openModal;
        const copyBtn = card.querySelector('.pr-copy');
        copyBtn.onclick = () => copyText(it.prompt, copyBtn);
        grid.appendChild(card);
      });
    }
    search.addEventListener('input', renderItems);
    renderItems();
  }

  modalClose.onclick = () => modalBg.classList.remove('open');
  modalBg.onclick = e => { if (e.target === modalBg) modalBg.classList.remove('open'); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') modalBg.classList.remove('open'); });

  const themeBtn = document.getElementById('theme-toggle');
  if (localStorage.getItem('tm_theme') === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  themeBtn.onclick = () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
    localStorage.setItem('tm_theme', isDark ? 'light' : 'dark');
  };
})();
