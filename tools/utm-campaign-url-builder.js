export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  function makeInp(val, placeholder) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.value = val;
    if (placeholder) inp.placeholder = placeholder;
    inp.style.cssText = inputStyle;
    return inp;
  }

  const baseInp = makeInp('https://toolsmaya.com/', 'https://yoursite.com/page');
  const srcInp = makeInp('newsletter', 'google, youtube, newsletter');
  const medInp = makeInp('email', 'cpc, social, email');
  const campInp = makeInp('spring_launch', 'spring_sale, product_launch');
  const termInp = makeInp('', 'optional keyword');
  const contentInp = makeInp('', 'optional ad variant');

  inCard.appendChild(makeField('Website URL *', baseInp));
  inCard.appendChild(makeField('utm_source *', srcInp));
  inCard.appendChild(makeField('utm_medium *', medInp));
  inCard.appendChild(makeField('utm_campaign *', campInp));
  inCard.appendChild(makeField('utm_term (optional)', termInp));
  inCard.appendChild(makeField('utm_content (optional)', contentInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outArea = document.createElement('textarea');
  outArea.rows = 4;
  outArea.readOnly = true;
  outArea.style.cssText = inputStyle + 'font-family:monospace;resize:vertical;color:#86efac;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Campaign URL';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  outCard.appendChild(outArea);
  outCard.appendChild(actions);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function update() {
    const rawUrl = baseInp.value.trim();
    if (!rawUrl) {
      outArea.value = '';
      return;
    }
    try {
      const u = new URL(rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`);
      const params = [
        ['utm_source', srcInp.value.trim()],
        ['utm_medium', medInp.value.trim()],
        ['utm_campaign', campInp.value.trim()],
        ['utm_term', termInp.value.trim()],
        ['utm_content', contentInp.value.trim()],
      ];
      params.forEach(([k, v]) => {
        if (v) u.searchParams.set(k, v);
      });
      outArea.value = u.toString();
    } catch {
      outArea.value = 'Please enter a valid Website URL.';
    }
  }

  [baseInp, srcInp, medInp, campInp, termInp, contentInp].forEach((el) => {
    el.addEventListener('input', update);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(outArea.value);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  update();
}
