// Shared Catbox API client. Never log response bodies, credentials or tokens.
import path from 'node:path';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

export const catboxURL = value => typeof value==='string' && /^https:\/\/files\.catbox\.moe\/[a-zA-Z0-9_-]+\.(?:png|webp|jpe?g|gif|avif)$/i.test(value);
export const imageHash = bytes => createHash('sha256').update(bytes).digest('hex');
const agent = 'ToolsMaya-Media-Uploader/1.1';
const headers = {'User-Agent':agent};
const mime = file => ({'.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.avif':'image/avif'}[path.extname(file).toLowerCase()]);
export class CatboxError extends Error {
  constructor(message,status=0){super(message);this.name='CatboxError';this.status=status;}
}

export async function verifyCatbox(url,bytes,{fetchImpl=fetch,signal=AbortSignal.timeout(8000)}={}){
  if(!catboxURL(url))throw new CatboxError('Invalid Catbox image URL');
  const response=await fetchImpl(url,{method:'GET',headers,redirect:'error',signal});
  if(!response.ok){await response.body?.cancel();throw new CatboxError('Catbox image HTTP '+response.status,response.status);}
  if(!/^image\//i.test(response.headers.get('content-type')||'')){await response.body?.cancel();throw new CatboxError('Catbox URL is not an image');}
  // Bounded full-byte verification; a remote URL must serve exactly this local asset.
  const advertised=Number(response.headers.get('content-length'));
  if(advertised>bytes.length){await response.body?.cancel();throw new CatboxError('Catbox image size does not match');}
  const reader=response.body?.getReader();if(!reader)throw new CatboxError('Catbox image body missing');
  const hash=createHash('sha256');let size=0;
  try{
    for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>bytes.length)throw new CatboxError('Catbox image size does not match');hash.update(value);}
  }finally{await reader.cancel().catch(()=>{});}
  if(size!==bytes.length||hash.digest('hex')!==imageHash(bytes))throw new CatboxError('Catbox image bytes do not match');
  return url;
}

export async function uploadCatbox(file,bytes,{fetchImpl=fetch,userhash=process.env.CATBOX_USERHASH,signal=AbortSignal.timeout(12000)}={}){
  const type=mime(file);
  if(!type||!bytes.length)throw new CatboxError('Unsupported or empty image');
  const form=new FormData();
  form.append('reqtype','fileupload');
  if(userhash)form.append('userhash',userhash);
  form.append('fileToUpload',new Blob([bytes],{type}),path.basename(file));
  const response=await fetchImpl('https://catbox.moe/user/api.php',{method:'POST',headers,body:form,redirect:'error',signal});
  if(!response.ok){await response.body?.cancel();throw new CatboxError('Catbox upload HTTP '+response.status,response.status);}
  const url=(await response.text()).trim();
  if(!catboxURL(url))throw new CatboxError('Catbox returned no supported image URL');
  return verifyCatbox(url,bytes,{fetchImpl,signal});
}

// A missing or changed old image may be uploaded again. A provider refusal,
// timeout, bad gateway or rate limit must not lead to retries/bulk uploads.
export function canReplaceMissing(error){
  return error instanceof CatboxError && (error.status===404||error.status===410||/image (?:size does|bytes do) not match|not an image/.test(error.message));
}

export async function publishCatbox(file,bytes,priorUrl,options={}){
  if(catboxURL(priorUrl)){
    try{return {url:await verifyCatbox(priorUrl,bytes,options),reused:true};}
    catch(error){if(!canReplaceMissing(error))throw error;}
  }
  return {url:await uploadCatbox(file,bytes,options),reused:false};
}

// One provider failure opens a bounded cross-process/release circuit. State is
// optional and contains only a timestamp; it is deliberately outside the checkout
// in CI and also mirrored on selected manifest records that preparation commits.
const MAX_COOLDOWN_MS=24*60*60*1000;
const validCooldown=(v,now)=>Number.isSafeInteger(v)&&v>now&&v<=now+MAX_COOLDOWN_MS;
const readJSON=file=>{try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch{return {};}};
export function activeCatboxCooldown(records={},now=Date.now(),stateFile=process.env.CATBOX_STATE_FILE){
  const values=[...Object.values(records||{}).map(v=>v?.catboxRetryAfterMs),...(stateFile?[readJSON(stateFile)?.catboxRetryAfterMs]:[])];
  return Math.max(0,...values.filter(v=>validCooldown(v,now)));
}
function rememberCooldown(until,stateFile){
  if(stateFile)try{fs.writeFileSync(stateFile,JSON.stringify({catboxRetryAfterMs:until})+'\n');}
  catch{console.warn('Optional Catbox cooldown cache unavailable; using selected manifest fallback.');}
}
export async function tryPublishCatbox(file,bytes,priorUrl,{manifest={},now=Date.now(),stateFile=process.env.CATBOX_STATE_FILE,...options}={}){
  const existing=activeCatboxCooldown(manifest,now,stateFile);
  if(existing){
    rememberCooldown(existing,stateFile);
    return {url:null,reused:false,catboxRetryAfterMs:existing,reason:'Catbox cooldown active (no request)'};
  }
  try{return await publishCatbox(file,bytes,priorUrl,options);}
  catch(error){
    // Provider refusal and throttling: respect a full day before a new probe.
    // Network/transient errors: allow one later release to probe after 30 minutes.
    // Never retry within this invocation or extend a running cooldown.
    const status=error instanceof CatboxError?error.status:0;
    const delay=[401,403,412,429,451].includes(status)?MAX_COOLDOWN_MS:30*60*1000;
    const until=now+delay;
    rememberCooldown(until,stateFile);
    return {url:null,reused:false,catboxRetryAfterMs:until,reason:status?'Catbox HTTP '+status:'Catbox verification or network unavailable'};
  }
}

export function releaseMediaScope(raw){
  const slugs=JSON.parse(raw);
  if(!Array.isArray(slugs)||slugs.some(s=>typeof s!=='string'||! /^[a-z0-9-]+$/.test(s))||new Set(slugs).size!==slugs.length)throw Error('Invalid explicit media release scope');
  return slugs;
}
export function scopedMediaFile(file,slugs){
  return slugs.some(slug=>file.startsWith('assets/story/'+slug+'/')||file==='assets/og/tool-'+slug+'.webp'||file==='assets/og/'+slug+'.webp');
}
export function protectedStoryMedia(file){
  return /^assets\/story\/[a-z0-9-]+\/(?:[a-z0-9-]+-(?:390|1280)|discover-(?:cover|preview|landscape|square))\.png$/.test(file);
}

// The OG generator uses this same client rather than a separate multipart implementation.
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  const file=process.argv.find(a=>a.startsWith('--file='))?.slice(7);
  const prior=process.argv.find(a=>a.startsWith('--prior='))?.slice(8);
  try{
    if(!file)throw Error('Specify --file');
    const bytes=fs.readFileSync(file);
    const manifestFile=process.argv.find(a=>a.startsWith('--manifest='))?.slice(11);
    const options={signal:AbortSignal.timeout(12000)};
    const result=process.argv.includes('--safe-fallback')
      ?await tryPublishCatbox(file,bytes,prior,{...options,manifest:manifestFile?readJSON(manifestFile):{}})
      :await publishCatbox(file,bytes,prior,options);
    console.log(JSON.stringify(result));
  }catch(error){console.error(error.message);process.exitCode=1;}
}
