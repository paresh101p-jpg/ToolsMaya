/*
 * Text to Speech — 100% client-side (Web Speech API).
 * Speak text with voice, rate, pitch and volume controls, live word
 * highlighting, SSML-like pauses and emphasis, automatic long-text
 * chunking, saved presets and optional local audio export.
 * No server, no uploads, no ads, mobile-first.
 */

const inputStyle = 'width:100%;padding:11px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const selectStyle = 'width:100%;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const bigBtn = 'width:100%;padding:14px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:1rem;font-weight:800;cursor:pointer;';
const rangeStyle = 'width:100%;margin-top:8px;accent-color:var(--primary);';
const toggleRow = 'display:flex;align-items:center;gap:10px;margin-top:8px;font-size:0.88rem;';
const sectionStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const h3Style = 'margin:0 0 12px;font-size:1.05rem;';
const hintStyle = 'font-size:0.75rem;color:var(--muted);margin-top:6px;line-height:1.45;';
const PRESETS_KEY = 'tm_tts_presets';
const CHUNK_SIZE = 180;

let synth = null;
let voices = [];

/* ---------- pure helpers (no DOM, easy to reason about) ---------- */

// Split a long string at sentence / word boundaries into safe chunks.
export function chunkText(text, max = CHUNK_SIZE) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const sentences = clean.match(/[^.!?]+[.!?]+[\"')\]]*|[^.!?]+$/g) || [clean];
  const out = [];
  let buf = '';
  const push = () => { const t = buf.trim(); if (t) out.push(t); buf = ''; };
  for (const sentence of sentences) {
    let s = sentence.trim();
    if (!s) continue;
    if (s.length <= max) {
      if ((buf + ' ' + s).trim().length <= max) buf = (buf + ' ' + s).trim();
      else { push(); buf = s; }
      continue;
    }
    push();
    const words = s.split(' ');
    let line = '';
    for (const w of words) {
      if ((line + ' ' + w).trim().length > max && line) { out.push(line.trim()); line = w; }
      else line = (line + ' ' + w).trim();
    }
    if (line) out.push(line.trim());
  }
  push();
  return out;
}

// Tiny SSML-like parser: <break time="500ms"/>, <emphasis>, <prosody rate pitch>.
// Returns [{ text, rate, pitch, pauseBefore }]. All inserted text is plain text.
export function parseSSML(raw) {
  const src = String(raw || '');
  const segments = [];
  let plain = '';
  let rate = 1;
  let pitch = 1;
  let pause = 0;
  const flush = () => {
    const t = plain.replace(/\s+/g, ' ').trim();
    if (t) segments.push({ text: t, rate: rate, pitch: pitch, pauseBefore: pause });
    plain = '';
    pause = 0;
  };
  const re = /<break\s+time\s*=\s*["']?(\d+(?:\.\d+)?)\s*(ms|s)?["']?\s*\/?>|<emphasis[^>]*>([\s\S]*?)<\/emphasis>|<prosody\s+([^>]*)>([\s\S]*?)<\/prosody>|<\/?(?:speak|voice|say-as|phoneme)[^>]*>/gi;
  let last = 0;
  let m;
  while ((m = re.exec(src)) !== null) {
    plain += src.slice(last, m.index);
    last = re.lastIndex;
    const tag = m[0];
    if (/^<break/i.test(tag)) {
      const n = parseFloat(m[1]) || 0;
      pause += (m[2] && m[2].toLowerCase() === 's') ? n * 1000 : n;
    } else if (/^<emphasis/i.test(tag)) {
      plain += ' ' + (m[3] || '') + ' ';
    } else if (/^<prosody/i.test(tag)) {
      const attrs = m[4] || '';
      const r = attrs.match(/rate\s*=\s*["']?([\d.]+)/i);
      const p = attrs.match(/pitch\s*=\s*["']?([\d.]+)/i);
      const prevRate = rate, prevPitch = pitch;
      rate = r ? parseFloat(r[1]) : rate;
      pitch = p ? parseFloat(p[1]) : pitch;
      flush();
      plain = (m[5] || '') + ' ';
      rate = prevRate;
      pitch = prevPitch;
    }
    // other tags are simply removed (their inner text stays)
  }
  plain += src.slice(last);
  flush();
  return segments;
}

// Encode an AudioBuffer as a 16-bit PCM WAV blob.
function encodeWav(audioBuffer) {
  const channels = audioBuffer.numberOfChannels;
  const rate = audioBuffer.sampleRate;
  const len = audioBuffer.length;
  const dataBytes = len * channels * 2;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);
  const write = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };
  write(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  write(8, 'WAVE');
  write(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * channels * 2, true);
  view.setUint16(32, channels * 2, true);
  view.setUint16(34, 16, true);
  write(36, 'data');
  view.setUint32(40, dataBytes, true);
  const data = [];
  for (let c = 0; c < channels; c++) data.push(audioBuffer.getChannelData(c));
  let off = 44;
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < channels; c++) {
      let s = Math.max(-1, Math.min(1, data[c][i]));
      view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      off += 2;
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

/* ---------- tool ---------- */

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="${sectionStyle}">
        <h3 style="${h3Style}">Text to Speech</h3>
        <p style="margin:0 0 4px;font-size:0.86rem;color:var(--muted);">Type text and listen with your browser’s built-in voice. Everything stays on your device.</p>
        <textarea id="tts-text" placeholder="Enter text here…" rows="5" style="${inputStyle};resize:vertical;"></textarea>
        <div style="${toggleRow}">
          <input type="checkbox" id="tts-highlight" checked style="width:18px;height:18px;accent-color:var(--primary);cursor:pointer;"/>
          <label for="tts-highlight" style="margin:0;cursor:pointer;">Highlight each word while speaking</label>
        </div>
        <div style="${toggleRow}">
          <input type="checkbox" id="tts-ssml" style="width:18px;height:18px;accent-color:var(--primary);cursor:pointer;"/>
          <label for="tts-ssml" style="margin:0;cursor:pointer;">Enable SSML-like tags</label>
        </div>
        <div id="tts-ssml-help" style="display:none;${hintStyle}">
          Supported tags: &lt;break time="500ms"/&gt; for pauses, &lt;emphasis&gt;word&lt;/emphasis&gt;, and &lt;prosody rate="1.2" pitch="1.1"&gt;text&lt;/prosody&gt;.
        </div>
        <div id="tts-preview" aria-live="off" style="display:none;margin-top:10px;padding:10px;border:1px dashed var(--border-outer);border-radius:10px;font-size:0.92rem;line-height:1.6;max-height:150px;overflow:auto;"></div>
        <div id="tts-chunks" style="${hintStyle}"></div>
      </section>

      <section style="${sectionStyle}">
        <h3 style="${h3Style}">Voice settings</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;">
          <div>
            <label for="tts-voice" style="font-size:0.8rem;opacity:0.8;">Voice</label>
            <select id="tts-voice" style="${selectStyle}"></select>
          </div>
          <div>
            <label for="tts-rate" style="font-size:0.8rem;opacity:0.8;">Speed</label>
            <input type="range" id="tts-rate" min="0.5" max="2" step="0.1" value="1" style="${rangeStyle}"/>
            <div style="font-size:0.72rem;opacity:0.6;text-align:right;" id="tts-rate-val">1.0×</div>
          </div>
          <div>
            <label for="tts-pitch" style="font-size:0.8rem;opacity:0.8;">Pitch</label>
            <input type="range" id="tts-pitch" min="0" max="2" step="0.1" value="1" style="${rangeStyle}"/>
            <div style="font-size:0.72rem;opacity:0.6;text-align:right;" id="tts-pitch-val">1.0</div>
          </div>
          <div>
            <label for="tts-volume" style="font-size:0.8rem;opacity:0.8;">Volume</label>
            <input type="range" id="tts-volume" min="0" max="1" step="0.1" value="1" style="${rangeStyle}"/>
            <div style="font-size:0.72rem;opacity:0.6;text-align:right;" id="tts-volume-val">100%</div>
          </div>
        </div>
      </section>

      <section style="${sectionStyle}">
        <h3 style="${h3Style}">Playback</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="tts-play" style="${bigBtn};width:auto;flex:1;min-width:120px;">Play</button>
          <button type="button" id="tts-pause" style="${smallBtn}" disabled>Pause</button>
          <button type="button" id="tts-stop" style="${smallBtn}" disabled>Stop</button>
        </div>
        <div style="margin-top:12px;height:8px;border-radius:99px;background:var(--border-outer);overflow:hidden;">
          <div id="tts-bar" style="height:100%;width:0%;background:var(--primary);transition:width 0.2s;"></div>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:0.74rem;color:var(--muted);">
          <span id="tts-status">Ready.</span><span id="tts-pct">0%</span>
        </div>
      </section>

      <section style="${sectionStyle}">
        <h3 style="${h3Style}">Saved presets</h3>
        <div style="display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:end;">
          <div>
            <label for="tts-preset-name" style="font-size:0.8rem;opacity:0.8;">Preset name</label>
            <input id="tts-preset-name" type="text" placeholder="e.g. Slow Hindi" style="${inputStyle};margin-top:8px;"/>
          </div>
          <button type="button" id="tts-preset-save" style="${smallBtn}">Save</button>
          <button type="button" id="tts-preset-delete" style="${smallBtn}">Delete</button>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;align-items:end;">
          <div style="flex:1;min-width:0;">
            <label for="tts-preset-list" style="font-size:0.8rem;opacity:0.8;">Your presets</label>
            <select id="tts-preset-list" style="${selectStyle}"></select>
          </div>
          <button type="button" id="tts-preset-load" style="${smallBtn}">Load</button>
        </div>
        <div style="${hintStyle}">Presets are saved only in this browser’s local storage.</div>
      </section>

      <section style="${sectionStyle}">
        <h3 style="${h3Style}">Export audio</h3>
        <p style="margin:0 0 10px;font-size:0.82rem;color:var(--muted);">Record this tab’s audio locally and download it as a WAV file. Chrome or Edge will ask you to share tab audio — nothing is uploaded.</p>
        <button type="button" id="tts-export" style="${bigBtn}">Download speech as audio</button>
        <div id="tts-export-note" style="${hintStyle}"></div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let paused = false;
  let utterance = null;
  let queue = [];
  let queueIndex = 0;
  let timer = null;
  let recording = null; // { recorder, chunks, stream, mime, onDone }
  let stopRequested = false;

  function setStatus(msg, color = 'var(--muted)') {
    $('tts-status').textContent = msg;
    $('tts-status').style.color = color;
  }
  function setProgress(pct) {
    $('tts-bar').style.width = Math.max(0, Math.min(100, pct)) + '%';
    $('tts-pct').textContent = Math.round(pct) + '%';
  }

  function initSpeech() {
    if (!('speechSynthesis' in window)) {
      setStatus('Speech synthesis is not supported in this browser.', 'var(--danger)');
      $('tts-play').disabled = true;
      $('tts-export').disabled = true;
      return;
    }
    synth = window.speechSynthesis;
    loadVoices();
    if ('onvoiceschanged' in synth) synth.onvoiceschanged = loadVoices;
  }

  function loadVoices() {
    voices = synth ? synth.getVoices() : [];
    const sel = $('tts-voice');
    const current = sel.value;
    sel.innerHTML = '';
    const ordered = [...voices].sort((a, b) => {
      const ha = (a.lang || '').startsWith('hi') ? 0 : 1;
      const hb = (b.lang || '').startsWith('hi') ? 0 : 1;
      if (ha !== hb) return ha - hb;
      return (a.name || '').localeCompare(b.name || '');
    });
    ordered.forEach((v) => {
      const o = document.createElement('option');
      o.value = v.name;
      o.textContent = `${v.name} (${v.lang})`;
      o.setAttribute('data-lang', v.lang);
      sel.appendChild(o);
    });
    if (current && ordered.some((v) => v.name === current)) sel.value = current;
    if (voices.length === 0) setStatus('No voices found in this browser yet.', 'var(--danger)');
  }

  function buildQueue() {
    const raw = $('tts-text').value;
    if (!raw.trim()) return [];
    const useSSML = $('tts-ssml').checked;
    const baseRate = parseFloat($('tts-rate').value);
    const basePitch = parseFloat($('tts-pitch').value);
    const segments = useSSML ? parseSSML(raw) : [{ text: raw, rate: baseRate, pitch: basePitch, pauseBefore: 0 }];
    const out = [];
    segments.forEach((seg, si) => {
      const pieces = chunkText(seg.text, CHUNK_SIZE);
      pieces.forEach((piece, pi) => {
        out.push({
          text: piece,
          rate: seg.rate,
          pitch: seg.pitch,
          pauseBefore: si === 0 && pi === 0 ? seg.pauseBefore : 0
        });
      });
    });
    return out;
  }

  function updateButtons() {
    const active = !!(synth && (synth.speaking || synth.pending)) || paused;
    $('tts-play').textContent = paused ? 'Resume' : (queue.length && queueIndex > 0 ? 'Play' : 'Play');
    $('tts-play').disabled = !!(synth && (synth.speaking || synth.pending)) && !paused;
    $('tts-pause').disabled = !active || paused;
    $('tts-stop').disabled = !active;
  }

  function renderWord(item, charIndex, charLength) {
    if (!$('tts-highlight').checked || !item) return;
    const box = $('tts-preview');
    box.style.display = 'block';
    box.textContent = '';
    const start = Math.max(0, Math.min(item.text.length, charIndex || 0));
    const end = Math.max(start + 1, Math.min(item.text.length, start + (charLength || 1)));
    box.appendChild(document.createTextNode(item.text.slice(0, start)));
    const mark = document.createElement('mark');
    mark.textContent = item.text.slice(start, end);
    mark.style.background = 'var(--primary)';
    mark.style.color = 'var(--on-primary)';
    mark.style.borderRadius = '4px';
    mark.style.padding = '0 2px';
    box.appendChild(mark);
    box.appendChild(document.createTextNode(item.text.slice(end)));
    box.scrollTop = box.scrollHeight;
  }

  function clearAll(wipeQueue = true) {
    if (timer) { clearTimeout(timer); timer = null; }
    if (synth) synth.cancel();
    utterance = null;
    paused = false;
    stopRequested = false;
    if (wipeQueue) { queue = []; queueIndex = 0; setProgress(0); }
    setStatus('Stopped.');
    updateButtons();
  }

  function speakNext() {
    if (stopRequested) return;
    if (queueIndex >= queue.length) {
      setProgress(100);
      setStatus(recording ? 'Speech finished — saving audio…' : 'Finished.', 'var(--success)');
      utterance = null;
      updateButtons();
      if (recording && recording.recorder.state !== 'inactive') recording.recorder.stop();
      return;
    }
    const item = queue[queueIndex];
    const startItem = () => {
      const u = new SpeechSynthesisUtterance(item.text);
      const sel = $('tts-voice');
      const v = voices.find((x) => x.name === sel.value) || voices[0];
      if (v) u.voice = v;
      u.lang = sel.options[sel.selectedIndex]?.getAttribute('data-lang') || (v ? v.lang : 'en-US');
      u.rate = Math.max(0.1, Math.min(10, item.rate));
      u.pitch = Math.max(0, Math.min(2, item.pitch));
      u.volume = parseFloat($('tts-volume').value);
      u.onboundary = (e) => renderWord(item, e.charIndex, e.charLength);
      u.onstart = () => {
        setStatus(`Speaking… part ${queueIndex + 1} of ${queue.length}`, 'var(--success)');
        updateButtons();
      };
      u.onend = () => {
        utterance = null;
        queueIndex += 1;
        setProgress((queueIndex / queue.length) * 100);
        if (!stopRequested) speakNext();
      };
      u.onerror = (e) => {
        utterance = null;
        if (e.error === 'interrupted' || e.error === 'canceled') return;
        setStatus('Speech error: ' + (e.error || 'unknown'), 'var(--danger)');
        updateButtons();
      };
      utterance = u;
      synth.speak(u);
      updateButtons();
    };
    if (item.pauseBefore > 0) {
      setStatus('Pausing…', 'var(--muted)');
      timer = setTimeout(() => { timer = null; startItem(); }, item.pauseBefore);
    } else startItem();
  }

  function startPlayback() {
    if (!synth) { setStatus('Speech synthesis unavailable.', 'var(--danger)'); return; }
    if (paused && utterance) {
      paused = false;
      synth.resume();
      setStatus('Speaking…', 'var(--success)');
      updateButtons();
      return;
    }
    if (synth.speaking || synth.pending) return;
    stopRequested = false;
    queue = buildQueue();
    queueIndex = 0;
    if (!queue.length) { setStatus('Enter some text first.', 'var(--danger)'); return; }
    setProgress(0);
    speakNext();
  }

  $('tts-play').addEventListener('click', startPlayback);
  $('tts-pause').addEventListener('click', () => {
    if (synth && synth.speaking && !paused) {
      synth.pause();
      paused = true;
      setStatus('Paused.');
      updateButtons();
    }
  });
  $('tts-stop').addEventListener('click', () => {
    clearAll(true);
    setStatus('Stopped. Press Play to start again.');
  });

  ['tts-rate', 'tts-pitch', 'tts-volume'].forEach((id) => {
    $(id).addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      $(id + '-val').textContent = id === 'tts-volume' ? Math.round(val * 100) + '%' : id === 'tts-rate' ? val.toFixed(1) + '×' : val.toFixed(1);
      if (utterance) {
        if (id === 'tts-rate') utterance.rate = val;
        if (id === 'tts-pitch') utterance.pitch = val;
        if (id === 'tts-volume') utterance.volume = val;
      }
    });
  });

  $('tts-ssml').addEventListener('change', (e) => {
    $('tts-ssml-help').style.display = e.target.checked ? 'block' : 'none';
    const q = buildQueue();
    $('tts-chunks').textContent = q.length ? `${q.length} part${q.length === 1 ? '' : 's'} will be spoken (max ${CHUNK_SIZE} characters each).` : '';
  });
  $('tts-text').addEventListener('input', () => {
    const q = buildQueue();
    $('tts-chunks').textContent = q.length > 1 ? `${q.length} parts — long text is split automatically at sentence boundaries.` : '';
  });

  /* ---------- presets ---------- */

  function readPresets() {
    try { const v = JSON.parse(localStorage.getItem(PRESETS_KEY) || '[]'); return Array.isArray(v) ? v : []; }
    catch { return []; }
  }
  function writePresets(list) {
    try { localStorage.setItem(PRESETS_KEY, JSON.stringify(list)); } catch { /* storage blocked */ }
  }
  function renderPresets() {
    const sel = $('tts-preset-list');
    sel.innerHTML = '';
    readPresets().forEach((p, i) => {
      const o = document.createElement('option');
      o.value = String(i);
      o.textContent = p.name || `Preset ${i + 1}`;
      sel.appendChild(o);
    });
    if (!sel.options.length) {
      const o = document.createElement('option');
      o.value = '';
      o.textContent = 'No saved presets yet';
      sel.appendChild(o);
    }
  }
  $('tts-preset-save').addEventListener('click', () => {
    const name = $('tts-preset-name').value.trim() || 'Preset ' + (readPresets().length + 1);
    const list = readPresets();
    list.push({
      name,
      voice: $('tts-voice').value,
      rate: $('tts-rate').value,
      pitch: $('tts-pitch').value,
      volume: $('tts-volume').value,
      ssml: $('tts-ssml').checked,
      highlight: $('tts-highlight').checked
    });
    writePresets(list);
    renderPresets();
    $('tts-preset-name').value = '';
    setStatus('Preset saved locally.', 'var(--success)');
  });
  $('tts-preset-load').addEventListener('click', () => {
    const idx = parseInt($('tts-preset-list').value, 10);
    const p = readPresets()[idx];
    if (!p) { setStatus('Choose a saved preset first.', 'var(--danger)'); return; }
    if (p.voice && [...$('tts-voice').options].some((o) => o.value === p.voice)) $('tts-voice').value = p.voice;
    $('tts-rate').value = p.rate || 1;
    $('tts-pitch').value = p.pitch || 1;
    $('tts-volume').value = p.volume == null ? 1 : p.volume;
    $('tts-ssml').checked = !!p.ssml;
    $('tts-highlight').checked = p.highlight !== false;
    $('tts-ssml-help').style.display = $('tts-ssml').checked ? 'block' : 'none';
    ['tts-rate', 'tts-pitch', 'tts-volume'].forEach((id) => $(id).dispatchEvent(new Event('input')));
    setStatus('Preset loaded.', 'var(--success)');
  });
  $('tts-preset-delete').addEventListener('click', () => {
    const idx = parseInt($('tts-preset-list').value, 10);
    const list = readPresets();
    if (!list[idx]) { setStatus('Choose a saved preset first.', 'var(--danger)'); return; }
    list.splice(idx, 1);
    writePresets(list);
    renderPresets();
    setStatus('Preset deleted.', 'var(--success)');
  });

  /* ---------- local audio export ---------- */

  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  $('tts-export').addEventListener('click', async () => {
    const note = $('tts-export-note');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia || typeof MediaRecorder === 'undefined') {
      note.textContent = 'Audio recording is not supported here. Try the latest Chrome or Edge on a desktop.';
      return;
    }
    if (!buildQueue().length) { note.textContent = 'Enter some text first.'; return; }
    let stream;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true, preferCurrentTab: true });
    } catch {
      note.textContent = 'Recording was cancelled. Choose “This tab” and enable “Share tab audio” when prompted.';
      return;
    }
    const tracks = stream.getAudioTracks();
    if (!tracks.length) {
      stream.getTracks().forEach((t) => t.stop());
      note.textContent = 'No tab audio was shared. Select “This tab” and tick “Share tab audio”.';
      return;
    }
    const recStream = new MediaStream(tracks);
    const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus']
      .find((t) => MediaRecorder.isTypeSupported(t)) || '';
    const rec = new MediaRecorder(recStream, mime ? { mimeType: mime } : undefined);
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onerror = () => { note.textContent = 'Recording failed. Please try again.'; };
    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      recording = null;
      const raw = new Blob(chunks, { type: mime || 'audio/webm' });
      setProgress(100);
      note.textContent = 'Recording complete — preparing WAV…';
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        const ctx = new AC();
        const decoded = await ctx.decodeAudioData(await raw.arrayBuffer());
        downloadBlob(encodeWav(decoded), 'tools-maya-speech.wav');
        note.textContent = 'Saved tools-maya-speech.wav to your device.';
        await ctx.close();
      } catch {
        downloadBlob(raw, 'tools-maya-speech.webm');
        note.textContent = 'Saved tools-maya-speech.webm (your browser could not convert to WAV).';
      }
      setStatus('Audio saved.', 'var(--success)');
    };
    recording = { recorder: rec, stream: recStream };
    note.textContent = 'Recording now — keep this tab selected until speaking finishes.';
    setProgress(0);
    rec.start();
    startPlayback();
  });

  renderPresets();
  initSpeech();
}
