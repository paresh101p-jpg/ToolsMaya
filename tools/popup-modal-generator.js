/*
 * Popup & Modal Generator — 100% client-side.
 * Design customizable HTML/CSS popup modals (center, top, bottom, corners),
 * pick animations and colors, preview live, and copy the ready-to-paste code.
 * Nothing is uploaded, no sign-up, no ads, works offline.
 */

const inputStyle = 'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:7px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';
const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:14px;min-width:0;';
const btnStyle = 'padding:7px 14px;border:1px solid var(--border-outer);border-radius:7px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;';
const btnPrimaryStyle = btnStyle + 'background:#2563eb;color:#fff;border:none;';

const MODAL_TYPES = [
  ['popup', 'Standard Popup'],
  ['alert', 'Alert / Notice'],
  ['confirm', 'Confirm Dialog'],
  ['cookie', 'Cookie Consent Banner'],
  ['newsletter', 'Newsletter Signup']
];

const POSITIONS = [
  ['center', 'Center'],
  ['top', 'Top Center'],
  ['bottom', 'Bottom Center'],
  ['top-left', 'Top Left'],
  ['top-right', 'Top Right'],
  ['bottom-left', 'Bottom Left'],
  ['bottom-right', 'Bottom Right']
];

const ANIMATIONS = [
  ['fade', 'Fade'],
  ['slide', 'Slide'],
  ['scale', 'Scale'],
  ['bounce', 'Bounce'],
  ['none', 'None']
];

const THEMES = [
  ['light', 'Light'],
  ['dark', 'Dark']
];

