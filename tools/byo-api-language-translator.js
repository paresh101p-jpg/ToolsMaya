export function mount(container) {
  const LANGS = [
    ['auto','Auto-detect'],['en','English'],['hi','Hindi'],['es','Spanish'],['fr','French'],['de','German'],['pt','Portuguese'],['ru','Russian'],['ar','Arabic'],['ja','Japanese'],['ko','Korean'],['zh','Chinese (Simplified)'],['zh-TW','Chinese (Traditional)'],['it','Italian'],['nl','Dutch'],['tr','Turkish'],['id','Indonesian'],['vi','Vietnamese'],['th','Thai'],['pl','Polish'],['sv','Swedish'],['da','Danish'],['no','Norwegian'],['fi','Finnish'],['cs','Czech'],['el','Greek'],['he','Hebrew'],['uk','Ukrainian'],['ro','Romanian'],['hu','Hungarian'],['bn','Bengali'],['ta','Tamil'],['te','Telugu'],['mr','Marathi'],['ur','Urdu'],['fa','Persian'],['ms','Malay'],['tl','Filipino'],['sw','Swahili']
  ];
  const wrap=document.createElement('div');
  wrap.style.cssText='max-width:1100px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';
  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelS='display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputS='width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';
  const btnP='padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
  const btnG='padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';
  function mkLabel(t){const l=document.createElement('label');l.textContent=t;l.style.cssText=labelS;return l;}
  function mkField(t,el){const d=document.createElement('div');d.appendChild(mkLabel(t));d.appendChild(el);return d;}
  function mkSelect(opts){const s=document.createElement('select');s.style.cssText=inputS;opts.forEach(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent=l;s.appendChild(o);});return s;}
  function mkInput(type,value,ph=''){const i=document.createElement('input');i.type=type;i.value=value;i.placeholder=ph;i.style.cssText=inputS;return i;}

  const head=document.createElement('div'); head.style.cssText=card+'display:grid;gap:8px;';
  const title=document.createElement('div'); title.style.cssText='font-size:1.15rem;font-weight:800;color:var(--text,#f3f4f6);'; title.textContent='BYO API Key Language Translator';
  const sub=document.createElement('div'); sub.style.cssText='font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.6;';
  sub.textContent='Translate text using your own API key (Google Cloud Translation v2 or a LibreTranslate-compatible endpoint). Your key is used only from your browser to the provider you choose — ToolsMaya never sees or stores it on any server.';
  head.appendChild(title); head.appendChild(sub);

  const settings=document.createElement('div'); settings.style.cssText=card+'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;';
  const providerSel=mkSelect([['google','Google Cloud Translation (API key)'],['libre','LibreTranslate-compatible endpoint']]);
  const apiKeyInp=mkInput('password','','Paste your API key here');
  const endpointInp=mkInput('text','https://libretranslate.com/translate','https://.../translate');
  const rememberWrap=document.createElement('label'); rememberWrap.style.cssText='display:flex;gap:8px;align-items:center;font-size:0.84rem;color:var(--text-muted,#9aa4b2);margin-top:8px;';
  const rememberCb=document.createElement('input'); rememberCb.type='checkbox'; rememberCb.checked=false;
  const rememberTxt=document.createElement('span'); rememberTxt.textContent='Remember key/endpoint on this device (localStorage)';
  rememberWrap.appendChild(rememberCb); rememberWrap.appendChild(rememberTxt);
  const keyField=mkField('API key (your own)', apiKeyInp); keyField.appendChild(rememberWrap);
  const endpointField=mkField('Endpoint URL (for LibreTranslate mode)', endpointInp);
  settings.appendChild(mkField('Provider', providerSel));
  settings.appendChild(keyField);
  settings.appendChild(endpointField);
  const langCard=document.createElement('div'); langCard.style.cssText=card+'display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:end;';
  const sourceSel=mkSelect(LANGS.filter(([v])=>true));
  sourceSel.value='auto';
  const targetSel=mkSelect(LANGS.filter(([v])=>v!=='auto'));
  targetSel.value='en';
  const swapBtn=document.createElement('button'); swapBtn.type='button'; swapBtn.textContent='⇄ Swap'; swapBtn.style.cssText=btnG+'height:44px;';
  langCard.appendChild(mkField('From', sourceSel));
  const swapWrap=document.createElement('div'); swapWrap.style.cssText='display:flex;align-items:end;'; swapWrap.appendChild(swapBtn); langCard.appendChild(swapWrap);
  langCard.appendChild(mkField('To', targetSel));

  const textGrid=document.createElement('div'); textGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;';
  const inCard=document.createElement('div'); inCard.style.cssText=card+'display:grid;gap:10px;';
  const outCard=document.createElement('div'); outCard.style.cssText=card+'display:grid;gap:10px;';
  const inTa=document.createElement('textarea'); inTa.style.cssText=inputS+'min-height:220px;resize:vertical;line-height:1.6;'; inTa.placeholder='Type or paste text to translate...';
  const outTa=document.createElement('textarea'); outTa.style.cssText=inputS+'min-height:220px;resize:vertical;line-height:1.6;'; outTa.placeholder='Translation will appear here...'; outTa.readOnly=true;
  const inMeta=document.createElement('div'); inMeta.style.cssText='font-size:0.78rem;color:var(--text-muted,#9aa4b2);'; inMeta.textContent='0 characters';
  const outMeta=document.createElement('div'); outMeta.style.cssText='font-size:0.78rem;color:var(--text-muted,#9aa4b2);'; outMeta.textContent='Output';
  inCard.appendChild(mkLabel('Source text')); inCard.appendChild(inTa); inCard.appendChild(inMeta);
  outCard.appendChild(mkLabel('Translated text')); outCard.appendChild(outTa); outCard.appendChild(outMeta);
  textGrid.appendChild(inCard); textGrid.appendChild(outCard);

  const actionCard=document.createElement('div'); actionCard.style.cssText=card+'display:grid;gap:12px;';
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;gap:10px;flex-wrap:wrap;align-items:center;';
  const translateBtn=document.createElement('button'); translateBtn.type='button'; translateBtn.textContent='Translate'; translateBtn.style.cssText=btnP;
  const copyBtn=document.createElement('button'); copyBtn.type='button'; copyBtn.textContent='Copy Translation'; copyBtn.style.cssText=btnG;
  const clearBtn=document.createElement('button'); clearBtn.type='button'; clearBtn.textContent='Clear'; clearBtn.style.cssText=btnG;
  actionRow.appendChild(translateBtn); actionRow.appendChild(copyBtn); actionRow.appendChild(clearBtn);
  const progWrap=document.createElement('div'); progWrap.style.cssText='display:none;gap:8px;';
  const progTop=document.createElement('div'); progTop.style.cssText='display:flex;justify-content:space-between;font-size:0.82rem;color:var(--text-muted,#9aa4b2);';
  const progLabel=document.createElement('span'); progLabel.textContent='Translating...';
  const progPct=document.createElement('span'); progPct.textContent='0%';
  progTop.appendChild(progLabel); progTop.appendChild(progPct);
  const progBg=document.createElement('div'); progBg.style.cssText='width:100%;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progBar=document.createElement('div'); progBar.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .15s;';
  progBg.appendChild(progBar); progWrap.appendChild(progTop); progWrap.appendChild(progBg);
  const status=document.createElement('div'); status.style.cssText='font-size:0.82rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;';
  actionCard.appendChild(actionRow); actionCard.appendChild(progWrap); actionCard.appendChild(status);

  const note=document.createElement('div'); note.style.cssText=card+'font-size:0.8rem;color:var(--text-muted,#9aa4b2);line-height:1.6;';
  note.textContent='Privacy note: Your text and API key are sent directly from your browser to the provider endpoint you selected. ToolsMaya does not proxy, store, or see them. For Google Cloud Translation, create an API key in Google Cloud Console and enable the Cloud Translation API.';

  wrap.appendChild(head); wrap.appendChild(settings); wrap.appendChild(langCard); wrap.appendChild(textGrid); wrap.appendChild(actionCard); wrap.appendChild(note);
  container.replaceChildren(wrap);
  function showProg(p,label){ progWrap.style.display='grid'; const v=Math.max(0,Math.min(100,p)); progBar.style.width=v+'%'; progPct.textContent=Math.round(v)+'%'; if(label) progLabel.textContent=label; }
  function hideProg(){ progWrap.style.display='none'; progBar.style.width='0%'; progPct.textContent='0%'; }
  function setStatus(msg,err){ status.textContent=msg||''; status.style.color=err?'#f87171':'var(--text-muted,#9aa4b2)'; }
  function wait(ms){ return new Promise(r=>setTimeout(r,ms)); }
  function updateMeta(){ inMeta.textContent = `${String(inTa.value||'').length} characters`; }

  function syncProvider() {
    const isLibre = providerSel.value === 'libre';
    endpointField.style.display = isLibre ? 'block' : 'none';
  }

  function loadSaved() {
    try {
      const raw = localStorage.getItem('tm_byo_translator');
      if (!raw) return;
      const s = JSON.parse(raw);
      if (s && s.remember) {
        rememberCb.checked = true;
        if (s.provider) providerSel.value = s.provider;
        if (s.apiKey) apiKeyInp.value = s.apiKey;
        if (s.endpoint) endpointInp.value = s.endpoint;
        if (s.target) targetSel.value = s.target;
      }
    } catch (_) {}
  }
  function saveIfNeeded() {
    try {
      if (rememberCb.checked) {
        localStorage.setItem('tm_byo_translator', JSON.stringify({
          remember: true, provider: providerSel.value, apiKey: apiKeyInp.value, endpoint: endpointInp.value, target: targetSel.value
        }));
      } else {
        localStorage.removeItem('tm_byo_translator');
      }
    } catch (_) {}
  }

  async function translate() {
    const text = String(inTa.value || '').trim();
    if (!text) { setStatus('Please enter some text to translate.', true); return; }
    const provider = providerSel.value;
    const key = String(apiKeyInp.value || '').trim();
    const target = targetSel.value;
    const source = sourceSel.value;
    if (provider === 'google' && !key) { setStatus('Please enter your Google Cloud Translation API key.', true); return; }
    if (provider === 'libre' && !String(endpointInp.value||'').trim()) { setStatus('Please enter a LibreTranslate endpoint URL.', true); return; }

    try {
      translateBtn.disabled = true;
      setStatus('', false);
      showProg(10, 'Preparing request...');
      await wait(40);
      saveIfNeeded();

      let translated = '';
      if (provider === 'google') {
        showProg(30, 'Contacting Google Translation API...');
        const url = 'https://translation.googleapis.com/language/translate/v2?key=' + encodeURIComponent(key);
        const body = { q: text, target, format: 'text' };
        if (source && source !== 'auto') body.source = source;
        showProg(55, 'Translating...');
        const res = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
        showProg(80, 'Reading response...');
        const data = await res.json().catch(()=>null);
        if (!res.ok) {
          const msg = data && data.error && data.error.message ? data.error.message : ('Request failed (' + res.status + ')');
          throw new Error(msg);
        }
        translated = (((data||{}).data||{}).translations||[]).map(t=>t.translatedText||'').join('\n');
      } else {
        showProg(30, 'Contacting translation endpoint...');
        const endpoint = String(endpointInp.value||'').trim();
        const body = { q: text, source: source === 'auto' ? 'auto' : source, target, format: 'text' };
        if (key) body.api_key = key;
        showProg(55, 'Translating...');
        const res = await fetch(endpoint, { method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'}, body: JSON.stringify(body) });
        showProg(80, 'Reading response...');
        const data = await res.json().catch(()=>null);
        if (!res.ok) {
          const msg = data && (data.error || data.message) ? (data.error || data.message) : ('Request failed (' + res.status + ')');
          throw new Error(msg);
        }
        translated = (data && (data.translatedText || data.translation)) ? (data.translatedText || data.translation) : '';
        if (!translated && Array.isArray(data)) translated = data.map(x=>x.translatedText||x.translation||'').join('\n');
      }

      outTa.value = translated || '';
      outMeta.textContent = translated ? `${translated.length} characters` : 'No translation returned';
      showProg(100, 'Done.');
      setStatus('Translation complete. Your key was used only from your browser.');
      setTimeout(hideProg, 1000);
    } catch (e) {
      console.error(e);
      hideProg();
      const msg = (e && e.message) ? e.message : 'Translation failed.';
      setStatus(msg + ' (Check your key, endpoint, CORS, and provider settings.)', true);
    } finally {
      translateBtn.disabled = false;
    }
  }
  async function copyOut() {
    const text = String(outTa.value || '');
    if (!text) { setStatus('Nothing to copy yet.', true); return; }
    try { await navigator.clipboard.writeText(text); setStatus('Translation copied.'); }
    catch (_) {
      const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); setStatus('Translation copied.');
    }
  }
  function swapLangs() {
    if (sourceSel.value === 'auto') { setStatus('Auto-detect cannot be swapped as target. Pick a source language first.', true); return; }
    const s = sourceSel.value; sourceSel.value = targetSel.value; targetSel.value = s;
    const a = inTa.value; inTa.value = outTa.value; outTa.value = a; updateMeta(); outMeta.textContent = outTa.value ? `${outTa.value.length} characters` : 'Output';
  }
  function clearAll() { inTa.value=''; outTa.value=''; updateMeta(); outMeta.textContent='Output'; setStatus('Cleared.'); hideProg(); }

  providerSel.addEventListener('change', () => { syncProvider(); saveIfNeeded(); });
  rememberCb.addEventListener('change', saveIfNeeded);
  [apiKeyInp, endpointInp, targetSel].forEach(el => el.addEventListener('change', saveIfNeeded));
  inTa.addEventListener('input', updateMeta);
  translateBtn.addEventListener('click', translate);
  copyBtn.addEventListener('click', copyOut);
  swapBtn.addEventListener('click', swapLangs);
  clearBtn.addEventListener('click', clearAll);

  loadSaved();
  syncProvider();
  updateMeta();
}
