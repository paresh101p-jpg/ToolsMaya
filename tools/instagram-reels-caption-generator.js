// Instagram Reels Caption & Hashtag Generator — 100% Client-Side, Private
// All caption and hashtag generation runs locally in the browser.
// No API key, no sign-up, no uploads, nothing leaves your device.

const MAX_CAPTION_LENGTH = 2200;
const MAX_HASHTAGS = 30;

const NICHES = [
  { id: 'fitness', label: 'Fitness & Workout' },
  { id: 'food', label: 'Food & Cooking' },
  { id: 'travel', label: 'Travel & Adventure' },
  { id: 'business', label: 'Business & Entrepreneurship' },
  { id: 'fashion', label: 'Fashion & Style' },
  { id: 'tech', label: 'Technology & Gadgets' },
  { id: 'beauty', label: 'Beauty & Skincare' },
  { id: 'lifestyle', label: 'Lifestyle & Daily Life' },
  { id: 'motivation', label: 'Motivation & Mindset' },
  { id: 'photography', label: 'Photography & Art' },
  { id: 'parenting', label: 'Parenting & Family' },
  { id: 'pets', label: 'Pets & Animals' },
  { id: 'general', label: 'General / Any Niche' }
];

const HOOKS = {
  fitness: ['Stop scrolling and start moving.', 'Your body can do more than you think.', 'No more excuses, just results.', 'The workout you dread is the one you need most.'],
  food: ['This recipe changed my kitchen forever.', 'You need to try this tonight.', 'Comfort food, made simple.', 'Five ingredients, one incredible meal.'],
  travel: ['Pack your bags, we are going.', 'Hidden gem you have not heard of.', 'The view was worth every step.', 'Wander often, wonder always.'],
  business: ['Stop trading time for money.', 'One habit that scaled my income.', 'The hard truth about starting a business.', 'Work smarter, not just harder.'],
  fashion: ['Outfit that actually works.', 'Dress how you want to be addressed.', 'Style is a way to say who you are.', 'Basics done right, every time.'],
  tech: ['This gadget saved me hours.', 'The setup you did not know you needed.', 'Tech that actually simplifies life.', 'Stop doing this the hard way.'],
  beauty: ['Glow up starts with this.', 'The skincare step you are missing.', 'Natural beauty, simplified.', 'Your best skin, without the complicated routine.'],
  lifestyle: ['Small changes, big difference.', 'A calmer day starts here.', 'The routine that keeps me grounded.', 'Simple joys, every single day.'],
  motivation: ['You are closer than you think.', 'The only bad workout is the one you did not do.', 'Progress, not perfection.', 'Start where you are. Use what you have.'],
  photography: ['Light makes the picture, not the camera.', 'Capture the moment before it passes.', 'See the world differently.', 'One frame, a lifetime of memories.'],
  parenting: ['The little moments that matter most.', 'Parenting hacks that actually work.', 'You are doing a great job.', 'Childhood goes fast. Capture it.'],
  pets: ['Who rescued whom?', 'The best therapist has fur and a tail.', 'Pet parents, this is for you.', 'Unconditional love on four legs.'],
  general: ['You will want to save this post.', 'Here is what nobody tells you.', 'A simple reminder for today.', 'This is worth your attention.']
};

const CTAS = [
  'Tap the link in bio to learn more.',
  'Double tap if you agree!',
  'Tag a friend who needs to see this.',
  'Save this post for later.',
  'Comment your thoughts below.',
  'Follow for more daily tips.',
  'Share this to your story.',
  'Turn on post notifications.'
];

