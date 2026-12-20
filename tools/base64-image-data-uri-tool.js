export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const lbl = document.createElement('label');
  lbl.textContent = 'Select Image File (PNG, JPG, WebP, SVG, GIF)';
  lbl.style.cssText = labelStyle;

  const fileInp = document.createElement('input');
  fileInp.type = 'file';
  fileInp.accept = 'image/*';
  fileInp.style.cssText = inputStyle;

  inCard.appendChild(lbl);
  inCard.appendChild(fileInp);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const infoDiv = document.createElement('div');
  infoDiv.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';
  infoDiv.textContent = 'Upload an image to generate its Base64 Data URI and CSS background snippet.';

  const previewImg = document.createElement('img');
  previewImg.alt = 'Uploaded preview';
  previewImg.style.cssText = 'max-width:220px;max-height:160px;border-radius:10px;display:none;border:1px solid var(--border,rgba(255,255,255,0.1));';

  const outArea = document.createElement('textarea');
  outArea.rows = 6;
  outArea.readOnly = true;
  outArea.placeholder = 'data:image/png;base64,...';
  outArea.style.cssText = inputStyle + 'font-family:monospace;resize:vertical;color:#86efac;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyUriBtn = document.createElement('button');
  copyUriBtn.type = 'button';
  copyUriBtn.textContent = 'Copy Data URI';
  copyUriBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const copyCssBtn = document.createElement('button');
  copyCssBtn.type = 'button';
  copyCssBtn.textContent = 'Copy CSS url(...)';
  copyCssBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyUriBtn);
  actions.appendChild(copyCssBtn);
  actions.appendChild(statusMsg);

  outCard.appendChild(infoDiv);
  outCard.appendChild(previewImg);
  outCard.appendChild(outArea);
  outCard.appendChild(actions);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  fileInp.addEventListener('change', () => {
    const file = fileInp.files && fileInp.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      outArea.value = dataUrl;
      previewImg.src = dataUrl;
      previewImg.style.display = 'block';
      infoDiv.textContent = `${file.name} — ${(file.size / 1024).toFixed(1)} KB | Base64 length: ${dataUrl.length.toLocaleString('en-US')} chars`;
    };
    reader.readAsDataURL(file);
  });

  async function copyText(txt) {
    if (!txt) return;
    try {
      await navigator.clipboard.writeText(txt);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  }

  copyUriBtn.addEventListener('click', () => copyText(outArea.value));
  copyCssBtn.addEventListener('click', () => copyText(outArea.value ? `background-image: url('${outArea.value}');` : ''));
}
