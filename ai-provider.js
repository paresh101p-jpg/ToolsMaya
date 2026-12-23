(() => {
  const PROVIDERS = {
    groq: {
      name: "Groq (Fastest Free)",
      url: "https://console.groq.com/keys",
      placeholder: "Paste Groq key (gsk_...)",
      steps: [
        "1. Click 'Get Free Key' to open Groq Console.",
        "2. Sign in free with Google/GitHub and click 'Create API Key'.",
        "3. Paste the key (gsk_...) here and click Save — unlocks all AI tools free!"
      ]
    },
    gemini: {
      name: "Google Gemini (Free)",
      url: "https://aistudio.google.com/apikey",
      placeholder: "Paste Gemini key (AIza... or AQ...)",
      steps: [
        "1. Click 'Get Free Key' to open Google AI Studio.",
        "2. Sign in with Gmail and click 'Create API Key'.",
        "3. Paste the key here and click Save — unlocks all AI tools free!"
      ]
    },
    openrouter: {
      name: "OpenRouter (Free Models)",
      url: "https://openrouter.ai/keys",
      placeholder: "Paste OpenRouter key (sk-or-...)",
      steps: [
        "1. Click 'Get Free Key' to open OpenRouter.",
        "2. Create a free account and click 'Create Key'.",
        "3. Paste the key (sk-or-...) here and click Save — unlocks all AI tools free!"
      ]
    },
    huggingface: {
      name: "Hugging Face (Free)",
      url: "https://huggingface.co/settings/tokens",
      placeholder: "Paste Hugging Face token (hf_...)",
      steps: [
        "1. Click 'Get Free Key' to open Hugging Face.",
        "2. Click 'Create new token' (Read access).",
        "3. Paste the token (hf_...) here and click Save — unlocks all AI tools free!"
      ]
    }
  };

  const STORAGE_KEY = "toolsmaya_ai_config";
  const GEMINI_MODEL_CACHE_KEY = "toolsmaya_gemini_active_model";
  const PROVIDER_FALLBACKS = {
    groq: ["llama-3.1-8b-instant", "llama-3.3-70b-versatile", "qwen/qwen3-32b", "gemma2-9b-it"],
    openrouter: [
      "meta-llama/llama-3.2-3b-instruct:free",
      "google/gemma-2-9b-it:free",
      "qwen/qwen-2.5-7b-instruct:free",
      "mistralai/mistral-7b-instruct:free"
    ],
    huggingface: [
      "Qwen/Qwen2.5-7B-Instruct",
      "meta-llama/Llama-3.2-3B-Instruct",
      "mistralai/Mistral-7B-Instruct-v0.3"
    ]
  };

  async function callOpenAICompatAuto(providerKey, chatUrl, modelsUrl, apiKey, filterFn, messages) {
    const cacheKey = `toolsmaya_${providerKey}_active_model`;
    const cached = localStorage.getItem(cacheKey);
    const fallbacks = PROVIDER_FALLBACKS[providerKey] || [];
    const tryOrder = [...new Set([cached, ...fallbacks].filter(Boolean))];
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    };

    const tryModel = async (model) => {
      const res = await fetch(chatUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({ model, messages, max_tokens: 1024 })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        localStorage.setItem(cacheKey, model);
        return data.choices?.[0]?.message?.content || "";
      }
      const msg = data?.error?.message || data?.message || `${providerKey} error (${res.status})`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    };

    let lastErr = null;
    for (const m of tryOrder) {
      try {
        return await tryModel(m);
      } catch (err) {
        lastErr = err;
        if (err.status === 401 || err.status === 403 || /invalid.*key|unauthorized/i.test(err.message)) {
          throw err;
        }
        if (
          err.status !== 404 &&
          err.status !== 400 &&
          !/model|decommission|deprecated|not found|not supported|unavailable/i.test(err.message)
        ) {
          throw err;
        }
      }
    }

    // Auto-discover active models from provider's /models endpoint
    try {
      const listRes = await fetch(modelsUrl, { headers: { Authorization: `Bearer ${apiKey}` } });
      if (listRes.ok) {
        const listData = await listRes.json().catch(() => ({}));
        const ids = (listData.data || [])
          .map((x) => x.id)
          .filter((id) => id && !tryOrder.includes(id) && (!filterFn || filterFn(id)));
        for (const id of ids.slice(0, 3)) {
          try {
            return await tryModel(id);
          } catch (err) {
            lastErr = err;
          }
        }
      }
    } catch (_) {}
    throw lastErr || new Error(`No active ${providerKey} model available.`);
  }
  const GEMINI_FALLBACK_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash",
    "gemini-3.0-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.5-flash"
  ];

  async function discoverGeminiModel(apiKey, failedModel) {
    const isAuthKey = apiKey.startsWith("AQ.");
    const listUrl = isAuthKey
      ? "https://generativelanguage.googleapis.com/v1beta/models"
      : `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`;
    const headers = isAuthKey ? { "x-goog-api-key": apiKey } : {};
    const res = await fetch(listUrl, { headers });
    if (!res.ok) return null;
    const data = await res.json().catch(() => ({}));
    const candidates = (data.models || [])
      .filter((m) => {
        const name = (m.name || "").replace(/^models\//, "");
        const methods = m.supportedGenerationMethods || [];
        return (
          methods.includes("generateContent") &&
          name.startsWith("gemini-") &&
          name !== failedModel &&
          !/embedding|imagen|tts|aqa|robotics|computer-use|image-generation/i.test(name)
        );
      })
      .map((m) => (m.name || "").replace(/^models\//, ""));
    if (!candidates.length) return null;

    // Prefer newest flash-lite -> flash -> pro
    const score = (n) => {
      const verMatch = n.match(/gemini-(\d+(?:\.\d+)?)/);
      const ver = verMatch ? parseFloat(verMatch[1]) : 0;
      const tier = n.includes("flash-lite") ? 3 : n.includes("flash") ? 2 : n.includes("pro") ? 1 : 0;
      const stableBonus = /exp|preview/i.test(n) ? 0 : 0.5;
      return ver * 10 + tier + stableBonus;
    };
    candidates.sort((a, b) => score(b) - score(a));
    return candidates[0];
  }

  async function callGeminiAuto(apiKey, payload) {
    const isAuthKey = apiKey.startsWith("AQ.");
    const cached = localStorage.getItem(GEMINI_MODEL_CACHE_KEY);
    const tryOrder = [...new Set([cached, ...GEMINI_FALLBACK_MODELS].filter(Boolean))];

    let lastErr = null;
    for (const model of tryOrder) {
      const url = isAuthKey
        ? `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
        : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const headers = { "Content-Type": "application/json" };
      if (isAuthKey) headers["x-goog-api-key"] = apiKey;

      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        localStorage.setItem(GEMINI_MODEL_CACHE_KEY, model);
        return { data, model };
      }
      const msg = data?.error?.message || `Gemini error (${res.status})`;
      lastErr = new Error(msg);
      // If auth/key itself is invalid, stop immediately
      if (res.status === 401 || res.status === 403 || /API_KEY_INVALID|API key not valid/i.test(msg)) {
        throw lastErr;
      }
      // If model is deprecated/not found (404), continue trying fallbacks or auto-discover
      if (res.status !== 404 && !/not found|deprecated|no longer available|not supported/i.test(msg)) {
        throw lastErr;
      }
    }

    // Live auto-discovery from Google /v1beta/models for future new models
    const discovered = await discoverGeminiModel(apiKey, tryOrder[0]);
    if (discovered) {
      const url = isAuthKey
        ? `https://generativelanguage.googleapis.com/v1beta/models/${discovered}:generateContent`
        : `https://generativelanguage.googleapis.com/v1beta/models/${discovered}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const headers = { "Content-Type": "application/json" };
      if (isAuthKey) headers["x-goog-api-key"] = apiKey;
      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        localStorage.setItem(GEMINI_MODEL_CACHE_KEY, discovered);
        return { data, model: discovered };
      }
      throw new Error(data?.error?.message || `Gemini error (${res.status})`);
    }
    throw lastErr || new Error("No active Gemini model available.");
  }

  function getConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) { }
    return { provider: "gemini", apiKey: "" };
  }

  function saveConfig(cfg) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    window.dispatchEvent(new CustomEvent("toolsmaya:ai-config-changed", { detail: cfg }));
  }

  function clearConfig() {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent("toolsmaya:ai-config-changed", { detail: { provider: "gemini", apiKey: "" } }));
  }

  async function generate(prompt, systemPrompt = "You are a helpful AI assistant.") {
    const cfg = getConfig();
    if (!cfg.apiKey) {
      throw new Error("Please add your free AI API key in the top bar first.");
    }

    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt }
    ];

    if (cfg.provider === "groq") {
      return await callOpenAICompatAuto(
        "groq",
        "https://api.groq.com/openai/v1/chat/completions",
        "https://api.groq.com/openai/v1/models",
        cfg.apiKey,
        (id) => !/whisper|guard|tts|audio/i.test(id),
        messages
      );
    }

    if (cfg.provider === "gemini") {
      const { data } = await callGeminiAuto(cfg.apiKey, {
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }]
      });
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    }

    if (cfg.provider === "openrouter") {
      return await callOpenAICompatAuto(
        "openrouter",
        "https://openrouter.ai/api/v1/chat/completions",
        "https://openrouter.ai/api/v1/models",
        cfg.apiKey,
        (id) => id.endsWith(":free"),
        messages
      );
    }

    if (cfg.provider === "huggingface") {
      return await callOpenAICompatAuto(
        "huggingface",
        "https://router.huggingface.co/v1/chat/completions",
        "https://router.huggingface.co/v1/models",
        cfg.apiKey,
        (id) => /instruct|chat/i.test(id),
        messages
      );
    }

    throw new Error("Unsupported AI provider.");
  }

  function renderAIKeyBar() {
    if (document.getElementById("tm-ai-bar")) return;

    const cfg = getConfig();
    const bar = document.createElement("section");
    bar.id = "tm-ai-bar";
    bar.className = "tm-ai-bar";
    bar.style.display = "none";
    bar.innerHTML = `
      <div class="tm-ai-inner">
        <div class="tm-ai-top">
          <strong class="tm-ai-title">✨ Unlock All AI Tools Free — 100% Private in Browser - 1 Key = All AI Tools</strong>
          <span id="tm-ai-status" class="tm-ai-status">${cfg.apiKey ? (cfg.verified === false ? "⚠️ Key Saved (Not Verified)" : "🟢 Connected — All AI Tools Unlocked") : "⚪ Not Set"}</span>
          <button id="tm-ai-close-btn" class="tm-ai-btn" type="button" style="margin-left:auto;">✕ Close</button>
        </div>
        <div class="tm-ai-row">
          <select id="tm-ai-provider" class="tm-ai-select" aria-label="Select AI Provider">
            ${Object.entries(PROVIDERS)
        .map(([k, v]) => `<option value="${k}" ${cfg.provider === k ? "selected" : ""}>${v.name}</option>`)
        .join("")}
          </select>
          <a id="tm-ai-get-btn" class="tm-ai-get-btn" href="${PROVIDERS[cfg.provider]?.url || PROVIDERS.gemini.url}" target="_blank" rel="noopener">Get Free Key ↗</a>
          <button id="tm-ai-guide-toggle" class="tm-ai-btn tm-ai-guide-btn" type="button">Steps</button>
          <input id="tm-ai-key-input" class="tm-ai-input" type="password" value="${cfg.apiKey || ""}" placeholder="${PROVIDERS[cfg.provider]?.placeholder || ""}" />
          <button id="tm-ai-save-btn" class="tm-ai-btn tm-ai-save" type="button">Save &amp; Test</button>
          <button id="tm-ai-clear-btn" class="tm-ai-btn tm-ai-clear" type="button" title="Clear saved API key">Clear</button>
        </div>
        <div id="tm-ai-steps" class="tm-ai-steps hidden"></div>
      </div>
    `;

    // Mount above search bar on Home, or right after <header> on other pages
    const searchWrap = document.querySelector(".search-wrap, #search-input")?.closest("div, section") || document.querySelector(".hero");
    const header = document.querySelector("header");
    if (searchWrap && searchWrap.parentNode) {
      searchWrap.parentNode.insertBefore(bar, searchWrap);
    } else if (header && header.parentNode) {
      header.parentNode.insertBefore(bar, header.nextSibling);
    } else {
      document.body.prepend(bar);
    }

    if (!window.__tmAiToggleBound) {
      window.__tmAiToggleBound = true;
      document.addEventListener("click", (e) => {
        const b = document.getElementById("tm-ai-bar");
        if (!b) return;
        if (e.target.closest("#tm-ai-close-btn")) {
          b.style.display = "none";
        } else if (e.target.closest("#free-ai-tools-btn")) {
          b.style.display = b.style.display === "none" ? "block" : "none";
        }
      });
    }

    const providerSel = document.getElementById("tm-ai-provider");
    const getBtn = document.getElementById("tm-ai-get-btn");
    const keyInput = document.getElementById("tm-ai-key-input");
    const saveBtn = document.getElementById("tm-ai-save-btn");
    const clearBtn = document.getElementById("tm-ai-clear-btn");
    const guideToggle = document.getElementById("tm-ai-guide-toggle");
    const stepsBox = document.getElementById("tm-ai-steps");
    const statusEl = document.getElementById("tm-ai-status");

    function syncHeaderAiBadge(state, label) {
      const hdrBtn = document.getElementById("free-ai-tools-btn");
      if (!hdrBtn) return;
      if (state === "connected") {
        hdrBtn.textContent = label ? `🟢 ${label} Connected` : "🟢 AI Connected";
        hdrBtn.style.background = "rgba(16, 185, 129, 0.14)";
        hdrBtn.style.borderColor = "rgba(16, 185, 129, 0.48)";
        hdrBtn.style.color = "#059669";
      } else if (state === "error") {
        hdrBtn.textContent = "⚠️ AI Key Error";
        hdrBtn.style.background = "rgba(239, 68, 68, 0.12)";
        hdrBtn.style.borderColor = "rgba(239, 68, 68, 0.45)";
        hdrBtn.style.color = "#dc2626";
      } else {
        hdrBtn.textContent = "✨ Free AI Tools";
        hdrBtn.style.background = "";
        hdrBtn.style.borderColor = "";
        hdrBtn.style.color = "";
      }
    }

    function setStatusBadge(type, text) {
      statusEl.textContent = text;
      statusEl.style.color = type === "ok" ? "#059669" : type === "err" ? "#dc2626" : type === "busy" ? "#d97706" : "";
      statusEl.style.fontWeight = type === "ok" || type === "err" ? "700" : "";
    }

    function syncKeyButtons(isConnected) {
      if (isConnected) {
        saveBtn.style.display = "none";
        clearBtn.style.display = "";
      } else {
        saveBtn.style.display = "";
        clearBtn.style.display = "none";
      }
    }

    function updateProviderUI() {
      const p = PROVIDERS[providerSel.value] || PROVIDERS.groq;
      getBtn.href = p.url;
      keyInput.placeholder = p.placeholder;
      stepsBox.innerHTML = p.steps.map((s) => `<div>${s}</div>`).join("");
    }

    updateProviderUI();
    if (cfg.apiKey && cfg.verified !== false) {
      const shortName = (PROVIDERS[cfg.provider]?.name || cfg.provider || "AI").split(" ")[0];
      setStatusBadge("ok", `🟢 Connected (${PROVIDERS[cfg.provider]?.name || cfg.provider})`);
      syncHeaderAiBadge("connected", shortName);
      syncKeyButtons(true);
    } else {
      syncKeyButtons(false);
    }

    keyInput.addEventListener("input", () => {
      syncKeyButtons(false);
    });

    providerSel.addEventListener("change", () => {
      updateProviderUI();
      stepsBox.classList.remove("hidden");
    });

    guideToggle.addEventListener("click", () => {
      stepsBox.classList.toggle("hidden");
    });

    saveBtn.addEventListener("click", async () => {
      const key = keyInput.value.trim();
      const prov = providerSel.value;
      const provName = PROVIDERS[prov]?.name || prov;
      const shortName = provName.split(" ")[0];
      if (!key) {
        setStatusBadge("err", "⚠️ Paste key first");
        return;
      }
      saveBtn.disabled = true;
      saveBtn.textContent = "Testing...";
      setStatusBadge("busy", `⏳ Testing ${provName}...`);
      saveConfig({ provider: prov, apiKey: key, verified: false });
      try {
        await generate("Reply with OK", "Reply with just OK.");
        saveConfig({ provider: prov, apiKey: key, verified: true });
        setStatusBadge("ok", `🟢 Connected (${provName}) — All AI Tools Unlocked`);
        syncHeaderAiBadge("connected", shortName);
        syncKeyButtons(true);
        stepsBox.classList.add("hidden");
      } catch (err) {
        saveConfig({ provider: prov, apiKey: key, verified: false });
        const msg = String(err?.message || "Invalid key or network error").slice(0, 80);
        setStatusBadge("err", `❌ Failed: ${msg}`);
        syncHeaderAiBadge("error");
        syncKeyButtons(false);
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save & Test";
      }
    });

    clearBtn.addEventListener("click", () => {
      clearConfig();
      keyInput.value = "";
      setStatusBadge("idle", "🗑️ Key Cleared");
      syncHeaderAiBadge("idle");
      syncKeyButtons(false);
    });
  }

  window.ToolsMayaAI = {
    PROVIDERS,
    getConfig,
    saveConfig,
    clearConfig,
    generate,
    callGeminiAuto
  };

  function renderShareButton() {
    if (document.getElementById("tm-share-fab")) return;

    const wrap = document.createElement("div");
    wrap.id = "tm-share-wrap";
    wrap.innerHTML = `
      <div id="tm-share-menu" class="tm-share-menu hidden">
        <a id="tm-sh-wa" target="_blank" rel="noopener">💬 WhatsApp</a>
        <a id="tm-sh-tg" target="_blank" rel="noopener">✈️ Telegram</a>
        <a id="tm-sh-x" target="_blank" rel="noopener">𝕏 Twitter</a>
        <a id="tm-sh-fb" target="_blank" rel="noopener">📘 Facebook</a>
        <button id="tm-sh-copy" type="button">📋 Copy Link</button>
      </div>
      <button id="tm-share-fab" class="tm-share-fab" type="button" title="Share this tool">
        <span>🚀 Share Tool</span>
      </button>
    `;
    document.body.appendChild(wrap);

    const fab = document.getElementById("tm-share-fab");
    const menu = document.getElementById("tm-share-menu");
    const copyBtn = document.getElementById("tm-sh-copy");

    const url = encodeURIComponent(location.href);
    const title = encodeURIComponent(document.title || "ToolsMaya - Free Online Tools");

    document.getElementById("tm-sh-wa").href = `https://wa.me/?text=${title}%20${url}`;
    document.getElementById("tm-sh-tg").href = `https://t.me/share/url?url=${url}&text=${title}`;
    document.getElementById("tm-sh-x").href = `https://twitter.com/intent/tweet?text=${title}&url=${url}`;
    document.getElementById("tm-sh-fb").href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;

    fab.addEventListener("click", async () => {
      if (navigator.share) {
        try {
          await navigator.share({ title: document.title, text: "Check out this free tool on ToolsMaya:", url: location.href });
          return;
        } catch (_) {}
      }
      menu.classList.toggle("hidden");
    });

    // Also place a matching Share button right next to the Bookmark button if present
    const bmBtn = document.getElementById("tool-bookmark-btn");
    if (bmBtn && bmBtn.parentNode && !document.getElementById("tm-inline-share-btn")) {
      const inlineShare = document.createElement("button");
      inlineShare.id = "tm-inline-share-btn";
      inlineShare.type = "button";
      inlineShare.className = "tm-inline-share-btn";
      inlineShare.textContent = "🚀 Share";
      inlineShare.addEventListener("click", () => fab.click());
      bmBtn.parentNode.insertBefore(inlineShare, bmBtn.nextSibling);
    }

    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        copyBtn.textContent = "✅ Copied!";
        setTimeout(() => { copyBtn.textContent = "📋 Copy Link"; menu.classList.add("hidden"); }, 1200);
      } catch (_) {}
    });
  }

  function initAll() {
    renderAIKeyBar();
    renderShareButton();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