const HASHTAG_SETS = {
  fitness: ['#fitness', '#workout', '#gym', '#health', '#fitnessmotivation', '#gymlife', '#training', '#strong', '#fitfam', '#exercise'],
  food: ['#foodie', '#food', '#cooking', '#recipe', '#foodphotography', '#yummy', '#homemade', '#foodlover', '#eatclean', '#instafood'],
  travel: ['#travel', '#wanderlust', '#travelgram', '#adventure', '#travelling', '#explore', '#vacation', '#traveltheworld', '#trip', '#nature'],
  business: ['#business', '#entrepreneur', '#success', '#marketing', '#businessmindset', '#startup', '#leadership', '#money', '#sidehustle', '#goals'],
  fashion: ['#fashion', '#style', '#ootd', '#fashionista', '#clothing', '#trendy', '#styleinspo', '#outfit', '#fashionblogger', '#fashionstyle'],
  tech: ['#technology', '#tech', '#gadgets', '#innovation', '#technologie', '#electronics', '#digital', '#future', '#technews', '#geek'],
  beauty: ['#beauty', '#skincare', '#makeup', '#glow', '#beautyblogger', '#cosmetics', '#skincareroutine', '#beautytips', '#makeupartist', '#selfcare'],
  lifestyle: ['#lifestyle', '#life', '#daily', '#inspiration', '#happy', '#lifestyleblogger', '#mindful', '#wellness', '#everyday', '#simpleliving'],
  motivation: ['#motivation', '#inspiration', '#mindset', '#success', '#motivational', '#believe', '#dreams', '#positivity', '#hardwork', '#keepgoing'],
  photography: ['#photography', '#photooftheday', '#photographer', '#picoftheday', '#art', '#camera', '#photoshoot', '#photographylover', '#images', '#light'],
  parenting: ['#parenting', '#momlife', '#dadlife', '#family', '#kids', '#parenthood', '#motherhood', '#baby', '#familyfirst', '#raisingkids'],
  pets: ['#pets', '#dog', '#cat', '#petlover', '#animals', '#dogsofinstagram', '#catsofinstagram', '#puppy', '#kitten', '#petcare'],
  general: ['#viral', '#trending', '#reels', '#explore', '#instagood', '#reelitfeelit', '#instagram', '#daily', '#post', '#content']
};

const EMOJIS_BY_NICHE = {
  fitness: ['💪', '🔥', '🏋️', '⚡', '💯', '🎯'],
  food: ['🍔', '🍕', '🍳', '🍓', '🧆', '🥗'],
  travel: ['✈️', '🏖️', '🗺️', '🏔️', '🌴', '🧳'],
  business: ['💼', '📈', '💰', '🚀', '🤝', '📊'],
  fashion: ['👗', '👠', '👜', '🕶️', '💄', '✨'],
  tech: ['📱', '💻', '⌨️', '🔌', '📡', '🤖'],
  beauty: ['💄', '✨', '🌸', '🧴', '💅', '💋'],
  lifestyle: ['☕', '📖', '🌿', '🕯️', '🏡', '😌'],
  motivation: ['🔥', '💯', '🚀', '💪', '⭐', '🌟'],
  photography: ['📸', '🌅', '🖼️', '🔍', '🎨', '✨'],
  parenting: ['👶', '👦', '👧', '👪', '🍼', '🎈'],
  pets: ['🐶', '🐱', '🐾', '🦊', '🐰', '🐴'],
  general: ['✨', '💡', '🎯', '👍', '🔥', '💯']
};

function pickRandom(arr, count = 1) {
  if (!arr || arr.length === 0) return count === 1 ? '' : [];
  const shuffled = arr.slice().sort(() => 0.5 - Math.random());
  if (count === 1) return shuffled[0];
  return shuffled.slice(0, Math.min(count, arr.length));
}

function generateHashtags(niche, count) {
  const set = HASHTAG_SETS[niche] || HASHTAG_SETS.general;
  const general = HASHTAG_SETS.general;
  const pool = [...new Set([...set, ...general])];
  return pickRandom(pool, Math.min(count, MAX_HASHTAGS));
}

function buildCaption(state) {
  const niche = state.niche || 'general';
  const hook = pickRandom(HOOKS[niche] || HOOKS.general);
  const parts = [];
  if (hook) parts.push(hook);
  const custom = (state.customText || '').trim();
  if (custom) parts.push(custom);
  const emoji = pickRandom(EMOJIS_BY_NICHE[niche] || EMOJIS_BY_NICHE.general, state.emojiCount || 1);
  if (emoji) {
    if (typeof emoji === 'string') parts.push(emoji);
    else parts.push(emoji.join(' '));
  }
  if (state.includeCTA) parts.push(pickRandom(CTAS));
  const hashtags = generateHashtags(niche, state.hashtagCount || 10);
  if (hashtags.length) parts.push(hashtags.join(' '));
  return parts.filter(Boolean).join('\n\n');
}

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

function setText(node, text) {
  node.textContent = text;
}

// Clipboard helper using execCommand fallback + Clipboard API
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch (e2) {
      return false;
    }
  }
}

