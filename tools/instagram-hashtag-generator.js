// Instagram Hashtag Generator — 100% Client-Side, Private
// All hashtag generation runs locally in the browser. No data is uploaded or stored.
// The DOM is built once; only the results section is refreshed on input so the
// text field never loses focus while typing (fixes the old "interaction error").

const PLATFORMS = [
  { id: 'instagram', label: 'Instagram', maxTags: 30 },
  { id: 'twitter', label: 'Twitter', maxTags: 5 },
  { id: 'tiktok', label: 'TikTok', maxTags: 30 },
  { id: 'linkedin', label: 'LinkedIn', maxTags: 5 }
];

const TOPIC_CATEGORIES = [
  { id: 'travel', label: 'Travel & Adventure' },
  { id: 'food', label: 'Food & Drink' },
  { id: 'fitness', label: 'Fitness & Health' },
  { id: 'business', label: 'Business & Entrepreneurship' },
  { id: 'art', label: 'Art & Creativity' },
  { id: 'tech', label: 'Technology' },
  { id: 'family', label: 'Family & Parenting' },
  { id: 'education', label: 'Education' },
  { id: 'music', label: 'Music & Entertainment' },
  { id: 'fashion', label: 'Fashion & Style' }
];

const PLATFORM_TAGS = {
  instagram: ['photooftheday', 'instagood', 'travelphotography', 'nature', 'love', 'photography', 'beautiful', 'art', 'sunset', 'fun'],
  twitter: ['viral', 'breaking', 'news', 'discussion', 'tweet'],
  tiktok: ['foryou', 'fyp', 'viral', 'trending', 'page'],
  linkedin: ['leadership', 'innovation', 'networking', 'career', 'business']
};

const PLATFORM_TIPS = {
  instagram: 'Instagram allows up to 30 hashtags per post. For best engagement, use 8-15 relevant hashtags in your caption or first comment.',
  twitter: 'Twitter posts perform best with 1-3 hashtags. Keep them concise and relevant to the conversation.',
  tiktok: 'TikTok hashtags help the algorithm categorize your content. Use 3-5 relevant hashtags for optimal reach.',
  linkedin: 'LinkedIn posts with 3-5 professional hashtags reach the right audience without looking spammy.'
};

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  if (attrs == null) attrs = {};
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'className') node.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  }
  for (const c of Array.isArray(children) ? children : [children]) {
    if (c === null || c === undefined || c === '') continue;
    node.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  return node;
}

// Hashtag generation logic - 100% client-side, no API needed
function generateHashtags(topic, platform) {
  const topicLower = (topic || '').toLowerCase().trim();
  const isEmpty = topicLower.length === 0;

  let keywords = [];
  if (isEmpty) {
    keywords = ['fyp', 'viral', 'explore', 'page', 'trending', 'love', 'photography', 'instagood'];
  } else {
    const words = topicLower.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length > 2);
    keywords = keywords.concat(words.slice(0, 12));
    const pTags = PLATFORM_TAGS[platform] || [];
    keywords = [...new Set([...keywords, ...pTags])];
  }

  // Deterministic popularity score from the tag text (no random reshuffle on each keystroke).
  const shortTags = new Set(['fyp', 'viral', 'explore', 'page', 'for', 'love', 'trending']);
  const generated = keywords.map((k) => {
    const base = k.replace(/^#/, '').toLowerCase();
    const isShort = shortTags.has(base);
    let score = 30 + (base.length * 7) % 40;
    if (isShort) score += 45;
    score = Math.min(99, score);
    return { tag: '#' + base, score };
  });

  const sorted = generated.sort((a, b) => b.score - a.score || a.tag.localeCompare(b.tag));
  const max = (PLATFORMS.find(p => p.id === platform) || {}).maxTags || 10;
  return sorted.slice(0, max);
}

async function writeClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) { /* fall through to legacy copy */ }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.height = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch (e) {
    return false;
  }
}

