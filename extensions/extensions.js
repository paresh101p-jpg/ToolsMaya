const EXTENSIONS = [
  {
    name: "Tools Maya - All In One Super Quick Tools",
    icon: "🧰",
    status: "Published",
    live: true,
    image: "/Logo/logo.png",
    shortDesc: "Access 325+ free local PDF, image, tax, finance, and developer tools directly inside your Chrome sidebar.",
    seoDesc: "Tools Maya - All In One Super Quick Tools brings 325+ privacy-first browser utilities into a fast Chrome Side Panel. Convert images, edit PDFs, calculate taxes, format JSON, and sync your favorite tools without leaving your tab.",
    features: [
      "325+ tools in a lightweight Chrome Side Panel",
      "100% local processing — files never leave your device",
      "Favorites, search, dark/light theme, and instant launch",
      "Synced view counts across Website, Extension & App"
    ],
    url: "https://chromewebstore.google.com/search/Tools%20Maya"
  },
  {
    name: "Smart Clipboard History, PIN Lock & Snippets — Maya",
    icon: "📋",
    status: "Pending Review",
    live: false,
    image: "/Logo/logo.png",
    shortDesc: "Automatic clipboard history manager with optional PIN lock, auto-lock timer, saved snippets, and bulk image download.",
    seoDesc: "Never lose copied text, links, or images again. Smart Clipboard History by Maya saves your copy history locally with an optional PIN Lock, customizable auto-lock timer, quick snippets, and 1-click bulk image download.",
    features: [
      "Automatic local clipboard history for text, links & images",
      "Optional PIN Lock with customizable auto-lock timer",
      "Reusable quick snippets & 1-click paste",
      "1-click bulk image download & Light/Dark themes"
    ],
    url: "https://chromewebstore.google.com/search/Tools%20Maya"
  },
  {
    name: "Video Frame Screenshot & Timestamp Notes — Maya",
    icon: "🎬",
    status: "Pending Review",
    live: false,
    image: "/Logo/logo.png",
    shortDesc: "Capture clean HD video frame screenshots from any player and take clickable timestamp notes with Markdown/PDF export.",
    seoDesc: "Video Frame Screenshot & Timestamp Notes — Maya lets students, creators, and researchers capture crisp HD frames from YouTube or any HTML5 video player, attach clickable timestamp notes, and export to Markdown or PDF.",
    features: [
      "1-click clean HD frame capture without player controls",
      "Clickable timestamp notes that jump back to the exact second",
      "Export notes & screenshots to Markdown or PDF",
      "100% local storage — no account required"
    ],
    url: "https://chromewebstore.google.com/search/Tools%20Maya"
  },
  {
    name: "Clean Reader Mode & Ad-Free PDF Saver — Maya",
    icon: "📖",
    status: "Pending Review",
    live: false,
    image: "/Logo/logo.png",
    shortDesc: "Distraction-free article reader with custom fonts, dark mode, text-to-speech Listen mode, and clean PDF export.",
    seoDesc: "Turn cluttered web pages into a calm, book-like reading experience. Clean Reader Mode & Ad-Free PDF Saver removes sidebars and popups, adds built-in voice narration, and saves clean ad-free PDFs.",
    features: [
      "1-click distraction-free Clean Reader view",
      "Built-in Listen (Text-to-Speech) audio narration",
      "Custom font size, line height, and reading themes",
      "Ad-free Print & Save as PDF"
    ],
    url: "https://chromewebstore.google.com/search/Tools%20Maya"
  },
  {
    name: "Color Picker, Font & CSS Inspector — Maya",
    icon: "🎨",
    status: "Pending Review",
    live: false,
    image: "/Logo/logo.png",
    shortDesc: "Inspect any webpage's live colors, fonts, spacing, and CSS properties with 1-click HEX/RGB/Tailwind copy.",
    seoDesc: "Built for web designers and frontend developers: hover over any element to inspect exact font families, sizes, colors, margins, and CSS rules, and copy values in HEX, RGB, HSL, or CSS.",
    features: [
      "Live element hover inspector for CSS, fonts & spacing",
      "Eyedropper color picker with HEX, RGB & HSL copy",
      "Page color palette & typography extractor",
      "Zero-clutter floating overlay"
    ],
    url: "https://chromewebstore.google.com/search/Tools%20Maya"
  },
  {
    name: "Full Page Screenshot & PDF — Tools Maya",
    icon: "📸",
    status: "Published",
    live: true,
    image: "/Logo/logo.png",
    shortDesc: "Capture entire scrolling webpages as crisp PNG/JPG images or multi-page PDFs in one click.",
    seoDesc: "Full Page Screenshot & PDF — Tools Maya captures complete scrolling websites from top to bottom without missing sticky headers, and lets you download as high-resolution PNG, JPG, or PDF.",
    features: [
      "1-click full scrolling page capture",
      "Export as crisp PNG, JPG, or PDF",
      "Handles long pages cleanly and locally",
      "No watermarks, no sign-up"
    ],
    url: "https://chromewebstore.google.com/search/Full%20Page%20Screenshot%20Tools%20Maya"
  },
  {
    name: "Status Downloader And Story Saver",
    icon: "⬇️",
    status: "Published",
    live: true,
    image: "/Logo/logo.png",
    shortDesc: "Download WhatsApp Web status images and videos in one click.",
    seoDesc: "Status Downloader And Story Saver makes it effortless to save WhatsApp Web status photos and videos directly to your computer with a single click.",
    features: [
      "1-click download for WhatsApp Web status images & videos",
      "Fast, lightweight, and easy to use",
      "Trusted by 470+ active users (4.29★ rating)"
    ],
    url: "https://chromewebstore.google.com/search/Status%20Downloader%20And%20Story%20Saver"
  }
];

