/*
 * Code Screenshot Generator — 100% client-side.
 * Turn code snippets into clean shareable images with themes, window frames,
 * gradient backgrounds, padding, shadow, and line numbers. No uploads.
 */

const THEMES = {
  'Dark (Maya)': { bg:'#0f172a', panel:'#111827', text:'#e5e7eb', muted:'#94a3b8', accent:'#818cf8', keyword:'#c084fc', string:'#86efac', number:'#fbbf24', comment:'#6b7280', func:'#7dd3fc' },
  'Midnight Blue': { bg:'#0b1220', panel:'#101a2b', text:'#dbeafe', muted:'#93a4bf', accent:'#60a5fa', keyword:'#93c5fd', string:'#86efac', number:'#fcd34d', comment:'#64748b', func:'#67e8f9' },
  'Monokai': { bg:'#1e1f1c', panel:'#272822', text:'#f8f8f2', muted:'#a6a6a0', accent:'#a6e22e', keyword:'#f92672', string:'#e6db74', number:'#ae81ff', comment:'#75715e', func:'#66d9ef' },
  'GitHub Light': { bg:'#f6f8fa', panel:'#ffffff', text:'#24292f', muted:'#57606a', accent:'#0969da', keyword:'#cf222e', string:'#0a3069', number:'#0550ae', comment:'#6e7781', func:'#8250df' },
  'Dracula': { bg:'#1f1f2e', panel:'#282a36', text:'#f8f8f2', muted:'#bfbfbf', accent:'#bd93f9', keyword:'#ff79c6', string:'#f1fa8c', number:'#bd93f9', comment:'#6272a4', func:'#8be9fd' },
};

const BG_PRESETS = [
  { name:'Maya', type:'gradient', a:'#6366f1', b:'#ec4899', angle:135 },
  { name:'Ocean', type:'gradient', a:'#0ea5e9', b:'#2563eb', angle:135 },
  { name:'Sunset', type:'gradient', a:'#f97316', b:'#ef4444', angle:135 },
  { name:'Mint', type:'gradient', a:'#10b981', b:'#06b6d4', angle:135 },
  { name:'Grape', type:'gradient', a:'#7c3aed', b:'#a855f7', angle:135 },
  { name:'Slate', type:'solid', a:'#334155', b:'#334155', angle:135 },
  { name:'Light', type:'solid', a:'#e2e8f0', b:'#e2e8f0', angle:135 },
  { name:'Transparent', type:'transparent', a:'#ffffff', b:'#ffffff', angle:135 },
];

