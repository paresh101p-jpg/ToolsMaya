/*
 * Citation Generator — 100% client-side.
 * Generate APA 7, MLA 9, Chicago (author-date), and Harvard citations
 * for websites, books, and journal articles. No uploads, no sign-up.
 */

const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const primaryBtn = 'padding:12px 16px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:0.95rem;font-weight:800;cursor:pointer;';

function clean(s){ return String(s||'').trim().replace(/\s+/g,' '); }
function splitAuthors(raw){
  const s = clean(raw);
  if (!s) return [];
  return s.split(/\s*;\s*|\s*\n\s*|\s+and\s+|\s*&\s*/i).map(x=>clean(x)).filter(Boolean);
}
function parseName(name){
  // Accept "Last, First Middle" or "First Middle Last"
  const n = clean(name);
  if (!n) return {first:'', middle:'', last:''};
  if (n.includes(',')) {
    const [last, restRaw] = n.split(',').map(x=>clean(x));
    const rest = clean(restRaw||'');
    const parts = rest.split(/\s+/).filter(Boolean);
    return { last: last||'', first: parts[0]||'', middle: parts.slice(1).join(' ') };
  }
  const parts = n.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return {first:'', middle:'', last:parts[0]};
  return { first: parts[0], middle: parts.slice(1,-1).join(' '), last: parts[parts.length-1] };
}
function initials(namePart){
  const p = clean(namePart);
  if (!p) return '';
  return p.split(/[\s-]+/).filter(Boolean).map(x=>x[0].toUpperCase()+'.').join(' ');
}
function apaAuthor(name){
  const p = parseName(name);
  if (!p.last && !p.first) return '';
  const fi = initials(p.first);
  const mi = initials(p.middle);
  const tail = [fi, mi].filter(Boolean).join(' ');
  return tail ? `${p.last}, ${tail}` : p.last;
}
function mlaAuthor(name, invert=true){
  const p = parseName(name);
  if (!p.last && !p.first) return '';
  if (!invert) return [p.first, p.middle, p.last].filter(Boolean).join(' ');
  const rest = [p.first, p.middle].filter(Boolean).join(' ');
  return rest ? `${p.last}, ${rest}` : p.last;
}
function harvardAuthor(name){
  const p = parseName(name);
  if (!p.last && !p.first) return '';
  const fi = initials(p.first);
  const mi = initials(p.middle);
  const tail = [fi, mi].filter(Boolean).join('');
  return tail ? `${p.last}, ${tail}` : p.last;
}
function joinAuthors(list, style, invertFirst){
  const arr = list.map(x=>x.trim()).filter(Boolean);
  if (!arr.length) return '';
  if (style === 'apa') {
    const formatted = arr.map(apaAuthor).filter(Boolean);
    if (formatted.length === 1) return formatted[0];
    if (formatted.length === 2) return `${formatted[0]}, & ${formatted[1]}`;
    return `${formatted.slice(0,-1).join(', ')}, & ${formatted[formatted.length-1]}`;
  }
  if (style === 'mla') {
    const formatted = arr.map((a,i)=>mlaAuthor(a, i===0)).filter(Boolean);
    if (formatted.length === 1) return formatted[0];
    if (formatted.length === 2) return `${formatted[0]}, and ${formatted[1]}`;
    return `${formatted[0]}, et al.`;
  }
  if (style === 'chicago') {
    const formatted = arr.map((a,i)=>mlaAuthor(a, i===0)).filter(Boolean);
    if (formatted.length === 1) return formatted[0];
    if (formatted.length === 2) return `${formatted[0]}, and ${formatted[1]}`;
    if (formatted.length <= 3) return `${formatted.slice(0,-1).join(', ')}, and ${formatted[formatted.length-1]}`;
    return `${formatted[0]} et al.`;
  }
  if (style === 'harvard') {
    const formatted = arr.map(harvardAuthor).filter(Boolean);
    if (formatted.length === 1) return formatted[0];
    if (formatted.length === 2) return `${formatted[0]} and ${formatted[1]}`;
    if (formatted.length === 3) return `${formatted[0]}, ${formatted[1]} and ${formatted[2]}`;
    return `${formatted[0]} et al.`;
  }
  return arr.join(', ');
}
function formatDate(iso, style){
  const s = clean(iso);
  if (!s) return '';
  const d = new Date(s);
  if (isNaN(d.getTime())) return s; // keep user text
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const day = d.getDate();
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  if (style === 'apa') return `(${year}, ${month} ${day})`;
  if (style === 'mla') return `${day} ${month.slice(0,3)}. ${year}`;
  if (style === 'chicago') return `${year}`;
  if (style === 'harvard') return `${year}`;
  return `${year}`;
}
function yearOnly(iso){
  const s = clean(iso);
  if (!s) return 'n.d.';
  const d = new Date(s);
  if (isNaN(d.getTime())) {
    const m = s.match(/\b(19|20)\d{2}\b/);
    return m ? m[0] : s;
  }
  return String(d.getFullYear());
}
function fullDate(iso){
  const s = clean(iso);
  if (!s) return '';
  const d = new Date(s);
  if (isNaN(d.getTime())) return s;
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}
function shortDate(iso){
  const s = clean(iso);
  if (!s) return '';
  const d = new Date(s);
  if (isNaN(d.getTime())) return s;
  const months = ['Jan.','Feb.','Mar.','Apr.','May','June','July','Aug.','Sept.','Oct.','Nov.','Dec.'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}
function sentenceCase(s){
  const t = clean(s);
  if (!t) return '';
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function italic(s){ return `<i>${escapeHtml(s)}</i>`; }
function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function domainFromUrl(url){
  try { return new URL(url).hostname.replace(/^www\./,''); } catch { return clean(url); }
}
function ensurePeriod(s){ const t=clean(s); if(!t) return ''; return /[.!?]$/.test(t)?t:t+'.'; }

function makeCitation(style, source, data){
  const authors = splitAuthors(data.authors);
  const authorStr = joinAuthors(authors, style, true);
  const year = yearOnly(data.date);
  const title = clean(data.title);
  const site = clean(data.siteName);
  const publisher = clean(data.publisher);
  const url = clean(data.url);
  const accessed = clean(data.accessed);
  const journal = clean(data.journal);
  const volume = clean(data.volume);
  const issue = clean(data.issue);
  const pages = clean(data.pages);
  const doi = clean(data.doi);

  let ref = '';
  let inText = '';

  const firstAuthor = authors[0] ? parseName(authors[0]) : null;
  const firstLast = firstAuthor && firstAuthor.last ? firstAuthor.last : (site || 'Source');
  const twoLast = authors.length === 2 ? (parseName(authors[1]).last || 'Author') : '';
  const etal = authors.length > 2;

  if (style === 'apa') {
    const a = authorStr || site || 'Author';
    const datePart = clean(data.date) ? formatDate(data.date,'apa') : '(n.d.)';
    if (source === 'website') {
      ref = `${a}. ${datePart}. ${italic(title || 'Untitled page')}. ${site ? escapeHtml(site)+'. ' : ''}${url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" style="color:var(--primary);word-break:break-all;">${escapeHtml(url)}</a>` : ''}`.trim();
    } else if (source === 'book') {
      ref = `${a}. ${clean(data.date)?`(${year}).`:'(n.d.).'} ${italic(title || 'Untitled book')}. ${publisher ? escapeHtml(publisher)+'.' : ''}`.trim();
    } else { // journal
      const volIssue = volume ? `, ${italic(volume)}${issue ? `(${escapeHtml(issue)})` : ''}` : '';
      const pg = pages ? `, ${escapeHtml(pages)}` : '';
      const doiUrl = doi ? (doi.startsWith('http') ? doi : `https://doi.org/${doi}`) : url;
      ref = `${a}. ${clean(data.date)?`(${year}).`:'(n.d.).'} ${escapeHtml(title || 'Untitled article')}. ${italic(journal || 'Journal')}${volIssue}${pg}. ${doiUrl ? `<a href="${escapeHtml(doiUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--primary);word-break:break-all;">${escapeHtml(doiUrl)}</a>` : ''}`.trim();
    }
    if (authors.length === 0) inText = `(${site || 'Title'}, ${year})`;
    else if (authors.length === 1) inText = `(${firstLast}, ${year})`;
    else if (authors.length === 2) inText = `(${firstLast} & ${twoLast}, ${year})`;
    else inText = `(${firstLast} et al., ${year})`;
  }

  if (style === 'mla') {
    const a = authorStr ? escapeHtml(authorStr)+'. ' : '';
    if (source === 'website') {
      const date = clean(data.date) ? escapeHtml(shortDate(data.date))+', ' : '';
      ref = `${a}"${escapeHtml(title || 'Untitled Page')}." ${site?italic(site)+', ':''}${date}${url?`<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" style="color:var(--primary);word-break:break-all;">${escapeHtml(url)}</a>. `:''}${accessed?`Accessed ${escapeHtml(fullDate(accessed))}.`:''}`.trim();
    } else if (source === 'book') {
      ref = `${a}${italic(title || 'Untitled Book')}. ${publisher?escapeHtml(publisher)+', ':''}${clean(data.date)?escapeHtml(year)+'.':''}`.trim();
    } else {
      ref = `${a}"${escapeHtml(title || 'Untitled Article')}." ${italic(journal || 'Journal')}${volume?`, vol. ${escapeHtml(volume)}`:''}${issue?`, no. ${escapeHtml(issue)}`:''}${clean(data.date)?`, ${escapeHtml(year)}`:''}${pages?`, pp. ${escapeHtml(pages)}`:''}. ${doi?`<a href="${escapeHtml(doi.startsWith('http')?doi:'https://doi.org/'+doi)}" target="_blank" rel="noopener noreferrer" style="color:var(--primary);word-break:break-all;">${escapeHtml(doi.startsWith('http')?doi:'https://doi.org/'+doi)}</a>.`: (url?`<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" style="color:var(--primary);word-break:break-all;">${escapeHtml(url)}</a>.`:'')}`.trim();
    }
    if (authors.length === 0) inText = `("${(title || site || 'Title').slice(0,30)}")`;
    else if (authors.length === 1) inText = `(${firstLast})`;
    else if (authors.length === 2) inText = `(${firstLast} and ${twoLast})`;
    else inText = `(${firstLast} et al.)`;
  }

  if (style === 'chicago') {
    const a = authorStr ? escapeHtml(authorStr)+'. ' : '';
    if (source === 'website') {
      ref = `${a}"${escapeHtml(title || 'Untitled Page')}." ${site?escapeHtml(site)+'. ':''}${clean(data.date)?escapeHtml(fullDate(data.date))+'. ':''}${url?`<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" style="color:var(--primary);word-break:break-all;">${escapeHtml(url)}</a>.`:''}`.trim();
    } else if (source === 'book') {
      ref = `${a}${italic(title || 'Untitled Book')}. ${publisher?escapeHtml(publisher)+', ':''}${clean(data.date)?escapeHtml(year)+'.':''}`.trim();
    } else {
      ref = `${a}"${escapeHtml(title || 'Untitled Article')}." ${italic(journal || 'Journal')} ${volume?escapeHtml(volume):''}${issue?`, no. ${escapeHtml(issue)}`:''} (${clean(data.date)?escapeHtml(year):'n.d.'})${pages?`: ${escapeHtml(pages)}`:''}. ${doi?escapeHtml(doi.startsWith('http')?doi:'https://doi.org/'+doi):escapeHtml(url)}`.trim();
    }
    if (authors.length === 0) inText = `(${site || title || 'Source'}, ${year})`;
    else if (authors.length === 1) inText = `(${firstLast} ${year})`;
    else if (authors.length === 2) inText = `(${firstLast} and ${twoLast} ${year})`;
    else inText = `(${firstLast} et al. ${year})`;
  }

  if (style === 'harvard') {
    const a = authorStr || site || 'Anon.';
    if (source === 'website') {
      ref = `${escapeHtml(a)} (${escapeHtml(year)}) ${italic(title || 'Untitled page')}. Available at: ${url?`<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" style="color:var(--primary);word-break:break-all;">${escapeHtml(url)}</a>`:'[URL]'}${accessed?` (Accessed: ${escapeHtml(fullDate(accessed))})`:''}.`.trim();
    } else if (source === 'book') {
      ref = `${escapeHtml(a)} (${escapeHtml(year)}) ${italic(title || 'Untitled book')}. ${publisher?escapeHtml(publisher)+'.':''}`.trim();
    } else {
      const doiUrl = doi ? (doi.startsWith('http') ? doi : `https://doi.org/${doi}`) : url;
      ref = `${escapeHtml(a)} (${escapeHtml(year)}) '${escapeHtml(title || 'Untitled article')}', ${italic(journal || 'Journal')}${volume?`, ${escapeHtml(volume)}`:''}${issue?`(${escapeHtml(issue)})`:''}${pages?`, pp. ${escapeHtml(pages)}`:''}. ${doiUrl?`Available at: <a href="${escapeHtml(doiUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--primary);word-break:break-all;">${escapeHtml(doiUrl)}</a>.`:''}`.trim();
    }
    if (authors.length === 0) inText = `(${site || 'Anon.'}, ${year})`;
    else if (authors.length === 1) inText = `(${firstLast}, ${year})`;
    else if (authors.length === 2) inText = `(${firstLast} and ${twoLast}, ${year})`;
    else inText = `(${firstLast} et al., ${year})`;
  }

  return { ref, inText };
}

export function mount(container) {
  const state = {
    style: 'apa',
    source: 'website',
    authors: '',
    title: '',
    siteName: '',
    url: '',
    publisher: '',
    date: '',
    accessed: '',
    journal: '',
    volume: '',
    issue: '',
    pages: '',
    doi: '',
    citations: [], // {id, style, source, ref, inText, plain}
  };

  container.innerHTML = `
    <div class="fade-in" style="max-width:980px;margin:0 auto;">
      <div class="card" style="padding:18px;display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div>
            <div style="display:inline-flex;align-items:center;gap:8px;padding:6px 10px;border-radius:999px;background:rgba(var(--accent-rgb),0.12);color:var(--primary);font-size:0.78rem;font-weight:800;margin-bottom:8px;">100% client-side • No sign-up</div>
            <h2 style="margin:0 0 6px 0;font-size:1.3rem;color:var(--text);">Citation Generator</h2>
            <p style="margin:0;color:var(--muted);font-size:0.9rem;line-height:1.6;">Create APA 7, MLA 9, Chicago (author-date), and Harvard citations for websites, books, and journal articles. Copy the reference or in-text citation instantly.</p>
          </div>
          <button id="cg-reset" style="${smallBtn}">Reset form</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">
          <label style="font-size:0.85rem;font-weight:700;color:var(--text);">Citation style
            <select id="cg-style" style="${inputStyle}">
              <option value="apa">APA 7th edition</option>
              <option value="mla">MLA 9th edition</option>
              <option value="chicago">Chicago (author-date)</option>
              <option value="harvard">Harvard</option>
            </select>
          </label>
          <label style="font-size:0.85rem;font-weight:700;color:var(--text);">Source type
            <select id="cg-source" style="${inputStyle}">
              <option value="website">Website / Web page</option>
              <option value="book">Book</option>
              <option value="journal">Journal article</option>
            </select>
          </label>
        </div>

        <div id="cg-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;"></div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <button id="cg-generate" style="${primaryBtn}">Generate citation</button>
          <button id="cg-add" style="${smallBtn}">Add to list</button>
          <span id="cg-msg" style="font-size:0.82rem;color:var(--muted);"></span>
        </div>
      </div>

      <div class="card" style="padding:18px;margin-top:14px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div>
            <h3 style="margin:0 0 4px 0;font-size:1.05rem;color:var(--text);">Your citation</h3>
            <p style="margin:0;color:var(--muted);font-size:0.82rem;">Review before submitting. Citation rules can vary by instructor or publisher.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="cg-copy-ref" style="${smallBtn}">Copy reference</button>
            <button id="cg-copy-intext" style="${smallBtn}">Copy in-text</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr;gap:12px;">
          <div style="padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);">
            <div style="font-size:0.72rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px;">Reference list entry</div>
            <div id="cg-ref" style="font-size:0.96rem;line-height:1.75;color:var(--text);word-break:break-word;min-height:28px;"></div>
          </div>
          <div style="padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);">
            <div style="font-size:0.72rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px;">In-text citation</div>
            <div id="cg-intext" style="font-size:1rem;line-height:1.6;color:var(--text);font-weight:600;min-height:24px;"></div>
          </div>
        </div>
      </div>

      <div class="card" style="padding:18px;margin-top:14px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div>
            <h3 style="margin:0 0 4px 0;font-size:1.05rem;color:var(--text);">Citation list</h3>
            <p style="margin:0;color:var(--muted);font-size:0.82rem;">Build a quick bibliography. Stored only in this page until you refresh.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="cg-copy-all" style="${smallBtn}">Copy all</button>
            <button id="cg-clear-list" style="${smallBtn}">Clear list</button>
          </div>
        </div>
        <div id="cg-list" style="display:flex;flex-direction:column;gap:10px;"></div>
      </div>

      <div style="margin-top:12px;font-size:0.78rem;color:var(--muted);line-height:1.6;">
        <strong>Privacy:</strong> Everything runs in your browser. Your sources are not uploaded or stored on a server.
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const form = $('cg-form');
  const msg = $('cg-msg');

  function setMsg(text, color) { msg.textContent = text; msg.style.color = color || 'var(--muted)'; }

  function field(id, label, placeholder, type='text', value='', hint='') {
    return `
      <label style="font-size:0.85rem;font-weight:700;color:var(--text);">${label}
        <input id="${id}" type="${type}" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}" style="${inputStyle}" />
        ${hint ? `<div style="margin-top:5px;font-size:0.74rem;color:var(--muted);font-weight:500;line-height:1.45;">${hint}</div>` : ''}
      </label>`;
  }

  function renderForm() {
    const s = state.source;
    const commonAuthors = field('cg-authors','Author(s)', 'e.g. Smith, John A.; Jane Doe', 'text', state.authors, 'Separate multiple authors with semicolons. Use "Last, First" or "First Last".');
    const title = field('cg-title', s==='journal' ? 'Article title' : (s==='book' ? 'Book title' : 'Page title'), s==='journal'?'Article title':'Title', 'text', state.title);
    const date = field('cg-date', s==='book' ? 'Publication year/date' : 'Publication date', 'YYYY-MM-DD or year', 'text', state.date, 'Use a full date if known (YYYY-MM-DD). Year is enough for books.');
    const url = field('cg-url', s==='journal' ? 'Article URL / DOI link (optional)' : 'URL', 'https://...', 'url', state.url);
    let html = commonAuthors + title;
    if (s === 'website') {
      html += field('cg-site','Website name','e.g. BBC, Wikipedia','text', state.siteName);
      html += date;
      html += url;
      html += field('cg-accessed','Accessed date (optional)','YYYY-MM-DD','text', state.accessed,'Useful for MLA/Harvard web citations.');
    } else if (s === 'book') {
      html += field('cg-publisher','Publisher','e.g. Penguin Random House','text', state.publisher);
      html += date;
      html += url;
    } else {
      html += field('cg-journal','Journal name','e.g. Nature','text', state.journal);
      html += field('cg-volume','Volume','e.g. 12','text', state.volume);
      html += field('cg-issue','Issue (optional)','e.g. 3','text', state.issue);
      html += field('cg-pages','Pages (optional)','e.g. 45-67','text', state.pages);
      html += date;
      html += field('cg-doi','DOI (optional)','10.xxxx/xxxxx or full DOI URL','text', state.doi);
      html += url;
    }
    form.innerHTML = html;
    bindForm();
  }

  function readForm() {
    const g = (id) => { const el = $(id); return el ? el.value : ''; };
    state.authors = g('cg-authors');
    state.title = g('cg-title');
    state.siteName = g('cg-site');
    state.url = g('cg-url');
    state.publisher = g('cg-publisher');
    state.date = g('cg-date');
    state.accessed = g('cg-accessed');
    state.journal = g('cg-journal');
    state.volume = g('cg-volume');
    state.issue = g('cg-issue');
    state.pages = g('cg-pages');
    state.doi = g('cg-doi');
  }

  function bindForm() {
    form.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', () => { readForm(); renderOutput(); });
      inp.addEventListener('change', () => { readForm(); renderOutput(); });
    });
  }

  function currentData() {
    readForm();
    return { ...state };
  }

  function renderOutput() {
    const data = currentData();
    const { ref, inText } = makeCitation(state.style, state.source, data);
    $('cg-ref').innerHTML = ref || '<span style="color:var(--muted);">Fill in the fields above to generate a citation.</span>';
    $('cg-intext').textContent = inText || '—';
    return { ref, inText };
  }

  function plainTextFromHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g,' ').trim();
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      setMsg(`${label} copied.`, 'var(--success)');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      setMsg(`${label} copied.`, 'var(--success)');
    }
  }

  function renderList() {
    const list = $('cg-list');
    if (!state.citations.length) {
      list.innerHTML = `<div style="padding:14px;border:1px dashed var(--border-outer);border-radius:12px;color:var(--muted);font-size:0.88rem;">No citations added yet. Generate one and click “Add to list”.</div>`;
      return;
    }
    list.innerHTML = state.citations.map((c, i) => `
      <div style="padding:12px 14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);display:flex;gap:10px;align-items:flex-start;">
        <div style="min-width:26px;height:26px;border-radius:8px;background:rgba(var(--accent-rgb),0.12);color:var(--primary);display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:800;">${i+1}</div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">${escapeHtml(c.style.toUpperCase())} • ${escapeHtml(c.source)}</div>
          <div style="font-size:0.9rem;line-height:1.7;color:var(--text);word-break:break-word;">${c.ref}</div>
          <div style="margin-top:6px;font-size:0.8rem;color:var(--muted);">In-text: <span style="color:var(--text);font-weight:600;">${escapeHtml(c.inText)}</span></div>
        </div>
        <button data-del="${c.id}" style="${smallBtn};padding:8px 10px;flex:0 0 auto;">Remove</button>
      </div>
    `).join('');
    list.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.citations = state.citations.filter(x => x.id !== btn.getAttribute('data-del'));
        renderList();
      });
    });
  }

  // events
  $('cg-style').addEventListener('change', (e) => { state.style = e.target.value; renderOutput(); });
  $('cg-source').addEventListener('change', (e) => { state.source = e.target.value; renderForm(); renderOutput(); });

  $('cg-generate').addEventListener('click', () => { renderOutput(); setMsg('Citation generated.', 'var(--success)'); });
  $('cg-copy-ref').addEventListener('click', () => {
    const { ref } = renderOutput();
    const plain = plainTextFromHtml(ref);
    if (!plain) return setMsg('Nothing to copy yet.', 'var(--danger)');
    copyText(plain, 'Reference');
  });
  $('cg-copy-intext').addEventListener('click', () => {
    const { inText } = renderOutput();
    if (!inText || inText === '—') return setMsg('Nothing to copy yet.', 'var(--danger)');
    copyText(inText, 'In-text citation');
  });
  $('cg-add').addEventListener('click', () => {
    const { ref, inText } = renderOutput();
    const plain = plainTextFromHtml(ref);
    if (!plain) return setMsg('Fill in the source details first.', 'var(--danger)');
    state.citations.push({ id: String(Date.now()) + Math.random().toString(16).slice(2), style: state.style, source: state.source, ref, inText, plain });
    renderList();
    setMsg('Added to citation list.', 'var(--success)');
  });
  $('cg-copy-all').addEventListener('click', () => {
    if (!state.citations.length) return setMsg('Your citation list is empty.', 'var(--danger)');
    const text = state.citations.map((c, i) => `${i+1}. ${c.plain}`).join('\n');
    copyText(text, 'All citations');
  });
  $('cg-clear-list').addEventListener('click', () => { state.citations = []; renderList(); setMsg('Citation list cleared.', 'var(--muted)'); });
  $('cg-reset').addEventListener('click', () => {
    state.authors=''; state.title=''; state.siteName=''; state.url=''; state.publisher=''; state.date=''; state.accessed=''; state.journal=''; state.volume=''; state.issue=''; state.pages=''; state.doi='';
    renderForm(); renderOutput(); setMsg('Form reset.', 'var(--muted)');
  });

  // initial
  renderForm();
  renderOutput();
  renderList();
}
