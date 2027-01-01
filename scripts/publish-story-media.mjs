#!/usr/bin/env node
// Capture artifacts keep real local screenshots; optional remote copies are
// verified by exact bytes. Never rewrite unrelated or generated public HTML.
import fs from 'node:fs';
import path from 'node:path';
import {catboxURL,imageHash,tryPublishCatbox} from './catbox-media.mjs';
const slug=process.argv.find(x=>x.startsWith('--slug='))?.slice(7);
if(!/^[a-z0-9-]+$/.test(slug||''))throw Error('Provide safe --slug');
const dir=path.join('assets','story',slug);
if(!fs.existsSync(dir))throw Error('No screenshot directory: '+dir);
const manifestPath=path.join(dir,'media-urls.json');
let previous={};try{previous=JSON.parse(fs.readFileSync(manifestPath,'utf8'));}catch{}
const metaFile=process.argv.find(x=>x.startsWith('--capture-meta='))?.slice(15);
const localOnly=process.argv.includes('--local-only');
const files=metaFile?(()=>{
  const meta=JSON.parse(fs.readFileSync(metaFile,'utf8'));
  if(meta.slug!==slug||!Array.isArray(meta.images))throw Error('Wrong capture metadata');
  return [...new Set([...meta.images.map(i=>{
    const prefix='/assets/story/'+slug+'/';
    if(!i.src?.startsWith(prefix)||! /^[a-z0-9-]+-(390|1280)\.png$/.test(i.src.slice(prefix.length)))throw Error('Invalid captured path');
    return i.src.slice(prefix.length);
  }),'poster-portrait.png'])];
})():fs.readdirSync(dir).filter(x=>/^[a-z0-9-]+\.(png|webp|jpe?g)$/.test(x));
if(!files.length)throw Error('No captured media');
const manifest=metaFile?{...previous}:{};
const sharedPath='assets/image-cdn-manifest.json';
const shared=fs.existsSync(sharedPath)?JSON.parse(fs.readFileSync(sharedPath,'utf8')):{};
let unavailable=localOnly,uploaded=0,reused=0,fallback=0,cooldown=0;
const deadline=Date.now()+90000;
for(const name of files){
  const bytes=fs.readFileSync(path.join(dir,name)),hash=imageHash(bytes),local='/assets/story/'+slug+'/'+name;
  let url=null;
  if(!unavailable&&Date.now()<deadline){
    const old=previous[name];
    const result=await tryPublishCatbox(name,bytes,old?.sha256===hash&&catboxURL(old.url)?old.url:null,{manifest:shared,signal:AbortSignal.timeout(Math.max(1,Math.min(12000,deadline-Date.now())))});
    url=result.url;
    if(url){if(result.reused)reused++;else uploaded++;}
    else{
      unavailable=true;cooldown=result.catboxRetryAfterMs;
      console.warn(result.reason+'; remaining selected images retain same-origin fallback.');
      // Normal GitHub preparation has just generated a selected OG record.
      // Mirror this later story-stage refusal there so it survives a branch merge.
      const ogFile='assets/og/tool-'+slug+'.webp';
      if(shared[ogFile]){shared[ogFile].catboxRetryAfterMs=cooldown;fs.writeFileSync(sharedPath,JSON.stringify(shared,null,2)+'\n');}
    }
  }
  if(!url)fallback++;
  manifest[name]={version:2,sha256:hash,url:url||local,fallback:local,status:url?'catbox':'local-fallback',...(!url&&cooldown?{catboxRetryAfterMs:cooldown}:{})};
  console.log(name+': '+manifest[name].status);
}
fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({slug,uploaded,reused,fallback}));
