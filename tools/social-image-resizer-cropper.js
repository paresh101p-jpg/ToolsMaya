export function mount(container) {
  const PRESETS = [
    { id: 'ig_square', name: 'Instagram Square (1080×1080)', w: 1080, h: 1080 },
    { id: 'ig_portrait', name: 'Instagram Portrait (1080×1350)', w: 1080, h: 1350 },
    { id: 'story', name: 'Reels / TikTok / Shorts (1080×1920)', w: 1080, h: 1920 },
    { id: 'yt_thumb', name: 'YouTube Thumbnail (1280×720)', w: 1280, h: 720 },
    { id: 'og', name: 'OG / Blog Banner (1200×630)', w: 1200, h: 630 },
  ];

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const ctrlCard = document.createElement('div');
  ctrlCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;align-items:end;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const presetSel = document.createElement('select');
  presetSel.style.cssText = inputStyle;
  PRESETS.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    presetSel.appendChild(opt);
  });

  const fileInp = document.createElement('input');
  fileInp.type = 'file';
  fileInp.accept = 'image/*';
  fileInp.style.cssText = inputStyle;

  ctrlCard.appendChild(makeField('Target Social Format', presetSel));
  ctrlCard.appendChild(makeField('Select Image (100% Local)', fileInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;justify-items:center;';

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'max-width:100%;max-height:360px;border-radius:12px;border:1px solid var(--border,rgba(255,255,255,0.12));background:#0d1117;';

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = 'Download Resized PNG';
  dlBtn.style.cssText = 'padding:10px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  outCard.appendChild(canvas);
  outCard.appendChild(dlBtn);

  wrap.appendChild(ctrlCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  let loadedImg = null;

  function render() {
    const p = PRESETS.find((x) => x.id === presetSel.value) || PRESETS[0];
    canvas.width = p.w;
    canvas.height = p.h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, p.w, p.h);

    if (!loadedImg) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 36px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${p.w} × ${p.h} px`, p.w / 2, p.h / 2);
      return;
    }

    const scale = Math.max(p.w / loadedImg.width, p.h / loadedImg.height);
    const dw = loadedImg.width * scale;
    const dh = loadedImg.height * scale;
    ctx.drawImage(loadedImg, (p.w - dw) / 2, (p.h - dh) / 2, dw, dh);
  }

  fileInp.addEventListener('change', () => {
    const file = fileInp.files && fileInp.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      loadedImg = img;
      render();
    };
    img.src = URL.createObjectURL(file);
  });

  presetSel.addEventListener('change', render);

  dlBtn.addEventListener('click', () => {
    const p = PRESETS.find((x) => x.id === presetSel.value) || PRESETS[0];
    const a = document.createElement('a');
    a.download = `toolsmaya-${p.id}-${p.w}x${p.h}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  });

  render();
}
