export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  function makeInp(val) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.value = val;
    inp.style.cssText = inputStyle;
    return inp;
  }

  const defInp = makeInp("'self'");
  const scriptInp = makeInp("'self'");
  const styleInp = makeInp("'self' 'unsafe-inline'");
  const imgInp = makeInp("'self' data: https:");
  const connectInp = makeInp("'self'");
  const frameInp = makeInp("'none'");

  inCard.appendChild(makeField('default-src', defInp));
  inCard.appendChild(makeField('script-src', scriptInp));
  inCard.appendChild(makeField('style-src', styleInp));
  inCard.appendChild(makeField('img-src', imgInp));
  inCard.appendChild(makeField('connect-src', connectInp));
  inCard.appendChild(makeField('frame-ancestors', frameInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outArea = document.createElement('textarea');
  outArea.rows = 5;
  outArea.readOnly = true;
  outArea.style.cssText = inputStyle + 'resize:vertical;color:#86efac;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy CSP Header';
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
    const directives = [
      ['default-src', defInp.value.trim()],
      ['script-src', scriptInp.value.trim()],
      ['style-src', styleInp.value.trim()],
      ['img-src', imgInp.value.trim()],
      ['connect-src', connectInp.value.trim()],
      ['frame-ancestors', frameInp.value.trim()],
    ].filter(([, v]) => v.length > 0);

    const headerVal = directives.map(([k, v]) => `${k} ${v}`).join('; ') + ';';
    outArea.value = `Content-Security-Policy: ${headerVal}`;
  }

  [defInp, scriptInp, styleInp, imgInp, connectInp, frameInp].forEach((el) => {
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
