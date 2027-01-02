import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validateSelection} from './opportunity-score.mjs';
import {checkEditorialVariety,checkEditorialSimilarity} from './editorial-variety.mjs';

const text=v=>typeof v==='string'&&v.trim().length>0;
const normalize=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const decode=s=>s.replace(/&(?:amp|quot|apos|lt|gt|nbsp|#\d+);/gi,m=>({'&amp;':'&','&quot;':'"','&apos;':"'",'&lt;':'<','&gt;':'>','&nbsp;':' '}[m.toLowerCase()]??' '));
const mainContent=html=>decode((html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1]??html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]??html).replace(/<(?:script|style)\b[\s\S]*?<\/(?:script|style)>/gi,' ').replace(/<[^>]+>/g,' '));
const shingles=s=>{const w=normalize(s).split(/\s+/);return new Set(w.slice(0,-4).map((_,i)=>w.slice(i,i+5).join(' ')));};
export function overlap(a,b){
  const A=shingles(a),B=shingles(b);
  if(A.size<20)return 0;let same=0;for(const x of A)if(B.has(x))same++;
  return same/A.size;
}
export function checkQuality(slug,a,{directory='blog',editorialDirectory='scripts/editorial'}={}){
  const chosen=validateSelection(slug,a.research?.selection);
  validateLanding(a);
  assert.equal(normalize(chosen.keyword),normalize(a.research.keyword),'Research keyword differs from approved opportunity');
  const r=a.qualityReview;
  assert.ok(r&&['userProblem','originalValue','limitations','intentDifference','testEvidence'].every(k=>text(r[k]))&&Array.isArray(r.verifiedClaims)&&r.verifiedClaims.length>=2&&r.verifiedClaims.every(x=>text(x.claim)&&text(x.evidence)),'Editorial review needs concrete usefulness, limitations, intent and claim evidence');
  const prose=a.sections.flatMap(s=>s.paragraphs).join(' ');
  assert.ok(new Set(a.sections.flatMap(s=>s.paragraphs).map(normalize)).size===a.sections.flatMap(s=>s.paragraphs).length,'Repeated editorial paragraphs');
  if(fs.existsSync(directory))for(const f of fs.readdirSync(directory).filter(f=>f.endsWith('.html')&&f!==slug+'.html'&&f!=='index.html')){
    const html=fs.readFileSync(directory+'/'+f,'utf8');
    const desc=html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
    if(desc)assert.notEqual(normalize(decode(desc)),normalize(a.description),'Duplicate meta description: '+f);
    assert.ok(overlap(prose,mainContent(html))<.65,'Near-duplicate article prose: '+f+' (independent editorial review required)');
  }
  if(fs.existsSync(editorialDirectory))for(const f of fs.readdirSync(editorialDirectory).filter(f=>f.endsWith('.json')&&f!==slug+'.json')){
    const old=JSON.parse(fs.readFileSync(editorialDirectory+'/'+f,'utf8'));
    checkEditorialSimilarity(a,old,f);
    if(old.research?.keyword)assert.notEqual(normalize(old.research.keyword),normalize(a.research.keyword),'Duplicate primary intent keyword: '+f+'; improve existing page instead');
  }
  return chosen;
}
// Content scope: no unrelated /blog or story pages, no calendar-driven
// translation rollout. Existing pages are preserved, not deleted.
export function checkPublicScope(before,after,changed,{allowDeleted=false}={}){
  const old=new Set(before.filter(t=>t.status==='live').map(t=>t.slug)),live=new Set(after.filter(t=>t.status==='live').map(t=>t.slug));
  assert.ok([...live].filter(s=>!old.has(s)).length<=1,'Only one new live tool per approved release');
  for(const f of changed){
    if(/^(?:ar|bn|cs|da|de|el|es|fa|fi|fr|he|hi|id|it|ja|ko|mr|ms|nl|no|pl|pt|ro|ru|sv|ta|te|th|tr|uk|ur|vi|zh)(?:-[A-Za-z0-9]+)?\/(?:.*\.html|index\.html)$/.test(f)&&(!allowDeleted||fs.existsSync(f)))throw Error('BLOCKED: unreviewed localized page change: '+f);
    const m=f.match(/^(blog|stories|tools)\/([a-z0-9-]+)\.html$/);
    if(m&&m[2]!=='index'&&!live.has(m[2]))throw Error('BLOCKED: unapproved standalone content '+f);
  }
}

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function validateLanding(a){
  const l=a.landing;
  assert.ok(l&&text(l.title)&&l.title.length<=75&&text(l.description)&&l.description.length<=180&&text(l.tagline)&&Array.isArray(l.intro)&&l.intro.length>=1&&l.intro.every(text)&&text(l.limitations),'Missing separate specific tool landing copy');
  const pairs=x=>Array.isArray(x)&&x.length>=2&&x.every(p=>Array.isArray(p)&&p.length===2&&p.every(text));
  assert.ok(pairs(l.features)&&pairs(l.steps),'Landing requires real features and steps');
  assert.notEqual(normalize(l.title),normalize(a.title),'Tool and tutorial titles must differ');
  assert.notEqual(normalize(l.description),normalize(a.description),'Tool and tutorial descriptions must differ');
  assert.ok(overlap(l.intro.join(' '),a.sections.flatMap(s=>s.paragraphs).join(' '))<.65,'Landing should not duplicate the tutorial prose');
  return l;
}
export function renderLandingDetails(a){
  const l=validateLanding(a),e=esc;
  return '<section data-verified-landing="true"><h2>What this tool does</h2>'+l.intro.map(p=>'<p>'+e(p)+'</p>').join('')+
    '<h2>Features</h2><ul>'+l.features.map(([h,v])=>'<li><strong>'+e(h)+'</strong> — '+e(v)+'</li>').join('')+'</ul>'+
    '<h2>Quick start</h2><ol>'+l.steps.map(([h,v])=>'<li><strong>'+e(h)+'</strong> — '+e(v)+'</li>').join('')+'</ol>'+
    '<h2>Tested example</h2><p><strong>Input:</strong> '+e(a.example.input)+'</p><p><strong>Expected result:</strong> '+e(a.example.expected)+'</p>'+
    '<h2>Limits and privacy</h2><p>'+e(l.limitations)+'</p></section>';
}
export function checkLandingPage(slug,a){
  const html=fs.readFileSync('tools/'+slug+'.html','utf8'),l=validateLanding(a);
  assert.ok(html.includes(renderLandingDetails(a)),'Stale or generic tool landing page '+slug);
  assert.ok(html.includes('<title>'+esc(l.title)+'</title>')&&html.includes('name="description" content="'+esc(l.description)+'"'),'Tool landing metadata mismatch '+slug);
  assert.ok(html.includes('rel="canonical" href="https://toolsmaya.com/tools/'+slug+'"'),'Tool landing canonical mismatch '+slug);
  assert.ok(html.includes('/?tool='+slug)&&html.includes('/blog/'+slug),'Tool landing links missing '+slug);
}

