export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const lbl = document.createElement('label');
  lbl.textContent = 'Enter UTF-8 Text or Base64 String';
  lbl.style.cssText = labelStyle;

  const inArea = document.createElement('textarea');
  inArea.rows = 5;
  inArea.value = 'Hello Tools Maya! 100% client-side Base64.';
  inArea.style.cssText = inputStyle + 'resize:vertical;';

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';

  const encBtn = document.createElement('button');
  encBtn.type = 'button';
  encBtn.textContent = 'Encode to Base64';
  encBtn.style.cssText = 'padding:10px 14px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const decBtn = document.createElement('button');
  decBtn.type = 'button';
  decBtn.textContent = 'Decode from Base64';
  decBtn.style.cssText = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';

  btnRow.appendChild(encBtn);
  btnRow.appendChild(decBtn);

  inCard.appendChild(lbl);
  inCard.appendChild(inArea);
  inCard.appendChild(btnRow);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  const outArea = document.createElement('textarea');
  outArea.rows = 5;
  outArea.readOnly = true;
  outArea.style.cssText = inputStyle + 'resize:vertical;color:#86efac;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Result';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:start;';

  outCard.appendChild(outArea);
  outCard.appendChild(copyBtn);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function encodeB64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function decodeB64(b64) {
    const bin = atob(b64.trim());
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  encBtn.addEventListener('click', () => { outArea.value = encodeB64(inArea.value); });
  decBtn.addEventListener('click', () => {
    try {
      outArea.value = decodeB64(inArea.value);
    } catch (e) {
      outArea.value = `Invalid Base64: ${e.message}`;
    }
  });
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(outArea.value);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Result'; }, 1200);
    } catch {
      outArea.select();
      document.execCommand('copy');
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Result'; }, 1200);
    }
  });

  outArea.value = encodeB64(inArea.value);
}