export function mount(container) {
  container.textContent = '';

  const state = { topic: '', platform: 'instagram' };

  // --- Static shell (created once, never re-created on input) ---
  const header = el('div', { className: 'tm-header' }, [
    el('h2', null, 'Instagram Hashtag Generator'),
    el('p', { style: { color: 'var(--muted, #6b7280)', margin: '8px 0 0' } },
      'Generate relevant hashtags based on your post topic — 100% private, runs in your browser')
  ]);

  const topicInput = el('input', {
    id: 'hashtag-topic',
    type: 'text',
    value: state.topic,
    placeholder: 'e.g. sunset beach travel',
    autocomplete: 'off',
    style: {
      width: '100%', padding: '10px', borderRadius: '8px',
      border: '1px solid var(--border, #d1d5db)', fontSize: '15px', boxSizing: 'border-box'
    }
  });

  const platformSelect = el('select', {
    id: 'hashtag-platform',
    style: {
      width: '100%', padding: '10px', borderRadius: '8px',
      border: '1px solid var(--border, #d1d5db)', fontSize: '15px', marginTop: '4px'
    }
  }, PLATFORMS.map(p => el('option', { value: p.id }, p.label)));
  platformSelect.value = state.platform;

  const inputSection = el('div', { className: 'tm-input-section' }, [
    el('label', { style: { display: 'block', marginBottom: '8px', fontWeight: '600' } }, 'Post topic or keyword:'),
    topicInput,
    el('label', { style: { marginTop: '12px', display: 'block', fontWeight: '600', marginBottom: '4px' } }, 'Target platform:'),
    platformSelect
  ]);

  const resultsLabel = el('label', { style: { display: 'block', marginBottom: '8px', fontWeight: '600' } }, '');
  const tagList = el('div', { className: 'tm-hashtag-list', style: { display: 'flex', flexWrap: 'wrap', gap: '4px' } }, []);
  const copyAllBtn = el('button', {
    className: 'tm-btn tm-btn-primary',
    style: {
      width: '100%', padding: '12px', borderRadius: '8px', border: 'none',
      background: '#10b981', color: '#fff', fontWeight: '600', marginTop: '12px', cursor: 'pointer'
    }
  }, 'Copy all hashtags');
  const hashtagSection = el('div', { className: 'tm-hashtag-results' }, [resultsLabel, tagList, copyAllBtn]);

  const tipNode = el('p', { style: { color: 'var(--muted, #6b7280)', fontSize: '14px', margin: '16px 0 0' } }, '');
  const wrapper = el('div', {}, [header, inputSection, hashtagSection, tipNode]);
  container.appendChild(wrapper);

  // --- Toast (one reusable node) ---
  let toastTimer = null;
  let toast = el('div', {
    className: 'tm-toast',
    style: {
      position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
      background: 'var(--card, #fff)', border: '1px solid var(--border, #d1d5db)',
      borderRadius: '8px', padding: '12px 20px', fontSize: '14px',
      zIndex: '1000', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', color: '#11182C',
      display: 'none', maxWidth: '90vw'
    }
  }, '');
  document.body.appendChild(toast);

  function showToast(message) {
    toast.textContent = message;
    toast.style.display = 'block';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.style.display = 'none'; }, 2500);
  }

  // --- Results update only (input keeps focus) ---
  function renderResults() {
    const hashtags = generateHashtags(state.topic, state.platform);
    resultsLabel.textContent = `Generated ${hashtags.length} hashtags`;
    tagList.textContent = '';
    for (const h of hashtags) {
      const tagBtn = el('button', {
        className: 'tm-hashtag-btn',
        title: 'Click to copy',
        style: {
          padding: '6px 12px', borderRadius: '20px', border: '1px solid var(--border, #d1d5db)',
          background: 'var(--bg, #f3f4f6)', color: 'var(--text, #11182C)',
          fontSize: '14px', fontWeight: '600', cursor: 'pointer'
        },
        onclick: async () => {
          const ok = await writeClipboard(h.tag);
          showToast(ok ? `Copied ${h.tag}` : `Could not copy — select manually: ${h.tag}`);
        }
      }, h.tag);
      tagList.appendChild(tagBtn);
    }
    copyAllBtn.textContent = `Copy ${hashtags.length} hashtags to clipboard`;
    tipNode.textContent = PLATFORM_TIPS[state.platform] || '';
    return hashtags;
  }

  topicInput.addEventListener('input', (e) => {
    state.topic = e.target.value;
    renderResults();
  });

  platformSelect.addEventListener('change', (e) => {
    state.platform = e.target.value;
    renderResults();
  });

  copyAllBtn.addEventListener('click', async () => {
    const hashtags = generateHashtags(state.topic, state.platform);
    const text = hashtags.map(h => h.tag).join(' ');
    const ok = await writeClipboard(text);
    showToast(ok ? `${hashtags.length} hashtags copied` : 'Could not copy — please select the tags manually');
  });

  renderResults();

  // Clean up the toast node when the tool container is removed from the page.
  const observer = new MutationObserver(() => {
    if (!container.isConnected) {
      observer.disconnect();
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}
