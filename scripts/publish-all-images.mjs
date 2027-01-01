#!/usr/bin/env node
// Publish only assets for the exact selected release. Preserve legacy pages and
// keep screenshot/Discover URLs same-origin. All work is bounded and optional.
import fs from 'node:fs';
import path from 'node:path';
import {catboxURL,imageHash,tryPublishCatbox,releaseMediaScope,scopedMediaFile,protectedStoryMedia} from './catbox-media.mjs';

const SITE='https://toolsmaya.com',mapFile='assets/image-cdn-manifest.json',ogMapFile='assets/og_cdn_map.json';
const json=(file,fallback={})=>{try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch{return fallback;}};
const sha=file=>imageHash(fs.readFileSync(file));
const explicit=process.argv.find(a=>a.startsWith('--slug='))?.slice(7);
const scope=releaseMediaScope(explicit?JSON.stringify([explicit]):(process.env.RELEASE_SCOPE??'[]'));
const manifest=json(mapFile),og=json(ogMapFile),catalog=json('tools_catalog.json',{tools:[]});
const files=[];
for(const slug of scope){
 const folder='assets/story/'+slug;
 if(fs.existsSync(folder))for(const name of fs.readdirSync(folder)){
   const file=folder+'/'+name;
   if(/^[a-z0-9-]+\.(png|jpe?g|webp|gif|avif)$/i.test(name)&&fs.statSync(file).isFile()&&!protectedStoryMedia(file))files.push(file);
 }
 for(const file of ['assets/og/tool-'+slug+'.webp','assets/og/'+slug+'.webp'])if(fs.existsSync(file))files.push(file);
}
// Prefer the current tool's canonical OG asset over legacy aliases or posters.
files.sort((a,b)=>Number(!a.startsWith('assets/og/tool-'))-Number(!b.startsWith('assets/og/tool-')));
const deadline=Date.now()+90000;
let uploaded=0,reused=0,fallback=0,cooldown=0;
const pages=process.env.MAYA_HOSTING_PROVIDER==='cloudflare-pages';
const fallbackHost=pages?'Cloudflare Pages':'same-origin hosting';
const replacements=new Map(scope.map(slug=>[slug,[]]));
for(const file of files){
 if(!scopedMediaFile(file,scope))throw Error('Unscoped media: '+file);
 const slug=scope.find(s=>scopedMediaFile(file,[s]));
 const bytes=fs.readFileSync(file),hash=imageHash(bytes),local='/'+file,old=manifest[file];
 const isOG=file.startsWith('assets/og/'),isPrimary=file==='assets/og/tool-'+slug+'.webp';
 const capture=json('assets/story/'+slug+'/media-urls.json')[path.basename(file)];
 const catalogURL=isPrimary?catalog.tools?.find(t=>t.slug===slug)?.imageUrl:null;
 const mappedUrl=isOG?og[file]:null;
 const prior=[old?.sha256===hash?old.url:null,capture?.sha256===hash?capture.url:null,mappedUrl,catalogURL].find(catboxURL);
 let url=null;
 if(!cooldown&&Date.now()<deadline){
   const result=await tryPublishCatbox(file,bytes,prior,{manifest,signal:AbortSignal.timeout(Math.max(1,Math.min(12000,deadline-Date.now())))});
   url=result.url;
   if(url){if(result.reused)reused++;else uploaded++;}
   else{
     cooldown=result.catboxRetryAfterMs;
     console.warn(file+': '+result.reason+'; remaining selected assets retain '+fallbackHost+' fallback (no retries).');
   }
 }
 if(!url)fallback++;
 manifest[file]={version:2,sha256:hash,url:url||local,fallback:local,status:url?'catbox':'local-fallback',...(!url&&cooldown?{catboxRetryAfterMs:cooldown}:{})};
 if(isOG){if(url)og[file]=url;else delete og[file];}
 const oldUrls=[old?.url,capture?.url,mappedUrl,catalogURL].filter(catboxURL);
 // Only replace known original URLs on the selected pages, and never touch
 // mobile/desktop screenshot or Discover paths.
 replacements.get(slug).push({local,target:url||SITE+local,oldUrls,remote:!!url});
 console.log(file+': '+manifest[file].status+(url?' '+(url===prior?'(reused verified bytes)':'(new verified upload)'):''));
}
fs.mkdirSync('assets',{recursive:true});
fs.writeFileSync(mapFile,JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(ogMapFile,JSON.stringify(og,null,2)+'\n');
const apply=(html,slug)=>{
 for(const {local,target,oldUrls,remote} of replacements.get(slug)){
   for(const url of new Set(oldUrls))if(url!==target)html=html.split(url).join(target);
   if(remote){
     html=html.split(SITE+local).join(target);
     html=html.split(local).join(target);
   }
 }
 return html;
};
for(const slug of scope)for(const dir of ['blog','stories','tools']){
 const file=dir+'/'+slug+'.html';
 if(!fs.existsSync(file))continue;
 const original=fs.readFileSync(file,'utf8'),next=apply(original,slug);
 if(next!==original)fs.writeFileSync(file,next);
}
// Update image URLs only in the selected sitemap records, not other tools.
if(fs.existsSync('sitemap.xml')){
 const file='sitemap.xml',original=fs.readFileSync(file,'utf8');
 const next=original.replace(/<url>[\s\S]*?<\/url>/g,entry=>{
   const loc=entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
   const slug=scope.find(s=>['/tools/','/blog/','/stories/'].some(prefix=>loc===SITE+prefix+s));
   return slug?apply(entry,slug):entry;
 });
 if(next!==original)fs.writeFileSync(file,next);
}
// Pages always serves the same-origin originals, including verified Catbox
// copies; Firebase exclusion rules and expensive reference scanning are irrelevant.
if(!pages){
// Preserve local images still referenced anywhere in the actual Hosting build.
// Existing unselected manifest records are not reuploaded or treated as new proof.
const publicRefs=[];
function scan(dir){
 if(!fs.existsSync(dir))return;
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
   const p=path.join(dir,e.name);
   if(e.isDirectory())scan(p);
   else if(e.isFile()&&/\.(html|css|js|json|xml)$/i.test(p)&&p!==mapFile&&p!==ogMapFile){
     try{publicRefs.push(fs.readFileSync(p,'utf8'));}catch{}
   }
 }
}
for(const dir of ['blog','stories','tools','assets'])scan(dir);
for(const file of ['index.html','tools_catalog.json','sitemap.xml','feed.xml','feed.json'])if(fs.existsSync(file))publicRefs.push(fs.readFileSync(file,'utf8'));
const firebase=JSON.parse(fs.readFileSync('firebase.json','utf8'));
const previous=firebase.hosting.ignore||[];
firebase.hosting.ignore=previous.filter(p=>!p.startsWith('/assets/')&&!p.startsWith('/Logo/'));
let excluded=0,referenced=0;
for(const file of files){
 const item=manifest[file];
 if(item.status!=='catbox'||item.sha256!==sha(file))continue;
 const local='/'+file;
 if(publicRefs.some(t=>t.includes(local)||t.includes(file))){referenced++;continue;}
 firebase.hosting.ignore.push(local);excluded++;
}
firebase.hosting.ignore=[...new Set(firebase.hosting.ignore)];
fs.writeFileSync('firebase.json',JSON.stringify(firebase,null,2)+'\n');
console.log('Firebase excluded '+excluded+' newly verified Catbox images; retained '+referenced+' images with local references');
}else console.log('Cloudflare Pages retains all same-origin image assets; Firebase Hosting configuration unchanged.');
console.log(JSON.stringify({scope,total:files.length,uploaded,reused,fallback,manifest:mapFile}));
