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
      if (typeof s.expanded === 'boolean') state.expanded = s.expanded;
    } catch (_) { }
  }

  function saveSession() {
    try {
      sessionStorage.setItem(STATE_KEY, JSON.stringify({
        history: state.history.slice(-16),
        muted: state.muted,
        paused: state.paused,
        chatOpen: state.chatOpen,
        expanded: Boolean(state.expanded)
      }));
    } catch (_) { }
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
        try { localStorage.setItem('tm_theme', dark ? 'dark' : 'light'); } catch (_) { }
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
    var maleRe = /\b(david|mark|daniel|alex|fred|george|james|ryan|guy|eric|christopher|andrew|brian|steffan|roger|hemant|madhur|ravi|prabhat|male|man)\b/i;
    var femalePool = voices.filter(function (vo) { return !maleRe.test(vo.name); });
    if (!femalePool.length) femalePool = voices;

    var langVoices = femalePool.filter(function (vo) {
      var l = (vo.lang || '').toLowerCase();
      return l === targetLang || l.startsWith(baseLang + '-') || l === baseLang;
    });
    var pool = langVoices.length ? langVoices : femalePool;

    var priority = [
      'swara', 'neerja', 'aria', 'jenny', 'emma', 'ava', 'sonia', 'libby',
      'google हिन्दी', 'google uk english female', 'google us english',
      'natural', 'online', 'neural', 'google',
      'samantha', 'lekha', 'dhwani', 'helena', 'sabina', 'amelie', 'kyoko', 'karen', 'victoria', 'zira'
    ];
    for (var i = 0; i < priority.length; i++) {
      var p = priority[i];
      var hit = pool.find(function (vo) { return vo.name.toLowerCase().includes(p); });
      if (hit) return hit;
    }
    return pool[0];
  }

  function cleanForSpeech(text) {
    return String(text || '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/[*_`#>~|]/g, '')
      .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function speakText(text) {
    if (state.paused || state.muted || !('speechSynthesis' in window)) return;
    var clean = cleanForSpeech(text);
    if (!clean) return;
    window.speechSynthesis.cancel();

    var chunks = clean.match(/[^.!?।]+[.!?।]*/g) || [clean];
    chunks = chunks.map(function (c) { return c.trim(); }).filter(Boolean);
    if (!chunks.length) chunks = [clean];

    var voice = pickFemaleVoice(clean);
    var idx = 0;

    function speakNext() {
      if (state.paused || state.muted || idx >= chunks.length) {
        state.speaking = false;
        speakEnergy = 0;
        activeUtterance = null;
        updateUI();
        stopWaveLoopIfIdle();
        return;
      }
      var part = chunks[idx++];
      var utt = new SpeechSynthesisUtterance(part);
      if (voice) utt.voice = voice;
      utt.pitch = 1.07;
      utt.rate = 0.96;
      utt.volume = 1.0;
      utt.onstart = function () {
        state.speaking = true;
        speakEnergy = 0.78;
        updateUI();
        startWaveLoop();
      };
      utt.onboundary = function () {
        speakEnergy = 0.96;
      };
      utt.onend = function () {
        if (idx < chunks.length && !state.paused && !state.muted) {
          setTimeout(speakNext, 90);
        } else {
          state.speaking = false;
          speakEnergy = 0;
          activeUtterance = null;
          updateUI();
          stopWaveLoopIfIdle();
        }
      };
      utt.onerror = function () {
        state.speaking = false;
        speakEnergy = 0;
        activeUtterance = null;
        updateUI();
        stopWaveLoopIfIdle();
      };
      activeUtterance = utt;
      window.speechSynthesis.speak(utt);
    }
    speakNext();
  }

  async function callLLM(userText) {
    var cfg = loadCfg();
    if (!cfg.apiKey) {
      return {
        reply: 'Abhi API key add nahi hai! Free Gemini API key laane ke liye:\n1. https://aistudio.google.com/apikey kholo\n2. "Create API key" par click karke key copy karo\n3. Seedha isi chat me paste kar do — main khud set aur connect kar dungi!',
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
          } catch (_) { }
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
        } catch (_) { }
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

  async function verifyApiKey(provider, apiKey) {
    if (window.ToolsMayaAI && typeof window.ToolsMayaAI.generate === 'function') {
      await window.ToolsMayaAI.generate('Reply with OK', 'Reply with just OK.');
      return true;
    }
    if (provider === 'gemini') {
      var res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(apiKey));
      if (!res.ok) throw new Error('Invalid Gemini key');
      return true;
    }
    var ep = provider === 'groq'
      ? 'https://api.groq.com/openai/v1/models'
      : (provider === 'openrouter' ? 'https://openrouter.ai/api/v1/models' : 'https://api.openai.com/v1/models');
    var r2 = await fetch(ep, { headers: { 'Authorization': 'Bearer ' + apiKey } });
    if (!r2.ok) throw new Error('Invalid API key');
    return true;
  }

  function syncDrawerStatus(type, txt) {
    var el = document.getElementById('tm-maya-status');
    if (!el) return;
    el.textContent = txt;
    el.style.color = type === 'ok' ? '#10b981' : (type === 'err' ? '#ef4444' : (type === 'busy' ? '#f59e0b' : ''));
    el.style.fontWeight = (type === 'ok' || type === 'err') ? '700' : '';
  }

  function detectPastedApiKey(text) {
    var t = String(text || '').trim();
    if (/^AIza[0-9A-Za-z_-]{25,}$/.test(t)) return { provider: 'gemini', apiKey: t };
    if (/^gsk_[0-9A-Za-z_-]{20,}$/.test(t)) return { provider: 'groq', apiKey: t };
    if (/^sk-or-[0-9A-Za-z_-]{20,}$/.test(t)) return { provider: 'openrouter', apiKey: t };
    if (/^hf_[0-9A-Za-z_-]{20,}$/.test(t)) return { provider: 'huggingface', apiKey: t };
    if (/^sk-[0-9A-Za-z_-]{20,}$/.test(t)) return { provider: 'openai', apiKey: t };
    return null;
  }

  async function handleUserPrompt(text) {
    var clean = String(text || '').trim();
    if (!clean || state.paused) return;

    var pastedKey = detectPastedApiKey(clean);
    if (pastedKey) {
      addMessage('user', pastedKey.apiKey.slice(0, 8) + '••••••••••••' + pastedKey.apiKey.slice(-4));
      syncDrawerStatus('busy', '⏳ Testing API Key...');
      saveCfg(pastedKey.provider, pastedKey.apiKey);
      var keyInp = document.getElementById('tm-maya-apikey');
      var provSel = document.getElementById('tm-maya-provider');
      if (keyInp) keyInp.value = pastedKey.apiKey;
      if (provSel && provSel.querySelector('option[value="' + pastedKey.provider + '"]')) provSel.value = pastedKey.provider;
      try {
        await verifyApiKey(pastedKey.provider, pastedKey.apiKey);
        openKeyPanel(false);
        var hdrBtn = document.getElementById('free-ai-tools-btn');
        if (hdrBtn) {
          hdrBtn.textContent = '🟢 ' + pastedKey.provider.toUpperCase() + ' Connected';
          hdrBtn.style.background = 'rgba(16, 185, 129, 0.14)';
          hdrBtn.style.borderColor = 'rgba(16, 185, 129, 0.48)';
          hdrBtn.style.color = '#059669';
        }
        var okMsg = '🟢 Connected! API Key sahi hai — ab boliye main aapke liye kya karoon?';
        addMessage('maya', okMsg, ['🟢 Connected: ' + pastedKey.provider]);
        syncDrawerStatus('ok', '🟢 Connected (' + pastedKey.provider + ')');
        speakText(okMsg);
      } catch (_) {
        localStorage.removeItem(CFG_KEY);
        if (window.ToolsMayaAI && typeof window.ToolsMayaAI.clearConfig === 'function') window.ToolsMayaAI.clearConfig();
        var failMsg = '❌ Ye API key galat ya invalid hai. Please sahi key check karke dubara paste karein.';
        addMessage('maya', failMsg);
        syncDrawerStatus('err', '❌ Invalid API Key');
        speakText(failMsg);
      }
      return;
    }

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
      var msg = '❌ API key galat hai ya connect nahi ho paayi. Upar 🔑 se sahi key paste karein.';
      addMessage('maya', msg);
      syncDrawerStatus('err', '❌ Invalid / Disconnected Key');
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
      try { audioCtx.close(); } catch (_) { }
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

  var idleWaveRaf = null;
  function startIdleWaveLoop() {
    if (idleWaveRaf || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    function idleFrame() {
      if (state.paused) {
        idleWaveRaf = null;
        return;
      }
      if (state.listening || state.speaking) {
        idleWaveRaf = requestAnimationFrame(idleFrame);
        return;
      }
      wavePhase += 0.055;
      var c1 = document.getElementById('tm-maya-3dcanvas');
      var c2 = document.getElementById('tm-maya-hdr-canvas');
      draw3DWaveCanvas(c1, 0.34, true);
      if (c2) draw3DWaveCanvas(c2, 0.32, true);
      idleWaveRaf = requestAnimationFrame(idleFrame);
    }
    idleWaveRaf = requestAnimationFrame(idleFrame);
  }

  function startWaveLoop() {
    if (waveRaf) return;
    function frame() {
      var active = !state.paused && (state.listening || state.speaking);
      if (!active) {
        waveRaf = null;
        if (!state.paused) startIdleWaveLoop();
        return;
      }
      wavePhase += 0.14;
      var level = 0.25;
      if (state.listening && analyser && freqData) {
        analyser.getByteFrequencyData(freqData);
        var sum = 0;
        for (var i = 0; i < freqData.length; i++) sum += freqData[i];
        var avg = sum / (freqData.length * 255);
        level = Math.min(1.15, Math.max(0.22, avg * 3.6));
      } else if (state.speaking) {
        speakEnergy = Math.max(0.35, speakEnergy * 0.92);
        level = speakEnergy * (0.68 + 0.32 * Math.sin(wavePhase * 1.9));
      }
      var orbEl = document.getElementById('tm-maya-orb');
      if (orbEl) orbEl.style.setProperty('--maya-amp', Math.min(1, level).toFixed(3));
      draw3DWaveCanvas(document.getElementById('tm-maya-3dcanvas'), level, state.listening);
      draw3DWaveCanvas(document.getElementById('tm-maya-hdr-canvas'), level, state.listening);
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
      var orbEl2 = document.getElementById('tm-maya-orb');
      if (orbEl2) orbEl2.style.removeProperty('--maya-amp');
      if (state.paused) {
        if (idleWaveRaf) { cancelAnimationFrame(idleWaveRaf); idleWaveRaf = null; }
        [document.getElementById('tm-maya-3dcanvas'), document.getElementById('tm-maya-hdr-canvas')].forEach(function (c) {
          if (c) { var ctx = c.getContext('2d'); if (ctx) ctx.clearRect(0, 0, c.width, c.height); }
        });
      } else {
        startIdleWaveLoop();
      }
    }
  }

  function stopListening() {
    state.listening = false;
    stopRealMicAnalyser();
    if (recognition) {
      try { recognition.abort(); } catch (_) { }
    }
    updateUI();
    stopWaveLoopIfIdle();
  }

  var ICON_CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';
  var ICON_MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>';
  var ICON_MIC_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="2" y1="2" x2="22" y2="22"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/><line x1="12" y1="19" x2="12" y2="22"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5.5v13a1 1 0 0 0 1.52.85l10.2-6.5a1 1 0 0 0 0-1.7L8.52 4.65A1 1 0 0 0 7 5.5z"/></svg>';

  var hwState = { noMic: !(window.SpeechRecognition || window.webkitSpeechRecognition), noSpeaker: !('speechSynthesis' in window) };
  function syncHardwareBadge() {
    var badge = document.getElementById('tm-hw-badge');
    var dockMic = document.getElementById('tm-dock-mic');
    var micBtn = document.getElementById('tm-maya-mic');
    var notes = [];
    if (hwState.noMic) notes.push('No Mic');
    if (hwState.noSpeaker) notes.push('No Speaker');
    if (badge) {
      badge.hidden = notes.length === 0;
      badge.textContent = notes.join(' · ');
      badge.title = (hwState.noMic ? 'No microphone detected on this device — use Chat to type. ' : '') + (hwState.noSpeaker ? 'No speaker detected — replies will appear as text.' : '');
    }
    if (dockMic) {
      dockMic.innerHTML = hwState.noMic ? ICON_MIC_OFF : ICON_MIC;
      dockMic.classList.toggle('is-unavailable', hwState.noMic);
      dockMic.title = hwState.noMic ? 'No microphone detected — use Chat' : 'Voice Mic';
      dockMic.setAttribute('aria-label', dockMic.title);
    }
    if (micBtn) {
      micBtn.classList.toggle('is-unavailable', hwState.noMic);
      micBtn.title = hwState.noMic ? 'No microphone detected — type in chat' : 'Speak to Maya';
    }
  }
  async function detectAudioHardware() {
    var hasSR = Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
    var noMic = !hasSR;
    var noSpeaker = !('speechSynthesis' in window);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
        var devs = await navigator.mediaDevices.enumerateDevices();
        if (Array.isArray(devs) && devs.length) {
          var mics = devs.filter(function (d) { return d.kind === 'audioinput'; });
          var spks = devs.filter(function (d) { return d.kind === 'audiooutput'; });
          if (mics.length === 0) noMic = true;
          if (spks.length === 0) noSpeaker = true;
        } else if (Array.isArray(devs) && devs.length === 0) {
          noMic = true;
          noSpeaker = true;
        }
      }
    } catch (_) { }
    hwState.noMic = noMic;
    hwState.noSpeaker = noSpeaker;
    syncHardwareBadge();
  }

  function toggleListening() {
    if (state.paused) return;
    if (state.listening) {
      stopListening();
      return;
    }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR || hwState.noMic) {
      state.chatOpen = true;
      updateUI();
      setStatus(hwState.noMic ? '🎙️ No microphone detected — type in chat below' : 'Voice not supported here — type in chat');
      setTimeout(function () { document.getElementById('tm-maya-input')?.focus(); }, 60);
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
      setStatus('Listening... speak now');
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
    recognition.onerror = function (ev) {
      var err = ev && ev.error;
      if (err === 'audio-capture' || err === 'not-allowed' || err === 'service-not-allowed') {
        hwState.noMic = true;
        syncHardwareBadge();
        state.chatOpen = true;
        setStatus('🎙️ Microphone unavailable — type in chat');
      }
      stopListening();
    };
    recognition.onend = function () {
      stopListening();
    };
    try { recognition.start(); } catch (_) { hwState.noMic = true; syncHardwareBadge(); }
  }

  function togglePause() {
    state.paused = !state.paused;
    if (state.paused) {
      stopListening();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      state.speaking = false;
      speakEnergy = 0;
      setStatus('Paused — Maya is muted');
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
      var cfgNow = loadCfg();
      list.innerHTML =
        '<div class="tm-maya-msg maya">' +
        'Namaste! Main <strong>Maya</strong> hoon. Boliye ya likhiye — main koi bhi tool khol sakti hoon, details fill kar sakti hoon, aur results padh kar suna sakti hoon!' +
        (!cfgNow.apiKey
          ? '<br><br>🔑 <strong>API Key nahi hai?</strong><br>1. <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:#4f46e5;font-weight:700;">Yahan se Free Gemini Key banao ↗</a><br>2. Key copy karke <strong>seedha isi chat me paste</strong> kar do — main khud connect kar dungi!'
          : '') +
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
    var dockEl = document.getElementById('tm-float-dock');
    var orb = document.getElementById('tm-maya-orb');
    var drawer = document.getElementById('tm-maya-drawer');
    var pauseBtn = document.getElementById('tm-maya-pause');
    var muteBtn = document.getElementById('tm-maya-mute');
    var micBtn = document.getElementById('tm-maya-mic');
    var dockPause = document.getElementById('tm-dock-pause');
    var dockMic = document.getElementById('tm-dock-mic');

    if (dockEl) {
      dockEl.classList.toggle('is-expanded', Boolean(state.expanded));
      var expandBody = dockEl.querySelector('.tm-maya-expand-body');
      if (expandBody) {
        expandBody.setAttribute('aria-hidden', String(!state.expanded));
        if ('inert' in expandBody) expandBody.inert = !state.expanded;
      }
    }
    if (dockEl) {
      dockEl.classList.toggle('is-expanded', Boolean(state.expanded));
    }
    if (orb) {
      orb.setAttribute('aria-expanded', String(Boolean(state.expanded)));
      orb.title = state.expanded ? 'Pause / Stop Maya' : 'Start Maya';
      orb.setAttribute('aria-label', orb.title);
      orb.classList.toggle('is-listening', state.listening && !state.paused);
      orb.classList.toggle('is-speaking', state.speaking && !state.paused);
      orb.classList.toggle('is-paused', state.paused);
    }
    if (drawer) {
      drawer.classList.toggle('open', state.chatOpen);
      drawer.classList.toggle('is-active-wave', (state.listening || state.speaking) && !state.paused);
    }
    if (pauseBtn) pauseBtn.textContent = state.paused ? '▶️' : '⏸️';
    if (dockPause) {
      dockPause.innerHTML = state.paused ? ICON_PLAY : ICON_PAUSE;
      dockPause.classList.toggle('is-paused', state.paused);
      dockPause.title = state.paused ? 'Resume Maya' : 'Pause / Stop Maya';
      dockPause.setAttribute('aria-label', dockPause.title);
    }
    if (muteBtn) muteBtn.textContent = state.muted ? '🔇' : '🔊';
    if (dockMic) {
      dockMic.classList.toggle('active', state.listening && !state.paused);
      dockMic.disabled = state.paused;
    }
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
      '<button id="tm-maya-orb" type="button" class="tm-maya-orb" aria-label="Maya Smart Assistant">' +
      '<span class="tm-maya-spark-ring" aria-hidden="true"></span>' +
      '<span class="tm-maya-ai-core" aria-hidden="true">' +
      '<svg class="tm-maya-spark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"/>' +
      '</svg>' +
      '</span>' +
      '</button>' +
      '<div class="tm-maya-expand-body">' +
      '<div class="tm-maya-expand-inner">' +
      '<span class="tm-maya-name">Maya</span>' +
      '<span id="tm-hw-badge" class="tm-hw-badge" hidden></span>' +
      '<div class="tm-maya-mini-ctrls">' +
      '<button id="tm-dock-chat" type="button" class="tm-btn-chat" title="Chat with Maya" aria-label="Chat with Maya">' + ICON_CHAT + '</button>' +
      '<button id="tm-dock-mic" type="button" class="tm-btn-mic" title="Voice Mic" aria-label="Voice Mic">' + ICON_MIC + '</button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>';

    var topbar = document.querySelector('body > header.topbar');
    if (topbar && topbar.parentNode) {
      topbar.insertAdjacentElement('afterend', dock);
      var syncTop = function () {
        var gap = window.innerWidth <= 660 ? 12 : 18;
        document.documentElement.style.setProperty('--tm-maya-top', Math.round(topbar.getBoundingClientRect().height + gap) + 'px');
      };
      syncTop();
      window.addEventListener('resize', syncTop, { passive: true });
      if (window.ResizeObserver) new ResizeObserver(syncTop).observe(topbar);
    } else {
      document.body.appendChild(dock);
    }

    var cfg = loadCfg();
    var drawer = document.createElement('aside');
    drawer.id = 'tm-maya-drawer';
    drawer.className = 'tm-maya-drawer';
    drawer.innerHTML =
      '<div class="tm-maya-hdr">' +
      '<div style="display:flex;align-items:center;gap:10px;">' +
      '<span class="tm-maya-hdr-ai" aria-hidden="true"><span class="tm-ai-bars"><i></i><i></i><i></i><i></i></span></span>' +
      '<div>' +
      '<div style="font-weight:800;font-size:0.95rem;display:flex;align-items:center;gap:6px;">Maya</div>' +
      '<div id="tm-maya-status" style="font-size:0.74rem;opacity:0.9;">' + (cfg.apiKey ? ('🟢 Connected (' + cfg.provider + ')') : '⚪ API Key Not Set — Tap 🔑') + '</div>' +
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
      '<div id="tm-maya-msgs" class="tm-maya-msgs"></div>' +
      '<form id="tm-maya-form" class="tm-maya-form">' +
      '<button id="tm-maya-mic" type="button" class="tm-maya-mic" title="Speak to Maya">🎙️</button>' +
      '<input id="tm-maya-input" type="text" placeholder="Maya se baat karein... (e.g. EMI calculator kholo)" autocomplete="off" />' +
      '<button type="submit" class="tm-maya-send" title="Send">➤</button>' +
      '</form>';

    document.body.appendChild(drawer);

    var burstPlayed = false;
    function launchMayaSparkleBurst() {
      if (burstPlayed || !document.body) return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      burstPlayed = true;
      var orbEl = document.getElementById('tm-maya-orb');
      var rect = orbEl ? orbEl.getBoundingClientRect() : null;
      var ox = rect ? Math.round(rect.left + rect.width / 2) : Math.round(window.innerWidth / 2);
      var oy = rect ? Math.round(rect.top + rect.height / 2) : 92;
      var wrap = document.createElement('div');
      wrap.id = 'tm-maya-burst';
      wrap.className = 'tm-maya-burst';
      wrap.setAttribute('aria-hidden', 'true');
      var colors = ['#38bdf8', '#818cf8', '#ec4899', '#f59e0b', '#34d399', '#a855f7', '#fb7185', '#22d3ee'];
      var maxR = Math.hypot(Math.max(ox, window.innerWidth - ox), Math.max(oy, window.innerHeight - oy));
      var frag = document.createDocumentFragment();
      for (var i = 0; i < 30; i++) {
        var sp = document.createElement('span');
        var angle = (Math.PI * 2 * i) / 30 + (Math.random() - 0.5) * 0.22;
        var dist = maxR * (0.28 + Math.random() * 0.72);
        var dx = Math.round(Math.cos(angle) * dist);
        var dy = Math.round(Math.sin(angle) * dist);
        var sz = Math.round(6 + Math.random() * 8);
        sp.className = 'tm-maya-sparkle' + (i % 2 === 0 ? ' is-star' : '');
        sp.style.setProperty('--ox', ox + 'px');
        sp.style.setProperty('--oy', oy + 'px');
        sp.style.setProperty('--dx', dx + 'px');
        sp.style.setProperty('--dy', dy + 'px');
        sp.style.setProperty('--sz', sz + 'px');
        sp.style.setProperty('--c', colors[i % colors.length]);
        sp.style.setProperty('--dur', (1.15 + Math.random() * 0.55).toFixed(2) + 's');
        sp.style.setProperty('--del', Math.round(Math.random() * 140) + 'ms');
        sp.style.setProperty('--sc', (0.75 + Math.random() * 0.9).toFixed(2));
        sp.style.setProperty('--rot', Math.round(120 + Math.random() * 240) + 'deg');
        frag.appendChild(sp);
      }
      wrap.appendChild(frag);
      document.body.appendChild(wrap);
      setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 1850);
    }

    document.getElementById('tm-maya-orb').onclick = function () {
      state.expanded = !state.expanded;
      if (state.expanded) {
        launchMayaSparkleBurst();
        if (state.paused) togglePause();
        else { saveSession(); updateUI(); }
      } else {
        state.chatOpen = false;
        if (!state.paused) togglePause();
        else {
          stopListening();
          if ('speechSynthesis' in window) window.speechSynthesis.cancel();
          saveSession();
          updateUI();
        }
      }
    };
    document.getElementById('tm-dock-chat').onclick = function () {
      state.chatOpen = !state.chatOpen;
      saveSession();
      updateUI();
    };
    document.getElementById('tm-dock-mic').onclick = function () {
      if (state.paused) togglePause();
      toggleListening();
    };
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
    document.getElementById('tm-maya-savekey').onclick = async function () {
      var p = document.getElementById('tm-maya-provider').value;
      var k = document.getElementById('tm-maya-apikey').value.trim();
      if (!k) {
        syncDrawerStatus('err', '❌ Please paste API key first');
        return;
      }
      syncDrawerStatus('busy', '⏳ Testing API Key...');
      saveCfg(p, k);
      try {
        await verifyApiKey(p, k);
        openKeyPanel(false);
        syncDrawerStatus('ok', '🟢 Connected (' + p + ')');
        addMessage('maya', '🟢 Connected! API Key sahi hai — ab boliye main aapke liye kya karoon?', ['🟢 Connected: ' + p]);
      } catch (_) {
        syncDrawerStatus('err', '❌ Invalid API Key — Check & retry');
        addMessage('maya', '❌ Ye API key galat ya invalid hai. Please sahi key check karein.');
      }
    };
    if (cfg.apiKey) {
      syncDrawerStatus('ok', '🟢 Connected (' + cfg.provider + ')');
    }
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
      window.speechSynthesis.onvoiceschanged = function () {
        window.speechSynthesis.getVoices();
      };
    }
    renderMessages();
    updateUI();
    detectAudioHardware();
    navigator.mediaDevices?.addEventListener?.('devicechange', detectAudioHardware);
    if (!state.paused) startIdleWaveLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountMaya);
  } else {
    mountMaya();
  }
})();
