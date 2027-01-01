// Disposable build cache only. Never fetch old live HTML or edit approved source.
// On a cache miss, regenerate the exact legacy presentation from current source.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mobileStoryScreenshots} from './story-content.mjs';

const validSlug=/^[a-z0-9-]+$/;
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const files=['./story-presentation-cache.mjs','./story-content.mjs','./editorial-content.mjs'];
const revision=sha(JSON.stringify([process.version,...files.map(f=>sha(fs.readFileSync(new URL(f,import.meta.url))))]));

export function readPresentationScope(raw=process.env.RELEASE_SCOPE){
  if(raw===undefined)return []; // explicit standalone/infrastructure presentation build
  const scope=JSON.parse(raw);
  // Release gate owns scope authorization (including the approved shared-CSS
  // maintenance exception). Here it only selects entries that must be recomputed.
  assert.ok(Array.isArray(scope)&&new Set(scope).size===scope.length&&scope.every(s=>typeof s==='string'&&validSlug.test(s)),'Invalid presentation scope');
  return scope;
}

export function storyCacheDirectory(root,raw=process.env.MAYA_PRESENTATION_CACHE_DIR){
  if(!raw)return null;
  assert.ok(path.isAbsolute(raw),'Presentation cache must be absolute');
  const relative=path.relative(path.resolve(root),path.resolve(raw));
  assert.ok(relative==='..'||relative.startsWith('..'+path.sep),'Presentation cache must be outside source and artifact');
  return path.join(raw,'stories-v1');
}

// Only the selected story's own assets/manifest entries affect the transform;
// changing other tools does not invalidate an old story.
function inputDigest(root,slug,source,cdn){
  const prefix='assets/story/'+slug+'/';
  const directory=path.join(root,prefix);
  const names=fs.existsSync(directory)?fs.readdirSync(directory).filter(n=>/^[a-z0-9-]+\.png$/.test(n)).sort():[];
  const pngs=names.map(name=>{
    const p=path.join(directory,name);
    assert.ok(fs.lstatSync(p).isFile(),'Unexpected story asset: '+p);
    return [name,sha(fs.readFileSync(p))];
  });
  const mappings=Object.entries(cdn).filter(([file])=>file.startsWith(prefix));
  return sha(JSON.stringify([revision,slug,sha(source),pngs,mappings]));
}

export function materializeStory({root='.',slug,source,cdn={},scope=[],cacheDir=null,transform=mobileStoryScreenshots}){
  assert.match(slug,validSlug);
  const key=cacheDir?inputDigest(root,slug,source,cdn):null;
  const file=cacheDir?path.join(cacheDir,slug+'.json'):null;
  if(file&&!scope.includes(slug)){
    try{
      const data=JSON.parse(fs.readFileSync(file,'utf8'));
      if(data.input===key&&typeof data.html==='string'&&data.output===sha(data.html)){
        return {html:data.html,reused:true,replaced:0,removed:0};
      }
    }catch{} // Missing or damaged cache is not a release blocker.
  }
  const story=transform(slug,source,{cdn,root});
  const html=story.html.replace(/(<link\s+rel="canonical"\s+href="https:\/\/toolsmaya\.com\/stories\/[a-z0-9-]+)\.html(")/gi,'$1$2');
  if(file){
    try{
      fs.mkdirSync(cacheDir,{recursive:true});
      fs.writeFileSync(file+'.tmp',JSON.stringify({input:key,output:sha(html),html}));
      fs.renameSync(file+'.tmp',file);
    }catch{} // Optimization only. The checked output remains usable.
  }
  return {...story,html,reused:false};
}
