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

  // Manual UTF-8 <-> bytes so the tool works in jsdom/older browsers too
  // (no reliance on global TextEncoder / TextDecoder).
  function utf8ToBytes(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) {
        out.push(c);
      } else if (c < 0x800) {
        out.push(0xC0 | (c >> 6), 0x80 | (c & 0x3F));
      } else if (c < 0xD800 || c >= 0xE000) {
        out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 0x3F), 0x80 | (c & 0x3F));
      } else {
        i++;
        c = 0x10000 + ((c & 0x3FF) << 10) | (str.charCodeAt(i) & 0x3FF);
        out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 0x3F), 0x80 | ((c >> 6) & 0x3F), 0x80 | (c & 0x3F));
      }
    }
    return new Uint8Array(out);
  }

  function bytesToUtf8(bytes) {
    let s = '';
    let i = 0;
    const n = bytes.length;
    while (i < n) {
      const b = bytes[i];
      if (b < 0x80) {
        s += String.fromCharCode(b);
        i++;
      } else if ((b & 0xE0) === 0xC0 && i + 1 < n) {
        s += String.fromCharCode(((b & 0x1F) << 6) | (bytes[i + 1] & 0x3F));
        i += 2;
      } else if ((b & 0xF0) === 0xE0 && i + 2 < n) {
        s += String.fromCharCode(((b & 0x0F) << 12) | ((bytes[i + 1] & 0x3F) << 6) | (bytes[i + 2] & 0x3F));
        i += 3;
      } else if (i + 3 < n) {
        const cp = ((b & 0x07) << 18) | ((bytes[i + 1] & 0x3F) << 12) | ((bytes[i + 2] & 0x3F) << 6) | (bytes[i + 3] & 0x3F);
        s += String.fromCodePoint(cp);
        i += 4;
      } else {
        i++;
      }
    }
    return s;
  }

  function encodeB64(str) {
    const bytes = utf8ToBytes(str);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function decodeB64(b64) {
    const bin = atob(b64.trim());
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return bytesToUtf8(bytes);
  }

  encBtn.addEventListener('click', () => {
    try { outArea.value = encodeB64(inArea.value); }
    catch (e) { outArea.value = 'Encode error: ' + (e && e.message ? e.message : String(e)); }
  });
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
    } catch (e) {
      outArea.select();
      try { document.execCommand('copy'); } catch {}
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Result'; }, 1200);
    }
  });

  try { outArea.value = encodeB64(inArea.value); }
  catch (e) { outArea.value = 'Encode error: ' + (e && e.message ? e.message : String(e)); }
}
