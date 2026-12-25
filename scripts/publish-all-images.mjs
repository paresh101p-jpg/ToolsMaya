#!/usr/bin/env node
// Catbox-first for generated site images; fallback to Firebase Hosting public paths.
// Run AFTER all image generation, BEFORE SEO build/deployment. Commit the manifest.
import fs from 'node:fs';
import path from 'node:path';
const ROOT=process.cwd(), mapFile='assets/image-cdn-manifest.json';
const exts=/\.(png|jpe?g|webp|gif|avif)$/i;
const dirs=['assets','Logo'];
const files=[];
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
 const ctrl=new AbortController(), timer=setTimeout(()=>ctrl.abort(),25000);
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
let catbox=0,fallback=0;
for(const file of files){
 const hash=sha(file),old=manifest[file];
 let url=old?.sha256===hash&&old?.status==='catbox'?old.url:null;
 if(!url)for(let i=0;i<3;i++)try{url=await upload(file);break;}catch(e){console.warn(file+': Catbox attempt '+(i+1)+' failed: '+e.message);}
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

 // Exclude only verified Catbox-hosted images from Firebase Hosting deploy.
 // Keep failed uploads included as local fallback. This is a generated deploy manifest.
const firebasePath='firebase.json';
const firebase=JSON.parse(fs.readFileSync(firebasePath,'utf8'));
const previous=firebase.hosting.ignore||[];
firebase.hosting.ignore=previous.filter(p=>!p.startsWith('/assets/')&&!p.startsWith('/Logo/'));
for(const [file,item] of Object.entries(manifest)){
 if(item.status==='catbox' && fs.existsSync(file) && item.sha256===sha(file))firebase.hosting.ignore.push('/'+file);
}
firebase.hosting.ignore=[...new Set(firebase.hosting.ignore)];
fs.writeFileSync(firebasePath,JSON.stringify(firebase,null,2)+'\n');
console.log('Firebase Hosting image exclusions: '+firebase.hosting.ignore.filter(p=>p.startsWith('/assets/')||p.startsWith('/Logo/')).length);

// Update image URLs in generated HTML, but never rewrite script or code assets.
for(const dir of ['blog','stories','tools']){
 if(!fs.existsSync(dir))continue;
 for(const name of fs.readdirSync(dir).filter(x=>x.endsWith('.html'))){
  const p=path.join(dir,name);let html=fs.readFileSync(p,'utf8'),before=html;
  for(const [file,item] of Object.entries(manifest)){
   const local='/'+file;
   if(item.status==='catbox')html=html.split(local).join(item.url);
   // If remote upload fails for a newly generated image, keep local URL.
  }
  if(html!==before)fs.writeFileSync(p,html);
 }
}
console.log(JSON.stringify({total:files.length,catbox,fallback,manifest:mapFile}));
