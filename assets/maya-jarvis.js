(function () {
  if (window.__tmMayaJarvisLoaded) return;
  window.__tmMayaJarvisLoaded = true;

  var STATE_KEY = 'tm_maya_state_v1';
  var GEMINI_KEY = 'maya_gemini_api_key';
  var CFG_KEY = 'tm_maya_cfg_v1';

  var state = {
    paused: false,
    muted: false,
    listening: false,
    speaking: false,
    chatOpen: false,
    history: []
  };

  var catalogCache = null;
  var recognition = null;
  var activeUtterance = null;
  var micStream = null;
  var audioCtx = null;
  var analyser = null;
  var freqData = null;
  var waveRaf = null;
  var wavePhase = 0;
  var speakEnergy = 0;
  var maya25D = null;

  function loadCfg() {
    try {
      var siteCfg = (window.ToolsMayaAI && typeof window.ToolsMayaAI.getConfig === 'function')
        ? window.ToolsMayaAI.getConfig()
        : JSON.parse(localStorage.getItem('toolsmaya_ai_config') || '{}');
      var c = JSON.parse(localStorage.getItem(CFG_KEY) || '{}');
      var gKey = localStorage.getItem(GEMINI_KEY) || '';
      if (siteCfg && siteCfg.apiKey) {
        return { provider: siteCfg.provider || 'gemini', apiKey: siteCfg.apiKey };
      }
      return {
        provider: c.provider || 'gemini',
        apiKey: c.apiKey || gKey || ''
      };
    } catch (_) {
      return { provider: 'gemini', apiKey: localStorage.getItem(GEMINI_KEY) || '' };
    }
  }

  function saveCfg(provider, apiKey) {
    var clean = String(apiKey || '').trim();
    localStorage.setItem(CFG_KEY, JSON.stringify({ provider: provider, apiKey: clean }));
    if (window.ToolsMayaAI && typeof window.ToolsMayaAI.saveConfig === 'function') {
      window.ToolsMayaAI.saveConfig({ provider: provider, apiKey: clean, verified: true });
    } else {
      localStorage.setItem('toolsmaya_ai_config', JSON.stringify({ provider: provider, apiKey: clean, verified: true }));
    }
    if (provider === 'gemini' && clean) {
      localStorage.setItem(GEMINI_KEY, clean);
    }
  }

  function loadSession() {
    try {
      var s = JSON.parse(sessionStorage.getItem(STATE_KEY) || '{}');
      if (Array.isArray(s.history)) state.history = s.history.slice(-16);
      if (typeof s.muted === 'boolean') state.muted = s.muted;
      if (typeof s.paused === 'boolean') state.paused = s.paused;
      if (typeof s.chatOpen === 'boolean') state.chatOpen = s.chatOpen;
    } catch (_) {}
  }

  function saveSession() {
    try {
      sessionStorage.setItem(STATE_KEY, JSON.stringify({
        history: state.history.slice(-16),
        muted: state.muted,
        paused: state.paused,
        chatOpen: state.chatOpen
      }));
    } catch (_) {}
  }

  async function getCatalog() {
    if (catalogCache) return catalogCache;
    try {
      var res = await fetch('/tools_catalog_lite.json');
      var data = await res.json();
      catalogCache = Array.isArray(data.tools) ? data.tools : [];
    } catch (_) {
      catalogCache = [];
    }
    return catalogCache;
  }

  function findMatchingTools(tools, query) {
    var q = String(query || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim();
    var words = q.split(/\s+/).filter(function (w) { return w.length > 1; });
    if (!words.length) return tools.slice(0, 20);
    var scored = tools.map(function (t) {
      var hay = (t.name + ' ' + t.slug + ' ' + (t.category || '') + ' ' + (t.description || '')).toLowerCase();
      var score = 0;
      words.forEach(function (w) {
        if (t.name.toLowerCase().includes(w)) score += 4;
        else if (t.slug.toLowerCase().includes(w)) score += 3;
        else if (hay.includes(w)) score += 1;
      });
      return { t: t, score: score };
    });
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, 25).map(function (x) {
      return { slug: x.t.slug, name: x.t.name, category: x.t.category };
    });
  }

  function inspectScreen() {
    var root = document.getElementById('tool-mount') || document.querySelector('main') || document.body;
    var fields = [];
    var buttons = [];
    var fileInputs = [];
    var seen = new Set();

    root.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (el.closest('#tm-maya-drawer') || el.closest('#tm-float-dock')) return;
      if (el.type === 'hidden' || el.offsetParent === null) return;
      if (el.type === 'file') {
        fileInputs.push({ id: el.id || '', accept: el.accept || '*' });
        return;
      }
      var label = '';
      if (el.id) {
        var lbl = root.querySelector('label[for="' + CSS.escape(el.id) + '"]');
        if (lbl) label = lbl.textContent.trim();
      }
      if (!label && el.closest('label')) label = el.closest('label').textContent.trim();
      var key = el.id || el.name || el.placeholder || label;
      if (!key || seen.has(key)) return;
      seen.add(key);
      var item = {
        id: el.id || '',
        name: el.name || '',
        label: label.slice(0, 60),
        placeholder: (el.placeholder || '').slice(0, 50),
        type: el.type || el.tagName.toLowerCase(),
        value: el.type === 'checkbox' ? el.checked : String(el.value || '').slice(0, 80)
      };
      if (el.tagName === 'SELECT') {
        item.options = Array.from(el.options).slice(0, 12).map(function (o) { return o.text.trim(); });
      }
      fields.push(item);
    });

    root.querySelectorAll('button, [role="button"], input[type="submit"]').forEach(function (btn) {
      if (btn.closest('#tm-maya-drawer') || btn.closest('#tm-float-dock')) return;
      if (btn.offsetParent === null) return;
      var txt = (btn.textContent || btn.value || btn.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
      if (txt && txt.length < 45 && buttons.indexOf(txt) === -1) buttons.push(txt);
    });

    var h1 = (root.querySelector('h1, h2') || {}).textContent || document.title;
    var resultEl = root.querySelector('#result, .result, .output, [id*="result" i], [id*="output" i], [class*="result" i], [class*="output" i], pre, textarea[readonly]');
    var resultText = resultEl ? resultEl.textContent.replace(/\s+/g, ' ').trim().slice(0, 500) : '';

    return {
      url: location.pathname + location.search,
      pageTitle: h1.replace(/\s+/g, ' ').trim().slice(0, 100),
      theme: document.documentElement.getAttribute('data-theme') || 'light',
      fields: fields.slice(0, 24),
      buttons: buttons.slice(0, 20),
      hasFileInput: fileInputs.length > 0,
      resultText: resultText
    };
  }

  function findElementByTarget(target) {
    var root = document.getElementById('tool-mount') || document.querySelector('main') || document.body;
    var t = String(target || '').trim().toLowerCase();
    if (!t) return null;
    var candidates = Array.from(root.querySelectorAll('input, select, textarea'));
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el.closest('#tm-maya-drawer') || el.closest('#tm-float-dock')) continue;
      if (el.id && el.id.toLowerCase() === t) return el;
      if (el.name && el.name.toLowerCase() === t) return el;
    }
    for (var j = 0; j < candidates.length; j++) {
      var el2 = candidates[j];
      if (el2.closest('#tm-maya-drawer') || el2.closest('#tm-float-dock')) continue;
      var lbl = el2.id ? root.querySelector('label[for="' + CSS.escape(el2.id) + '"]') : null;
      var lblTxt = (lbl ? lbl.textContent : (el2.closest('label') ? el2.closest('label').textContent : '')).toLowerCase();
      var ph = (el2.placeholder || '').toLowerCase();
      if ((lblTxt && lblTxt.includes(t)) || (ph && ph.includes(t))) return el2;
    }
    return null;
  }

  function setFieldValue(el, val) {
    if (!el) return false;
    if (el.type === 'checkbox') {
      el.checked = Boolean(val === true || val === 'true' || val === '1' || val === 'yes');
    } else if (el.tagName === 'SELECT') {
      var vLow = String(val).toLowerCase();
      var opt = Array.from(el.options).find(function (o) {
        return o.value.toLowerCase() === vLow || o.text.trim().toLowerCase().includes(vLow);
      });
      if (opt) el.value = opt.value;
    } else {
      el.value = String(val);
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  function executeActions(actions) {
    var notes = [];
    if (!Array.isArray(actions)) return notes;
    actions.forEach(function (act) {
      if (!act || !act.type) return;
      if (act.type === 'set_theme') {
        var dark = act.theme === 'dark';
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
        try { localStorage.setItem('tm_theme', dark ? 'dark' : 'light'); } catch (_) {}
        notes.push('Theme: ' + (dark ? 'Dark' : 'Light'));
      } else if (act.type === 'open_tool' && act.slug) {
        if (typeof window.tmOpenToolBySlug === 'function' && window.tmOpenToolBySlug(act.slug)) {
          notes.push('Opened: ' + act.slug);
        } else {
          saveSession();
          location.href = '/?tool=' + encodeURIComponent(act.slug);
        }
      } else if (act.type === 'navigate' && act.url) {
        saveSession();
        location.href = act.url;
      } else if (act.type === 'fill_fields' && Array.isArray(act.fields)) {
        var filled = 0;
        act.fields.forEach(function (f) {
          var el = findElementByTarget(f.target);
          if (setFieldValue(el, f.value)) filled++;
        });
        if (filled) notes.push('Filled ' + filled + ' field(s)');
      } else if (act.type === 'click_button' && act.label) {
        var root = document.getElementById('tool-mount') || document.querySelector('main') || document.body;
        var q = String(act.label).toLowerCase();
        var btns = Array.from(root.querySelectorAll('button, [role="button"], input[type="submit"]'));
        var hit = btns.find(function (b) {
          if (b.closest('#tm-maya-drawer') || b.closest('#tm-float-dock')) return false;
          var txt = (b.textContent || b.value || '').toLowerCase();
          return txt.includes(q);
        });
        if (hit) {
          hit.click();
          notes.push('Clicked: ' + act.label);
        }
      } else if (act.type === 'open_file_picker') {
        var rootF = document.getElementById('tool-mount') || document.querySelector('main') || document.body;
        var fi = rootF.querySelector('input[type="file"]');
        if (fi) {
          fi.click();
          notes.push('Opened file picker');
        }
      }
    });
    return notes;
  }

  function detectUserLang() {
    var htmlLang = (document.documentElement.lang || '').trim();
    var navLang = (navigator.language || 'en-US').trim();
    var lang = (htmlLang && htmlLang.toLowerCase() !== 'en-us') ? htmlLang : navLang;
    return lang || 'en-US';
  }

  function detectTextLang(text) {
    if (/[\u0900-\u097F]/.test(text)) return 'hi-IN';
    if (/[\u0A80-\u0AFF]/.test(text)) return 'gu-IN';
    if (/[\u0980-\u09FF]/.test(text)) return 'bn-IN';
    if (/[\u0B80-\u0BFF]/.test(text)) return 'ta-IN';
    if (/[\u0C00-\u0C7F]/.test(text)) return 'te-IN';
    if (/[\u0600-\u06FF]/.test(text)) return 'ar-SA';
    if (/[\u3040-\u30FF]/.test(text)) return 'ja-JP';
    if (/[\uAC00-\uD7AF]/.test(text)) return 'ko-KR';
    if (/[\u4E00-\u9FFF]/.test(text)) return 'zh-CN';
    if (/[\u0400-\u04FF]/.test(text)) return 'ru-RU';
    return detectUserLang();
  }

  function pickFemaleVoice(text) {
    if (!('speechSynthesis' in window)) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    var targetLang = detectTextLang(text).toLowerCase();
    var baseLang = targetLang.split('-')[0];
    var langVoices = voices.filter(function (vo) {
      var l = (vo.lang || '').toLowerCase();
      return l === targetLang || l.startsWith(baseLang + '-') || l === baseLang;
    });
    var pool = langVoices.length ? langVoices : voices;
    var naturalHints = ['natural', 'online', 'google', 'swara', 'neerja', 'dhwani', 'aria', 'jenny', 'samantha', 'helena', 'sabina', 'amelie', 'kyoko', 'zira', 'female', 'woman'];
    for (var i = 0; i < naturalHints.length; i++) {
      var h = naturalHints[i];
      var match = pool.find(function (vo) { return vo.name.toLowerCase().includes(h); });
      if (match) return match;
    }
    return pool[0];
  }

  function cleanForSpeech(text) {
    return String(text || '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/[*_`#>~]/g, '')
      .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function speakText(text) {
    if (state.paused || state.muted || !('speechSynthesis' in window)) return;
    var clean = cleanForSpeech(text);
    if (!clean) return;
    window.speechSynthesis.cancel();
    var utt = new SpeechSynthesisUtterance(clean);
    var v = pickFemaleVoice(clean);
    if (v) utt.voice = v;
    utt.pitch = 1.05;
    utt.rate = 0.98;
    utt.onstart = function () {
      state.speaking = true;
      speakEnergy = 0.7;
      updateUI();
      startWaveLoop();
    };
    utt.onboundary = function () {
      speakEnergy = 0.95;
    };
    utt.onend = utt.onerror = function () {
      state.speaking = false;
      speakEnergy = 0;
      activeUtterance = null;
      updateUI();
      stopWaveLoopIfIdle();
    };
    activeUtterance = utt;
    window.speechSynthesis.speak(utt);
  }

  async function callLLM(userText) {
    var cfg = loadCfg();
    if (!cfg.apiKey) {
      return {
        reply: 'Pehle apni Gemini / OpenAI API key upar 🔑 button me add kar do — uske baad main aapke liye koi bhi tool khol aur chala sakti hoon!',
        actions: [],
        needKey: true
      };
    }

    var tools = await getCatalog();
    var matches = findMatchingTools(tools, userText);
    var screen = inspectScreen();

    var sysPrompt =
      'You are Maya, a warm, smart, natural female AI assistant ("Jarvis") built into Tools Maya (toolsmaya.com), a 25+ language platform. ' +
      'ALWAYS reply in the EXACT same language/script the user speaks or writes (or fallback to browser/site language: ' + detectUserLang() + '). Talk like a helpful human friend — never robotic. ' +
      'If the user\'s request is missing key details (like amount/rate/date), politely ask a quick clarifying question BEFORE running calculations. ' +
      'For file uploads (PDF/Image), browsers block silent access: tell the user to pick their file and emit {"type":"open_file_picker"}. ' +
      'You MUST respond with valid JSON only: {"reply":"...","actions":[...]}. ' +
      'Allowed action objects:\n' +
      '- {"type":"open_tool","slug":"<slug from MATCHING_TOOLS>"}\n' +
      '- {"type":"navigate","url":"/|/extensions/|/blog/|/prompts/|/tools/"}\n' +
      '- {"type":"set_theme","theme":"dark|light"}\n' +
      '- {"type":"fill_fields","fields":[{"target":"id_or_label","value":"..."}]}\n' +
      '- {"type":"click_button","label":"button text"}\n' +
      '- {"type":"open_file_picker"}\n\n' +
      'CURRENT_SCREEN: ' + JSON.stringify(screen) + '\n' +
      'MATCHING_TOOLS: ' + JSON.stringify(matches);

    var parseMayaJson = function (rawText) {
      var txt = String(rawText || '').trim();
      var fence = txt.match(/```(?:json)?\s*([\s\S]*?)```/i);
      if (fence && fence[1]) txt = fence[1].trim();
      try {
        return JSON.parse(txt);
      } catch (_) {
        var first = txt.indexOf('{');
        var last = txt.lastIndexOf('}');
        if (first !== -1 && last > first) {
          try {
            return JSON.parse(txt.slice(first, last + 1));
          } catch (_) {}
        }
        return { reply: txt || 'Ho gaya!', actions: [] };
      }
    };

    var recentText = state.history.slice(-6).map(function (m) {
      return (m.role === 'user' ? 'User: ' : 'Maya: ') + m.text;
    }).join('\n');
    var fullPrompt = (recentText ? 'CONVERSATION:\n' + recentText + '\n\n' : '') + 'User: ' + userText;

    if (window.ToolsMayaAI && typeof window.ToolsMayaAI.generate === 'function') {
      var siteRaw = await window.ToolsMayaAI.generate(fullPrompt, sysPrompt);
      return parseMayaJson(siteRaw);
    }

    var recent = state.history.slice(-6).map(function (m) {
      return { role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] };
    });

    if (cfg.provider === 'gemini') {
      var models = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest', 'gemini-2.0-flash'];
      var contents = recent.concat([{ role: 'user', parts: [{ text: userText }] }]);
      for (var i = 0; i < models.length; i++) {
        try {
          var res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + models[i] + ':generateContent?key=' + encodeURIComponent(cfg.apiKey), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: sysPrompt }] },
              contents: contents,
              generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }
            })
          });
          if (!res.ok) continue;
          var data = await res.json();
          var raw = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;
          if (raw) {
            return parseMayaJson(raw);
          }
        } catch (_) {}
      }
      throw new Error('Gemini API request failed');
    } else {
      var endpoint = cfg.provider === 'groq'
        ? 'https://api.groq.com/openai/v1/chat/completions'
        : (cfg.provider === 'openrouter' ? 'https://openrouter.ai/api/v1/chat/completions' : 'https://api.openai.com/v1/chat/completions');
      var model = cfg.provider === 'groq' ? 'llama-3.3-70b-versatile' : (cfg.provider === 'openrouter' ? 'google/gemini-2.5-flash' : 'gpt-4o-mini');
      var msgs = [{ role: 'system', content: sysPrompt }].concat(
        state.history.slice(-6).map(function (m) { return { role: m.role === 'user' ? 'user' : 'assistant', content: m.text }; }),
        [{ role: 'user', content: userText }]
      );
      var r2 = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.apiKey },
        body: JSON.stringify({ model: model, messages: msgs })
      });
      if (!r2.ok) throw new Error('API error ' + r2.status);
      var d2 = await r2.json();
      return parseMayaJson(d2.choices[0].message.content);
    }
  }

  function addMessage(role, text, notes) {
    state.history.push({ role: role, text: text, notes: notes || [] });
    if (state.history.length > 24) state.history = state.history.slice(-24);
    saveSession();
    renderMessages();
  }

  async function handleUserPrompt(text) {
    var clean = String(text || '').trim();
    if (!clean || state.paused) return;
    addMessage('user', clean);
    setStatus('Maya soch rahi hai...');
    try {
      var out = await callLLM(clean);
      if (out.needKey) openKeyPanel(true);
      var notes = executeActions(out.actions || []);
      var reply = out.reply || 'Ho gaya!';
      addMessage('maya', reply, notes);
      setStatus(state.muted ? 'Muted' : 'Ready');
      speakText(reply);
    } catch (err) {
      var msg = 'API key check kar lo — connect nahi ho paaya. Upar 🔑 se key update kar sakte ho.';
      addMessage('maya', msg);
      setStatus('Key error');
      speakText(msg);
    }
  }

  async function startRealMicAnalyser() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      var src = audioCtx.createMediaStreamSource(micStream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.75;
      src.connect(analyser);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    } catch (_) {
      stopRealMicAnalyser();
    }
  }

  function stopRealMicAnalyser() {
    if (micStream) {
      micStream.getTracks().forEach(function (t) { t.stop(); });
      micStream = null;
    }
    if (audioCtx) {
      try { audioCtx.close(); } catch (_) {}
      audioCtx = null;
    }
    analyser = null;
    freqData = null;
  }

  function draw3DWaveCanvas(canvas, level, isListening) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    var layers = isListening
      ? [
          { amp: 1.0, freq: 2.3, speed: 0.14, color: 'rgba(16, 185, 129, 0.92)', glow: '#10b981', yOff: 0 },
          { amp: 0.72, freq: 3.1, speed: -0.10, color: 'rgba(56, 189, 248, 0.78)', glow: '#38bdf8', yOff: 3 },
          { amp: 0.5, freq: 1.7, speed: 0.08, color: 'rgba(99, 102, 241, 0.62)', glow: '#6366f1', yOff: -3 }
        ]
      : [
          { amp: 1.0, freq: 2.2, speed: 0.13, color: 'rgba(236, 72, 153, 0.92)', glow: '#ec4899', yOff: 0 },
          { amp: 0.72, freq: 3.0, speed: -0.09, color: 'rgba(99, 102, 241, 0.78)', glow: '#6366f1', yOff: 3 },
          { amp: 0.5, freq: 1.6, speed: 0.07, color: 'rgba(168, 85, 247, 0.62)', glow: '#a855f7', yOff: -3 }
        ];

    layers.forEach(function (ly, idx) {
      ctx.save();
      ctx.beginPath();
      var maxAmp = (h * 0.36) * level * ly.amp;
      for (var x = 0; x <= w; x += 2) {
        var norm = x / w;
        var env = Math.sin(norm * Math.PI);
        var y = (h / 2) + ly.yOff +
          Math.sin(norm * Math.PI * ly.freq + wavePhase * (1 + idx * 0.25) * (ly.speed > 0 ? 1 : -1)) * maxAmp * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = ly.color;
      ctx.lineWidth = 2.4 - idx * 0.4;
      ctx.shadowColor = ly.glow;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.restore();
    });
  }

  function startWaveLoop() {
    if (waveRaf) return;
    function frame() {
      var active = !state.paused && (state.listening || state.speaking);
      if (!active) {
        waveRaf = null;
        return;
      }
      wavePhase += 0.14;
      var level = 0.2;
      if (state.listening && analyser && freqData) {
        analyser.getByteFrequencyData(freqData);
        var sum = 0;
        for (var i = 0; i < freqData.length; i++) sum += freqData[i];
        var avg = sum / (freqData.length * 255);
        level = Math.min(1.15, Math.max(0.14, avg * 3.6));
      } else if (state.speaking) {
        speakEnergy = Math.max(0.32, speakEnergy * 0.92);
        level = speakEnergy * (0.68 + 0.32 * Math.sin(wavePhase * 1.9));
      }
      draw3DWaveCanvas(document.getElementById('tm-maya-3dcanvas'), level, state.listening);
      draw3DWaveCanvas(document.getElementById('tm-maya-hdr-canvas'), level, state.listening);
      if (maya25D) maya25D.setSpeak(state.speaking ? level : 0, state.listening);
      waveRaf = requestAnimationFrame(frame);
    }
    waveRaf = requestAnimationFrame(frame);
  }

  function stopWaveLoopIfIdle() {
    if (state.paused || (!state.listening && !state.speaking)) {
      if (waveRaf) {
        cancelAnimationFrame(waveRaf);
        waveRaf = null;
      }
      [document.getElementById('tm-maya-3dcanvas'), document.getElementById('tm-maya-hdr-canvas')].forEach(function (c) {
        if (c) {
          var ctx = c.getContext('2d');
          if (ctx) ctx.clearRect(0, 0, c.width, c.height);
        }
      });
      if (maya25D) maya25D.setSpeak(0, false);
    }
  }

  function initMaya25DStage(canvas) {
    if (!canvas) return null;
    var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false }) || canvas.getContext('experimental-webgl');
    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = '/assets/maya-avatar.webp?v=20261223';

    var curSpeak = 0;
    var isListen = false;
    var mx = 0, my = 0;
    canvas.addEventListener('mousemove', function (e) {
      var r = canvas.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    canvas.addEventListener('mouseleave', function () { mx = 0; my = 0; });

    if (!gl) {
      var ctx2 = canvas.getContext('2d');
      img.onload = function () {
        if (ctx2) ctx2.drawImage(img, 0, 0, img.width, img.height * 0.68, 0, 0, canvas.width, canvas.height);
      };
      return { setSpeak: function () {} };
    }

    var vsSrc = 'attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = vec2((aPos.x+1.0)*0.5, 1.0-(aPos.y+1.0)*0.5); gl_Position = vec4(aPos, 0.0, 1.0); }';
    var fsSrc =
      'precision mediump float;' +
      'uniform sampler2D uTex;' +
      'uniform float uTime;' +
      'uniform vec2 uLook;' +
      'uniform float uSpeak;' +
      'uniform float uListen;' +
      'uniform float uPaused;' +
      'uniform float uBlink;' +
      'varying vec2 vUv;' +
      'void main(){' +
      '  vec2 uv = vec2(vUv.x, vUv.y * 0.66 + 0.02);' +
      '  float dCenter = length((uv - vec2(0.49, 0.30)) * vec2(1.1, 0.85));' +
      '  float depth = smoothstep(0.65, 0.05, dCenter);' +
      '  float breath = (1.0 - uPaused) * sin(uTime * 1.55) * 0.0045 * smoothstep(0.25, 0.62, uv.y);' +
      '  float idleYaw = (1.0 - uPaused) * sin(uTime * 0.85) * 0.012;' +
      '  float listenTilt = uListen * 0.016;' +
      '  float speakNod = uSpeak * sin(uTime * 6.5) * 0.007;' +
      '  vec2 shift = (uLook * 0.014 + vec2(idleYaw + listenTilt, breath + speakNod)) * depth;' +
      '  uv += shift;' +
      '  vec2 mDist = (uv - vec2(0.49, 0.295)) * vec2(12.0, 28.0);' +
      '  float mMask = exp(-dot(mDist, mDist));' +
      '  float jaw = uSpeak * (0.5 + 0.5 * sin(uTime * 15.0)) * 0.011;' +
      '  if (uv.y > 0.292) uv.y -= jaw * mMask;' +
      '  vec2 e1 = (uv - vec2(0.43, 0.222)) * vec2(22.0, 44.0);' +
      '  vec2 e2 = (uv - vec2(0.55, 0.222)) * vec2(22.0, 44.0);' +
      '  float eMask = max(exp(-dot(e1, e1)), exp(-dot(e2, e2)));' +
      '  uv.y -= uBlink * 0.009 * eMask * sign(uv.y - 0.222);' +
      '  vec4 col = texture2D(uTex, clamp(uv, 0.005, 0.995));' +
      '  if (uPaused > 0.5) col.rgb *= 0.72;' +
      '  gl_FragColor = col;' +
      '}';

    function compile(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }
    var prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    var ready = false;
    img.onload = function () {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      ready = true;
    };

    var uTime = gl.getUniformLocation(prog, 'uTime');
    var uLook = gl.getUniformLocation(prog, 'uLook');
    var uSpeak = gl.getUniformLocation(prog, 'uSpeak');
    var uListen = gl.getUniformLocation(prog, 'uListen');
    var uPaused = gl.getUniformLocation(prog, 'uPaused');
    var uBlink = gl.getUniformLocation(prog, 'uBlink');

    var t0 = performance.now();
    function renderStage(now) {
      if (ready && state.chatOpen) {
        var t = (now - t0) * 0.001;
        var blinkCycle = t % 4.2;
        var blink = (blinkCycle > 4.02) ? Math.sin(((blinkCycle - 4.02) / 0.18) * Math.PI) : 0.0;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform1f(uTime, t);
        gl.uniform2f(uLook, mx, my);
        gl.uniform1f(uSpeak, state.paused ? 0.0 : curSpeak);
        gl.uniform1f(uListen, (isListen && !state.paused) ? 1.0 : 0.0);
        gl.uniform1f(uPaused, state.paused ? 1.0 : 0.0);
        gl.uniform1f(uBlink, state.paused ? 0.0 : blink);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      requestAnimationFrame(renderStage);
    }
    requestAnimationFrame(renderStage);

    return {
      setSpeak: function (lvl, listening) {
        curSpeak = lvl || 0;
        isListen = Boolean(listening);
      }
    };
  }

  function stopListening() {
    state.listening = false;
    stopRealMicAnalyser();
    if (recognition) {
      try { recognition.abort(); } catch (_) {}
    }
    updateUI();
    stopWaveLoopIfIdle();
  }

  function toggleListening() {
    if (state.paused) return;
    if (state.listening) {
      stopListening();
      return;
    }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      state.chatOpen = true;
      updateUI();
      setStatus('Voice not supported here — type in chat');
      return;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    recognition = new SR();
    recognition.lang = detectUserLang();
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = function () {
      state.listening = true;
      state.chatOpen = true;
      setStatus('Sun rahi hoon... boliye');
      startRealMicAnalyser();
      updateUI();
      startWaveLoop();
    };
    recognition.onresult = function (ev) {
      if (state.paused) return;
      var transcript = '';
      var isFinal = false;
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        transcript += ev.results[i][0].transcript;
        if (ev.results[i].isFinal) isFinal = true;
      }
      var inp = document.getElementById('tm-maya-input');
      if (inp) inp.value = transcript;
      if (isFinal && transcript.trim()) {
        stopListening();
        if (inp) inp.value = '';
        handleUserPrompt(transcript.trim());
      }
    };
    recognition.onerror = recognition.onend = function () {
      stopListening();
    };
    try { recognition.start(); } catch (_) {}
  }

  function togglePause() {
    state.paused = !state.paused;
    if (state.paused) {
      stopListening();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      state.speaking = false;
      speakEnergy = 0;
      setStatus('Paused — Maya kuch nahi sunegi');
    } else {
      setStatus('Ready');
    }
    saveSession();
    updateUI();
    stopWaveLoopIfIdle();
  }

  function toggleMute() {
    state.muted = !state.muted;
    if (state.muted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      state.speaking = false;
    }
    saveSession();
    updateUI();
  }

  function openKeyPanel(show) {
    var box = document.getElementById('tm-maya-keybox');
    if (box) box.style.display = show ? 'flex' : 'none';
  }

  function setStatus(txt) {
    var el = document.getElementById('tm-maya-status');
    if (el) el.textContent = txt;
  }

  function renderMessages() {
    var list = document.getElementById('tm-maya-msgs');
    if (!list) return;
    if (!state.history.length) {
      list.innerHTML =
        '<div class="tm-maya-msg maya">' +
          'Namaste! Main <strong>Maya</strong> hoon. Boliye ya likhiye — main koi bhi tool khol sakti hoon, details fill kar sakti hoon, aur results padh kar suna sakti hoon!' +
        '</div>';
      return;
    }
    list.innerHTML = state.history.map(function (m) {
      var cls = m.role === 'user' ? 'user' : 'maya';
      var notesHtml = (m.notes && m.notes.length)
        ? '<div class="tm-maya-notes">' + m.notes.map(function (n) { return '<span>⚡ ' + n.replace(/</g, '&lt;') + '</span>'; }).join('') + '</div>'
        : '';
      return '<div class="tm-maya-msg ' + cls + '">' + m.text.replace(/</g, '&lt;').replace(/\n/g, '<br>') + notesHtml + '</div>';
    }).join('');
    list.scrollTop = list.scrollHeight;
  }

  function updateUI() {
    var orb = document.getElementById('tm-maya-orb');
    var drawer = document.getElementById('tm-maya-drawer');
    var pauseBtn = document.getElementById('tm-maya-pause');
    var muteBtn = document.getElementById('tm-maya-mute');
    var micBtn = document.getElementById('tm-maya-mic');
    var dockPause = document.getElementById('tm-dock-pause');
    var dockMute = document.getElementById('tm-dock-mute');

    if (orb) {
      orb.classList.toggle('is-listening', state.listening && !state.paused);
      orb.classList.toggle('is-speaking', state.speaking && !state.paused);
      orb.classList.toggle('is-paused', state.paused);
    }
    if (drawer) {
      drawer.classList.toggle('open', state.chatOpen);
      drawer.classList.toggle('is-active-wave', (state.listening || state.speaking) && !state.paused);
    }
    if (pauseBtn) pauseBtn.textContent = state.paused ? '▶️' : '⏸️';
    if (dockPause) dockPause.textContent = state.paused ? '▶️' : '⏸️';
    if (muteBtn) muteBtn.textContent = state.muted ? '🔇' : '🔊';
    if (dockMute) dockMute.textContent = state.muted ? '🔇' : '🔊';
    if (micBtn) {
      micBtn.classList.toggle('active', state.listening && !state.paused);
      micBtn.disabled = state.paused;
    }
  }

  function mountMaya() {
    if (!document.body || document.getElementById('tm-float-dock')) return;
    loadSession();

    var dock = document.createElement('div');
    dock.id = 'tm-float-dock';
    dock.className = 'tm-float-dock';

    dock.innerHTML =
      '<div class="tm-maya-wrap">' +
        '<button id="tm-maya-orb" type="button" class="tm-maya-orb" aria-label="Talk to Maya AI">' +
          '<span class="tm-maya-ring r1"></span>' +
          '<span class="tm-maya-ring r2"></span>' +
          '<span class="tm-maya-ring r3"></span>' +
          '<img src="/assets/og/logo-64.webp?v=20261223" alt="Maya AI" class="tm-maya-avatar" />' +
        '</button>' +
        '<div class="tm-maya-wave-pill">' +
          '<span class="tm-maya-name">Maya</span>' +
          '<canvas id="tm-maya-3dcanvas" class="tm-maya-3dcanvas" width="90" height="24" aria-hidden="true"></canvas>' +
        '</div>' +
        '<div class="tm-maya-mini-ctrls">' +
          '<button id="tm-dock-chat" type="button" title="Open Maya Chat">💬</button>' +
          '<button id="tm-dock-pause" type="button" title="Pause / Resume Maya">⏸️</button>' +
          '<button id="tm-dock-mute" type="button" title="Mute / Unmute Voice">🔊</button>' +
        '</div>' +
      '</div>';

    var existingShare = document.getElementById('tm-float-share');
    if (existingShare) {
      dock.appendChild(existingShare);
    }
    document.body.appendChild(dock);

    var cfg = loadCfg();
    var drawer = document.createElement('aside');
    drawer.id = 'tm-maya-drawer';
    drawer.className = 'tm-maya-drawer';
    drawer.innerHTML =
      '<div class="tm-maya-hdr">' +
        '<div style="display:flex;align-items:center;gap:10px;">' +
          '<img src="/assets/og/logo-64.webp?v=20261223" alt="Maya" class="tm-maya-hdr-img" />' +
          '<div>' +
            '<div style="font-weight:800;font-size:0.95rem;display:flex;align-items:center;gap:6px;">Maya Jarvis <canvas id="tm-maya-hdr-canvas" class="tm-maya-hdr-canvas" width="90" height="22" aria-hidden="true"></canvas></div>' +
            '<div id="tm-maya-status" style="font-size:0.74rem;opacity:0.78;">Ready — Boliye ya likhiye</div>' +
          '</div>' +
        '</div>' +
        '<div class="tm-maya-hdr-btns">' +
          '<button id="tm-maya-pause" type="button" title="Pause / Resume">⏸️</button>' +
          '<button id="tm-maya-mute" type="button" title="Mute / Unmute">🔊</button>' +
          '<button id="tm-maya-keybtn" type="button" title="API Key Settings">🔑</button>' +
          '<button id="tm-maya-close" type="button" title="Close Chat">✕</button>' +
        '</div>' +
      '</div>' +
      '<div id="tm-maya-keybox" class="tm-maya-keybox" style="display:' + (cfg.apiKey ? 'none' : 'flex') + ';">' +
        '<select id="tm-maya-provider">' +
          '<option value="gemini"' + (cfg.provider === 'gemini' ? ' selected' : '') + '>Google Gemini</option>' +
          '<option value="openai"' + (cfg.provider === 'openai' ? ' selected' : '') + '>OpenAI</option>' +
          '<option value="groq"' + (cfg.provider === 'groq' ? ' selected' : '') + '>Groq</option>' +
          '<option value="openrouter"' + (cfg.provider === 'openrouter' ? ' selected' : '') + '>OpenRouter</option>' +
        '</select>' +
        '<input id="tm-maya-apikey" type="password" value="' + (cfg.apiKey || '').replace(/"/g, '&quot;') + '" placeholder="Paste your API key..." />' +
        '<button id="tm-maya-savekey" type="button">Save</button>' +
      '</div>' +
      '<div class="tm-maya-stage-wrap">' +
        '<canvas id="tm-maya-stage" class="tm-maya-stage" width="360" height="210"></canvas>' +
        '<span class="tm-maya-stage-badge" id="tm-maya-stage-badge">Live 2.5D</span>' +
      '</div>' +
      '<div id="tm-maya-msgs" class="tm-maya-msgs"></div>' +
      '<form id="tm-maya-form" class="tm-maya-form">' +
        '<button id="tm-maya-mic" type="button" class="tm-maya-mic" title="Speak to Maya">🎙️</button>' +
        '<input id="tm-maya-input" type="text" placeholder="Maya se baat karein... (e.g. EMI calculator kholo)" autocomplete="off" />' +
        '<button type="submit" class="tm-maya-send" title="Send">➤</button>' +
      '</form>';

    document.body.appendChild(drawer);

    document.getElementById('tm-maya-orb').onclick = function () {
      if (state.paused) {
        togglePause();
      } else {
        toggleListening();
      }
    };
    document.getElementById('tm-dock-chat').onclick = function () {
      state.chatOpen = !state.chatOpen;
      saveSession();
      updateUI();
    };
    document.getElementById('tm-dock-pause').onclick = togglePause;
    document.getElementById('tm-dock-mute').onclick = toggleMute;
    document.getElementById('tm-maya-pause').onclick = togglePause;
    document.getElementById('tm-maya-mute').onclick = toggleMute;
    document.getElementById('tm-maya-mic').onclick = toggleListening;
    document.getElementById('tm-maya-close').onclick = function () {
      state.chatOpen = false;
      saveSession();
      updateUI();
    };
    document.getElementById('tm-maya-keybtn').onclick = function () {
      var box = document.getElementById('tm-maya-keybox');
      openKeyPanel(box.style.display === 'none');
    };
    document.getElementById('tm-maya-savekey').onclick = function () {
      var p = document.getElementById('tm-maya-provider').value;
      var k = document.getElementById('tm-maya-apikey').value;
      saveCfg(p, k);
      openKeyPanel(false);
      setStatus('API Key saved!');
    };
    document.getElementById('tm-maya-form').onsubmit = function (e) {
      e.preventDefault();
      var inp = document.getElementById('tm-maya-input');
      var val = inp.value.trim();
      if (!val) return;
      if (state.paused) {
        setStatus('Maya paused hai — pehle ▶️ dabao');
        return;
      }
      inp.value = '';
      handleUserPrompt(val);
    };

    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    maya25D = initMaya25DStage(document.getElementById('tm-maya-stage'));
    renderMessages();
    updateUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountMaya);
  } else {
    mountMaya();
  }
})();
