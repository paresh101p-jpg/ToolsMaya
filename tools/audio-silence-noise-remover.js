export function mount(container) {
  const root = document.createElement('div');
  root.className = 'tool-shell';
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const uploadBox = document.createElement('div');
  uploadBox.style.cssText = 'border:2px dashed var(--border,#cbd5e1);border-radius:12px;padding:24px;text-align:center;background:var(--surface-2,rgba(148,163,184,.08));';

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'audio/*';
  fileInput.style.display = 'none';

  const pickBtn = document.createElement('button');
  pickBtn.type = 'button';
  pickBtn.className = 'btn btn-primary';
  pickBtn.textContent = 'Choose Audio File (MP3, WAV, M4A, OGG)';
  pickBtn.onclick = () => fileInput.click();

  const fileMeta = document.createElement('div');
  fileMeta.style.cssText = 'margin-top:8px;font-size:13px;opacity:.8;';
  fileMeta.textContent = '100% private: audio is processed locally in your browser.';

  uploadBox.append(fileInput, pickBtn, fileMeta);

  const controls = document.createElement('div');
  controls.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;';

  const makeSlider = (labelText, min, max, step, val, unit) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    const top = document.createElement('span');
    const valSpan = document.createElement('span');
    valSpan.textContent = `${val}${unit}`;
    top.textContent = `${labelText}: `;
    top.appendChild(valSpan);
    const inp = document.createElement('input');
    inp.type = 'range';
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.value = String(val);
    inp.oninput = () => { valSpan.textContent = `${inp.value}${unit}`; };
    wrap.append(top, inp);
    return { wrap, inp };
  };

  const threshCtrl = makeSlider('Silence Threshold', -60, -15, 1, -38, ' dB');
  const minDurCtrl = makeSlider('Min Silence Duration', 150, 1500, 50, 350, ' ms');
  const padCtrl = makeSlider('Keep Padding', 20, 250, 10, 80, ' ms');
  const hpfCtrl = makeSlider('Low-Cut Rumble Filter', 0, 160, 10, 80, ' Hz');
  controls.append(threshCtrl.wrap, minDurCtrl.wrap, padCtrl.wrap, hpfCtrl.wrap);

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const processBtn = document.createElement('button');
  processBtn.type = 'button';
  processBtn.className = 'btn btn-primary';
  processBtn.textContent = 'Clean Audio & Remove Silence';
  processBtn.disabled = true;

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'btn';
  clearBtn.textContent = 'Clear';
  clearBtn.disabled = true;

  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'flex:1;min-width:180px;display:none;flex-direction:column;gap:4px;';
  const progressText = document.createElement('div');
  progressText.style.cssText = 'font-size:12px;font-weight:600;';
  const progressBarOuter = document.createElement('div');
  progressBarOuter.style.cssText = 'height:8px;border-radius:999px;background:rgba(148,163,184,.25);overflow:hidden;';
  const progressBarInner = document.createElement('div');
  progressBarInner.style.cssText = 'height:100%;width:0%;background:#10b981;transition:width .15s;';
  progressBarOuter.appendChild(progressBarInner);
  progressWrap.append(progressText, progressBarOuter);

  actionRow.append(processBtn, clearBtn, progressWrap);

  const statusBox = document.createElement('div');
  statusBox.style.cssText = 'font-size:13px;padding:10px 12px;border-radius:8px;display:none;';

  const resultBox = document.createElement('div');
  resultBox.style.cssText = 'display:none;flex-direction:column;gap:12px;padding:16px;border-radius:12px;border:1px solid var(--border,#cbd5e1);';

  const statsRow = document.createElement('div');
  statsRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:16px;font-size:13px;font-weight:600;';

  const audioOut = document.createElement('audio');
  audioOut.controls = true;
  audioOut.style.width = '100%';

  const downloadLink = document.createElement('a');
  downloadLink.className = 'btn btn-primary';
  downloadLink.textContent = 'Download Cleaned WAV';
  downloadLink.style.alignSelf = 'flex-start';

  resultBox.append(statsRow, audioOut, downloadLink);
  root.append(uploadBox, controls, actionRow, statusBox, resultBox);
  container.appendChild(root);

  let loadedBuffer = null;
  let loadedName = 'cleaned-audio';
  let outUrl = null;

  const setProgress = (pct, msg) => {
    progressWrap.style.display = 'flex';
    progressBarInner.style.width = `${pct}%`;
    progressText.textContent = `${msg} (${pct}%)`;
  };

  const showStatus = (msg, isErr = false) => {
    statusBox.style.display = 'block';
    statusBox.textContent = msg;
    statusBox.style.background = isErr ? 'rgba(239,68,68,.12)' : 'rgba(16,185,129,.12)';
    statusBox.style.color = isErr ? '#ef4444' : '#059669';
  };

  fileInput.onchange = async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    loadedName = file.name.replace(/\.[^.]+$/, '') || 'cleaned-audio';
    fileMeta.textContent = `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
    statusBox.style.display = 'none';
    resultBox.style.display = 'none';
    setProgress(15, 'Decoding audio');
    try {
      const arr = await file.arrayBuffer();
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      loadedBuffer = await ctx.decodeAudioData(arr);
      await ctx.close();
      setProgress(100, 'Ready');
      processBtn.disabled = false;
      clearBtn.disabled = false;
      showStatus(`Loaded ${loadedBuffer.duration.toFixed(2)}s (${loadedBuffer.sampleRate} Hz, ${loadedBuffer.numberOfChannels} ch)`);
    } catch (err) {
      progressWrap.style.display = 'none';
      showStatus('Could not decode this audio file. Try MP3, WAV, or M4A.', true);
    }
  };

  clearBtn.onclick = () => {
    loadedBuffer = null;
    fileInput.value = '';
    fileMeta.textContent = '100% private: audio is processed locally in your browser.';
    processBtn.disabled = true;
    clearBtn.disabled = true;
    progressWrap.style.display = 'none';
    statusBox.style.display = 'none';
    resultBox.style.display = 'none';
    if (outUrl) { URL.revokeObjectURL(outUrl); outUrl = null; }
  };

  const encodeWav = (audioBuf) => {
    const numCh = audioBuf.numberOfChannels;
    const sr = audioBuf.sampleRate;
    const len = audioBuf.length;
    const dataSize = len * numCh * 2;
    const buf = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buf);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numCh, true);
    view.setUint32(24, sr, true);
    view.setUint32(28, sr * numCh * 2, true);
    view.setUint16(32, numCh * 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataSize, true);
    const chData = [];
    for (let c = 0; c < numCh; c++) chData.push(audioBuf.getChannelData(c));
    let offset = 44;
    for (let i = 0; i < len; i++) {
      for (let c = 0; c < numCh; c++) {
        const s = Math.max(-1, Math.min(1, chData[c][i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += 2;
      }
    }
    return new Blob([buf], { type: 'audio/wav' });
  };

  processBtn.onclick = async () => {
    if (!loadedBuffer) return;
    processBtn.disabled = true;
    try {
      setProgress(25, 'Filtering low-frequency rumble');
      const sr = loadedBuffer.sampleRate;
      const numCh = loadedBuffer.numberOfChannels;
      const hpfHz = Number(hpfCtrl.inp.value);
      let working = loadedBuffer;
      if (hpfHz > 0) {
        const offline = new OfflineAudioContext(numCh, loadedBuffer.length, sr);
        const src = offline.createBufferSource();
        src.buffer = loadedBuffer;
        const filter = offline.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = hpfHz;
        src.connect(filter);
        filter.connect(offline.destination);
        src.start();
        working = await offline.startRendering();
      }

      setProgress(55, 'Detecting silent segments');
      const threshAmp = Math.pow(10, Number(threshCtrl.inp.value) / 20);
      const minSilenceSamples = Math.floor((Number(minDurCtrl.inp.value) / 1000) * sr);
      const padSamples = Math.floor((Number(padCtrl.inp.value) / 1000) * sr);
      const win = Math.max(1, Math.floor(sr * 0.02));
      const ch0 = working.getChannelData(0);
      const keepRanges = [];
      let inVoice = false;
      let voiceStart = 0;
      let silenceRun = 0;

      for (let i = 0; i < working.length; i += win) {
        let peak = 0;
        const end = Math.min(working.length, i + win);
        for (let j = i; j < end; j++) {
          const v = Math.abs(ch0[j]);
          if (v > peak) peak = v;
        }
        if (peak >= threshAmp) {
          if (!inVoice) {
            inVoice = true;
            voiceStart = Math.max(0, i - padSamples);
          }
          silenceRun = 0;
        } else if (inVoice) {
          silenceRun += (end - i);
          if (silenceRun >= minSilenceSamples) {
            keepRanges.push([voiceStart, Math.min(working.length, i - silenceRun + padSamples)]);
            inVoice = false;
            silenceRun = 0;
          }
        }
      }
      if (inVoice) keepRanges.push([voiceStart, working.length]);

      if (!keepRanges.length) {
        progressWrap.style.display = 'none';
        showStatus('All audio fell below the threshold. Try lowering Silence Threshold (e.g. -45 dB).', true);
        processBtn.disabled = false;
        return;
      }

      setProgress(80, 'Assembling cleaned audio');
      const totalSamples = keepRanges.reduce((acc, [a, b]) => acc + Math.max(0, b - a), 0);
      const outCtx = new OfflineAudioContext(numCh, totalSamples, sr);
      const outBuf = outCtx.createBuffer(numCh, totalSamples, sr);
      for (let c = 0; c < numCh; c++) {
        const srcArr = working.getChannelData(c);
        const dstArr = outBuf.getChannelData(c);
        let pos = 0;
        for (const [a, b] of keepRanges) {
          dstArr.set(srcArr.subarray(a, b), pos);
          pos += (b - a);
        }
      }

      setProgress(95, 'Encoding WAV');
      const wavBlob = encodeWav(outBuf);
      if (outUrl) URL.revokeObjectURL(outUrl);
      outUrl = URL.createObjectURL(wavBlob);
      audioOut.src = outUrl;
      downloadLink.href = outUrl;
      downloadLink.download = `${loadedName}-cleaned.wav`;

      const origDur = loadedBuffer.duration;
      const newDur = outBuf.duration;
      const savedPct = origDur > 0 ? (((origDur - newDur) / origDur) * 100).toFixed(1) : '0.0';
      statsRow.textContent = `Original: ${origDur.toFixed(2)}s  |  Cleaned: ${newDur.toFixed(2)}s  |  Removed: ${savedPct}%`;
      resultBox.style.display = 'flex';
      setProgress(100, 'Complete');
      showStatus(`Cleaned successfully! Removed ${savedPct}% dead air.`);
    } catch (err) {
      showStatus(`Processing error: ${err.message}`, true);
    } finally {
      processBtn.disabled = false;
    }
  };
}
