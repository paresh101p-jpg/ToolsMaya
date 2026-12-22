// Tools Maya — Podcast RSS Feed Generator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Generates a valid RSS 2.0 + iTunes podcast feed XML in the browser. Output: .xml download. Works offline.

const STORAGE_KEY = 'toolsmaya-podcast-rss-feed-generator';

function escXml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function fmtDateLocalISO(d) {
  if (!d) return new Date().toISOString();
  return new Date(d).toISOString();
}

function fmtSeconds(totalSeconds) {
  if (!totalSeconds && totalSeconds !== 0) return '';
  const s = Math.max(0, Math.floor(Number(totalSeconds)));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return h + ':' + (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
  return m + ':' + (sec < 10 ? '0' : '') + sec;
}

export function mount(container) {
  if (!container) return;
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'prg-tool';
  root.style.fontFamily = 'system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
  root.style.maxWidth = '860px';
  root.style.margin = '0 auto';
  root.style.padding = '16px';
  root.style.color = '#111827';

  const style = document.createElement('style');
  style.textContent =
    '.prg-tool *{box-sizing:border-box;}'+
    '.prg-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}'+
    '.prg-title{font-size:1.25rem;font-weight:700;margin:0 0 8px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}'+
    '.prg-title em{font-weight:400;font-size:.9rem;color:#6b7280;}'+
    '.prg-field{display:flex;flex-direction:column;gap:6px;min-width:0;}'+
    '.prg-field label{font-size:.85rem;color:#374151;font-weight:600;}'+
    '.prg-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}'+
    '.prg-input:focus{outline:none;border-color:#7c3aed;}'+
    '.prg-textarea{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;resize:vertical;min-height:70px;}'+
    '.prg-textarea:focus{outline:none;border-color:#7c3aed;}'+
    '.prg-row{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start;}'+
    '.prg-col{flex:1;min-width:150px;}'+
    '.prg-btn{border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:8px 12px;font-size:.88rem;cursor:pointer;color:#111827;}'+
    '.prg-btn.primary{background:#7c3aed;color:#fff;border-color:#7c3aed;}'+
    '.prg-btn.danger{color:#b91c1c;border-color:#fca5a5;background:#fff7f7;}'+
    '.prg-btn:disabled{opacity:.6;cursor:not-allowed;}'+
    '.prg-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;}'+
    '.prg-episode{border:1px solid #e5e7eb;border-radius:12px;padding:14px;margin-bottom:10px;background:#fafafa;}'+
    '.prg-episode-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;}'+
    '.prg-episode-num{font-weight:700;color:#7c3aed;}'+
    '.prg-progress{width:100%;background:#e5e7eb;border-radius:8px;height:8px;overflow:hidden;margin:10px 0 6px;display:none;}'+
    '.prg-progress-bar{height:100%;background:#7c3aed;width:0%;transition:width .15s;}'+
    '.prg-status{font-size:.85rem;color:#6b7280;min-height:1.2em;}'+
    '.prg-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}'+
    '.prg-preview{border:1px solid #d1d5db;border-radius:10px;background:#f8fafc;padding:14px;display:none;flex-direction:column;gap:8px;margin-top:10px;}'+
    '.prg-code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.8rem;background:#f1f5f9;padding:12px;border-radius:8px;overflow:auto;max-height:300px;white-space:pre-wrap;word-wrap:break-word;}'+
    '@media (max-width:640px){.prg-card{padding:16px;}.prg-actions{flex-direction:column;}.prg-row{flex-direction:column;}}';
  root.appendChild(style);

  // ---------- Card 1: Channel details ----------
  const chCard = document.createElement('div'); chCard.className = 'prg-card';
  const chTitle = document.createElement('h2'); chTitle.className = 'prg-title';
  chTitle.innerHTML = '<span aria-hidden="true">📻</span> Podcast RSS Feed Generator <em>— free, private, offline</em>';
  chCard.appendChild(chTitle);
  const chNote = document.createElement('div'); chNote.className = 'prg-note';
  chNote.textContent = 'Create a valid RSS 2.0 + iTunes podcast feed. Add your show details and episodes below — everything stays in your browser, nothing is uploaded.';
  chCard.appendChild(chNote);

  const row1 = document.createElement('div'); row1.className = 'prg-row';
  const makeField = (id, label, type, placeholder, value) => {
    const box = document.createElement('div'); box.className = 'prg-field prg-col';
    const lab = document.createElement('label'); lab.textContent = label;
    const el = document.createElement(type === 'textarea' ? 'textarea' : 'input');
    el.id = id; if (type !== 'textarea') el.type = type; el.className = 'prg-' + (type === 'textarea' ? 'textarea' : 'input');
    if (placeholder) el.placeholder = placeholder;
    if (value !== undefined) el.value = value;
    box.appendChild(lab); box.appendChild(el); return box;
  };

  const fTitle = makeField('prg-ch-title', 'Podcast title *', 'text', 'My Awesome Podcast', '');
  const fDesc = makeField('prg-ch-desc', 'Podcast description *', 'textarea', 'A short description of your show.', '');
  const fWeb = makeField('prg-ch-web', 'Website URL', 'text', 'https://example.com', '');
  const fLang = makeField('prg-ch-lang', 'Language', 'text', 'en-US', 'en-US');
  const fAuthor = makeField('prg-ch-author', 'Author / owner name', 'text', 'Your Name', '');
  const fEmail = makeField('prg-ch-email', 'Owner email', 'email', 'you@example.com', '');
  const fCat = makeField('prg-ch-cat', 'Category', 'text', 'Technology', '');
  const fExplicit = makeField('prg-ch-explicit', 'Explicit (yes/no/clean)', 'text', 'no', 'no');
  const fITunesAuthor = makeField('prg-ch-itunes-author', 'iTunes author', 'text', 'Your Name', '');
  const fITunesSummary = makeField('prg-ch-itunes-summary', 'iTunes summary', 'textarea', 'iTunes-specific summary.', '');
  const fITunesImage = makeField('prg-ch-itunes-image', 'iTunes image URL', 'text', 'https://example.com/cover.jpg', '');

  row1.appendChild(fTitle); row1.appendChild(fDesc);
  const row2 = document.createElement('div'); row2.className = 'prg-row';
  row2.appendChild(fWeb); row2.appendChild(fLang);
  const row3 = document.createElement('div'); row3.className = 'prg-row';
  row3.appendChild(fAuthor); row3.appendChild(fEmail);
  const row4 = document.createElement('div'); row4.className = 'prg-row';
  row4.appendChild(fCat); row4.appendChild(fExplicit);
  const row5 = document.createElement('div'); row5.className = 'prg-row';
  row5.appendChild(fITunesAuthor); row5.appendChild(fITunesSummary);
  const row6 = document.createElement('div'); row6.className = 'prg-row';
  row6.appendChild(fITunesImage);

  chCard.appendChild(row1); chCard.appendChild(row2); chCard.appendChild(row3);
  chCard.appendChild(row4); chCard.appendChild(row5); chCard.appendChild(row6);
  root.appendChild(chCard);

  // ---------- Card 2: Episodes ----------
  const epCard = document.createElement('div'); epCard.className = 'prg-card';
  const epTitle = document.createElement('h2'); epTitle.className = 'prg-title';
  epTitle.innerHTML = '<span aria-hidden="true">🎙️</span> Episodes';
  epCard.appendChild(epTitle);

  const epList = document.createElement('div'); epList.id = 'prg-ep-list';
  const addBtn = document.createElement('button'); addBtn.className = 'prg-btn primary'; addBtn.textContent = '+ Add episode';
  addBtn.style.width = '100%';
  epCard.appendChild(epList);
  epCard.appendChild(addBtn);
  root.appendChild(epCard);

  // ---------- Progress ----------
  const progWrap = document.createElement('div');
  const progress = document.createElement('div'); progress.className = 'prg-progress';
  const bar = document.createElement('div'); bar.className = 'prg-progress-bar';
  progress.appendChild(bar);
  const status = document.createElement('div'); status.className = 'prg-status';
  progWrap.appendChild(progress); progWrap.appendChild(status);
  root.appendChild(progWrap);

  // ---------- Actions ----------
  const actions = document.createElement('div'); actions.className = 'prg-actions';
  const genBtn = document.createElement('button'); genBtn.className = 'prg-btn primary'; genBtn.textContent = 'Generate RSS feed'; genBtn.disabled = true;
  const dlBtn = document.createElement('button'); dlBtn.className = 'prg-btn primary'; dlBtn.textContent = 'Download feed.xml'; dlBtn.disabled = true; dlBtn.style.display = 'none';
  const copyBtn = document.createElement('button'); copyBtn.className = 'prg-btn'; copyBtn.textContent = 'Copy shareable link'; copyBtn.disabled = true;
  actions.appendChild(genBtn); actions.appendChild(dlBtn); actions.appendChild(copyBtn);
  root.appendChild(actions);

  // ---------- Preview ----------
  const prevCard = document.createElement('div'); prevCard.className = 'prg-card';
  const prevTitle = document.createElement('div'); prevTitle.style.fontWeight = '700'; prevTitle.style.marginBottom = '8px'; prevTitle.textContent = 'Generated RSS feed preview';
  prevCard.appendChild(prevTitle);
  const preview = document.createElement('div'); preview.className = 'prg-preview';
  const code = document.createElement('div'); code.className = 'prg-code';
  preview.appendChild(code);
  prevCard.appendChild(preview);
  root.appendChild(prevCard);

  const note = document.createElement('div'); note.className = 'prg-note';
  note.textContent = 'Publish the downloaded feed.xml to any podcast platform (Apple Podcasts, Spotify, Google Podcasts, etc.). Host your audio files separately — this tool only generates the feed XML.';
  root.appendChild(note);

  container.appendChild(root);

  // ---------- State ----------
  let episodes = []; // array of {title, desc, audio, duration, pubDate, explicit, type, season, episode}
  let nextNum = 1;

  function setBusy(busy) {
    genBtn.disabled = busy || episodes.length === 0;
    fTitle.disabled = busy; fDesc.disabled = busy; fWeb.disabled = busy; fLang.disabled = busy;
    fAuthor.disabled = busy; fEmail.disabled = busy; fCat.disabled = busy; fExplicit.disabled = busy;
    fITunesAuthor.disabled = busy; fITunesSummary.disabled = busy; fITunesImage.disabled = busy;
    addBtn.disabled = busy;
    document.querySelectorAll('.prg-input, .prg-textarea, .prg-btn.danger').forEach(el => { el.disabled = busy; });
  }
  function showProgress(show) { progress.style.display = show ? 'block' : 'none'; bar.style.width = '0%'; }
  function setProgress(pct, msg) { bar.style.width = Math.round(Math.min(100, Math.max(0, pct))) + '%'; if (msg) status.textContent = msg; }

  function makeEpisodeCard(num) {
    const card = document.createElement('div'); card.className = 'prg-episode';
    const header = document.createElement('div'); header.className = 'prg-episode-header';
    const numSpan = document.createElement('span'); numSpan.className = 'prg-episode-num'; numSpan.textContent = 'Episode #' + num;
    const delBtn = document.createElement('button'); delBtn.className = 'prg-btn danger'; delBtn.textContent = '✕ Remove';
    header.appendChild(numSpan); header.appendChild(delBtn);
    card.appendChild(header);

    const f = {};
    f.title = makeField('prg-ep-title-' + num, 'Episode title *', 'text', 'Episode title', '');
    f.desc = makeField('prg-ep-desc-' + num, 'Episode description *', 'textarea', 'What is this episode about?', '');
    f.audio = makeField('prg-ep-audio-' + num, 'Audio file URL *', 'text', 'https://example.com/episode.mp3', '');
    f.duration = makeField('prg-ep-duration-' + num, 'Duration (seconds)', 'text', '3600', '');
    f.pubDate = makeField('prg-ep-date-' + num, 'Publish date', 'text', '2026-12-19', '');
    f.explicit = makeField('prg-ep-explicit-' + num, 'Explicit (yes/no/clean)', 'text', 'no', 'no');
    f.type = makeField('prg-ep-type-' + num, 'Type', 'text', 'full', 'full');
    f.season = makeField('prg-ep-season-' + num, 'Season', 'text', '1', '');
    f.episode = makeField('prg-ep-episode-' + num, 'Episode number', 'text', String(num), '');

    const rowA = document.createElement('div'); rowA.className = 'prg-row';
    rowA.appendChild(f.title); rowA.appendChild(f.desc);
    card.appendChild(rowA);
    const rowB = document.createElement('div'); rowB.className = 'prg-row';
    rowB.appendChild(f.audio); rowB.appendChild(f.duration);
    card.appendChild(rowB);
    const rowC = document.createElement('div'); rowC.className = 'prg-row';
    rowC.appendChild(f.pubDate); rowC.appendChild(f.explicit);
    card.appendChild(rowC);
    const rowD = document.createElement('div'); rowD.className = 'prg-row';
    rowD.appendChild(f.type); rowD.appendChild(f.season); rowD.appendChild(f.episode);
    card.appendChild(rowD);

    delBtn.addEventListener('click', () => {
      card.remove();
      episodes = episodes.filter(ep => ep.num !== num);
      renumber();
      updateGen();
    });

    const inputs = card.querySelectorAll('.prg-input, .prg-textarea');
    inputs.forEach(el => el.addEventListener('input', () => {
      const ep = episodes.find(e => e.num === num);
      if (ep) {
        ep.title = f.title.value; ep.desc = f.desc.value; ep.audio = f.audio.value;
        ep.duration = f.duration.value; ep.pubDate = f.pubDate.value; ep.explicit = f.explicit.value;
        ep.type = f.type.value; ep.season = f.season.value; ep.episode = f.episode.value;
      }
      updateGen();
    }));

    return { card, num, fields: f };
  }

  function addEpisode() {
    const num = nextNum++;
    const ep = makeEpisodeCard(num);
    epList.appendChild(ep.card);
    episodes.push({ num, title: '', desc: '', audio: '', duration: '', pubDate: '', explicit: 'no', type: 'full', season: '', episode: String(num) });
    updateGen();
  }

  function renumber() {
    const cards = epList.querySelectorAll('.prg-episode');
    let i = 1;
    cards.forEach(c => {
      const span = c.querySelector('.prg-episode-num');
      if (span) span.textContent = 'Episode #' + i;
      i++;
    });
    nextNum = i;
    episodes.forEach((ep, idx) => { ep.num = idx + 1; ep.episode = String(idx + 1); });
  }

  function updateGen() {
    genBtn.disabled = episodes.length === 0 || document.querySelector('#prg-ch-title').value.trim() === '' || document.querySelector('#prg-ch-desc').value.trim() === '';
    dlBtn.style.display = 'none'; dlBtn.disabled = true;
    preview.style.display = 'none'; code.textContent = '';
    copyBtn.disabled = true;
  }

  addBtn.addEventListener('click', addEpisode);

  // ---------- RSS generation ----------
  function pubDateStr(d) {
    if (!d) return new Date().toUTCString();
    return new Date(d).toUTCString();
  }

  function buildRSS() {
    const ch = {
      title: document.querySelector('#prg-ch-title').value.trim(),
      desc: document.querySelector('#prg-ch-desc').value.trim(),
      web: document.querySelector('#prg-ch-web').value.trim(),
      lang: document.querySelector('#prg-ch-lang').value.trim() || 'en-US',
      author: document.querySelector('#prg-ch-author').value.trim(),
      email: document.querySelector('#prg-ch-email').value.trim(),
      cat: document.querySelector('#prg-ch-cat').value.trim(),
      explicit: document.querySelector('#prg-ch-explicit').value.trim() || 'no',
      itunesAuthor: document.querySelector('#prg-ch-itunes-author').value.trim(),
      itunesSummary: document.querySelector('#prg-ch-itunes-summary').value.trim(),
      itunesImage: document.querySelector('#prg-ch-itunes-image').value.trim()
    };

    const lines = [];
    lines.push('<?xml version="1.0" encoding="UTF-8"?>');
    lines.push('<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd">');
    lines.push('  <channel>');
    lines.push('    <title>' + escXml(ch.title) + '</title>');
    lines.push('    <description>' + escXml(ch.desc) + '</description>');
    if (ch.web) lines.push('    <link>' + escXml(ch.web) + '</link>');
    lines.push('    <language>' + escXml(ch.lang) + '</language>');
    if (ch.author) lines.push('    <managingEditor>' + escXml(ch.author) + '</managingEditor>');
    if (ch.email) lines.push('    <webMaster>' + escXml(ch.email) + '</webMaster>');
    if (ch.cat) lines.push('    <category>' + escXml(ch.cat) + '</category>');
    lines.push('    <lastBuildDate>' + pubDateStr(new Date()) + '</lastBuildDate>');
    if (ch.itunesAuthor) lines.push('    <itunes:author>' + escXml(ch.itunesAuthor) + '</itunes:author>');
    if (ch.itunesSummary) lines.push('    <itunes:summary>' + escXml(ch.itunesSummary) + '</itunes:summary>');
    if (ch.itunesImage) lines.push('    <itunes:image href="' + escXml(ch.itunesImage) + '"/>');
    lines.push('    <itunes:explicit>' + escXml(ch.explicit) + '</itunes:explicit>');
    lines.push('    <itunes:type>episodic</itunes:type>');

    let done = 0;
    const total = Math.max(1, episodes.length);
    for (const ep of episodes) {
      const pub = ep.pubDate ? pubDateStr(ep.pubDate) : pubDateStr(new Date());
      lines.push('    <item>');
      lines.push('      <title>' + escXml(ep.title) + '</title>');
      lines.push('      <description>' + escXml(ep.desc) + '</description>');
      if (ep.audio) {
        lines.push('      <link>' + escXml(ep.audio) + '</link>');
        lines.push('      <enclosure url="' + escXml(ep.audio) + '" type="audio/mpeg" />');
      }
      lines.push('      <pubDate>' + pub + '</pubDate>');
      if (ep.duration) lines.push('      <itunes:duration>' + escXml(ep.duration) + '</itunes:duration>');
      lines.push('      <itunes:explicit>' + escXml(ep.explicit || 'no') + '</itunes:explicit>');
      lines.push('      <itunes:type>' + escXml(ep.type || 'full') + '</itunes:type>');
      if (ep.season) lines.push('      <itunes:season>' + escXml(ep.season) + '</itunes:season>');
      if (ep.episode) lines.push('      <itunes:episode>' + escXml(ep.episode) + '</itunes:episode>');
      lines.push('    </item>');
      done++;
      setProgress(40 + Math.round(done / total * 50), 'Building feed… ' + Math.round(done / total * 100) + '%');
    }

    lines.push('  </channel>');
    lines.push('</rss>');
    return lines.join('\n') + '\n';
  }

  genBtn.addEventListener('click', async () => {
    setBusy(true); showProgress(true); setProgress(0, 'Validating…');
    status.textContent = 'Generating feed…';
    try {
      setProgress(20, 'Reading inputs…');
      await new Promise(r => setTimeout(r, 10));
      const xml = buildRSS();
      setProgress(90, 'Ready.');
      code.textContent = xml;
      preview.style.display = 'block';
      dlBtn.style.display = 'inline-block';
      dlBtn.disabled = false;
      const blob = new Blob([xml], { type: 'application/rss+xml' });
      const url = URL.createObjectURL(blob);
      dlBtn.onclick = null;
      dlBtn.href = url;
      dlBtn.download = 'podcast-feed.xml';
      status.textContent = 'Feed generated.';
      copyBtn.disabled = false;
      setProgress(100, 'Done.');
    } catch (err) {
      showProgress(false); status.textContent = 'Generation failed: ' + (err && err.message ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  });

  copyBtn.addEventListener('click', () => {
    const url = new URL(location.origin + '/?tool=podcast-rss-feed-generator');
    const text = url.toString();
    const done = () => { copyBtn.textContent = 'Copied!'; setTimeout(() => { copyBtn.textContent = 'Copy shareable link'; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fb);
    } else fb();
    function fb() {
      const ta = document.createElement('textarea'); ta.value = text;
      ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  });

  // URL param prefill (optional)
  try {
    const sp = new URLSearchParams(location.search);
    // no prefill needed for now
  } catch (e) {}
}
