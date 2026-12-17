/*
 * Free Online Screen Recorder — 100% client-side.
 * Record your screen (with optional microphone and camera overlay) using
 * browser APIs (getDisplayMedia + MediaRecorder). No uploads, no watermark.
 */

const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const primaryBtn = 'padding:12px 16px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:0.95rem;font-weight:800;cursor:pointer;';
const dangerBtn = 'padding:12px 16px;border-radius:12px;border:none;background:#ef4444;color:#fff;font-size:0.95rem;font-weight:800;cursor:pointer;';

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 8px;font-size:1.05rem;">Free Online Screen Recorder</h3>
        <p style="margin:0 0 12px;font-size:0.86rem;opacity:0.82;line-height:1.55;">Record your screen, tab, or window with optional microphone audio and camera overlay. Everything stays on your device — no upload, no watermark, no sign-up.</p>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">What to record</label>
            <select id="sr-mode" style="${inputStyle}">
              <option value="screen" selected>Screen / Window / Tab (you choose)</option>
              <option value="camera">Camera only</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Video quality</label>
            <select id="sr-quality" style="${inputStyle}">
              <option value="720">HD (720p, smaller file)</option>
              <option value="1080" selected>Full HD (1080p)</option>
              <option value="max">Best available</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Frame rate</label>
            <select id="sr-fps" style="${inputStyle}">
              <option value="30" selected>30 fps (recommended)</option>
              <option value="60">60 fps (smoother, larger)</option>
              <option value="15">15 fps (small file)</option>
            </select>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;">
          <label style="display:flex;align-items:center;gap:8px;font-size:0.88rem;cursor:pointer;">
            <input type="checkbox" id="sr-mic" checked style="width:18px;height:18px;accent-color:var(--primary);"/> Include microphone
          </label>
          <label style="display:flex;align-items:center;gap:8px;font-size:0.88rem;cursor:pointer;">
            <input type="checkbox" id="sr-camera" style="width:18px;height:18px;accent-color:var(--primary);"/> Add camera overlay
          </label>
          <label style="display:flex;align-items:center;gap:8px;font-size:0.88rem;cursor:pointer;">
            <input type="checkbox" id="sr-system-audio" style="width:18px;height:18px;accent-color:var(--primary);"/> Try system/tab audio
          </label>
        </div>

        <div id="sr-compat" style="margin-top:10px;font-size:0.78rem;opacity:0.75;"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1.05rem;">Preview</h3>
          <div id="sr-status" style="display:inline-flex;align-items:center;gap:8px;font-size:0.82rem;font-weight:700;color:var(--muted);">
            <span id="sr-dot" style="width:10px;height:10px;border-radius:50%;background:#9ca3af;display:inline-block;"></span>
            <span id="sr-status-text">Ready</span>
          </div>
        </div>

        <div style="position:relative;background:#0b1020;border:1px solid var(--border-outer);border-radius:12px;overflow:hidden;min-height:220px;display:flex;align-items:center;justify-content:center;">
          <video id="sr-preview" autoplay muted playsinline style="width:100%;max-height:52vh;display:block;background:#0b1020;"></video>
          <video id="sr-cam-preview" autoplay muted playsinline style="display:none;position:absolute;right:12px;bottom:12px;width:min(28%,180px);aspect-ratio:4/3;object-fit:cover;border-radius:12px;border:2px solid rgba(255,255,255,0.8);box-shadow:0 8px 24px rgba(0,0,0,0.35);background:#111827;"></video>
          <div id="sr-placeholder" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;text-align:center;color:#cbd5e1;font-size:0.92rem;line-height:1.6;">
            Your recording preview will appear here.<br/><span style="font-size:0.8rem;opacity:0.8;">Tip: choose “Screen / Window / Tab” and click Start Recording.</span>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-top:12px;">
          <div style="padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);">
            <div style="font-size:0.74rem;opacity:0.7;">Time</div>
            <div id="sr-timer" style="font-size:1.2rem;font-weight:800;font-variant-numeric:tabular-nums;">00:00:00</div>
          </div>
          <div style="padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);">
            <div style="font-size:0.74rem;opacity:0.7;">Recorded size</div>
            <div id="sr-size" style="font-size:1.2rem;font-weight:800;">0 MB</div>
          </div>
          <div style="padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);">
            <div style="font-size:0.74rem;opacity:0.7;">Status</div>
            <div id="sr-state" style="font-size:0.95rem;font-weight:800;">Idle</div>
          </div>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button type="button" id="sr-start" style="${primaryBtn}">Start Recording</button>
          <button type="button" id="sr-pause" style="${smallBtn}" disabled>Pause</button>
          <button type="button" id="sr-stop" style="${dangerBtn}" disabled>Stop</button>
          <button type="button" id="sr-reset" style="${smallBtn}">Reset</button>
        </div>

        <div id="sr-progress-wrap" style="display:none;margin-top:10px;">
          <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;"><span id="sr-progress-text">Preparing…</span><span id="sr-progress-pct">0%</span></div>
          <div style="height:10px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;"><div id="sr-progress-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--primary),#22c55e);transition:width .2s;"></div></div>
        </div>
        <div id="sr-note" style="margin-top:10px;font-size:0.8rem;color:var(--muted);line-height:1.5;"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Recording output</h3>
        <video id="sr-output" controls playsinline style="width:100%;max-height:52vh;display:none;background:#000;border-radius:12px;border:1px solid var(--border-outer);"></video>
        <div id="sr-output-empty" style="padding:18px;border:1px dashed var(--border-outer);border-radius:12px;background:var(--bg);font-size:0.86rem;opacity:0.75;text-align:center;">No recording yet. Your finished video will appear here for preview and download.</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button type="button" id="sr-download" style="${primaryBtn}" disabled>Download Recording</button>
          <button type="button" id="sr-copy-name" style="${smallBtn}" disabled>Copy file name</button>
        </div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const preview = $('sr-preview');
  const camPreview = $('sr-cam-preview');
  const output = $('sr-output');
  const placeholder = $('sr-placeholder');

  let displayStream = null;
  let micStream = null;
  let camStream = null;
  let composedStream = null;
  let mediaRecorder = null;
  let chunks = [];
  let timerId = null;
  let startTs = 0;
  let elapsedMs = 0;
  let running = false;
  let paused = false;
  let recordedBlob = null;
  let recordedName = '';
  let drawId = null;
  let canvasEl = null;
  let canvasCtx = null;
  let audioCtx = null;
  let audioDest = null;

  function setProgress(pct, text) {
    $('sr-progress-wrap').style.display = 'block';
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    $('sr-progress-bar').style.width = p + '%';
    $('sr-progress-pct').textContent = p + '%';
    $('sr-progress-text').textContent = text || 'Working…';
  }
  function hideProgress() { $('sr-progress-wrap').style.display = 'none'; }
  function setNote(msg, color) { $('sr-note').textContent = msg; $('sr-note').style.color = color || 'var(--muted)'; }
  function fmtTime(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const h = String(Math.floor(total / 3600)).padStart(2,'0');
    const m = String(Math.floor((total % 3600) / 60)).padStart(2,'0');
    const s = String(total % 60).padStart(2,'0');
    return `${h}:${m}:${s}`;
  }
  function fmtBytes(bytes) {
    if (!bytes) return '0 MB';
    const mb = bytes / (1024 * 1024);
    if (mb >= 1024) return (mb/1024).toFixed(2) + ' GB';
    return mb.toFixed(mb >= 10 ? 1 : 2) + ' MB';
  }
  function setStatus(text, color) {
    $('sr-status-text').textContent = text;
    $('sr-dot').style.background = color;
    $('sr-state').textContent = text;
  }
  function updateTimer() {
    const now = Date.now();
    const ms = elapsedMs + (running && !paused ? (now - startTs) : 0);
    $('sr-timer').textContent = fmtTime(ms);
  }
  function stopTracks(stream) {
    if (!stream) return;
    stream.getTracks().forEach(t => { try { t.stop(); } catch {} });
  }

  function pickMime() {
    const candidates = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
      'video/mp4'
    ];
    for (const m of candidates) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) return m;
    }
    return '';
  }

  function currentSize() {
    return chunks.reduce((sum, c) => sum + (c.size || 0), 0);
  }

  function updateButtons() {
    $('sr-start').disabled = running;
    $('sr-pause').disabled = !running;
    $('sr-stop').disabled = !running;
    $('sr-pause').textContent = paused ? 'Resume' : 'Pause';
    $('sr-download').disabled = !recordedBlob;
    $('sr-copy-name').disabled = !recordedBlob;
  }

  function showOutput(blob) {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    output.src = url;
    output.style.display = 'block';
    $('sr-output-empty').style.display = 'none';
    output.onloadedmetadata = () => { try { output.play().catch(()=>{}); } catch {} };
  }

  function cleanupStreams() {
    if (drawId) { cancelAnimationFrame(drawId); drawId = null; }
    stopTracks(displayStream); displayStream = null;
    stopTracks(micStream); micStream = null;
    stopTracks(camStream); camStream = null;
    stopTracks(composedStream); composedStream = null;
    if (audioCtx) { try { audioCtx.close(); } catch {} audioCtx = null; audioDest = null; }
    preview.srcObject = null;
    camPreview.srcObject = null;
    camPreview.style.display = 'none';
    placeholder.style.display = 'flex';
  }

  function resetAll() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try { mediaRecorder.stop(); } catch {}
    }
    running = false; paused = false;
    if (timerId) { clearInterval(timerId); timerId = null; }
    elapsedMs = 0; startTs = 0;
    chunks = [];
    cleanupStreams();
    mediaRecorder = null;
    $('sr-timer').textContent = '00:00:00';
    $('sr-size').textContent = '0 MB';
    setStatus('Ready', '#9ca3af');
    hideProgress();
    updateButtons();
  }

  async function startRecording() {
    if (running) return;
    if (!navigator.mediaDevices || !window.MediaRecorder) {
      setNote('Screen recording is not supported in this browser. Try Chrome, Edge, or a modern Android browser.', 'var(--danger)');
      return;
    }

    // clear previous output but keep it downloadable? we'll replace on new record
    recordedBlob = null; recordedName = '';
    output.removeAttribute('src'); output.load(); output.style.display = 'none';
    $('sr-output-empty').style.display = 'block';
    chunks = [];
    elapsedMs = 0; startTs = Date.now();
    $('sr-timer').textContent = '00:00:00';
    $('sr-size').textContent = '0 MB';

    const mode = $('sr-mode').value;
    const wantMic = $('sr-mic').checked;
    const wantCam = $('sr-camera').checked;
    const wantSysAudio = $('sr-system-audio').checked;
    const quality = $('sr-quality').value;
    const fps = Number($('sr-fps').value) || 30;
    const height = quality === '720' ? 720 : quality === '1080' ? 1080 : undefined;
    const width = quality === '720' ? 1280 : quality === '1080' ? 1920 : undefined;

    try {
      setProgress(5, 'Requesting permissions…');
      setNote('Choose what to share in the browser prompt. Recording stays on your device.', 'var(--muted)');

      // get main video source
      if (mode === 'camera') {
        const constraints = { video: width ? { width: { ideal: width }, height: { ideal: height }, frameRate: { ideal: fps } } : { frameRate: { ideal: fps } }, audio: false };
        displayStream = await navigator.mediaDevices.getUserMedia(constraints);
      } else {
        const constraints = {
          video: width ? { width: { ideal: width }, height: { ideal: height }, frameRate: { ideal: fps } } : { frameRate: { ideal: fps } },
          audio: wantSysAudio
        };
        displayStream = await navigator.mediaDevices.getDisplayMedia(constraints);
      }
      setProgress(25, 'Screen/camera ready…');

      // optional mic
      if (wantMic) {
        try {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: false });
        } catch (e) {
          console.warn('Mic unavailable', e);
          setNote('Microphone was not available. Recording continues without mic audio.', 'var(--danger)');
        }
      }
      setProgress(45, 'Preparing audio…');

      // optional camera overlay (only meaningful for screen mode)
      if (wantCam && mode !== 'camera') {
        try {
          camStream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 320 }, height: { ideal: 240 } }, audio: false });
          camPreview.srcObject = camStream;
          camPreview.style.display = 'block';
        } catch (e) {
          console.warn('Camera unavailable', e);
          setNote('Camera overlay was not available. Recording continues without camera.', 'var(--danger)');
        }
      }

      // build composed stream
      const tracks = [];
      let videoTrack = null;

      if (camStream && mode !== 'camera') {
        // composite screen + camera overlay onto canvas
        const screenVideo = document.createElement('video');
        screenVideo.srcObject = new MediaStream(displayStream.getVideoTracks());
        screenVideo.muted = true; screenVideo.playsInline = true;
        await screenVideo.play().catch(()=>{});

        const camVideo = document.createElement('video');
        camVideo.srcObject = new MediaStream(camStream.getVideoTracks());
        camVideo.muted = true; camVideo.playsInline = true;
        await camVideo.play().catch(()=>{});

        const sw = screenVideo.videoWidth || 1280;
        const sh = screenVideo.videoHeight || 720;
        canvasEl = document.createElement('canvas');
        canvasEl.width = sw;
        canvasEl.height = sh;
        canvasCtx = canvasEl.getContext('2d');

        const draw = () => {
          try {
            canvasCtx.clearRect(0,0,sw,sh);
            canvasCtx.drawImage(screenVideo, 0, 0, sw, sh);
            // camera overlay bottom-right
            const cw = Math.round(sw * 0.22);
            const ch = Math.round(cw * 0.75);
            const cx = sw - cw - 24;
            const cy = sh - ch - 24;
            // rounded rect clip
            const r = 18;
            canvasCtx.save();
            canvasCtx.beginPath();
            canvasCtx.moveTo(cx+r, cy);
            canvasCtx.arcTo(cx+cw, cy, cx+cw, cy+ch, r);
            canvasCtx.arcTo(cx+cw, cy+ch, cx, cy+ch, r);
            canvasCtx.arcTo(cx, cy+ch, cx, cy, r);
            canvasCtx.arcTo(cx, cy, cx+cw, cy, r);
            canvasCtx.closePath();
            canvasCtx.clip();
            // draw camera cover-fit
            const vw = camVideo.videoWidth || 320;
            const vh = camVideo.videoHeight || 240;
            const vr = vw/vh, cr = cw/ch;
            let dw, dh, dx, dy;
            if (vr > cr) { dh = ch; dw = dh * vr; dx = cx - (dw-cw)/2; dy = cy; }
            else { dw = cw; dh = dw / vr; dx = cx; dy = cy - (dh-ch)/2; }
            canvasCtx.drawImage(camVideo, dx, dy, dw, dh);
            canvasCtx.restore();
            // border
            canvasCtx.strokeStyle = 'rgba(255,255,255,0.9)';
            canvasCtx.lineWidth = 4;
            canvasCtx.beginPath();
            canvasCtx.moveTo(cx+r, cy);
            canvasCtx.arcTo(cx+cw, cy, cx+cw, cy+ch, r);
            canvasCtx.arcTo(cx+cw, cy+ch, cx, cy+ch, r);
            canvasCtx.arcTo(cx, cy+ch, cx, cy, r);
            canvasCtx.arcTo(cx, cy, cx+cw, cy, r);
            canvasCtx.closePath();
            canvasCtx.stroke();
          } catch(e) {}
          drawId = requestAnimationFrame(draw);
        };
        draw();
        const canvasStream = canvasEl.captureStream(fps);
        videoTrack = canvasStream.getVideoTracks()[0];
        // show composed preview
        preview.srcObject = canvasStream;
      } else {
        videoTrack = displayStream.getVideoTracks()[0];
        preview.srcObject = new MediaStream([videoTrack]);
      }
      if (videoTrack) tracks.push(videoTrack);

      // audio mix (system/tab audio + mic)
      const audioTracks = [];
      displayStream.getAudioTracks().forEach(t => audioTracks.push(t));
      if (micStream) micStream.getAudioTracks().forEach(t => audioTracks.push(t));

      if (audioTracks.length > 1) {
        try {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          audioDest = audioCtx.createMediaStreamDestination();
          audioTracks.forEach(t => {
            try { audioCtx.createMediaStreamSource(new MediaStream([t])).connect(audioDest); } catch(e) {}
          });
          audioDest.stream.getAudioTracks().forEach(t => tracks.push(t));
        } catch (e) {
          // fallback: add tracks directly
          audioTracks.forEach(t => tracks.push(t));
        }
      } else {
        audioTracks.forEach(t => tracks.push(t));
      }

      composedStream = new MediaStream(tracks);
      setProgress(70, 'Starting recorder…');

      const mime = pickMime();
      const options = mime ? { mimeType: mime } : undefined;
      mediaRecorder = new MediaRecorder(composedStream, options);
      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
          $('sr-size').textContent = fmtBytes(currentSize());
          // rough "recording progress" indicator: show activity as % of a 60-min soft cap
          const softCap = 60 * 60 * 1000;
          const ms = elapsedMs + (Date.now() - startTs);
          const pct = Math.min(99, (ms / softCap) * 100);
          setProgress(pct, 'Recording…');
        }
      };
      mediaRecorder.onstop = () => {
        setProgress(95, 'Finalizing video…');
        const blob = new Blob(chunks, { type: mediaRecorder.mimeType || 'video/webm' });
        recordedBlob = blob;
        const ext = (blob.type.includes('mp4')) ? 'mp4' : 'webm';
        const stamp = new Date().toISOString().replace(/[:.]/g,'-');
        recordedName = `screen-recording-${stamp}.${ext}`;
        $('sr-size').textContent = fmtBytes(blob.size);
        showOutput(blob);
        setProgress(100, 'Recording ready');
        setNote(`Recording ready (${fmtBytes(blob.size)}). Download it or record again.`, 'var(--success)');
        running = false; paused = false;
        if (timerId) { clearInterval(timerId); timerId = null; }
        updateTimer();
        setStatus('Saved', '#22c55e');
        updateButtons();
        // stop all inputs
        if (drawId) { cancelAnimationFrame(drawId); drawId = null; }
        stopTracks(displayStream); displayStream=null;
        stopTracks(micStream); micStream=null;
        stopTracks(camStream); camStream=null;
        stopTracks(composedStream); composedStream=null;
        if (audioCtx) { try { audioCtx.close(); } catch {} audioCtx=null; audioDest=null; }
        camPreview.style.display = 'none';
        setTimeout(hideProgress, 1200);
      };

      // stop when user stops sharing
      displayStream.getVideoTracks().forEach(t => {
        t.addEventListener('ended', () => {
          if (running) stopRecording();
        });
      });

      mediaRecorder.start(1000); // timeslice for size updates
      running = true; paused = false; startTs = Date.now();
      placeholder.style.display = 'none';
      setStatus('Recording', '#ef4444');
      setProgress(100, 'Recording started');
      setTimeout(()=>{ if(running) setProgress(1,'Recording…'); }, 600);
      timerId = setInterval(() => {
        updateTimer();
        if (running && !paused) {
          const ms = elapsedMs + (Date.now() - startTs);
          const softCap = 60 * 60 * 1000;
          const pct = Math.min(99, (ms / softCap) * 100);
          setProgress(pct, 'Recording…');
        }
      }, 500);
      updateButtons();
      setNote('Recording in progress. Your video stays on this device.', 'var(--success)');
    } catch (err) {
      console.error(err);
      cleanupStreams();
      running = false; paused = false;
      if (timerId) { clearInterval(timerId); timerId = null; }
      setStatus('Ready', '#9ca3af');
      hideProgress();
      updateButtons();
      const msg = (err && err.name === 'NotAllowedError')
        ? 'Permission was denied. Please allow screen/camera/mic access and try again.'
        : 'Could not start recording. ' + (err && err.message ? err.message : 'Please try again.');
      setNote(msg, 'var(--danger)');
    }
  }

  function pauseRecording() {
    if (!mediaRecorder || !running) return;
    if (!paused) {
      if (mediaRecorder.state === 'recording') {
        mediaRecorder.pause();
        elapsedMs += Date.now() - startTs;
        paused = true;
        setStatus('Paused', '#f59e0b');
        setNote('Recording paused.', 'var(--muted)');
      }
    } else {
      if (mediaRecorder.state === 'paused') {
        mediaRecorder.resume();
        startTs = Date.now();
        paused = false;
        setStatus('Recording', '#ef4444');
        setNote('Recording resumed.', 'var(--success)');
      }
    }
    updateButtons();
  }

  function stopRecording() {
    if (!mediaRecorder || !running) return;
    try {
      if (paused) { paused = false; /* elapsedMs already updated */ }
      else { elapsedMs += Date.now() - startTs; }
      setProgress(92, 'Stopping & saving…');
      if (mediaRecorder.state !== 'inactive') mediaRecorder.stop();
      if (timerId) { clearInterval(timerId); timerId = null; }
      updateTimer();
    } catch (err) {
      console.error(err);
      setNote('Could not stop recording cleanly. Please try again.', 'var(--danger)');
    }
  }

  $('sr-start').addEventListener('click', startRecording);
  $('sr-pause').addEventListener('click', pauseRecording);
  $('sr-stop').addEventListener('click', stopRecording);
  $('sr-reset').addEventListener('click', () => { resetAll(); setNote('Reset complete. Ready to record again.', 'var(--muted)'); });

  $('sr-download').addEventListener('click', () => {
    if (!recordedBlob) return;
    const a = document.createElement('a');
    const url = URL.createObjectURL(recordedBlob);
    a.href = url; a.download = recordedName || 'screen-recording.webm';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>{ try{URL.revokeObjectURL(url);}catch{} }, 1500);
    setNote('Download started.', 'var(--success)');
  });

  $('sr-copy-name').addEventListener('click', async () => {
    if (!recordedName) return;
    try { await navigator.clipboard.writeText(recordedName); setNote('File name copied.', 'var(--success)'); }
    catch { setNote('Could not copy file name.', 'var(--danger)'); }
  });

  // compat note
  const hasDisplay = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
  const hasRecorder = !!window.MediaRecorder;
  $('sr-compat').textContent = (hasDisplay && hasRecorder)
    ? '✅ Screen recording is supported in this browser. For system/tab audio, use Chrome/Edge and enable “Share audio” when prompted.'
    : '⚠️ Screen recording may not be fully supported in this browser. For best results use Chrome, Edge, or a modern Android browser.';

  updateButtons();
}
