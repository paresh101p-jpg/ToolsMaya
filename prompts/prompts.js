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

  const CATEGORIES = [
    { id: 'men', title: '👔 Men — Trending 9:16 Prompts', desc: 'Old Money, CEO Studio, Cyberpunk, Royal Sherwani, Gym, Supercars & Travel looks for Men.', filter: i => i.section === 'Men' },
    { id: 'women', title: '👗 Women — Trending 9:16 Prompts', desc: 'Bridal Lehenga, Diwali Saree, Parisian Chic, Bali Pool, Editorial & Anime looks for Women.', filter: i => i.section === 'Women' },
    { id: 'couple', title: '💑 Couple — Trending 9:16 Prompts', desc: 'Palace Wedding, Eiffel Tower, Santorini, Diwali Balcony, Rain Umbrella & Cozy Couple shots.', filter: i => i.section === 'Couple' },
    { id: 'festivals', title: '🎉 Festivals & Royal Weddings', desc: 'Diwali, Holi, Navratri Garba, Eid, Christmas, New Year & Royal Palace Wedding prompts.', filter: i => ['diwali','holi','navratri','wedding','bridal','eid','christmas','new year','poshak','sharara','lehenga','temple'].some(k => (i.category + ' ' + i.prompt).toLowerCase().includes(k)) },
    { id: 'travel', title: '✈️ Luxury & World Travel', desc: 'Paris, Santorini, Dubai, Bali, London, New York, Tokyo, Swiss Alps, Kashmir & Yacht scenes.', filter: i => ['old money','yacht','jet','paris','santorini','dubai','bali','london','new york','tokyo','cherry','swiss','kashmir','goa','milan','moroccan'].some(k => (i.category + ' ' + i.prompt).toLowerCase().includes(k)) },
    { id: 'cyber', title: '⚡ Cyberpunk, Anime & 3D Pixar', desc: 'Futuristic Tokyo neon streets, 3D Pixar characters, modern anime & RGB studio styles.', filter: i => ['cyberpunk','neon','studio','hologram','anime','pixar','3d'].some(k => (i.category + ' ' + i.prompt).toLowerCase().includes(k)) },
    { id: 'street', title: '🕶️ Streetwear, Fitness & Cars', desc: '90s Kodak film, Mafia aesthetic, Boss/CEO, Gym editorial, Supercars & Superbikes.', filter: i => ['streetwear','90s','supercar','superbike','mafia','boss','ceo','gym','athleisure'].some(k => (i.category + ' ' + i.prompt).toLowerCase().includes(k)) },
    { id: 'nature', title: '🌿 Nature, Rain & Cozy', desc: 'Golden Hour beaches, Monsoon rain, Autumn parks, Sunflower fields, Bookstores & Fireplaces.', filter: i => ['beach','rain','monsoon','autumn','winter','snow','sunflower','lotus','lavender','fireplace','coffee','bookstore','underwater'].some(k => (i.category + ' ' + i.prompt).toLowerCase().includes(k)) },
    { id: 'all', title: '🌟 All Trending Prompts', desc: 'Browse every single 9:16 AI image prompt across Men, Women, and Couples in one place.', filter: () => true }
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

  if (!activeCat) {
    CATEGORIES.forEach(c => {
      const list = items.filter(c.filter);
      if (!list.length) return;
      const card = document.createElement('a');
      card.className = 'pr-cat-card';
      card.href = `/prompts/?cat=${encodeURIComponent(c.id)}`;
      card.innerHTML = `
        <img src="${list[0].catboxUrl}" alt="${c.title}" loading="lazy" />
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
    controls.style.display = 'flex';
    grid.style.display = 'grid';
    titleEl.textContent = activeCat.title;
    subEl.textContent = activeCat.desc;
    document.title = `${activeCat.title} | Tools Maya`;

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
        card.innerHTML = `
          <div class="pr-img-wrap">
            <img src="${it.catboxUrl}" alt="${it.section} - ${it.category}" loading="lazy" />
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