// Applies to newly authored or upgraded content; untouched legacy records keep
// their existing gates. This checks concrete evidence, not an AI detector or
// a word-count target. Editorial judgment is still required by the skill.
export function checkAdvancedReview(a,cases){
  const r=a.qualityReview?.readerReview;
  assert.ok(r&&['problem','practicalAction','limitations','troubleshooting'].every(k=>text(r[k])&&r[k].trim().length>=20),'Reader review must describe the problem, action, limitations and recovery');
  assert.ok(Array.isArray(r.sources)&&r.sources.length===a.sources.length&&r.sources.every(x=>text(x.claim)&&a.sources.some(s=>s.url===x.url))&&new Set(r.sources.map(x=>x.url)).size===a.sources.length,'Reader review must map each public reference to the specific supported claim');
  assert.ok(Array.isArray(cases)&&cases.length>=6,'Advanced release requires at least six distinct real browser cases');
  assert.ok(cases.filter(c=>c.kind==='invalid').length>=2,'Advanced release requires separate invalid-input and recovery checks');
  const names=cases.map(c=>c.name);
  assert.ok(Array.isArray(r.testCases)&&r.testCases.length===names.length&&new Set(r.testCases).size===names.length&&names.every(n=>r.testCases.includes(n)),'Reader review must reference all actual browser case names');
  const prose=a.sections.flatMap(s=>s.paragraphs).map(normalize);
  for(const [key,value] of Object.entries(a.example)){
    if(typeof value!=='string')continue;
    const example=normalize(value);
    if(example.split(' ').length>=6)assert.ok(!prose.some(p=>p.includes(example)),'Repeated worked example '+key+'; the renderer adds the dedicated illustrated example automatically');
  }
  for(let i=0;i<prose.length;i++)for(let j=i+1;j<prose.length;j++)assert.ok(overlap(prose[i],prose[j])<.8&&overlap(prose[j],prose[i])<.8,'Near-duplicate paragraphs in article');
  checkEditorialVariety(a);
}
