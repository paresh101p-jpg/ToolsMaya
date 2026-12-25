// Read-only risk inventory: not a Google spam verdict. No content is changed.
import fs from 'node:fs';
import path from 'node:path';
const SITE='https://toolsmaya.com';
const live=JSON.parse(fs.readFileSync('tools_catalog.json','utf8')).tools.filter(t=>t.status==='live');
const folders=['blog','tools','stories'];
const inventory={liveTools:live.length,englishPages:{},localizedPages:{},duplicateMetadata:[],reviewSignals:[],managedGuides:0};
const sample=(arr,x)=>{if(arr.length<25)arr.push(x);};
const duplicate=(map,key,file)=>{if(!key)return;const k=key.toLowerCase().replace(/\s+/g,' ').trim();if(map.has(k))sample(inventory.duplicateMetadata,{first:map.get(k),duplicate:file});else map.set(k,file);};
for(const folder of folders){
  if(!fs.existsSync(folder))continue;
  const titles=new Map(),descs=new Map(),files=fs.readdirSync(folder).filter(f=>f.endsWith('.html')&&f!=='index.html');
  inventory.englishPages[folder]=files.length;
  for(const f of files){
    const slug=f.slice(0,-5),file=folder+'/'+f,h=fs.readFileSync(file,'utf8');
    const title=h.match(/<title>([\s\S]*?)<\/title>/i)?.[1];
    const desc=h.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
    duplicate(titles,title,file);duplicate(descs,desc,file);
    const canonical=h.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1];
    if(canonical!==SITE+'/'+folder+'/'+slug)sample(inventory.reviewSignals,{file,reason:'Canonical differs from extensionless route'});
    if(folder==='blog'&&fs.existsSync('scripts/editorial/'+slug+'.json'))inventory.managedGuides++;
  }
}
const locales=/^(?:ar|bn|cs|da|de|el|es|fa|fi|fr|he|hi|id|it|ja|ko|mr|ms|nl|no|pl|pt|ro|ru|sv|ta|te|th|tr|uk|ur|vi|zh)(?:-[A-Za-z0-9]+)?$/;
for(const d of fs.readdirSync('.',{withFileTypes:true})){
  if(!d.isDirectory()||!locales.test(d.name))continue;
  const count=folder=>fs.existsSync(folder)?fs.readdirSync(folder).filter(f=>f.endsWith('.html')).length:0;
  inventory.localizedPages[d.name]={toolPages:count(path.join(d.name,'tools')),blogPages:count(path.join(d.name,'blog')),otherHtml:count(d.name)};
}
console.log(JSON.stringify({checkedAt:new Date().toISOString(),note:'Diagnostic inventory only; duplicate metadata and canonical mismatch need review, not proof of spam. Localized pages should be reviewed with actual Search Console data before indexing changes.',...inventory},null,2));
