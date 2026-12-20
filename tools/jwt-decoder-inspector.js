export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.88rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  const lbl = document.createElement('label');
  lbl.textContent = 'Paste JWT Token (Header.Payload.Signature)';
  lbl.style.cssText = labelStyle;

  const jwtInp = document.createElement('textarea');
  jwtInp.rows = 4;
  jwtInp.value = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFhcmF2Iiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
  jwtInp.style.cssText = inputStyle + 'resize:vertical;';

  inCard.appendChild(lbl);
  inCard.appendChild(jwtInp);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const statusEl = document.createElement('div');
  statusEl.style.cssText = 'font-size:0.9rem;font-weight:700;';

  function makePre(title) {
    const box = document.createElement('div');
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = labelStyle;
    const pre = document.createElement('pre');
    pre.style.cssText = 'margin:0;padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-family:monospace;font-size:0.85rem;overflow-x:auto;color:#86efac;';
    box.appendChild(t);
    box.appendChild(pre);
    return { box, pre };
  }

  const headPre = makePre('Decoded Header');
  const payPre = makePre('Decoded Payload');

  outCard.appendChild(statusEl);
  outCard.appendChild(headPre.box);
  outCard.appendChild(payPre.box);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function b64UrlDecode(str) {
    const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
    const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function decode() {
    const parts = jwtInp.value.trim().split('.');
    if (parts.length < 2) {
      statusEl.style.color = '#fca5a5';
      statusEl.textContent = 'Invalid JWT format (expected header.payload.signature)';
      headPre.pre.textContent = '';
      payPre.pre.textContent = '';
      return;
    }
    try {
      const header = JSON.parse(b64UrlDecode(parts[0]));
      const payload = JSON.parse(b64UrlDecode(parts[1]));
      headPre.pre.textContent = JSON.stringify(header, null, 2);
      payPre.pre.textContent = JSON.stringify(payload, null, 2);
      if (typeof payload.exp === 'number') {
        const expMs = payload.exp * 1000;
        const expired = Date.now() > expMs;
        statusEl.style.color = expired ? '#fca5a5' : '#86efac';
        statusEl.textContent = `${expired ? 'EXPIRED' : 'VALID'} — exp: ${new Date(expMs).toLocaleString()}`;
      } else {
        statusEl.style.color = '#93c5fd';
        statusEl.textContent = 'Decoded successfully (no exp claim)';
      }
    } catch (err) {
      statusEl.style.color = '#fca5a5';
      statusEl.textContent = `Decode error: ${err.message}`;
    }
  }

  jwtInp.addEventListener('input', decode);
  decode();
}
