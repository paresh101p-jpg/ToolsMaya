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

  const CATEGORIES = [
    {
      id: 'festivals',
      title: '🎉 Festivals & Royal Weddings',
      desc: 'Diwali, Holi, Navratri Garba, Eid, Christmas, New Year & Royal Palace Wedding prompts.',
      seoLong: [
        'Hi, I am Maya! Festival and royal wedding portraits are among the most searched and shared 9:16 vertical AI photo styles in the world. Whether you want a glowing Diwali balcony portrait with brass diyas, a vibrant Holi gulal color splash, a mirror-work Navratri Garba look, or a grand Rajasthani palace wedding shoot, these prompts are crafted to keep your real face and natural skin texture intact.',
        'Each prompt in this collection is balanced for warm lantern lighting, intricate ethnic embroidery (silk sarees, Banarasi weaves, Zardozi lehengas, and royal sherwanis), and realistic festive bokeh so your generated photo looks like an authentic DSLR editorial shoot rather than a plastic AI filter.',
        'Pro Tip: For the best result in Google Flow, Gemini, or Nano Banana, upload a clear front-facing reference photo in even lighting with no sunglasses. Copy any Men, Women, or Couple prompt above, paste it with your photo, and generate your 9:16 reel-ready portrait in seconds.'
      ],
      filter: i => ['diwali','holi','navratri','wedding','bridal','eid','christmas','new year','poshak','sharara','lehenga','temple'].some(k => (i.category + ' ' + i.prompt).toLowerCase().includes(k))
    },
    {
      id: 'travel',
      title: '✈️ Luxury & World Travel',
      desc: 'Paris, Santorini, Dubai, Bali, London, New York, Tokyo, Swiss Alps, Kashmir & Yacht scenes.',
      seoLong: [
        'Dreaming of a golden-hour photoshoot in Paris, Santorini, Dubai, Bali, or the Swiss Alps? Our Luxury & World Travel 9:16 AI prompt collection lets Men, Women, and Couples step into iconic global destinations with realistic architectural depth, natural sunlight, and quiet-luxury styling.',
        'Every prompt is engineered for 9:16 vertical reels and Shorts — from Old Money Italian Riviera yachts and private jet cabins to snowy Kashmir pine peaks, Kyoto sakura blossoms, and Marrakech riads. Your real facial features, hairstyle, and exact body proportions from your reference photo are preserved 100%.',
        'Pro Tip: Pair travel prompts with a high-resolution reference selfie where your shoulders and head are clearly visible. That helps the AI match perspective, natural shadows, and golden-hour rim lighting seamlessly.'
      ],
      filter: i => ['old money','yacht','jet','paris','santorini','dubai','bali','london','new york','tokyo','cherry','swiss','kashmir','goa','milan','moroccan'].some(k => (i.category + ' ' + i.prompt).toLowerCase().includes(k))
    },
    {
      id: 'cyber',
      title: '⚡ Cyberpunk, Anime & 3D Pixar',
      desc: 'Futuristic Tokyo neon streets, 3D Pixar characters, modern anime & RGB studio styles.',
      seoLong: [
        'Futuristic cyberpunk portraits, 3D Pixar-style character posters, and modern anime transformations are dominating Instagram Reels and YouTube Shorts. In this category, Maya brings together glowing Tokyo rain-slicked neon alleys, holographic couture, RGB gaming studios, and stylized 3D/anime art.',
        'Unlike generic AI filters that erase your identity, these reference-ready prompts instruct the model to keep your recognizable facial structure and expression while rendering dramatic cyan-magenta rim lighting or crisp animated textures.',
        'Pro Tip: Try both Men, Women, and Couple tabs above — 3D Pixar Couple Posters and Cyberpunk Neon Street portraits are especially popular for profile pictures, reel covers, and birthday surprises.'
      ],
      filter: i => ['cyberpunk','neon','studio','hologram','anime','pixar','3d'].some(k => (i.category + ' ' + i.prompt).toLowerCase().includes(k))
    },
    {
      id: 'street',
      title: '🕶️ Streetwear, Fitness & Cars',
      desc: '90s Kodak film, Mafia aesthetic, Boss/CEO, Gym editorial, Supercars & Superbikes.',
      seoLong: [
        'Looking for bold, high-contrast editorial energy? Our Streetwear, Fitness & Cars category features 90s Kodak Portra film grain portraits, sharp Boss/CEO skyscraper shots, dark moody mafia overcoats, industrial gym lighting, matte supercars, and coastal sportbike riders.',
        'Every prompt specifies camera realism, shallow depth of field, and crisp fabric textures so leather jackets, tailored suits, and athletic wear look genuinely photographed on location.',
        'Pro Tip: Use the Men, Women, and Couple filter buttons above to quickly find matching solo or duo streetwear and luxury car prompts.'
      ],
      filter: i => ['streetwear','90s','supercar','superbike','mafia','boss','ceo','gym','athleisure'].some(k => (i.category + ' ' + i.prompt).toLowerCase().includes(k))
    },
    {
      id: 'nature',
      title: '🌿 Nature, Rain & Cozy',
      desc: 'Golden Hour beaches, Monsoon rain, Autumn parks, Sunflower fields, Bookstores & Fireplaces.',
      seoLong: [
        'Soft natural light, monsoon rain reflections, golden-hour ocean waves, autumn leaves, and cozy fireplace evenings never go out of style. This category is curated for calm, aesthetic 9:16 storytelling portraits for Men, Women, and Couples.',
        'Whether it is walking barefoot on the shoreline at sunset, sharing a clear umbrella on a rainy street, or sitting beside a blooming lotus pond, each prompt preserves your natural skin tone and authentic expression.',
        'Pro Tip: Click any image card to open the full-screen preview and copy the complete 8K prompt in one tap.'
      ],
      filter: i => ['beach','rain','monsoon','autumn','winter','snow','sunflower','lotus','lavender','fireplace','coffee','bookstore','underwater'].some(k => (i.category + ' ' + i.prompt).toLowerCase().includes(k))
    },
    {
      id: 'all',
      title: '🌟 All Trending Prompts',
      desc: 'Browse every single 9:16 AI image prompt across Men, Women, and Couples in one place.',
      seoLong: [
        'Explore the complete Tools Maya 9:16 AI Image Prompt Library in one place. Every prompt is researched from today’s top global and Indian social media trends and written to preserve 100% of your real face and likeness from your reference photo.',
        'Use the All, Men, Women, and Couple tabs or the search bar above to instantly jump to any outfit, festival, travel destination, or cinematic style.'
      ],
      filter: () => true
    }
  ];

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

  function renderPromptCards(list) {
    grid.innerHTML = '';
    list.forEach(it => {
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