export function mount(container) {
  const typeOptions = MODAL_TYPES.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
  const positionOptions = POSITIONS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
  const animationOptions = ANIMATIONS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
  const themeOptions = THEMES.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');

  container.innerHTML = `
    <div style="display:grid;gap:12px;width:100%;min-width:0;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;align-items:start;min-width:0;">
        <div style="display:grid;gap:12px;min-width:0;">

      <!-- Type & theme -->
      <section style="${cardStyle};">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="8" y1="16" x2="8" y2="16"/></svg>
          Setup
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;min-width:0;">
          <div>
            <label for="pm-type" style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;">Modal type</label>
            <select id="pm-type" style="${inputStyle}">${typeOptions}</select>
          </div>
          <div>
            <label for="pm-theme" style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;">Theme</label>
            <select id="pm-theme" style="${inputStyle}">${themeOptions}</select>
          </div>
          <div>
            <label for="pm-position" style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;">Position</label>
            <select id="pm-position" style="${inputStyle}">${positionOptions}</select>
          </div>
          <div>
            <label for="pm-animation" style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;">Entrance animation</label>
            <select id="pm-animation" style="${inputStyle}">${animationOptions}</select>
          </div>
        </div>
      </section>

      <!-- Content -->
      <section style="${cardStyle};">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5"/><path d="M9 12l2 2 4-4M12 22V2"/></svg>
          Content
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;min-width:0;">
          <div>
            <label for="pm-title" style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;">Title / heading</label>
            <input id="pm-title" type="text" value="Special Offer!" style="${inputStyle}" />
          </div>
          <div>
            <label for="pm-message" style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;">Message</label>
            <input id="pm-message" type="text" value="Get 20% off your first order." style="${inputStyle}" />
          </div>
          <div>
            <label for="pm-btn1" style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;">Primary button</label>
            <input id="pm-btn1" type="text" value="Claim Now" style="${inputStyle}" />
          </div>
          <div>
            <label for="pm-btn2" style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;">Secondary button</label>
            <input id="pm-btn2" type="text" value="Maybe later" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Styling -->
      <section style="${cardStyle};">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2v20M4.93 4.93l13.14 13.14"/></svg>
          Styling
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div>
            <label for="pm-width" style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;">Width (px)</label>
            <input id="pm-width" type="number" min="200" max="800" step="10" value="420" style="${inputStyle}" />
          </div>
          <div>
            <label for="pm-bg" style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;">Modal bg color</label>
            <input id="pm-bg" type="color" value="#ffffff" style="width:100%;height:34px;border:none;border-radius:7px;cursor:pointer;background:none;padding:0;" />
          </div>
          <div>
            <label for="pm-accent" style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;">Accent color</label>
            <input id="pm-accent" type="color" value="#2563eb" style="width:100%;height:34px;border:none;border-radius:7px;cursor:pointer;background:none;padding:0;" />
          </div>
          <div>
            <label for="pm-text" style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;">Text color</label>
            <input id="pm-text" type="color" value="#1f2937" style="width:100%;height:34px;border:none;border-radius:7px;cursor:pointer;background:none;padding:0;" />
          </div>
        </div>
      </section>
        </div>

      <!-- Live preview -->
      <section style="${cardStyle};position:sticky;top:16px;min-height:360px;display:flex;flex-direction:column;">
        <h3 style="margin:0 0 8px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          Live preview
        </h3>
        <div id="pm-preview" style="position:relative;overflow:hidden;flex:1;min-height:300px;display:flex;align-items:center;justify-content:center;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;">
          <div id="pm-modal-preview" style="display:none;position:absolute;inset:0;"></div>
          <p id="pm-empty-preview" style="font-size:0.8rem;color:var(--muted);">Preview appears here as you change settings.</p>
        </div>
      </section>
      </div>

      <!-- Actions -->
      <section style="${cardStyle};display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <button id="pm-copy-html" type="button" class="btn-ghost btn-sm" style="${btnPrimaryStyle}">📋 Copy HTML</button>
        <button id="pm-copy-css" type="button" class="btn-ghost btn-sm" style="${btnPrimaryStyle}">📋 Copy CSS</button>
        <button id="pm-copy-js" type="button" class="btn-ghost btn-sm" style="${btnPrimaryStyle}">📋 Copy JS</button>
        <button id="pm-copy-all" type="button" class="btn-ghost btn-sm">📋 Copy All</button>
        <button id="pm-reset" type="button" class="btn-ghost btn-sm">Reset</button>
        <span id="pm-status" style="font-size:0.8rem;color:var(--muted);margin-left:auto;"></span>
      </section>

      <!-- Generated code -->
      <section style="${cardStyle};" id="pm-code-section">
        <h3 style="margin:0 0 6px;font-size:1rem;">Generated code</h3>
        <div style="display:grid;grid-template-columns:1fr;gap:6px;min-width:0;">
          <div>
            <label style="font-size:0.75rem;color:var(--muted);display:block;margin-bottom:3px;">HTML</label>
            <pre id="pm-code-html" style="background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:8px;font-size:0.75rem;overflow:auto;max-height:140px;white-space:pre-wrap;word-break:break-all;color:var(--text);margin:0;"></pre>
          </div>
          <div>
            <label style="font-size:0.75rem;color:var(--muted);display:block;margin-bottom:3px;">CSS</label>
            <pre id="pm-code-css" style="background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:8px;font-size:0.75rem;overflow:auto;max-height:140px;white-space:pre-wrap;word-break:break-all;color:var(--text);margin:0;"></pre>
          </div>
          <div>
            <label style="font-size:0.75rem;color:var(--muted);display:block;margin-bottom:3px;">JavaScript</label>
            <pre id="pm-code-js" style="background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:8px;font-size:0.75rem;overflow:auto;max-height:140px;white-space:pre-wrap;word-break:break-all;color:var(--text);margin:0;"></pre>
          </div>
        </div>
      </section>

      <!-- Privacy note -->
      <p style="font-size:0.76rem;color:var(--muted);margin:8px 0 0;line-height:1.4;">
        <strong>100% local.</strong> The modal code is generated entirely in your browser. Nothing is sent to a server, no sign-up required, and the tool works offline once loaded.
      </p>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#pm-status');

  function num(id, def) {
    const el = q(id);
    if (!el) return def;
    const v = parseFloat(String(el.value));
    return Number.isFinite(v) ? v : def;
  }

  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cssColor(id) {
    const el = q(id);
    return el ? el.value : '#000000';
  }

  function positionFlexCss(pos) {
    switch (pos) {
      case 'top': return 'align-items:flex-start;justify-content:center;padding:20px;';
      case 'bottom': return 'align-items:flex-end;justify-content:center;padding:20px;';
      case 'top-left': return 'align-items:flex-start;justify-content:flex-start;padding:20px;';
      case 'top-right': return 'align-items:flex-start;justify-content:flex-end;padding:20px;';
      case 'bottom-left': return 'align-items:flex-end;justify-content:flex-start;padding:20px;';
      case 'bottom-right': return 'align-items:flex-end;justify-content:flex-end;padding:20px;';
      case 'center':
      default: return 'align-items:center;justify-content:center;padding:20px;';
    }
  }

  function animationRule(anim) {
    switch (anim) {
      case 'fade': return 'animation:pmFade 0.4s ease forwards;';
      case 'slide': return 'animation:pmSlide 0.4s ease forwards;';
      case 'scale': return 'animation:pmScale 0.3s ease forwards;';
      case 'bounce': return 'animation:pmBounce 0.5s cubic-bezier(0.175,0.885,0.32,1.275) forwards;';
      default: return '';
    }
  }

  function animationKeyframes(anim) {
    switch (anim) {
      case 'fade': return '@keyframes pmFade{from{opacity:0;}to{opacity:1;}}';
      case 'slide': return '@keyframes pmSlide{from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);}}';
      case 'scale': return '@keyframes pmScale{from{opacity:0;transform:scale(0.9);}to{opacity:1;transform:scale(1);}}';
      case 'bounce': return '@keyframes pmBounce{from{opacity:0;transform:scale(0.8);}to{opacity:1;transform:scale(1);}}';
      default: return '';
    }
  }

  function themeVars(theme) {
    if (theme === 'dark') {
      return { modalBg: '#1f2937', text: '#f3f4f6', overlay: 'rgba(0,0,0,0.7)' };
    }
    return { modalBg: '#ffffff', text: '#1f2937', overlay: 'rgba(0,0,0,0.5)' };
  }

  function compute() {
    const type = q('#pm-type').value;
    const theme = q('#pm-theme').value;
    const t = themeVars(theme);
    return {
      type,
      theme,
      position: q('#pm-position').value,
      animation: q('#pm-animation').value,
      title: escHtml(q('#pm-title').value),
      message: escHtml(q('#pm-message').value),
      btn1: escHtml(q('#pm-btn1').value),
      btn2: escHtml(q('#pm-btn2').value),
      width: num('#pm-width', 420),
      modalBg: cssColor('#pm-bg') || t.modalBg,
      accent: cssColor('#pm-accent') || '#2563eb',
      text: cssColor('#pm-text') || t.text,
      overlay: t.overlay
    };
  }

  function renderPreview(c) {
    const preview = q('#pm-modal-preview');
    const empty = q('#pm-empty-preview');
    preview.style.display = 'block';
    empty.style.display = 'none';

    const btn2Html = c.btn2 ? `<button class="pm-btn pm-btn-secondary">${c.btn2}</button>` : '';
    const closeHtml = c.type === 'alert' || c.type === 'confirm' ? `<button class="pm-close" aria-label="Close">×</button>` : '';

    preview.innerHTML = `
      <div class="pm-wrap pm-${c.position}" style="${positionFlexCss(c.position)}">
        <div class="pm-overlay" style="background:${c.overlay};"></div>
        <div class="pm-modal" style="
          width:${c.width}px;
          background:${c.modalBg};
          color:${c.text};
          ${animationRule(c.animation)}
        ">
          ${closeHtml}
          <div class="pm-body">
            <div class="pm-title">${c.title}</div>
            <div class="pm-message">${c.message}</div>
            <div class="pm-actions">
              <button class="pm-btn pm-btn-primary">${c.btn1}</button>
              ${btn2Html}
            </div>
          </div>
        </div>
      </div>
      <style>
        ${animationKeyframes(c.animation)}
        .pm-wrap{position:absolute;z-index:999999;inset:0;display:flex;box-sizing:border-box;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;}
        .pm-overlay{position:absolute;inset:0;backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);}
        .pm-modal{position:relative;box-sizing:border-box;padding:20px;border-radius:12px;box-shadow:0 20px 25px -5px rgba(0,0,0,0.1),0 8px 10px -6px rgba(0,0,0,0.1);max-width:calc(100% - 24px);max-height:calc(100% - 24px);overflow-y:auto;display:flex;flex-direction:column;gap:12px;}
        .pm-close{position:absolute;top:8px;right:10px;background:none;border:none;font-size:1.4rem;line-height:1;cursor:pointer;color:${c.text};opacity:0.6;padding:2px 6px;border-radius:4px;}
        .pm-close:hover{opacity:1;background:rgba(0,0,0,0.1);}
        .pm-title{font-weight:700;font-size:1.1rem;margin:0;}
        .pm-message{margin:0;font-size:0.95rem;line-height:1.5;opacity:0.9;}
        .pm-actions{display:flex;gap:8px;margin-top:4px;}
        .pm-btn{flex:1;padding:8px 12px;border:none;border-radius:7px;font-size:0.9rem;cursor:pointer;font-weight:600;}
        .pm-btn-primary{background:${c.accent};color:#fff;}
        .pm-btn-secondary{background:transparent;border:1px solid ${c.text};color:${c.text};}
        .pm-btn-primary:hover{filter:brightness(0.95);}
        .pm-btn-secondary:hover{background:rgba(0,0,0,0.05);}
      </style>
    `;
  }

  function generateCode(c) {
    const btn2Html = c.btn2 ? `<button class="pm-btn pm-btn-secondary">${c.btn2}</button>` : '';
    const closeHtml = c.type === 'alert' || c.type === 'confirm' ? `<button class="pm-close" aria-label="Close">×</button>` : '';

    const html = `<!-- Popup & Modal Generator — ${c.type} -->
<div class="pm-wrap pm-${c.position}">
  <div class="pm-overlay" id="pm-overlay"></div>
  <div class="pm-modal" id="pm-modal">
    ${closeHtml}
    <div class="pm-body">
      <div class="pm-title">${c.title}</div>
      <div class="pm-message">${c.message}</div>
      <div class="pm-actions">
        <button class="pm-btn pm-btn-primary">${c.btn1}</button>
        ${btn2Html}
      </div>
    </div>
  </div>
</div>
<!-- Include the CSS and JS blocks below in your page -->`;

    const css = `/* Popup & Modal Generator styles */
.pm-wrap{position:fixed;z-index:999999;inset:0;display:none;box-sizing:border-box;${positionFlexCss(c.position)}font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;}
.pm-wrap.open{display:flex;}
.pm-overlay{position:absolute;inset:0;background:${c.overlay};backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);}
.pm-modal{position:relative;box-sizing:border-box;width:${c.width}px;max-width:92vw;max-height:90vh;overflow-y:auto;background:${c.modalBg};color:${c.text};padding:20px;border-radius:12px;box-shadow:0 20px 25px -5px rgba(0,0,0,0.1),0 8px 10px -6px rgba(0,0,0,0.1);${animationRule(c.animation)}}
.pm-close{position:absolute;top:8px;right:10px;background:none;border:none;font-size:1.4rem;line-height:1;cursor:pointer;color:${c.text};opacity:0.6;padding:2px 6px;border-radius:4px;}
.pm-close:hover{opacity:1;background:rgba(0,0,0,0.1);}
.pm-title{font-weight:700;font-size:1.1rem;margin:0;}
.pm-message{margin:0;font-size:0.95rem;line-height:1.5;opacity:0.9;}
.pm-actions{display:flex;gap:8px;margin-top:4px;}
.pm-btn{flex:1;padding:8px 12px;border:none;border-radius:7px;font-size:0.9rem;cursor:pointer;font-weight:600;}
.pm-btn-primary{background:${c.accent};color:#fff;}
.pm-btn-primary:hover{filter:brightness(0.95);}
.pm-btn-secondary{background:transparent;border:1px solid ${c.text};color:${c.text};}
.pm-btn-secondary:hover{background:rgba(0,0,0,0.05);}
${animationKeyframes(c.animation)}`;

    const js = `// Popup & Modal Generator — interaction
(function() {
  const wrap = document.querySelector('.pm-wrap');
  const overlay = document.getElementById('pm-overlay');
  const modal = document.getElementById('pm-modal');
  const close = document.querySelector('.pm-close');
  const primaryBtn = document.querySelector('.pm-btn-primary');
  const secondaryBtn = document.querySelector('.pm-btn-secondary');

  function open() { wrap.classList.add('open'); }
  function closeModal() { wrap.classList.remove('open'); }

  // Auto-open after a short delay — remove or adjust as needed
  setTimeout(open, 800);

  if (close) close.addEventListener('click', closeModal);
  if (overlay) overlay.addEventListener('click', closeModal);
  if (primaryBtn) primaryBtn.addEventListener('click', function(e){ e.preventDefault(); closeModal(); });
  if (secondaryBtn) secondaryBtn.addEventListener('click', closeModal);

  // ESC to close
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && wrap.classList.contains('open')) closeModal();
  });
})();`;

    return { html, css, js };
  }

  function copyText(text, label) {
    const done = () => { status.textContent = label + ' copied to clipboard.'; setTimeout(() => { status.textContent = ''; }, 1800); };
    const fail = () => { status.textContent = 'Copy blocked — select and copy manually.'; };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fail);
      } else {
        fail();
      }
    } catch { fail(); }
  }

  function updateAll() {
    const c = compute();
    renderPreview(c);
    const code = generateCode(c);
    q('#pm-code-html').textContent = code.html;
    q('#pm-code-css').textContent = code.css;
    q('#pm-code-js').textContent = code.js;
  }

  q('#pm-theme').addEventListener('change', () => {
    const t = themeVars(q('#pm-theme').value);
    q('#pm-bg').value = t.modalBg;
    q('#pm-text').value = t.text;
    updateAll();
  });

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach((inp) => {
    inp.addEventListener('input', updateAll);
    inp.addEventListener('change', updateAll);
  });

  q('#pm-copy-html').addEventListener('click', () => copyText(generateCode(compute()).html, 'HTML'));
  q('#pm-copy-css').addEventListener('click', () => copyText(generateCode(compute()).css, 'CSS'));
  q('#pm-copy-js').addEventListener('click', () => copyText(generateCode(compute()).js, 'JS'));
  q('#pm-copy-all').addEventListener('click', () => {
    const code = generateCode(compute());
    copyText(code.html + '\n\n' + code.css + '\n\n' + code.js, 'All code');
  });
  q('#pm-reset').addEventListener('click', () => {
    q('#pm-type').value = 'popup';
    q('#pm-theme').value = 'light';
    q('#pm-position').value = 'center';
    q('#pm-animation').value = 'fade';
    q('#pm-title').value = 'Special Offer!';
    q('#pm-message').value = 'Get 20% off your first order.';
    q('#pm-btn1').value = 'Claim Now';
    q('#pm-btn2').value = 'Maybe later';
    q('#pm-width').value = '420';
    q('#pm-bg').value = '#ffffff';
    q('#pm-accent').value = '#2563eb';
    q('#pm-text').value = '#1f2937';
    updateAll();
  });

  updateAll();
}

