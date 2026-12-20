export function mount(container) {
  const PLATFORMS = [
    { id: 'reels', name: 'Instagram Reels (1080×1920)', top: 14, bottom: 22, right: 14, left: 6 },
    { id: 'tiktok', name: 'TikTok (1080×1920)', top: 12, bottom: 25, right: 16, left: 6 },
    { id: 'shorts', name: 'YouTube Shorts (1080×1920)', top: 12, bottom: 20, right: 15, left: 6 },
  ];

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const ctrlCard = document.createElement('div');
  ctrlCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;align-items:end;';

  const platSel = document.createElement('select');
  platSel.style.cssText = inputStyle;
  PLATFORMS.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    platSel.appendChild(opt);
  });

  const fileInp = document.createElement('input');
  fileInp.type = 'file';
  fileInp.accept = 'image/*';
  fileInp.style.cssText = inputStyle;

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  ctrlCard.appendChild(makeField('Platform Safe Zone', platSel));
  ctrlCard.appendChild(makeField('Upload 9:16 Thumbnail / Frame (Optional)', fileInp));

  const previewCard = document.createElement('div');
  previewCard.style.cssText = cardStyle + 'display:grid;gap:12px;justify-items:center;';

  const phone = document.createElement('div');
  phone.style.cssText = 'position:relative;width:270px;height:480px;border-radius:18px;overflow:hidden;border:2px solid var(--border,rgba(255,255,255,0.2));background:#111827;';

  const imgEl = document.createElement('img');
  imgEl.alt = 'Preview frame';
  imgEl.style.cssText = 'width:100%;height:100%;object-fit:cover;display:none;';

  const safeBox = document.createElement('div');
  safeBox.style.cssText = 'position:absolute;border:2px dashed #22c55e;background:rgba(34,197,94,0.12);box-sizing:border-box;pointer-events:none;display:flex;align-items:center;justify-content:center;color:#86efac;font-size:0.8rem;font-weight:700;text-align:center;padding:8px;';
  safeBox.textContent = 'SAFE ZONE\nKeep Text & Faces Here';

  phone.appendChild(imgEl);
  phone.appendChild(safeBox);

  const infoText = document.createElement('div');
  infoText.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);text-align:center;';

  previewCard.appendChild(phone);
  previewCard.appendChild(infoText);

  wrap.appendChild(ctrlCard);
  wrap.appendChild(previewCard);
  container.replaceChildren(wrap);

  function updateOverlay() {
    const p = PLATFORMS.find((x) => x.id === platSel.value) || PLATFORMS[0];
    safeBox.style.top = `${p.top}%`;
    safeBox.style.bottom = `${p.bottom}%`;
    safeBox.style.left = `${p.left}%`;
    safeBox.style.right = `${p.right}%`;

    const pxTop = Math.round((1920 * p.top) / 100);
    const pxBottom = Math.round((1920 * p.bottom) / 100);
    const pxRight = Math.round((1080 * p.right) / 100);
    infoText.textContent = `${p.name} — Avoid top ${pxTop}px, bottom ${pxBottom}px, and right ${pxRight}px.`;
  }

  fileInp.addEventListener('change', () => {
    const file = fileInp.files && fileInp.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    imgEl.src = url;
    imgEl.style.display = 'block';
  });

  platSel.addEventListener('change', updateOverlay);
  updateOverlay();
}