function showToast(container, message) {
  const existing = container.querySelector('.tm-toast');
  if (existing) existing.remove();
  const toast = el('div', {
    className: 'tm-toast',
    style: {
      position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
      background: 'var(--card, #fff)', border: '1px solid var(--border, #d1d5db)',
      borderRadius: '10px', padding: '12px 20px', fontSize: '14px',
      zIndex: '1000', boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
      color: '#11182C'
    }
  }, message);
  document.body.appendChild(toast);
  setTimeout(() => { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 3000);
}

function renderUI(state) {
  const container = document.createElement('div');
  container.className = 'tm-reels-caption';
  container.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const nicheObj = NICHES.find(n => n.id === state.niche) || NICHES[NICHES.length - 1];

  // Header
  const header = el('div', { className: 'tm-header' }, [
    el('h2', null, 'Instagram Reels Caption & Hashtag Generator'),
    el('p', { style: { color: 'var(--muted, #6b7280)', margin: '8px 0 0', fontSize: '14px' } },
      'Write scroll-stopping Reels captions with hooks, emojis, CTAs and hashtags — 100% private, runs in your browser.')
  ]);

  // Controls
  const controls = el('div', { className: 'tm-controls', style: { display: 'grid', gap: '14px', background: 'var(--card, #fff)', border: '1px solid var(--border, #d1d5db)', borderRadius: '12px', padding: '16px' } }, [
    el('label', { style: { display: 'block', fontWeight: '600', fontSize: '14px', marginBottom: '6px' } }, 'Content niche:'),
    el('select', {
      id: 'reels-niche',
      value: state.niche,
      onchange: (e) => { state.niche = e.target.value; },
      style: { width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border, #d1d5db)', fontSize: '14px' }
    }, NICHES.map(n => el('option', { value: n.id, selected: state.niche === n.id }, n.label))),

    el('label', { style: { display: 'block', fontWeight: '600', fontSize: '14px', marginBottom: '6px' } }, 'Your own text (optional):'),
    el('textarea', {
      id: 'reels-custom',
      placeholder: 'Add your own caption text, story, or offer details...',
      value: state.customText || '',
      oninput: (e) => { state.customText = e.target.value; },
      rows: 4,
      style: { width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border, #d1d5db)', fontSize: '14px', fontFamily: 'inherit' }
    }),

    el('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } }, [
      el('input', {
        id: 'reels-cta',
        type: 'checkbox',
        checked: !!state.includeCTA,
        onchange: (e) => { state.includeCTA = e.target.checked; },
        style: { width: '18px', height: '18px', cursor: 'pointer' }
      }),
      el('label', { style: { margin: '0', cursor: 'pointer', fontSize: '14px' } }, 'Add a call-to-action (e.g. "Tap the link in bio")')
    ]),

    el('div', { style: { display: 'grid', gap: '10px' } }, [
      el('div', null, [
        el('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--muted, #6b7280)', marginBottom: '4px' } }, [
          el('span', null, 'Hashtags'),
          el('span', { id: 'reels-hashtag-count-val', style: { fontWeight: '600' } }, String(state.hashtagCount || 10))
        ]),
        el('input', {
          id: 'reels-hashtag-count',
          type: 'range',
          min: '1',
          max: String(MAX_HASHTAGS),
          value: String(state.hashtagCount || 10),
          oninput: (e) => { state.hashtagCount = Number(e.target.value); document.getElementById('reels-hashtag-count-val').textContent = String(state.hashtagCount || 10); },
          style: { width: '100%' }
        })
      ]),
      el('div', null, [
        el('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--muted, #6b7280)', marginBottom: '4px' } }, [
          el('span', null, 'Emojis'),
          el('span', { id: 'reels-emoji-count-val', style: { fontWeight: '600' } }, String(state.emojiCount || 1))
        ]),
        el('input', {
          id: 'reels-emoji-count',
          type: 'range',
          min: '0',
          max: '5',
          value: String(state.emojiCount || 1),
          oninput: (e) => { state.emojiCount = Number(e.target.value); document.getElementById('reels-emoji-count-val').textContent = String(state.emojiCount || 1); },
          style: { width: '100%' }
        })
      ])
    ]),

    el('div', { style: { display: 'flex', gap: '10px' } }, [
      el('button', {
        className: 'tm-btn tm-btn-primary',
        onclick: () => {
          state.niche = state.niche || 'general';
          renderAndPreview(state, container);
        },
        style: { flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#10b981', color: '#fff', fontWeight: '600', cursor: 'pointer' }
      }, 'Regenerate Caption'),
      el('button', {
        className: 'tm-btn tm-btn-ghost',
        onclick: () => {
          state.customText = '';
          document.getElementById('reels-custom').value = '';
          renderAndPreview(state, container);
        },
        style: { padding: '10px', borderRadius: '8px', border: '1px solid var(--border, #d1d5db)', background: 'transparent', color: '#11182C', fontWeight: '600', cursor: 'pointer' }
      }, 'Clear Text')
    ])
  ]);

  // Preview
  const preview = el('div', { className: 'tm-preview', style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, [
    el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' } }, [
      el('label', { style: { fontWeight: '600', fontSize: '14px', margin: '0' } }, 'Live Preview'),
      el('span', { id: 'reels-char-count', style: { fontSize: '12px', color: 'var(--muted, #6b7280)', fontWeight: '600' } }, '0 / 2200')
    ]),
    el('div', { className: 'tm-preview-card', style: { background: 'var(--card, #fff)', border: '1px solid var(--border, #d1d5db)', borderRadius: '12px', padding: '16px', minHeight: '150px', fontSize: '15px', lineHeight: '1.6', color: '#11182C', whiteSpace: 'pre-wrap', overflowWrap: 'break-word', position: 'relative' } }, [
      el('div', { id: 'reels-caption-preview', style: { marginBottom: '8px' } }, state.preview || ''),
      state.hashtagList && hashtags.length ? el('div', { id: 'reels-hashtags-row', style: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' } }) : null
    ]),
    el('div', { style: { display: 'flex', gap: '10px' } }, [
      el('button', {
        className: 'tm-btn tm-btn-primary',
        id: 'reels-copy-btn',
        onclick: async () => {
          const btn = document.getElementById('reels-copy-btn');
          const text = document.getElementById('reels-caption-preview').textContent;
          if (!text) return showToast(container, 'Nothing to copy yet.');
          const ok = await copyToClipboard(text);
          const orig = btn.textContent;
          btn.textContent = ok ? '✓ Copied!' : 'Copy failed';
          btn.style.background = ok ? '#10b981' : '#ef4444';
          showToast(container, ok ? 'Caption copied to clipboard.' : 'Copy failed.');
          setTimeout(() => { btn.textContent = orig; btn.style.background = ''; }, 1400);
        },
        style: { flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#10b981', color: '#fff', fontWeight: '600', cursor: 'pointer' }
      }, 'Copy Caption'),
      el('button', {
        className: 'tm-btn tm-btn-ghost',
        id: 'reels-download-btn',
        onclick: () => {
          const text = document.getElementById('reels-caption-preview').textContent;
          if (!text) return showToast(container, 'Nothing to download yet.');
          const blob = new Blob([text], { type: 'text/plain' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'instagram-reels-caption.txt';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          showToast(container, 'Caption downloaded as .txt');
        },
        style: { padding: '10px', borderRadius: '8px', border: '1px solid var(--border, #d1d5db)', background: 'transparent', color: '#11182C', fontWeight: '600', cursor: 'pointer' }
      }, 'Download .txt')
    ])
  ]);

  const tip = el('p', { style: { color: 'var(--muted, #6b7280)', fontSize: '13px', margin: '0', fontStyle: 'italic' } },
    'Tip: Reels captions perform best with a strong hook in the first line, 3–10 relevant hashtags, and a clear call-to-action.');

  return el('div', {}, [header, controls, preview, tip]);
}

let hashtags = [];
function renderAndPreview(state, container) {
  const caption = buildCaption(state);
  const prev = container.querySelector('#reels-caption-preview');
  const count = container.querySelector('#reels-char-count');
  const hashtagRow = container.querySelector('#reels-hashtags-row');
  if (prev) prev.textContent = caption;
  if (count) {
    count.textContent = String(caption.length) + ' / ' + MAX_CAPTION_LENGTH;
    if (caption.length > MAX_CAPTION_LENGTH) count.style.color = '#ef4444';
    else count.style.color = '';
  }
  // rebuild hashtag chips row
  if (hashtagRow) {
    hashtagRow.textContent = '';
    const match = caption.match(/#\w+/g) || [];
    match.slice(0, 12).forEach(tag => {
      hashtagRow.appendChild(el('button', {
        className: 'tm-hashtag-chip',
        style: { padding: '4px 10px', borderRadius: '20px', border: '1px solid var(--border, #d1d5db)', background: 'var(--bg, #f3f4f6)', color: '#11182C', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
        onclick: () => copyToClipboard(tag).then(ok => { if (ok) showToast(container, 'Copied ' + tag); })
      }, tag));
    });
  }
}

export function mount(container) {
  container.textContent = '';
  const state = {
    niche: 'general',
    customText: '',
    includeCTA: true,
    hashtagCount: 10,
    emojiCount: 1,
    preview: ''
  };
  const ui = renderUI(state);
  container.appendChild(ui);
  renderAndPreview(state, container);
  // Focus the custom textarea
  setTimeout(() => {
    const ta = document.getElementById('reels-custom');
    if (ta) ta.focus();
  }, 100);
}
