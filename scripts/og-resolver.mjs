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
  const remote=[preferred,cdn['assets/og/tool-'+slug+'.webp'],cdn['assets/og/'+slug+'.webp'],old[slug]].find(v=>typeof v==='string'&&/^https:\/\/files\.catbox\.moe\/[a-zA-Z0-9_-]+\.(?:webp|png|jpe?g)$/i.test(v));
  const versioned=local?local+'?v='+createHash('sha256').update(fs.readFileSync(local.slice(1))).digest('hex').slice(0,12):null;
  const fallback=versioned||'/assets/og/blog-cover-fallback.webp';
  return {local,remote,display:local===toolLocal?versioned:(remote||versioned||fallback),fallback,meta:versioned?SITE+versioned:remote||SITE+fallback};
}
