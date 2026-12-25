/* Read-only migration queue. Inventory/coverage is not a functional pass. */
import fs from 'node:fs';
import crypto from 'node:crypto';
const tools=JSON.parse(fs.readFileSync('tools_catalog.json','utf8')).tools.filter(t=>t.status==='live');
const exists=f=>fs.existsSync(f);
const check=t=>{
 const s=t.slug, source='tools/'+s+'.js', article='scripts/editorial/'+s+'.json';
 let digestCurrent=false,media=false;
 if(exists(source)&&exists(article)){try{const a=JSON.parse(fs.readFileSync(article,'utf8'));digestCurrent=a.sourceSha256===crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex');media=!!a.story?.poster&&a.story.pages?.filter(p=>p.image).length>=3;}catch{}}
 const missing=[];
 if(!exists(source))missing.push('source');
 if(!exists('scripts/release-tests/'+s+'.mjs'))missing.push('browser-test');
 if(!digestCurrent)missing.push('current-editorial');
 if(!media)missing.push('verified-story-assets');
 if(!exists('tools/'+s+'.html')||!exists('blog/'+s+'.html')||!exists('stories/'+s+'.html'))missing.push('public-page');
 return {slug:s,name:t.name,category:t.category,needsFix:!!t.needsFix,updatedAt:t.updatedAt||null,missing};
};
const rows=tools.map(check).sort((a,b)=>Number(b.needsFix)-Number(a.needsFix)||b.missing.length-a.missing.length||String(a.updatedAt??'').localeCompare(String(b.updatedAt??''))||a.slug.localeCompare(b.slug));
const remaining=rows.filter(r=>r.missing.length);
console.log(JSON.stringify({live:rows.length,migratedInventory:rows.length-remaining.length,remaining:remaining.length,warning:'Presence/digest only; a migration is not verified until real release tests pass.',shortlist:remaining.slice(0,40)},null,2));
