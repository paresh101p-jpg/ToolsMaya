export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:860px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const btnPrimary = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;font-size:0.9rem;';
  const btnGhost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  // Input card
  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:14px;';

  const title = document.createElement('div');
  title.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text,#f3f4f6);';
  title.textContent = 'XML Sitemap Generator (Unlimited)';

  const sub = document.createElement('div');
  sub.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:-6px;';
  sub.textContent = 'Paste your URLs (one per line). Everything runs in your browser — no uploads, no limits.';

  const urlsArea = document.createElement('textarea');
  urlsArea.rows = 10;
  urlsArea.placeholder = 'https://example.com/\nhttps://example.com/about\nhttps://example.com/contact\nhttps://example.com/blog/my-post';
  urlsArea.style.cssText = inputStyle + 'font-family:monospace;resize:vertical;min-height:160px;';

  const optionsGrid = document.createElement('div');
  optionsGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;';

  const freqSel = document.createElement('select');
  freqSel.style.cssText = inputStyle;
  [
    { v: '', t: 'None (omit)' },
    { v: 'always', t: 'always' },
    { v: 'hourly', t: 'hourly' },
    { v: 'daily', t: 'daily' },
    { v: 'weekly', t: 'weekly' },
    { v: 'monthly', t: 'monthly' },
    { v: 'yearly', t: 'yearly' },
    { v: 'never', t: 'never' },
  ].forEach(o => {
    const opt = document.createElement('option');
    opt.value = o.v; opt.textContent = o.t;
    if (o.v === 'weekly') opt.selected = true;
    freqSel.appendChild(opt);
  });

  const prioSel = document.createElement('select');
  prioSel.style.cssText = inputStyle;
  ['', '1.0','0.9','0.8','0.7','0.6','0.5','0.4','0.3','0.2','0.1','0.0'].forEach(v => {
    const opt = document.createElement('option');
    opt.value = v; opt.textContent = v === '' ? 'None (omit)' : v;
    if (v === '0.8') opt.selected = true;
    prioSel.appendChild(opt);
  });

  const lastmodSel = document.createElement('select');
  lastmodSel.style.cssText = inputStyle;
  [
    { v: 'today', t: "Today’s date" },
    { v: 'custom', t: 'Custom date' },
    { v: 'none', t: 'None (omit)' },
  ].forEach(o => {
    const opt = document.createElement('option');
    opt.value = o.v; opt.textContent = o.t;
    lastmodSel.appendChild(opt);
  });

  const customDate = document.createElement('input');
  customDate.type = 'date';
  customDate.style.cssText = inputStyle + 'display:none;';
  const todayIso = new Date().toISOString().slice(0,10);
  customDate.value = todayIso;

  const lastmodWrap = document.createElement('div');
  const lastmodLabel = document.createElement('label');
  lastmodLabel.textContent = 'Last Modified';
  lastmodLabel.style.cssText = labelStyle;
  lastmodWrap.appendChild(lastmodLabel);
  lastmodWrap.appendChild(lastmodSel);
  lastmodWrap.appendChild(customDate);

  optionsGrid.appendChild(makeField('Default Change Frequency', freqSel));
  optionsGrid.appendChild(makeField('Default Priority', prioSel));
  optionsGrid.appendChild(lastmodWrap);

  // toggles
  const toggles = document.createElement('div');
  toggles.style.cssText = 'display:flex;flex-wrap:wrap;gap:14px;align-items:center;';

  function makeToggle(text, checked) {
    const lbl = document.createElement('label');
    lbl.style.cssText = 'display:inline-flex;gap:8px;align-items:center;font-size:0.85rem;color:var(--text-muted,#9aa4b2);cursor:pointer;';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = checked;
    cb.style.cssText = 'width:16px;height:16px;accent-color:#6366f1;';
    const span = document.createElement('span');
    span.textContent = text;
    lbl.appendChild(cb);
    lbl.appendChild(span);
    return { lbl, cb };
  }

  const tDedupe = makeToggle('Remove duplicate URLs', true);
  const tStrip = makeToggle('Strip trailing slash (except root)', false);
  const tHttpsOnly = makeToggle('Keep only http/https URLs', true);
  toggles.appendChild(tDedupe.lbl);
  toggles.appendChild(tStrip.lbl);
  toggles.appendChild(tHttpsOnly.lbl);

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const genBtn = document.createElement('button');
  genBtn.type = 'button';
  genBtn.textContent = 'Generate Sitemap';
  genBtn.style.cssText = btnPrimary;

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = btnGhost;

  const sampleBtn = document.createElement('button');
  sampleBtn.type = 'button';
  sampleBtn.textContent = 'Load Sample';
  sampleBtn.style.cssText = btnGhost;

  actionRow.appendChild(genBtn);
  actionRow.appendChild(sampleBtn);
  actionRow.appendChild(clearBtn);

  // progress
  const progWrap = document.createElement('div');
  progWrap.style.cssText = 'display:none;gap:8px;align-items:center;';
  const progTrack = document.createElement('div');
  progTrack.style.cssText = 'flex:1;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progBar = document.createElement('div');
  progBar.style.cssText = 'height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .15s ease;';
  progTrack.appendChild(progBar);
  const progText = document.createElement('span');
  progText.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:42px;text-align:right;';
  progText.textContent = '0%';
  progWrap.appendChild(progTrack);
  progWrap.appendChild(progText);

  const statusMsg = document.createElement('div');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;';

  inCard.appendChild(title);
  inCard.appendChild(sub);
  inCard.appendChild(makeField('Your URLs (one per line)', urlsArea));
  inCard.appendChild(optionsGrid);
  inCard.appendChild(toggles);
  inCard.appendChild(actionRow);
  inCard.appendChild(progWrap);
  inCard.appendChild(statusMsg);

  // Output card
  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outHeader = document.createElement('div');
  outHeader.style.cssText = 'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;';
  const outTitle = document.createElement('div');
  outTitle.style.cssText = 'font-size:0.95rem;font-weight:700;color:var(--text,#f3f4f6);';
  outTitle.textContent = 'Generated sitemap.xml';
  const stats = document.createElement('div');
  stats.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
  stats.textContent = '0 URLs';
  outHeader.appendChild(outTitle);
  outHeader.appendChild(stats);

  const outArea = document.createElement('textarea');
  outArea.rows = 14;
  outArea.readOnly = true;
  outArea.placeholder = 'Your sitemap.xml will appear here...';
  outArea.style.cssText = inputStyle + 'font-family:monospace;resize:vertical;color:#86efac;min-height:220px;';

  const outActions = document.createElement('div');
  outActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy XML';
  copyBtn.style.cssText = btnPrimary;

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = 'Download sitemap.xml';
  dlBtn.style.cssText = btnGhost;

  const copyMsg = document.createElement('span');
  copyMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  outActions.appendChild(copyBtn);
  outActions.appendChild(dlBtn);
  outActions.appendChild(copyMsg);

  const note = document.createElement('div');
  note.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  note.textContent = 'Tip: A single sitemap supports up to 50,000 URLs and 50 MB (uncompressed). For bigger sites, split into multiple sitemaps and use a sitemap index.';

  outCard.appendChild(outHeader);
  outCard.appendChild(outArea);
  outCard.appendChild(outActions);
  outCard.appendChild(note);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function setProgress(pct, show) {
    progWrap.style.display = show ? 'flex' : 'none';
    const v = Math.max(0, Math.min(100, Math.round(pct)));
    progBar.style.width = v + '%';
    progText.textContent = v + '%';
  }

  function normalizeUrl(raw, stripTrailing) {
    let u = raw.trim();
    if (!u) return '';
    // add scheme if missing but looks like domain
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(u)) {
      if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(u)) u = 'https://' + u;
    }
    let urlObj;
    try { urlObj = new URL(u); } catch { return ''; }
    if (tHttpsOnly.cb.checked && !/^https?:$/i.test(urlObj.protocol)) return '';
    // normalize
    urlObj.hash = '';
    let out = urlObj.toString();
    if (stripTrailing) {
      // strip trailing slash except origin root
      if (urlObj.pathname !== '/' && out.endsWith('/')) out = out.slice(0, -1);
    }
    return out;
  }

  function escapeXml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }

  function getLastmod() {
    const mode = lastmodSel.value;
    if (mode === 'none') return '';
    if (mode === 'custom') return customDate.value || '';
    return new Date().toISOString().slice(0,10);
  }

  lastmodSel.addEventListener('change', () => {
    customDate.style.display = lastmodSel.value === 'custom' ? 'block' : 'none';
  });

  async function generate() {
    const rawLines = urlsArea.value.split(/\r?\n/);
    const total = rawLines.length;
    setProgress(0, true);
    statusMsg.textContent = 'Processing URLs...';
    genBtn.disabled = true;
    genBtn.style.opacity = '0.7';

    const stripTrailing = tStrip.cb.checked;
    const dedupe = tDedupe.cb.checked;
    const seen = new Set();
    const valid = [];
    let invalid = 0;
    let duplicates = 0;

    // process in chunks so progress renders
    const chunkSize = 200;
    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i];
      const trimmed = line.trim();
      if (trimmed) {
        const norm = normalizeUrl(trimmed, stripTrailing);
        if (!norm) {
          invalid++;
        } else if (dedupe && seen.has(norm)) {
          duplicates++;
        } else {
          seen.add(norm);
          valid.push(norm);
        }
      }
      if (i % chunkSize === 0) {
        const pct = total === 0 ? 100 : ((i + 1) / total) * 80;
        setProgress(pct, true);
        await new Promise(r => setTimeout(r, 0));
      }
    }

    setProgress(85, true);
    await new Promise(r => setTimeout(r, 0));

    const lastmod = getLastmod();
    const changefreq = freqSel.value;
    const priority = prioSel.value;

    const parts = [];
    parts.push('<?xml version="1.0" encoding="UTF-8"?>');
    parts.push('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    for (let i = 0; i < valid.length; i++) {
      const loc = escapeXml(valid[i]);
      parts.push('  <url>');
      parts.push('    <loc>' + loc + '</loc>');
      if (lastmod) parts.push('    <lastmod>' + escapeXml(lastmod) + '</lastmod>');
      if (changefreq) parts.push('    <changefreq>' + escapeXml(changefreq) + '</changefreq>');
      if (priority) parts.push('    <priority>' + escapeXml(priority) + '</priority>');
      parts.push('  </url>');
      if (i % 500 === 0 && i > 0) {
        setProgress(85 + (i / Math.max(1, valid.length)) * 14, true);
        await new Promise(r => setTimeout(r, 0));
      }
    }
    parts.push('</urlset>');

    outArea.value = parts.join('\n');
    setProgress(100, true);

    const warn50k = valid.length > 50000 ? ' ⚠️ Over 50,000 URL limit for a single sitemap.' : '';
    stats.textContent = valid.length + ' URL' + (valid.length === 1 ? '' : 's');
    statusMsg.textContent = 'Done. Valid: ' + valid.length + ' | Invalid/skipped: ' + invalid + ' | Duplicates removed: ' + duplicates + '.' + warn50k;
    copyMsg.textContent = '';

    genBtn.disabled = false;
    genBtn.style.opacity = '1';
  }

  genBtn.addEventListener('click', () => { generate(); });

  clearBtn.addEventListener('click', () => {
    urlsArea.value = '';
    outArea.value = '';
    stats.textContent = '0 URLs';
    statusMsg.textContent = 'Cleared.';
    copyMsg.textContent = '';
    setProgress(0, false);
  });

  sampleBtn.addEventListener('click', () => {
    urlsArea.value = [
      'https://example.com/',
      'https://example.com/about',
      'https://example.com/contact',
      'https://example.com/blog/',
      'https://example.com/blog/how-to-start',
      'https://example.com/pricing',
      'https://example.com/privacy-policy'
    ].join('\n');
    statusMsg.textContent = 'Sample URLs loaded. Click “Generate Sitemap”.';
  });

  copyBtn.addEventListener('click', async () => {
    if (!outArea.value.trim()) { copyMsg.textContent = 'Nothing to copy yet.'; return; }
    try {
      await navigator.clipboard.writeText(outArea.value);
      copyMsg.textContent = 'Copied!';
      setTimeout(() => { copyMsg.textContent = ''; }, 2000);
    } catch {
      outArea.focus();
      outArea.select();
      copyMsg.textContent = 'Select + copy manually (clipboard blocked).';
    }
  });

  dlBtn.addEventListener('click', () => {
    if (!outArea.value.trim()) { copyMsg.textContent = 'Generate a sitemap first.'; return; }
    const blob = new Blob([outArea.value], { type: 'application/xml;charset=utf-8' });
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = 'sitemap.xml';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    copyMsg.textContent = 'Downloaded sitemap.xml';
    setTimeout(() => { copyMsg.textContent = ''; }, 2000);
  });
}
