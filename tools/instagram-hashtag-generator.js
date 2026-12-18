// Instagram Hashtag Generator — 100% Client-Side, Private
// All hashtag generation runs locally in the browser. No data is uploaded or stored.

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
    if (c === null || c === undefined) continue;
    node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

// Hashtag generation logic - 100% client-side, no API needed
function generateHashtags(topic, platform) {
  const topicLower = (topic || '').toLowerCase().trim();
  const isEmpty = !topicLower;

  let keywords = [];

  if (isEmpty) {
    keywords = ['fyp', 'viral', 'explore', 'page'];
  } else {
    // Extract meaningful words from topic
    const words = topicLower.split(/\s+/).filter(w => w.length > 2);

    // Add topic words
    keywords = keywords.concat(words.slice(0, 8));

    // Add platform-specific popular tags based on topic
    const platformTags = {
      instagram: [
        '#photooftheday', '#instagood', '#travelphotography', '#nature', '#love',
        '#photography', '#beautiful', '#art', '#sunset', '#fun'
      ],
      twitter: [
        '#viral', '#breaking', '#news', '# discussion', '#tweet'
      ],
      tiktok: [
        '#foryou', '#fyp', '#viral', '#trending', '#page'
      ],
      linkedin: [
        '#leadership', '#innovation', '#networking', '#career', '#business'
      ]
    };

    const pTags = platformTags[platform] || [];
    keywords = [...new Set([...keywords, ...pTags])].slice(0, 20);
  }

  // Generate hashtags with popularity scoring
  const generated = keywords.map((k, i) => {
    const base = k.replace(/^#/, '').toLowerCase();
    // Simple popularity score based on length and commonness
    const shortTags = ['fyp', 'viral', 'explore', 'page', 'for'];
    const isShort = shortTags.includes(base);
    const score = isShort ? Math.random() * 30 + 70 : Math.random() * 50 + 30;
    return { tag: `#${base}`, score: Math.round(score) };
  });

  // Sort by score descending, then take top maxTags for platform
  const sorted = generated.sort((a, b) => b.score - a.score);
  const max = PLATFORMS.find(p => p.id === platform)?.maxTags || 10;
  return sorted.slice(0, max);
}

// Update UI based on state
function renderUI(state, platform) {
  const container = document.createElement('div');
  container.className = 'tm-hashtag-gen';

  // Header
  const header = el('div', { className: 'tm-header' }, [
    el('h2', null, 'Instagram Hashtag Generator'),
    el('p', { style: { color: 'var(--muted, #6b7280)', margin: '8px 0 0' } },
      'Generate relevant hashtags based on your post topic — 100% private, runs in your browser')
  ]);

  // Topic input area
  const inputSection = el('div', { className: 'tm-input-section' }, [
    el('label', { style: { display: 'block', marginBottom: '8px', fontWeight: '600' } }, 'Post topic or keyword:'),
    el('input', {
      id: 'hashtag-topic',
      type: 'text',
      value: state.topic || '',
      oninput: (e) => { state.topic = e.target.value; renderUI(state, platform); },
      style: { width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border, #d1d5db)', fontSize: '15px' }
    }),
    el('label', { style: { marginTop: '12px', display: 'block', fontWeight: '600', marginBottom: '4px' } }, 'Target platform:'),
    el('select', {
      id: 'hashtag-platform',
      onchange: (e) => { state.platform = e.target.value; renderUI(state, e.target.value); },
      style: { width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border, #d1d5db)', fontSize: '15px', marginTop: '4px' }
    }, PLATFORMS.map(p => el('option', { value: p.id, selected: state.platform === p.id }, p.label)))
  ]);

  // Generated hashtags
  const hashtags = generateHashtags(state.topic, state.platform || 'instagram');
  const hashtagSection = el('div', { className: 'tm-hashtag-results' }, [
    el('label', { style: { display: 'block', marginBottom: '8px', fontWeight: '600' } }, `Generated ${hashtags.length} hashtags`),
    el('div', { className: 'tm-hashtag-list' }, hashtags.map(h => {
      const tagBtn = el('button', {
        className: 'tm-hashtag-btn',
        style: { padding: '6px 12px', borderRadius: '20px', border: 'none', background: 'var(--bg, #f3f4f6)', color: '#11182C', fontSize: '14px', fontWeight: '600', margin: '2px', cursor: 'pointer' },
        onclick: () => navigateToClipboard(h.tag)
      }, h.tag);
      return tagBtn;
    })),
    el('button', {
      className: 'tm-btn tm-btn-primary',
      style: { width: '100%', padding: '12px', borderRadius: '8px', border: 'none', background: '#10b981', color: '#fff', fontWeight: '600', marginTop: '12px', cursor: 'pointer' },
      onclick: () => copyHashtagsToClipboard(hashtags)
    }, `Copy ${hashtags.length} Hashtags to Clipboard`)
  ]);

  // Platform-specific tips
  const platformTips = {
    instagram: 'Instagram allows up to 30 hashtags per post. For best engagement, use 8-15 relevant hashtags in your caption or first comment.',
    twitter: 'Twitter posts perform best with 1-3 hashtags. Keep them concise and relevant to the conversation.',
    tiktok: 'TikTok hashtags help the algorithm categorize your content. Use 3-5 relevant hashtags for optimal reach.',
    linkedin: 'LinkedIn posts with 3-5 professional hashtags reach the right audience without looking spammy.'
  };
  const tip = platformTips[state.platform || 'instagram'] || '';

  return el('div', {}, [header, inputSection, hashtagSection, tip ? el('p', { style: { color: 'var(--muted, #6b7280)', fontSize: '14px', margin: '16px 0 0' } }, tip) : '']);
}

// Copy a single hashtag tag to clipboard
function navigateToClipboard(tag) {
  // Navigate to a temporary page that copies to clipboard
  const textarea = document.createElement('textarea');
  textarea.value = tag;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.height = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
  showCopiedToast(tag);
}

// Copy hashtags array to clipboard
function copyHashtagsToClipboard(hashtags) {
  const text = hashtags.map(h => h.tag).join(' ');
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.height = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
  showCopiedToast(`${hashtags.length} hashtags copied: ${text.substring(0, 50)}${text.length > 50 ? '...' : ''}`);
}

// Show toast notification
function showCopiedToast(message) {
  // Remove any existing toast
  const existing = document.querySelector('.tm-toast');
  if (existing) existing.remove();

  const toast = el('div', {
    className: 'tm-toast',
    style: {
      position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
      background: 'var(--card, #fff)', border: '1px solid var(--border, #d1d5db)',
      borderRadius: '8px', padding: '12px 20px', fontSize: '14px',
      zIndex: '1000', boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      color: '#11182C'
    }
  }, message);

  document.body.appendChild(toast);

  // Auto-remove after 3 seconds
  setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, 3000);
}

// Main mount function
export function mount(container) {
  container.textContent = '';

  // Initial state
  const state = {
    topic: '',
    platform: 'instagram'
  };

  // Render initial UI
  const wrapper = renderUI(state, state.platform);
  container.appendChild(wrapper);

  // Focus the topic input after a brief delay
  setTimeout(() => {
    const input = document.getElementById('hashtag-topic');
    if (input) input.focus();
  }, 100);
}