const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const primaryBtn = 'padding:12px 16px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:0.95rem;font-weight:800;cursor:pointer;';

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 8px;font-size:1.05rem;">Code Screenshot Generator</h3>
        <p style="margin:0 0 12px;font-size:0.86rem;opacity:0.82;line-height:1.55;">Paste your code, pick a theme, and export a clean image for docs, social posts, or tutorials. Everything runs locally — no upload.</p>
        <label style="font-size:0.8rem;opacity:0.8;">Your code</label>
        <textarea id="cs-code" rows="10" style="${inputStyle};min-height:180px;resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;line-height:1.5;tab-size:2;" spellcheck="false"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button type="button" id="cs-sample" style="${smallBtn}">Load sample</button>
          <button type="button" id="cs-clear" style="${smallBtn}">Clear</button>
        </div>
      </section>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;align-items:start;">
        <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <h3 style="margin:0 0 10px;font-size:1.05rem;">Style</h3>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Theme</label>
              <select id="cs-theme" style="${inputStyle}">${Object.keys(THEMES).map(t=>`<option value="${t}">${t}</option>`).join('')}</select>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Language label</label>
              <input id="cs-lang" type="text" value="JavaScript" placeholder="e.g. JavaScript" style="${inputStyle}" />
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Window frame</label>
              <select id="cs-frame" style="${inputStyle}">
                <option value="mac" selected>macOS dots</option>
                <option value="minimal">Minimal bar</option>
                <option value="none">No frame</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">File name (optional)</label>
              <input id="cs-filename" type="text" placeholder="e.g. app.js" style="${inputStyle}" />
            </div>
          </div>

          <div style="margin-top:10px;">
            <label style="font-size:0.8rem;opacity:0.8;">Background</label>
            <div id="cs-bg-presets" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;"></div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Background type</label>
              <select id="cs-bg-type" style="${inputStyle}">
                <option value="gradient" selected>Gradient</option>
                <option value="solid">Solid</option>
                <option value="transparent">Transparent</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Angle</label>
              <input type="range" id="cs-angle" min="0" max="360" value="135" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="cs-angle-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">135°</div>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px;">
            <div><label style="font-size:0.8rem;opacity:0.8;">Color A</label><input type="color" id="cs-color-a" value="#6366f1" style="${inputStyle};padding:6px;height:44px;"/></div>
            <div><label style="font-size:0.8rem;opacity:0.8;">Color B</label><input type="color" id="cs-color-b" value="#ec4899" style="${inputStyle};padding:6px;height:44px;"/></div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Padding</label>
              <input type="range" id="cs-padding" min="20" max="120" value="56" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="cs-padding-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">56px</div>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Font size</label>
              <input type="range" id="cs-font" min="12" max="22" value="15" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="cs-font-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">15px</div>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Corner radius</label>
              <input type="range" id="cs-radius" min="0" max="28" value="14" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="cs-radius-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">14px</div>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Shadow</label>
              <input type="range" id="cs-shadow" min="0" max="60" value="28" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="cs-shadow-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">28</div>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;">
            <label style="display:flex;align-items:center;gap:8px;font-size:0.88rem;cursor:pointer;"><input type="checkbox" id="cs-lines" checked style="width:18px;height:18px;accent-color:var(--primary);"/> Line numbers</label>
            <label style="display:flex;align-items:center;gap:8px;font-size:0.88rem;cursor:pointer;"><input type="checkbox" id="cs-highlight" checked style="width:18px;height:18px;accent-color:var(--primary);"/> Simple syntax colors</label>
          </div>
        </section>

        <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <h3 style="margin:0 0 10px;font-size:1.05rem;">Preview & export</h3>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:10px;min-height:220px;overflow:auto;display:flex;align-items:center;justify-content:center;">
            <canvas id="cs-canvas" style="max-width:100%;height:auto;display:block;border-radius:8px;"></canvas>
          </div>
          <div id="cs-meta" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Export format</label>
              <select id="cs-format" style="${inputStyle}">
                <option value="image/png" selected>PNG (best quality)</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WEBP</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Quality (JPG/WEBP)</label>
              <input type="range" id="cs-quality" min="0.6" max="1" step="0.05" value="0.95" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="cs-quality-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">95%</div>
            </div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
            <button type="button" id="cs-download" style="${primaryBtn};flex:1;min-width:160px;">Download Image</button>
            <button type="button" id="cs-copy" style="${smallBtn}">Copy image</button>
          </div>

          <div id="cs-progress-wrap" style="display:none;margin-top:10px;">
            <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;"><span id="cs-progress-text">Rendering…</span><span id="cs-progress-pct">0%</span></div>
            <div style="height:10px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;"><div id="cs-progress-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--primary),#22c55e);transition:width .2s;"></div></div>
          </div>
          <div id="cs-note" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
        </section>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const canvas = $('cs-canvas');
  const ctx = canvas.getContext('2d');
  let renderQueued = false;

  function setProgress(pct, text) {
    $('cs-progress-wrap').style.display = 'block';
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    $('cs-progress-bar').style.width = p + '%';
    $('cs-progress-pct').textContent = p + '%';
    $('cs-progress-text').textContent = text || 'Rendering…';
  }
  function hideProgress() { $('cs-progress-wrap').style.display = 'none'; }
  function setNote(msg, color) { $('cs-note').textContent = msg; $('cs-note').style.color = color || 'var(--muted)'; }

  // bg presets
  const presetsEl = $('cs-bg-presets');
  BG_PRESETS.forEach(p => {
    const b = document.createElement('button');
    b.type='button'; b.title=p.name;
    b.style.cssText='width:32px;height:32px;border-radius:9px;border:2px solid var(--border-outer);cursor:pointer;padding:0;';
    if (p.type==='gradient') b.style.background = `linear-gradient(${p.angle}deg, ${p.a}, ${p.b})`;
    else if (p.type==='transparent') b.style.background='repeating-conic-gradient(#d1d5db 0% 25%, #fff 0% 50%) 50% / 10px 10px';
    else b.style.background = p.a;
    b.addEventListener('click', ()=>{
      $('cs-bg-type').value=p.type; $('cs-color-a').value=p.a; $('cs-color-b').value=p.b; $('cs-angle').value=p.angle; $('cs-angle-val').textContent=p.angle+'°';
      queueRender();
    });
    presetsEl.appendChild(b);
  });

  function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  // very small tokenizer for basic highlighting (JS/TS/JSON-like)
  function tokenize(line) {
    const tokens = [];
    const re = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|import|from|export|default|class|extends|new|try|catch|finally|throw|async|await|true|false|null|undefined|typeof|instanceof|in|of|this|super|yield|void|delete|def|print|self|elif|None|True|False|public|private|static|final|package|interface|implements)\b|\b\d+(?:\.\d+)?\b|\/\/.*$|#.*$|\/\*[\s\S]*?\*\/|[{}()[\].,;:+\-*/%<>=!?&|^~]+)/g;
    let last = 0, m;
    while ((m = re.exec(line)) !== null) {
      if (m.index > last) tokens.push({ type:'plain', text: line.slice(last, m.index) });
      const t = m[0];
      let type = 'plain';
      if (/^\/\//.test(t) || /^#/.test(t) || /^\/\*/.test(t)) type='comment';
      else if (/^("|'|`)/.test(t)) type='string';
      else if (/^\d/.test(t)) type='number';
      else if (/^(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|import|from|export|default|class|extends|new|try|catch|finally|throw|async|await|true|false|null|undefined|typeof|instanceof|in|of|this|super|yield|void|delete|def|print|self|elif|None|True|False|public|private|static|final|package|interface|implements)$/.test(t)) type='keyword';
      else if (/^[{}()[\]]$/.test(t)) type='accent';
      else type='plain';
      tokens.push({ type, text: t });
      last = m.index + t.length;
    }
    if (last < line.length) tokens.push({ type:'plain', text: line.slice(last) });
    return tokens.length ? tokens : [{type:'plain', text: line}];
  }

  function roundRect(x,y,w,h,r) {
    const rr=Math.min(r,w/2,h/2);
    ctx.beginPath();
    ctx.moveTo(x+rr,y); ctx.arcTo(x+w,y,x+w,y+h,rr); ctx.arcTo(x+w,y+h,x,y+h,rr); ctx.arcTo(x,y+h,x,y,rr); ctx.arcTo(x,y,x+w,y,rr); ctx.closePath();
  }

  function drawBackground(w,h,s) {
    if (s.bgType==='transparent') { ctx.clearRect(0,0,w,h); return; }
    if (s.bgType==='solid') { ctx.fillStyle=s.colorA; ctx.fillRect(0,0,w,h); return; }
    const rad=(s.angle-90)*Math.PI/180; const cx=w/2, cy=h/2;
    const len=Math.abs(w*Math.cos(rad))+Math.abs(h*Math.sin(rad));
    const x0=cx-Math.cos(rad)*len/2, y0=cy-Math.sin(rad)*len/2;
    const x1=cx+Math.cos(rad)*len/2, y1=cy+Math.sin(rad)*len/2;
    const g=ctx.createLinearGradient(x0,y0,x1,y1); g.addColorStop(0,s.colorA); g.addColorStop(1,s.colorB);
    ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
  }

  function getSettings() {
    return {
      code: $('cs-code').value.replace(/\t/g,'  ') || '// Paste your code here',
      themeName: $('cs-theme').value,
      lang: $('cs-lang').value.trim(),
      filename: $('cs-filename').value.trim(),
      frame: $('cs-frame').value,
      bgType: $('cs-bg-type').value,
      angle: Number($('cs-angle').value),
      colorA: $('cs-color-a').value,
      colorB: $('cs-color-b').value,
      padding: Number($('cs-padding').value),
      fontSize: Number($('cs-font').value),
      radius: Number($('cs-radius').value),
      shadow: Number($('cs-shadow').value),
      lineNumbers: $('cs-lines').checked,
      highlight: $('cs-highlight').checked,
      format: $('cs-format').value,
      quality: Number($('cs-quality').value),
    };
  }

  function render() {
    const s = getSettings();
    const theme = THEMES[s.themeName] || THEMES['Dark (Maya)'];
    const lines = s.code.split('\n');
    const fontSize = s.fontSize;
    const lineHeight = Math.round(fontSize * 1.7);
    const font = `${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    ctx.font = font;
    const charW = ctx.measureText('M').width;
    const maxLineChars = Math.max(...lines.map(l=>l.length), 20);
    const gutterDigits = String(lines.length).length;
    const gutterW = s.lineNumbers ? (gutterDigits * charW + 28) : 18;
    const codeW = maxLineChars * charW;
    const innerPadX = 20;
    const innerPadY = 20;
    const topBarH = s.frame === 'none' ? 0 : 42;
    const panelW = Math.min(1600, Math.max(360, Math.ceil(gutterW + codeW + innerPadX * 2 + 10)));
    const panelH = topBarH + innerPadY*2 + lines.length * lineHeight + 6;
    const totalW = panelW + s.padding * 2;
    const totalH = panelH + s.padding * 2;

    canvas.width = totalW;
    canvas.height = totalH;

    drawBackground(totalW, totalH, s);

    const px = s.padding;
    const py = s.padding;

    // shadow
    if (s.shadow > 0) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = s.shadow;
      ctx.shadowOffsetY = Math.round(s.shadow*0.35);
      ctx.fillStyle = theme.panel;
      roundRect(px, py, panelW, panelH, s.radius); ctx.fill();
      ctx.restore();
    }

    // panel
    ctx.save();
    roundRect(px, py, panelW, panelH, s.radius); ctx.clip();
    ctx.fillStyle = theme.panel;
    ctx.fillRect(px, py, panelW, panelH);

    // top bar
    if (topBarH > 0) {
      ctx.fillStyle = shade(theme.panel, s.frame==='mac' ? 0.08 : 0.04);
      ctx.fillRect(px, py, panelW, topBarH);
      ctx.fillStyle = shade(theme.panel, -0.08);
      ctx.fillRect(px, py + topBarH - 1, panelW, 1);

      if (s.frame === 'mac') {
        const dotY = py + topBarH/2;
        ['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>{
          ctx.beginPath(); ctx.fillStyle=c; ctx.arc(px+20+i*20, dotY, 6, 0, Math.PI*2); ctx.fill();
        });
      }
      // title / filename / lang
      ctx.fillStyle = theme.muted;
      ctx.font = `12px ui-sans-serif, system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const title = s.filename || s.lang || 'code';
      ctx.fillText(title, px + panelW/2, py + topBarH/2);
      if (s.lang && s.filename) {
        ctx.textAlign='right';
        ctx.fillStyle = theme.accent;
        ctx.fillText(s.lang, px + panelW - 16, py + topBarH/2);
      }
      ctx.textAlign='start'; ctx.textBaseline='alphabetic';
    }

    // code
    ctx.font = font;
    ctx.textBaseline = 'top';
    const codeY = py + topBarH + innerPadY;
    for (let i=0;i<lines.length;i++) {
      const y = codeY + i*lineHeight;
      const lineNum = String(i+1).padStart(gutterDigits, ' ');
      if (s.lineNumbers) {
        ctx.fillStyle = theme.muted;
        ctx.globalAlpha = 0.65;
        ctx.fillText(lineNum, px + 12, y);
        ctx.globalAlpha = 1;
      }
      const x0 = px + gutterW;
      const line = lines[i];
      if (!s.highlight) {
        ctx.fillStyle = theme.text;
        ctx.fillText(line, x0, y);
      } else {
        const tokens = tokenize(line);
        let x = x0;
        for (const tok of tokens) {
          ctx.fillStyle = tok.type==='keyword'?theme.keyword : tok.type==='string'?theme.string : tok.type==='number'?theme.number : tok.type==='comment'?theme.comment : tok.type==='accent'?theme.accent : tok.type==='func'?theme.func : theme.text;
          ctx.fillText(tok.text, x, y);
          x += ctx.measureText(tok.text).width;
        }
      }
    }

    ctx.restore();
    ctx.textBaseline = 'alphabetic';

    $('cs-meta').textContent = `Output: ${totalW} × ${totalH}px · ${lines.length} lines · ${s.themeName}`;
  }

  function shade(hex, amt) {
    try {
      const h = hex.replace('#','');
      const full = h.length===3 ? h.split('').map(c=>c+c).join('') : h;
      const n = [0,2,4].map(i => Math.max(0, Math.min(255, parseInt(full.slice(i,i+2),16) + Math.round(amt*255))));
      return '#' + n.map(v=>v.toString(16).padStart(2,'0')).join('');
    } catch { return hex; }
  }

  function queueRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => { renderQueued = false; render(); });
  }

  function bindRange(id, label, suffix='') {
    $(id).addEventListener('input', ()=>{ $(label).textContent = $(id).value + suffix; queueRender(); });
  }
  bindRange('cs-angle','cs-angle-val','°');
  bindRange('cs-padding','cs-padding-val','px');
  bindRange('cs-font','cs-font-val','px');
  bindRange('cs-radius','cs-radius-val','px');
  bindRange('cs-shadow','cs-shadow-val','');
  $('cs-quality').addEventListener('input', ()=>{ $('cs-quality-val').textContent = Math.round(Number($('cs-quality').value)*100)+'%'; });

  ['cs-code','cs-lang','cs-filename'].forEach(id=> $(id).addEventListener('input', queueRender));
  ['cs-theme','cs-frame','cs-bg-type','cs-color-a','cs-color-b','cs-format','cs-lines','cs-highlight'].forEach(id=> $(id).addEventListener('change', queueRender));

  $('cs-sample').addEventListener('click', () => {
    $('cs-code').value = `function greet(name) {
  const message = \`Hello, \${name}!\`;
  console.log(message);
  return {
    ok: true,
    name,
    createdAt: new Date().toISOString()
  };
}

// Try changing the theme and export as PNG
greet("Tools Maya");`;
    $('cs-lang').value = 'JavaScript';
    $('cs-filename').value = 'greet.js';
    queueRender();
    setNote('Sample code loaded. Customize the style and download.', 'var(--success)');
  });

  $('cs-clear').addEventListener('click', () => {
    $('cs-code').value = '';
    $('cs-filename').value = '';
    queueRender();
    setNote('Cleared.', 'var(--muted)');
  });

  async function exportBlob() {
    render();
    const fmt = $('cs-format').value;
    const q = fmt === 'image/png' ? undefined : Number($('cs-quality').value);
    return await new Promise(resolve => canvas.toBlob(resolve, fmt, q));
  }

  $('cs-download').addEventListener('click', async () => {
    $('cs-download').disabled = true;
    setProgress(15, 'Rendering image…');
    try {
      const blob = await exportBlob();
      if (!blob) throw new Error('Export failed');
      setProgress(85, 'Preparing download…');
      const ext = $('cs-format').value === 'image/png' ? 'png' : $('cs-format').value === 'image/jpeg' ? 'jpg' : 'webp';
      const name = ($('cs-filename').value.trim() || 'code-snippet').replace(/[^a-z0-9._-]+/gi,'-').replace(/^-+|-+$/g,'') || 'code-snippet';
      const a = document.createElement('a');
      const url = URL.createObjectURL(blob);
      a.href=url; a.download = `${name}.${ext}`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(()=>{ try{URL.revokeObjectURL(url);}catch{} }, 1200);
      setProgress(100, 'Done');
      setNote('Image downloaded. Your code never left your device.', 'var(--success)');
      setTimeout(hideProgress, 900);
    } catch (err) {
      console.error(err);
      setNote('Could not export image. Please try again.', 'var(--danger)');
      hideProgress();
    }
    $('cs-download').disabled = false;
  });

  $('cs-copy').addEventListener('click', async () => {
    try {
      setProgress(25, 'Copying image…');
      render();
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('No blob');
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setProgress(100, 'Copied');
        setNote('Image copied to clipboard.', 'var(--success)');
      } else {
        const a=document.createElement('a'); const url=URL.createObjectURL(blob);
        a.href=url; a.download='code-snippet.png'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(()=>{try{URL.revokeObjectURL(url);}catch{}},1200);
        setNote('Clipboard not available here — downloaded PNG instead.', 'var(--muted)');
      }
      setTimeout(hideProgress, 800);
    } catch (err) {
      console.error(err);
      setNote('Copy failed. Use Download instead.', 'var(--danger)');
      hideProgress();
    }
  });

  // initial
  $('cs-code').value = `const tool = "Tools Maya";
const message = "Make code look shareable";

export function hello() {
  return \`\${message} with \${tool} ✨\`;
}

console.log(hello());`;
  render();
}
