export function mount(container) {
  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;';

  const makeField = (label, type, val, opts = {}) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    wrap.textContent = label;
    let el;
    if (type === 'select') {
      el = document.createElement('select');
      for (const [v, t] of opts.items) {
        const o = document.createElement('option');
        o.value = v;
        o.textContent = t;
        if (v === val) o.selected = true;
        el.appendChild(o);
      }
    } else {
      el = document.createElement('input');
      el.type = type;
      el.value = val;
    }
    el.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
    wrap.appendChild(el);
    return { wrap, el };
  };

  const posF = makeField('Banner Position', 'select', 'bottom-bar', {
    items: [['bottom-bar', 'Bottom Bar'], ['bottom-left', 'Bottom Left Card'], ['bottom-right', 'Bottom Right Card']]
  });
  const bgF = makeField('Background Color', 'color', '#0f172a');
  const btnF = makeField('Accept Button Color', 'color', '#10b981');
  const policyF = makeField('Privacy Policy URL', 'text', '/privacy-policy');
  const msgF = makeField('Consent Message', 'text', 'We use essential cookies to keep this site working and analytics cookies to improve your experience.');
  const acceptF = makeField('Accept Button Text', 'text', 'Accept All');
  const rejectF = makeField('Reject Button Text', 'text', 'Reject Non-Essential');

  grid.append(posF.wrap, bgF.wrap, btnF.wrap, policyF.wrap, msgF.wrap, acceptF.wrap, rejectF.wrap);

  const previewWrap = document.createElement('div');
  previewWrap.style.cssText = 'border:1px solid var(--border,#cbd5e1);border-radius:12px;padding:16px;background:var(--surface-2,rgba(148,163,184,.08));';
  const previewTitle = document.createElement('div');
  previewTitle.style.cssText = 'font-size:12px;font-weight:700;opacity:.75;margin-bottom:10px;';
  previewTitle.textContent = 'LIVE BANNER PREVIEW';
  const previewBanner = document.createElement('div');
  previewWrap.append(previewTitle, previewBanner);

  const codeOut = document.createElement('textarea');
  codeOut.readOnly = true;
  codeOut.rows = 10;
  codeOut.style.cssText = 'width:100%;font-family:monospace;font-size:12px;padding:12px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:#0f172a;color:#e2e8f0;';

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy Embed Code';
  btnRow.appendChild(copyBtn);

  root.append(grid, previewWrap, codeOut, btnRow);
  container.appendChild(root);

  const update = () => {
    const pos = posF.el.value;
    const bg = bgF.el.value;
    const btnColor = btnF.el.value;
    const policy = policyF.el.value.trim() || '/privacy-policy';
    const msg = msgF.el.value.trim();
    const acceptTxt = acceptF.el.value.trim() || 'Accept All';
    const rejectTxt = rejectF.el.value.trim() || 'Reject';

    previewBanner.style.cssText = `background:${bg};color:#f8fafc;padding:14px 16px;border-radius:10px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;font-size:13px;`;
    previewBanner.textContent = '';

    const p = document.createElement('span');
    p.style.flex = '1 1 240px';
    p.textContent = `${msg} `;
    const a = document.createElement('a');
    a.href = policy;
    a.textContent = 'Privacy Policy';
    a.style.cssText = 'color:#93c5fd;text-decoration:underline;';
    p.appendChild(a);

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';
    const rBtn = document.createElement('button');
    rBtn.type = 'button';
    rBtn.textContent = rejectTxt;
    rBtn.style.cssText = 'padding:8px 12px;border-radius:6px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#f8fafc;cursor:pointer;font-size:12px;';
    const aBtn = document.createElement('button');
    aBtn.type = 'button';
    aBtn.textContent = acceptTxt;
    aBtn.style.cssText = `padding:8px 14px;border-radius:6px;border:none;background:${btnColor};color:#fff;font-weight:700;cursor:pointer;font-size:12px;`;
    actions.append(rBtn, aBtn);
    previewBanner.append(p, actions);

    const posCss = pos === 'bottom-bar'
      ? 'left:16px;right:16px;bottom:16px;'
      : pos === 'bottom-left'
        ? 'left:16px;bottom:16px;max-width:420px;'
        : 'right:16px;bottom:16px;max-width:420px;';

    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    codeOut.value = `<!-- Cookie Consent Banner (Tools Maya) -->
<div id="tm-cookie-banner" style="position:fixed;${posCss}z-index:9999;background:${bg};color:#f8fafc;padding:14px 16px;border-radius:10px;display:none;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;font-family:system-ui,sans-serif;font-size:13px;box-shadow:0 10px 25px rgba(0,0,0,.25);">
  <span style="flex:1 1 220px;">${esc(msg)} <a href="${esc(policy)}" style="color:#93c5fd;text-decoration:underline;">Privacy Policy</a></span>
  <div style="display:flex;gap:8px;flex-wrap:wrap;">
    <button onclick="tmSetConsent('rejected')" style="padding:8px 12px;border-radius:6px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#f8fafc;cursor:pointer;">${esc(rejectTxt)}</button>
    <button onclick="tmSetConsent('accepted')" style="padding:8px 14px;border-radius:6px;border:none;background:${btnColor};color:#fff;font-weight:700;cursor:pointer;">${esc(acceptTxt)}</button>
  </div>
</div>
<script>
(function(){
  if(!localStorage.getItem('tm_cookie_consent')){
    document.getElementById('tm-cookie-banner').style.display='flex';
  }
  window.tmSetConsent=function(v){
    localStorage.setItem('tm_cookie_consent',v);
    document.getElementById('tm-cookie-banner').style.display='none';
  };
})();
</script>`;
  };

  for (const f of [posF, bgF, btnF, policyF, msgF, acceptF, rejectF]) {
    f.el.addEventListener('input', update);
    f.el.addEventListener('change', update);
  }

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(codeOut.value);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Embed Code'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
