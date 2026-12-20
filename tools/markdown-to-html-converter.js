export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  const lbl = document.createElement('label');
  lbl.textContent = 'Paste Markdown';
  lbl.style.cssText = labelStyle;

  const mdInp = document.createElement('textarea');
  mdInp.rows = 7;
  mdInp.value = '# Tools Maya\n\nBuild **fast**, *private*, and `100% client-side` tools.\n\n- Zero sign-up\n- Zero ads\n\n[Visit Tools Maya](https://toolsmaya.com)';
  mdInp.style.cssText = inputStyle + 'resize:vertical;';

  inCard.appendChild(lbl);
  inCard.appendChild(mdInp);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outArea = document.createElement('textarea');
  outArea.rows = 8;
  outArea.readOnly = true;
  outArea.style.cssText = inputStyle + 'resize:vertical;color:#86efac;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy HTML';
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

  function escHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function mdToHtml(md) {
    const lines = md.split(/\r?\n/);
    const out = [];
    let inList = false;

    for (const raw of lines) {
      let line = escHtml(raw);
      line = line
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>');

      if (/^###\s+/.test(line)) {
        if (inList) { out.push('</ul>'); inList = false; }
        out.push(`<h3>${line.replace(/^###\s+/, '')}</h3>`);
      } else if (/^##\s+/.test(line)) {
        if (inList) { out.push('</ul>'); inList = false; }
        out.push(`<h2>${line.replace(/^##\s+/, '')}</h2>`);
      } else if (/^#\s+/.test(line)) {
        if (inList) { out.push('</ul>'); inList = false; }
        out.push(`<h1>${line.replace(/^#\s+/, '')}</h1>`);
      } else if (/^[-*]\s+/.test(line)) {
        if (!inList) { out.push('<ul>'); inList = true; }
        out.push(`  <li>${line.replace(/^[-*]\s+/, '')}</li>`);
      } else if (line.trim() === '') {
        if (inList) { out.push('</ul>'); inList = false; }
      } else {
        if (inList) { out.push('</ul>'); inList = false; }
        out.push(`<p>${line}</p>`);
      }
    }
    if (inList) out.push('</ul>');
    return out.join('\n');
  }

  function update() {
    outArea.value = mdToHtml(mdInp.value);
  }

  mdInp.addEventListener('input', update);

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
