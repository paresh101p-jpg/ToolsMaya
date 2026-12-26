#!/usr/bin/env node
// Catbox-first screenshots; local URLs are the durable fallback.
// Usage: node scripts/publish-story-media.mjs --slug=concrete-calculator
// Optional CATBOX_USERHASH env; anonymous upload is supported by Catbox.
import fs from 'node:fs';
import path from 'node:path';
const slug=process.argv.find(x=>x.startsWith('--slug='))?.slice(7);
if(!/^[a-z0-9-]+$/.test(slug||'')) throw Error('Provide safe --slug');
const dir=path.join('assets','story',slug);
if(!fs.existsSync(dir)) throw Error('No screenshot directory: '+dir);
const manifestPath=path.join(dir,'media-urls.json');
let manifest={};
if(fs.existsSync(manifestPath)) { try{manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));}catch{} }
const files=fs.readdirSync(dir).filter(x=>/^[a-z0-9-]+\.(png|webp|jpg)$/.test(x));
if(!files.length) throw Error('No captured media');
async function upload(file) {
  const bytes=fs.readFileSync(path.join(dir,file));
  const form=new FormData();
  form.append('reqtype','fileupload');
  if(process.env.CATBOX_USERHASH) form.append('userhash',process.env.CATBOX_USERHASH);
  form.append('fileToUpload',new Blob([bytes]),file);
  const ctrl=new AbortController(); const timer=setTimeout(()=>ctrl.abort(),6000);
  try{
    const res=await fetch('https://catbox.moe/user/api.php',{method:'POST',body:form,signal:ctrl.signal});
    const url=(await res.text()).trim();
    if(!res.ok || !/^https:\/\/files\.catbox\.moe\/[a-zA-Z0-9_-]+\.(png|webp|jpg|jpeg)$/.test(url)) throw Error('Invalid Catbox response '+res.status);
    // Verify URL actually serves an image before referencing it.
    const head=await fetch(url,{method:'HEAD',signal:ctrl.signal});
    if(!head.ok || !/^image\//i.test(head.headers.get('content-type')||'')) throw Error('Catbox URL not serving an image');
    return url;
  } finally {clearTimeout(timer);}
}
let catboxUnavailable=false;
for(const file of files){
  const local='/assets/story/'+slug+'/'+file;
  let url=manifest[file]?.url;
  if(!/^https:\/\/files\.catbox\.moe\//.test(url||'')) {
    url=null;
    if(!catboxUnavailable) {
      try { url=await upload(file); }
      catch(e) { catboxUnavailable=true; console.warn('Catbox unavailable: '+e.message+'; remaining screenshots use Firebase fallback.'); }
    }
  }
  const status=url?'catbox':'local-fallback';
  manifest[file]={url:url||local,fallback:local,status};
  console.log(file+': '+status+' '+manifest[file].url);
}
fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');
// Rewrite generated HTML references only for successfully uploaded screenshots.
// Retain local file in the repo so broken remote URLs can be reverted without losing media.
for(const htmlPath of ['blog/'+slug+'.html','stories/'+slug+'.html','tools/'+slug+'.html']){
 if(!fs.existsSync(htmlPath)) continue;
 let html=fs.readFileSync(htmlPath,'utf8'),original=html;
 for(const [file,item] of Object.entries(manifest)){
  const local='/assets/story/'+slug+'/'+file;
  if(item.status==='catbox'){
    // Replace absolute site URLs first so we never produce https://toolsmaya.comhttps://...
    html=html.split('https://toolsmaya.com'+local).join(item.url);
    html=html.split(local).join(item.url);
  }
  else if(item.status==='local-fallback') {
   // Never strand an existing page on a failed upload.
   html=html.replaceAll(new RegExp('https://files\\.catbox\\.moe/[a-zA-Z0-9_-]+\\.'+file.split('.').pop()+'(?=["\\s])','g'),m=>m);
  }
 }
 if(html!==original)fs.writeFileSync(htmlPath,html);
}
console.log('Media manifest written: '+manifestPath);
