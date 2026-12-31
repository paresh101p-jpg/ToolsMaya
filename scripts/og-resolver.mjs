import fs from 'node:fs';
import {createHash} from 'node:crypto';
const SITE='https://toolsmaya.com';
const json=p=>{try{return JSON.parse(fs.readFileSync(p,'utf8'));}catch{return {};}};
const exists=p=>fs.existsSync(p.replace(/^\//,''))&&fs.statSync(p.replace(/^\//,'')).isFile();
export function imageChoices(slug,preferred=''){
  if(!/^[a-z0-9-]+$/.test(slug))throw Error('Invalid image slug');
  const old=json('scripts/og-catbox-map.json'),cdn=json('assets/og_cdn_map.json');
  const toolLocal='/assets/og/tool-'+slug+'.webp';
  const local=[toolLocal,'/assets/og/'+slug+'.webp'].find(exists);
  const hash=local?createHash('sha256').update(fs.readFileSync(local.slice(1))).digest('hex'):null;
  const record=local?json('assets/image-cdn-manifest.json')[local.slice(1)]:null;
  const validRemote=v=>typeof v==='string'&&/^https:\/\/files\.catbox\.moe\/[a-zA-Z0-9_-]+\.(?:webp|png|jpe?g)$/i.test(v);
  // Newly generated images have a hash-bound decision; on failure never
  // prefer a stale remote URL over the exact current image. Legacy is unchanged.
  const current=record?.version===2&&record.sha256===hash;
  const remote=current?(record.status==='catbox'&&validRemote(record.url)?record.url:null):[preferred,cdn['assets/og/tool-'+slug+'.webp'],cdn['assets/og/'+slug+'.webp'],old[slug]].find(validRemote);
  const versioned=local?local+'?v='+hash.slice(0,12):null;
  const fallback=versioned||'/assets/og/blog-cover-fallback.webp';
  return {local,remote,display:remote||versioned||fallback,fallback,meta:remote||(versioned?SITE+versioned:SITE+fallback)};
}