const grid = document.getElementById('ext-grid');
const backdrop = document.getElementById('ext-modal-backdrop');
const closeBtn = document.getElementById('ext-modal-close');

EXTENSIONS.forEach((ext) => {
  const card = document.createElement('article');
  card.className = 'ext-card';
  card.innerHTML = `
    <div class="ext-card-top">
      <div class="ext-ico">${ext.icon}</div>
      <span class="ext-status ${ext.live ? 'live' : 'soon'}">${ext.status}</span>
    </div>
    <h2>${ext.name}</h2>
    <p>${ext.shortDesc}</p>
    <div class="ext-card-foot">
      <span>View Details &amp; Install</span>
      <span>&rarr;</span>
    </div>
  `;
  card.onclick = () => {
    document.getElementById('m-ico').textContent = ext.icon;
    document.getElementById('m-title').textContent = ext.name;
    const st = document.getElementById('m-status');
    st.textContent = ext.status;
    st.className = 'ext-status ' + (ext.live ? 'live' : 'soon');
    const img = document.getElementById('m-img');
    img.src = ext.image;
    img.alt = ext.name;
    document.getElementById('m-desc').textContent = ext.seoDesc;
    const ul = document.getElementById('m-features');
    ul.innerHTML = ext.features.map(f => `<li>${f}</li>`).join('');
    const cta = document.getElementById('m-cta');
    cta.href = ext.url;
    cta.textContent = ext.live ? 'Add to Chrome — Free →' : 'View on Chrome Web Store (Pending Review) →';
    backdrop.classList.add('open');
  };
  grid.appendChild(card);
});

closeBtn.onclick = () => backdrop.classList.remove('open');
backdrop.onclick = (e) => { if (e.target === backdrop) backdrop.classList.remove('open'); };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') backdrop.classList.remove('open'); });

const themeBtn = document.getElementById('theme-toggle');
if (localStorage.getItem('tm_theme') === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
themeBtn.onclick = () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
  localStorage.setItem('tm_theme', isDark ? 'light' : 'dark');
};
