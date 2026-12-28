#!/usr/bin/env node
// Catbox-first for generated site images; fallback to Firebase Hosting public paths.
// Run AFTER all image generation, BEFORE SEO build/deployment. Commit the manifest.
import fs from 'node:fs';
import path from 'node:path';
const ROOT=process.cwd(), mapFile='assets/image-cdn-manifest.json';
const exts=/\.(png|jpe?g|webp|gif|avif)$/i;
const dirs=['assets','Logo'];
const files=[];
// Bound optional CDN work so it cannot hold Firebase deployment hostage.
const uploadDeadline=Date.now()+90_000;
function walk(dir){
 if(!fs.existsSync(dir))return;
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const p=path.join(dir,entry.name);
  if(entry.isDirectory())walk(p);
  else if(entry.isFile()&&exts.test(p))files.push(p.replaceAll('\\','/'));
 }
}
for(const dir of dirs)walk(dir);
let manifest={};try{manifest=JSON.parse(fs.readFileSync(mapFile,'utf8'));}catch{}
const {createHash}=await import('node:crypto');
const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
async function upload(file){
 const form=new FormData();
 form.append('reqtype','fileupload');
 if(process.env.CATBOX_USERHASH)form.append('userhash',process.env.CATBOX_USERHASH);
 form.append('fileToUpload',new Blob([fs.readFileSync(file)]),path.basename(file));
 const ctrl=new AbortController(), timer=setTimeout(()=>ctrl.abort(),6000);
 try{
  const r=await fetch('https://catbox.moe/user/api.php',{method:'POST',body:form,signal:ctrl.signal});
  const url=(await r.text()).trim();
  if(!r.ok||!/^https:\/\/files\.catbox\.moe\/[a-zA-Z0-9_-]+\.(png|jpe?g|webp|gif|avif)$/i.test(url))throw Error('Invalid Catbox upload response');
  const check=await fetch(url,{method:'GET',headers:{Range:'bytes=0-0'},signal:ctrl.signal});
  if(!check.ok||!/^image\//i.test(check.headers.get('content-type')||''))throw Error('Catbox URL not serving image');
  await check.body?.cancel();
  return url;
 }finally{clearTimeout(timer);}
}
// Prioritize previously failed local-fallback images so they move to Catbox first when available.
files.sort((a,b)=>{
 const af=manifest[a]?.status==='local-fallback'?0:1;
 const bf=manifest[b]?.status==='local-fallback'?0:1;
 return af-bf;
});
let catbox=0,fallback=0,catboxUnavailable=false;
for(const file of files){
 const hash=sha(file),old=manifest[file];
 let url=old?.sha256===hash&&old?.status==='catbox'?old.url:null;
 if(!url&&!catboxUnavailable&&Date.now()<uploadDeadline)try{url=await upload(file);}catch(e){catboxUnavailable=true;console.warn(file+': Catbox failed ('+e.message+'); skipping all remaining Catbox uploads and using Firebase fallback.');}
 if(!url&&Date.now()>=uploadDeadline&&!globalThis.catboxDeadlineLogged){console.warn('Catbox time budget exhausted; remaining images will use Firebase fallback.');globalThis.catboxDeadlineLogged=true;}
 const local='/'+file;
 manifest[file]={sha256:hash,url:url||local,fallback:local,status:url?'catbox':'local-fallback'};
 if(url)catbox++;else fallback++;
}
fs.mkdirSync('assets',{recursive:true});
fs.writeFileSync(mapFile,JSON.stringify(manifest,null,2)+'\n');
const ogMapFile='assets/og_cdn_map.json';
let og={};try{og=JSON.parse(fs.readFileSync(ogMapFile,'utf8'));}catch{}
for(const [file,item] of Object.entries(manifest))if(file.startsWith('assets/og/')){
 if(item.status==='catbox')og[file]=item.url;
 else delete og[file];
}
fs.writeFileSync(ogMapFile,JSON.stringify(og,null,2)+'\n');

// Update image URLs in generated HTML, but never rewrite script or code assets.
for(const dir of ['blog','stories','tools']){
 if(!fs.existsSync(dir))continue;
 for(const name of fs.readdirSync(dir).filter(x=>x.endsWith('.html'))){
  const p=path.join(dir,name);let html=fs.readFileSync(p,'utf8'),before=html;
  for(const [file,item] of Object.entries(manifest)){
   const local='/'+file;
   if(item.status==='catbox'){
    // Keep real screenshots same-origin for responsive guides and mobile Web Stories. Posters and other images still use Catbox.
    if(dir==='blog'&&/^assets\/story\/[a-z0-9-]+\/(input|result)-(390|1280)\.png$/.test(file))continue;
    if(dir==='stories'&&/^assets\/story\/[a-z0-9-]+\/(?:[a-z0-9-]+-390|discover-(?:cover|preview|landscape|square))\.png$/.test(file))continue;
    // Replace both root-relative and absolute site URLs; never concatenate two origins.
    html=html.split('https://toolsmaya.com'+local).join(item.url);
    html=html.split(local).join(item.url);
   }
   // If remote upload fails for a newly generated image, keep local URL.
  }
  if(html!==before)fs.writeFileSync(p,html);
 }
}
// Never exclude an image that is still referenced by local path in public files.
// This protects legacy pages, CSS, JS, JSON and generated metadata.
const publicRefs=[];
function scan(dir){
 if(!fs.existsSync(dir))return;
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const p=path.join(dir,e.name);
  if(e.isDirectory())scan(p);
  else if(e.isFile()&&/\.(html|css|js|json|xml)$/i.test(p)&&p!=='assets/image-cdn-manifest.json'&&p!=='assets/og_cdn_map.json'){
   try{publicRefs.push(fs.readFileSync(p,'utf8'));}catch{}
  }
 }
}
for(const dir of ['blog','stories','tools','assets'])scan(dir);
for(const file of ['index.html','tools_catalog.json','sitemap.xml','feed.xml','feed.json'])if(fs.existsSync(file))publicRefs.push(fs.readFileSync(file,'utf8'));
const firebasePath='firebase.json',firebase=JSON.parse(fs.readFileSync(firebasePath,'utf8'));
const previous=firebase.hosting.ignore||[];
firebase.hosting.ignore=previous.filter(p=>!p.startsWith('/assets/')&&!p.startsWith('/Logo/'));
let excluded=0,referenced=0;
for(const [file,item] of Object.entries(manifest)){
 if(item.status!=='catbox'||!fs.existsSync(file)||item.sha256!==sha(file))continue;
 const local='/'+file;
 if(publicRefs.some(t=>t.includes(local)||t.includes(file))){referenced++;continue;}
 firebase.hosting.ignore.push(local);excluded++;
}
firebase.hosting.ignore=[...new Set(firebase.hosting.ignore)];
fs.writeFileSync(firebasePath,JSON.stringify(firebase,null,2)+'\n');
console.log('Firebase excluded '+excluded+' verified Catbox images; retained '+referenced+' images with local references');
console.log(JSON.stringify({total:files.length,catbox,fallback,manifest:mapFile}));
