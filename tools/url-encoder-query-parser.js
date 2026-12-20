export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const lbl = document.createElement('label');
  lbl.textContent = 'Enter URL or Text to Encode / Decode';
  lbl.style.cssText = labelStyle;

  const inArea = document.createElement('textarea');
  inArea.rows = 4;
  inArea.value = 'https://toolsmaya.com/?tool=url-encoder-query-parser&q=hello world&tag=100%25';
  inArea.style.cssText = inputStyle + 'resize:vertical;';

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';

  const encBtn = document.createElement('button');
  encBtn.type = 'button';
  encBtn.textContent = 'Encode (encodeURIComponent)';
  encBtn.style.cssText = 'padding:10px 14px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const decBtn = document.createElement('button');
  decBtn.type = 'button';
  decBtn.textContent = 'Decode (decodeURIComponent)';
  decBtn.style.cssText = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';

  btnRow.appendChild(encBtn);
  btnRow.appendChild(decBtn);

  inCard.appendChild(lbl);
  inCard.appendChild(inArea);
  inCard.appendChild(btnRow);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  const outArea = document.createElement('textarea');
  outArea.rows = 4;
  outArea.readOnly = true;
  outArea.style.cssText = inputStyle + 'resize:vertical;color:#86efac;';

  const paramsPre = document.createElement('pre');
  paramsPre.style.cssText = 'margin:0;padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-family:monospace;font-size:0.85rem;overflow-x:auto;color:#93c5fd;';

  outCard.appendChild(outArea);
  outCard.appendChild(paramsPre);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function parseQuery() {
    try {
      const u = new URL(inArea.value.trim());
      const obj = {};
      u.searchParams.forEach((v, k) => { obj[k] = v; });
      paramsPre.textContent = `Parsed Query Params:\n${JSON.stringify(obj, null, 2)}`;
    } catch {
      paramsPre.textContent = 'Tip: Paste a full URL starting with https:// to inspect query parameters.';
    }
  }

  encBtn.addEventListener('click', () => {
    outArea.value = encodeURIComponent(inArea.value);
    parseQuery();
  });

  decBtn.addEventListener('click', () => {
    try {
      outArea.value = decodeURIComponent(inArea.value);
    } catch (e) {
      outArea.value = `Decode error: ${e.message}`;
    }
    parseQuery();
  });

  inArea.addEventListener('input', parseQuery);
  outArea.value = encodeURIComponent(inArea.value);
  parseQuery();
}
