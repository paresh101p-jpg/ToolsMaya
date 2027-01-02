import fs from 'node:fs';
import crypto from 'node:crypto';

// JSON stored under scripts/editorial/<slug>.json (not public).
// {title,description,headline,published,updated,sourceSha256,
//  sections:[{heading,paragraphs:[string,...]}], faqs:[[question,answer],...],
//  sources:[{label,url}], example:{input,expected}, research:{ideaSource,keyword,market,volume,provider,checkedAt}}
// volume is null if unverified. Sources are links, never copied competitor text.
const nonempty = x => typeof x === 'string' && x.trim().length > 0;
const urlOK = x => { try { return ['https:', 'http:'].includes(new URL(x).protocol); } catch { return false; } };
const dateOK = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && Number.isFinite(Date.parse(x));
export const escapeHtml = x => String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function validateEditorial(a) {
  const fail = m => { throw new Error('Editorial: '+m); };
  if (!a || typeof a !== 'object') fail('missing article');
  for (const k of ['title','description','headline']) if (!nonempty(a[k])) fail('missing '+k);
  if (a.title.length > 75 || a.description.length > 180 || /^guide:\s/i.test(a.description)) fail('invalid title/description');
  if (!dateOK(a.published) || !dateOK(a.updated) || a.updated < a.published) fail('invalid dates');
  if (!/^[a-f0-9]{64}$/.test(a.sourceSha256 || '')) fail('missing full source SHA-256');
  if (!Array.isArray(a.sections) || a.sections.length < 3 || a.sections.some(s => !nonempty(s?.heading) || !Array.isArray(s.paragraphs) || !s.paragraphs.length || !s.paragraphs.every(nonempty))) fail('at least three substantive headed sections required');
  if (new Set(a.sections.map(s => s.heading.trim().toLowerCase())).size !== a.sections.length) fail('duplicate headings');
  if (!Array.isArray(a.faqs) || a.faqs.some(f => !Array.isArray(f) || f.length !== 2 || !f.every(nonempty))) fail('invalid FAQ pairs');
  if (new Set(a.faqs.map(f => f[0].trim().toLowerCase())).size !== a.faqs.length) fail('duplicate FAQ');
  if (!Array.isArray(a.sources) || !a.sources.length || a.sources.some(s => !nonempty(s?.label) || !urlOK(s.url))) fail('missing/invalid sources');
  if (!nonempty(a.example?.input) || !nonempty(a.example?.expected)) fail('worked example required');
  if (!nonempty(a.research?.keyword) || !nonempty(a.research?.market) || !urlOK(a.research?.ideaSource) || !dateOK(a.research?.checkedAt)) fail('research evidence required');
  if (a.research.volume !== null && (!Number.isFinite(a.research.volume) || a.research.volume < 0 || !nonempty(a.research.provider) || !urlOK(a.research.volumeSource))) fail('numeric volume requires provider and source URL');
  return a;
}
export function readEditorial(slug, {required = false} = {}) {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('Invalid slug');
  const file = 'scripts/editorial/'+slug+'.json';
  if (!fs.existsSync(file)) { if (required) throw new Error('Missing '+file); return null; }
  const a = validateEditorial(JSON.parse(fs.readFileSync(file,'utf8')));
  const hash = crypto.createHash('sha256').update(fs.readFileSync('tools/'+slug+'.js')).digest('hex');
  if (a.sourceSha256 !== hash) throw new Error('Stale editorial source digest: '+slug+'; revalidate examples and article against current tool');
  return a;
}
// Display punctuation only; retain the exact approved source label, URL, and worked examples.
export const referenceDisplayLabel = label => String(label).replace(/\s*—\s*/g,': ');
export function renderEditorialBody(a) {
  const e=escapeHtml;
  const screenshots=(a.story?.pages??[]).filter(p=>['step','result'].includes(p.kind)&&p.image&&/^\/assets\/story\/[a-z0-9-]+\/[a-z0-9-]+\.png$/.test(p.image.src)).map(p=>{const cap=String(p.image.alt||'').trim().replace(/([^.!?])$/,'$1.');return '<figure style="margin:16px 0"><img loading="lazy" decoding="async" src="'+e(p.image.src)+'" alt="" width="'+e(p.image.width)+'" height="'+e(p.image.height)+'" style="max-width:100%;height:auto;border-radius:12px;display:block"><figcaption>'+e(cap)+'</figcaption></figure>';}).join('');
  return '<div data-editorial="verified-source">\n'+a.sections.map(s=>'<section><h2>'+e(s.heading)+'</h2>'+s.paragraphs.map(p=>'<p style="margin:8px 0 0">'+e(p)+'</p>').join('')+'</section>').join('\n')+
    '<section><h2>Worked example</h2><p><strong>Input:</strong> '+e(a.example.input)+'</p><p><strong>Expected result:</strong> '+e(a.example.expected)+'</p>'+screenshots+'</section>'+
    (a.faqs.length ? '<section><h2>Frequently asked questions</h2>'+a.faqs.map(([q,v])=>'<h3>'+e(q)+'</h3><p>'+e(v)+'</p>').join('')+'</section>' : '')+
    '<section><h2>References</h2><ul>'+a.sources.map(s=>'<li><a href="'+e(s.url)+'" rel="noopener noreferrer">'+e(referenceDisplayLabel(s.label))+'</a></li>').join('')+'</ul></section></div>';
}
