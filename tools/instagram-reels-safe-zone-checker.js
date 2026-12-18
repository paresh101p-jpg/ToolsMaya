export function mount(container) {
  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .igsz-wrap { max-width: 980px; margin: 0 auto; font-family: system-ui, -apple-system, sans-serif; color: var(--text, #e2e8f0); }
    .igsz-grid { display: grid; grid-template-columns: 1fr 340px; gap: 20px; align-items: start; }
    @media (max-width: 820px) { .igsz-grid { grid-template-columns: 1fr; } }
    .igsz-card { background: var(--card, #111827); border: 1px solid var(--border, #1f2937); border-radius: 14px; padding: 16px; }
    .igsz-controls { display: flex; flex-direction: column; gap: 14px; }
    .igsz-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .igsz-btn { padding: 10px 14px; border-radius: 10px; border: 1px solid var(--border, #374151); background: var(--bg, #1f2937); color: var(--text, #f9fafb); cursor: pointer; font-weight: 600; font-size: 13px; transition: opacity .15s; }
    .igsz-btn:hover { opacity: .9; }
    .igsz-btn-primary { background: linear-gradient(135deg, #f58529, #dd2a7b, #8134af); border: none; color: #fff; }
    .igsz-label { font-size: 12px; font-weight: 600; color: var(--muted, #9ca3af); text-transform: uppercase; letter-spacing: .04em; margin-bottom: 4px; display: block; }
    .igsz-toggle { display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-radius: 8px; background: rgba(255,255,255,.03); border: 1px solid var(--border, #1f2937); font-size: 13px; cursor: pointer; }
    .igsz-canvas-box { position: relative; display: flex; justify-content: center; align-items: center; background: #090d16; border-radius: 12px; padding: 12px; overflow: hidden; min-height: 460px; }
    .igsz-canvas { max-width: 100%; max-height: 620px; border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,.5); background: #000; }
    .igsz-progress { height: 6px; width: 100%; background: #1f2937; border-radius: 999px; overflow: hidden; display: none; margin-top: 8px; }
    .igsz-progress-bar { height: 100%; width: 0%; background: linear-gradient(90deg, #f58529, #dd2a7b); transition: width .15s; }
    .igsz-status { font-size: 12px; color: var(--muted, #9ca3af); margin-top: 6px; min-height: 18px; }
    .igsz-legend { display: flex; flex-wrap: wrap; gap: 10px; font-size: 12px; margin-top: 10px; }
    .igsz-dot { width: 10px; height: 10px; border-radius: 3px; display: inline-block; margin-right: 5px; }
  `;
  container.appendChild(style);

  const wrap = document.createElement('div');
  wrap.className = 'igsz-wrap';

  const grid = document.createElement('div');
  grid.className = 'igsz-grid';

  // Left: Controls & Upload
  const leftCard = document.createElement('div');
  leftCard.className = 'igsz-card igsz-controls';

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*,video/*';
  fileInput.style.display = 'none';

  const uploadRow = document.createElement('div');
  uploadRow.className = 'igsz-row';

  const uploadBtn = document.createElement('button');
  uploadBtn.className = 'igsz-btn igsz-btn-primary';
  uploadBtn.textContent = 'Upload Image / Video (9:16)';
  uploadBtn.onclick = () => fileInput.click();

  const sampleBtn = document.createElement('button');
  sampleBtn.className = 'igsz-btn';
  sampleBtn.textContent = 'Load Sample 9:16';

  const clearBtn = document.createElement('button');
  clearBtn.className = 'igsz-btn';
  clearBtn.textContent = 'Reset';

  uploadRow.append(uploadBtn, sampleBtn, clearBtn);
  leftCard.append(fileInput, uploadRow);

  // Mode selector
  const modeLabel = document.createElement('span');
  modeLabel.className = 'igsz-label';
  modeLabel.textContent = 'Preview Mode';
  leftCard.appendChild(modeLabel);

  const modeSelect = document.createElement('select');
  modeSelect.className = 'igsz-btn';
  modeSelect.style.width = '100%';
  [
    ['reels', 'Instagram Reels Safe Zone (1080×1920 / 9:16)'],
    ['grid', 'Profile Grid Crop Preview (4:5 & 1:1 Center)'],
    ['both', 'Combined Reels + Profile Grid Safe Zone']
  ].forEach(([val, txt]) => {
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = txt;
    modeSelect.appendChild(opt);
  });
  leftCard.appendChild(modeSelect);

  // Toggles
  const togglesLabel = document.createElement('span');
  togglesLabel.className = 'igsz-label';
  togglesLabel.textContent = 'Overlay Guides';
  leftCard.appendChild(togglesLabel);

  const state = {
    mode: 'both',
    showTop: true,
    showRight: true,
    showBottom: true,
    showGrid: true,
    opacity: 0.45,
    mediaType: 'sample',
    img: null,
    video: null
  };

  function makeToggle(labelText, key) {
    const lbl = document.createElement('label');
    lbl.className = 'igsz-toggle';
    const span = document.createElement('span');
    span.textContent = labelText;
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = state[key];
    cb.onchange = () => {
      state[key] = cb.checked;
      render();
    };
    lbl.append(span, cb);
    return lbl;
  }

  leftCard.append(
    makeToggle('Top Bar (Camera & Reels Header)', 'showTop'),
    makeToggle('Right Action Bar (Like, Comment, Share)', 'showRight'),
    makeToggle('Bottom Caption, Username & Audio', 'showBottom'),
    makeToggle('Center Safe-Zone Rule of Thirds', 'showGrid')
  );

  // Opacity slider
  const opLabel = document.createElement('span');
  opLabel.className = 'igsz-label';
  opLabel.textContent = 'Danger Zone Opacity: 45%';
  const opSlider = document.createElement('input');
  opSlider.type = 'range';
  opSlider.min = '10';
  opSlider.max = '85';
  opSlider.value = '45';
  opSlider.oninput = () => {
    state.opacity = Number(opSlider.value) / 100;
    opLabel.textContent = `Danger Zone Opacity: ${opSlider.value}%`;
    render();
  };
  leftCard.append(opLabel, opSlider);

  // Export buttons
  const expRow = document.createElement('div');
  expRow.className = 'igsz-row';
  const expGuideBtn = document.createElement('button');
  expGuideBtn.className = 'igsz-btn igsz-btn-primary';
  expGuideBtn.textContent = 'Download Safe-Zone PNG';

  const expCoverBtn = document.createElement('button');
  expCoverBtn.className = 'igsz-btn';
  expCoverBtn.textContent = 'Export Clean 4:5 Cover';

  expRow.append(expGuideBtn, expCoverBtn);
  leftCard.appendChild(expRow);

  const progressWrap = document.createElement('div');
  progressWrap.className = 'igsz-progress';
  const progressBar = document.createElement('div');
  progressBar.className = 'igsz-progress-bar';
  progressWrap.appendChild(progressBar);

  const statusEl = document.createElement('div');
  statusEl.className = 'igsz-status';
  statusEl.textContent = 'Ready — 100% client-side in your browser.';
  leftCard.append(progressWrap, statusEl);

  // Legend
  const legend = document.createElement('div');
  legend.className = 'igsz-legend';
  [
    ['#ef4444', 'UI Covered (Avoid Text)'],
    ['#22c55e', '100% Safe Zone'],
    ['#3b82f6', '4:5 Profile Grid Crop']
  ].forEach(([color, text]) => {
    const item = document.createElement('span');
    const dot = document.createElement('span');
    dot.className = 'igsz-dot';
    dot.style.background = color;
    item.append(dot, document.createTextNode(text));
    legend.appendChild(item);
  });
  leftCard.appendChild(legend);

  // Right: Canvas Preview
  const rightCard = document.createElement('div');
  rightCard.className = 'igsz-card';
  const canvasBox = document.createElement('div');
  canvasBox.className = 'igsz-canvas-box';
  const canvas = document.createElement('canvas');
  canvas.className = 'igsz-canvas';
  canvas.width = 540;
  canvas.height = 960;
  canvasBox.appendChild(canvas);
  rightCard.appendChild(canvasBox);

  grid.append(leftCard, rightCard);
  wrap.appendChild(grid);
  container.appendChild(wrap);

  const ctx = canvas.getContext('2d');

  function setProgress(pct, msg) {
    progressWrap.style.display = pct >= 0 && pct < 100 ? 'block' : 'none';
    progressBar.style.width = `${pct}%`;
    if (msg) statusEl.textContent = msg;
  }

  function drawMedia() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    if (state.mediaType === 'image' && state.img) {
      drawCover(state.img, state.img.width, state.img.height, w, h);
    } else if (state.mediaType === 'video' && state.video && state.video.readyState >= 2) {
      drawCover(state.video, state.video.videoWidth, state.video.videoHeight, w, h);
    } else {
      // Sample gradient background
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(0.5, '#701a75');
      grad.addColorStop(1, '#9a3412');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = 'bold 28px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('9:16 REELS PREVIEW', w / 2, h / 2 - 14);
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillText('Upload your image or video to test safe zones', w / 2, h / 2 + 18);
    }
  }

  function drawCover(src, sw, sh, dw, dh) {
    const scale = Math.max(dw / sw, dh / sh);
    const nw = sw * scale;
    const nh = sh * scale;
    const dx = (dw - nw) / 2;
    const dy = (dh - nh) / 2;
    ctx.drawImage(src, dx, dy, nw, nh);
  }

  function render(includeGuides = true) {
    drawMedia();
    if (!includeGuides) return;

    const w = canvas.width;
    const h = canvas.height;
    const danger = `rgba(239, 68, 68, ${state.opacity})`;

    if (state.mode === 'reels' || state.mode === 'both') {
      ctx.fillStyle = danger;
      // Top bar (~11% height)
      if (state.showTop) {
        ctx.fillRect(0, 0, w, h * 0.11);
      }
      // Right action bar (~15% width, bottom 42% height)
      if (state.showRight) {
        ctx.fillRect(w * 0.84, h * 0.48, w * 0.16, h * 0.30);
      }
      // Bottom caption & audio (~22% height)
      if (state.showBottom) {
        ctx.fillRect(0, h * 0.78, w, h * 0.22);
      }

      // Safe zone border
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(18, h * 0.11, w * 0.84 - 24, h * 0.67);
      ctx.setLineDash([]);
    }

    if (state.mode === 'grid' || state.mode === 'both') {
      // 4:5 profile grid crop (centered: height = w * 5 / 4 = 675 on 540x960)
      const gridH = (w * 5) / 4;
      const gridY = (h - gridH) / 2;
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, gridY, w - 4, gridH);

      ctx.fillStyle = '#3b82f6';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('4:5 Profile Grid Crop', 10, gridY + 20);
    }

    if (state.showGrid) {
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo((w * i) / 3, 0);
        ctx.lineTo((w * i) / 3, h);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, (h * i) / 3);
        ctx.lineTo(w, (h * i) / 3);
        ctx.stroke();
      }
    }
  }

  modeSelect.onchange = () => {
    state.mode = modeSelect.value;
    render();
  };

  fileInput.onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProgress(25, `Loading ${file.name}...`);
    const url = URL.createObjectURL(file);

    if (file.type.startsWith('video/')) {
      const vid = document.createElement('video');
      vid.src = url;
      vid.muted = true;
      vid.playsInline = true;
      vid.onloadeddata = () => {
        vid.currentTime = 0.2;
      };
      vid.onseeked = () => {
        state.mediaType = 'video';
        state.video = vid;
        setProgress(100, `Loaded video (${vid.videoWidth}×${vid.videoHeight}).`);
        render();
      };
    } else {
      const img = new Image();
      img.onload = () => {
        state.mediaType = 'image';
        state.img = img;
        setProgress(100, `Loaded image (${img.width}×${img.height}).`);
        render();
      };
      img.src = url;
    }
  };

  sampleBtn.onclick = () => {
    state.mediaType = 'sample';
    state.img = null;
    state.video = null;
    setProgress(100, 'Sample 9:16 template loaded.');
    render();
  };

  clearBtn.onclick = () => {
    fileInput.value = '';
    sampleBtn.onclick();
  };

  expGuideBtn.onclick = () => {
    setProgress(40, 'Generating Safe-Zone PNG...');
    render(true);
    const a = document.createElement('a');
    a.download = 'instagram-reels-safe-zone.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
    setProgress(100, 'Downloaded instagram-reels-safe-zone.png');
  };

  expCoverBtn.onclick = () => {
    setProgress(40, 'Exporting 4:5 Profile Cover...');
    render(false);
    const out = document.createElement('canvas');
    out.width = 1080;
    out.height = 1350;
    const octx = out.getContext('2d');
    const srcH = (canvas.width * 5) / 4;
    const srcY = (canvas.height - srcH) / 2;
    octx.drawImage(canvas, 0, srcY, canvas.width, srcH, 0, 0, 1080, 1350);
    render(true);
    const a = document.createElement('a');
    a.download = 'instagram-reels-4x5-cover.png';
    a.href = out.toDataURL('image/png');
    a.click();
    setProgress(100, 'Downloaded instagram-reels-4x5-cover.png (1080×1350)');
  };

  render();
}
