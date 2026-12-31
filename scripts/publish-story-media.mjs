#!/usr/bin/env node
// Capture artifacts keep real local screenshots; optional remote copies are
// verified by exact bytes. Never rewrite unrelated or generated public HTML.
import fs from 'node:fs';
import path from 'node:path';
import {catboxURL,imageHash,publishCatbox} from './catbox-media.mjs';
const slug=process.argv.find(x=>x.startsWith('--slug='))?.slice(7);
if(!/^[a-z0-9-]+$/.test(slug||''))throw Error('Provide safe --slug');
const dir=path.join('assets','story',slug);
if(!fs.existsSync(dir))throw Error('No screenshot directory: '+dir);
const manifestPath=path.join(dir,'media-urls.json');
let previous={};try{previous=JSON.parse(fs.readFileSync(manifestPath,'utf8'));}catch{}
const files=fs.readdirSync(dir).filter(x=>/^[a-z0-9-]+\.(png|webp|jpe?g)$/.test(x));
if(!files.length)throw Error('No captured media');
const manifest={};let unavailable=false,uploaded=0,reused=0,fallback=0;
const deadline=Date.now()+90000;
for(const name of files){
  const bytes=fs.readFileSync(path.join(dir,name)),hash=imageHash(bytes),local='/assets/story/'+slug+'/'+name;
  let url=null;
  if(!unavailable&&Date.now()<deadline){
    const old=previous[name];
    try{
      const result=await publishCatbox(name,bytes,old?.sha256===hash&&catboxURL(old.url)?old.url:null,{signal:AbortSignal.timeout(Math.max(1,Math.min(12000,deadline-Date.now())))});
      url=result.url;if(result.reused)reused++;else uploaded++;
    }catch(err){unavailable=true;console.warn('Catbox capture unavailable: '+err.message+'; remaining selected images retain local fallback.');}
  }
  if(!url)fallback++;
  manifest[name]={version:2,sha256:hash,url:url||local,fallback:local,status:url?'catbox':'local-fallback'};
  console.log(name+': '+manifest[name].status);
}
fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({slug,uploaded,reused,fallback}));
