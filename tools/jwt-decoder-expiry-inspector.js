export function mount(container) {
  const sampleJwt = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEyMyIsIm5hbWUiOiJNYXlhIERldiIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc2MDAwMDAwMCwiZXhwIjoxODk5OTk5OTk5fQ.signature_placeholder';

  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const topRow = document.createElement('div');
  topRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;';
  const lbl = document.createElement('strong');
  lbl.textContent = 'Paste JWT Token (100% Local — Never Leaves Browser)';
  const sampleBtn = document.createElement('button');
  sampleBtn.type = 'button';
  sampleBtn.className = 'btn';
  sampleBtn.textContent = 'Load Sample JWT';
  topRow.append(lbl, sampleBtn);

  const jwtInp = document.createElement('textarea');
  jwtInp.rows = 4;
  jwtInp.value = sampleJwt;
  jwtInp.style.cssText = 'width:100%;font-family:monospace;font-size:12px;padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;';

  const statusBox = document.createElement('div');
  statusBox.style.cssText = 'padding:12px 14px;border-radius:10px;font-size:13px;font-weight:600;';

  const outGrid = document.createElement('div');
  outGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;';

  const makeOut = (title) => {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;';
    const t = document.createElement('div');
    t.style.cssText = 'font-size:12px;font-weight:700;opacity:.75;';
    t.textContent = title;
    const pre = document.createElement('pre');
    pre.style.cssText = 'margin:0;padding:12px;border-radius:10px;background:#0f172a;color:#e2e8f0;font-size:12px;overflow-x:auto;min-height:120px;';
    wrap.append(t, pre);
    return { wrap, pre };
  };

  const hdrOut = makeOut('HEADER (ALGORITHM & TOKEN TYPE)');
  const payOut = makeOut('PAYLOAD (CLAIMS & DATA)');
  outGrid.append(hdrOut.wrap, payOut.wrap);

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy Decoded Payload JSON';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(topRow, jwtInp, statusBox, outGrid, copyBtn);
  container.appendChild(root);

  const b64UrlDecode = (str) => {
    const pad = '='.repeat((4 - (str.length % 4)) % 4);
    const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  };

  const update = () => {
    const raw = jwtInp.value.trim();
    const parts = raw.split('.');
    if (parts.length !== 3) {
      statusBox.style.background = 'rgba(239,68,68,.12)';
      statusBox.style.color = '#b91c1c';
      statusBox.textContent = 'Invalid JWT format: expected 3 dot-separated segments (header.payload.signature).';
      hdrOut.pre.textContent = '';
      payOut.pre.textContent = '';
      return;
    }

    try {
      const header = JSON.parse(b64UrlDecode(parts[0]));
      const payload = JSON.parse(b64UrlDecode(parts[1]));
      hdrOut.pre.textContent = JSON.stringify(header, null, 2);
      payOut.pre.textContent = JSON.stringify(payload, null, 2);

      const nowSec = Math.floor(Date.now() / 1000);
      if (typeof payload.exp === 'number') {
        const expDate = new Date(payload.exp * 1000).toLocaleString();
        if (payload.exp < nowSec) {
          statusBox.style.background = 'rgba(239,68,68,.12)';
          statusBox.style.color = '#b91c1c';
          statusBox.textContent = `EXPIRED on ${expDate} (${header.alg || 'unknown alg'})`;
        } else {
          statusBox.style.background = 'rgba(16,185,129,.12)';
          statusBox.style.color = '#047857';
          statusBox.textContent = `VALID (not expired) — Expires on ${expDate} (${header.alg || 'unknown alg'})`;
        }
      } else {
        statusBox.style.background = 'rgba(245,158,11,.14)';
        statusBox.style.color = '#b45309';
        statusBox.textContent = `Decoded (${header.alg || 'unknown alg'}) — No "exp" expiration claim found.`;
      }
    } catch {
      statusBox.style.background = 'rgba(239,68,68,.12)';
      statusBox.style.color = '#b91c1c';
      statusBox.textContent = 'Could not decode Base64URL JSON in JWT header or payload.';
      hdrOut.pre.textContent = '';
      payOut.pre.textContent = '';
    }
  };

  jwtInp.oninput = update;
  sampleBtn.onclick = () => { jwtInp.value = sampleJwt; update(); };
  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(payOut.pre.textContent);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Decoded Payload JSON'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
