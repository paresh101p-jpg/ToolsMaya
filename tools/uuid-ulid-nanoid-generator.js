export function mount(container) {
  const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const NANO_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-';

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const ctrlCard = document.createElement('div');
  ctrlCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;align-items:end;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const typeSel = document.createElement('select');
  typeSel.style.cssText = inputStyle;
  [
    { v: 'uuid', t: 'UUID v4 (Standard 36-char)' },
    { v: 'ulid', t: 'ULID (Sortable 26-char)' },
    { v: 'nanoid', t: 'NanoID (URL-Safe 21-char)' },
  ].forEach((o) => {
    const opt = document.createElement('option');
    opt.value = o.v;
    opt.textContent = o.t;
    typeSel.appendChild(opt);
  });

  const countInp = document.createElement('input');
  countInp.type = 'number';
  countInp.value = '5';
  countInp.min = '1';
  countInp.max = '100';
  countInp.style.cssText = inputStyle;

  const genBtn = document.createElement('button');
  genBtn.type = 'button';
  genBtn.textContent = 'Generate IDs';
  genBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;height:42px;';

  ctrlCard.appendChild(makeField('ID Format', typeSel));
  ctrlCard.appendChild(makeField('Quantity (1-100)', countInp));
  ctrlCard.appendChild(genBtn);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const pre = document.createElement('textarea');
  pre.rows = 8;
  pre.readOnly = true;
  pre.style.cssText = inputStyle + 'font-family:monospace;line-height:1.6;resize:vertical;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy All IDs';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  outCard.appendChild(pre);
  outCard.appendChild(actions);

  wrap.appendChild(ctrlCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function genUuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const b = new Uint8Array(16);
    crypto.getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }

  function genUlid() {
    let now = Date.now();
    let timePart = '';
    for (let i = 0; i < 10; i++) {
      timePart = CROCKFORD[now % 32] + timePart;
      now = Math.floor(now / 32);
    }
    const rnd = new Uint8Array(16);
    crypto.getRandomValues(rnd);
    let randPart = '';
    for (let i = 0; i < 16; i++) {
      randPart += CROCKFORD[rnd[i] % 32];
    }
    return timePart + randPart;
  }

  function genNanoid() {
    const rnd = new Uint8Array(21);
    crypto.getRandomValues(rnd);
    return Array.from(rnd, (b) => NANO_ALPHABET[b & 63]).join('');
  }

  function generate() {
    const n = Math.min(100, Math.max(1, Math.floor(Number(countInp.value) || 5)));
    const t = typeSel.value;
    const list = [];
    for (let i = 0; i < n; i++) {
      if (t === 'uuid') list.push(genUuid());
      else if (t === 'ulid') list.push(genUlid());
      else list.push(genNanoid());
    }
    pre.value = list.join('\n');
  }

  genBtn.addEventListener('click', generate);
  typeSel.addEventListener('change', generate);
  countInp.addEventListener('change', generate);

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pre.value);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  generate();
}
