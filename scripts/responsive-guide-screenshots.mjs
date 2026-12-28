// Device-specific guide screenshots, using only real existing browser captures.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
export const MOBILE_MAX=768;
const stages=['input','result'];
const url=(s,t,w)=>'/assets/story/'+s+'/'+t+'-'+w+'.png';
const pngSignature=Buffer.from([137,80,78,71,13,10,26,10]);
const attr=(tag,key)=>tag.match(new RegExp('\\b'+key+'="([^"]*)"','i'))?.[1];
const css='<style id="tm-guide-device-screenshots">@media(max-width:768px){[data-maya-screenshot-device="desktop"]{display:none!important}}@media(min-width:769px){[data-maya-screenshot-device="mobile"]{display:none!important}}</style>';
const title=t=>t==='input'?'Tool input for the worked example.':'Tool result for the worked example.';
function capture(root,s,t,w){
  const src=url(s,t,w),file=path.join(root,src.slice(1));
  if(!fs.existsSync(file))return null;
  const b=fs.readFileSync(file);
  if(b.length<=24||!b.subarray(0,8).equals(pngSignature)||b.toString('ascii',12,16)!=='IHDR')return null;
  const width=b.readUInt32BE(16),height=b.readUInt32BE(20);
  return width>0&&height>0&&width<=w?{src,width,height}:null;
}
const img=(c,t)=>'<img loading="lazy" decoding="async" src="'+c.src+'" alt="'+title(t)+'" width="'+c.width+'" height="'+c.height+'" style="max-width:100%;height:auto;border-radius:12px;display:block">';
export function responsiveGuideScreenshots(html,slug,{root='.',cdn={}}={}){
  assert.match(slug,/^[a-z0-9-]+$/);
  const seen=new Set(),variants=new Map();let paired=0,single=0;
  for(const t of stages)for(const w of [390,1280]){
    const s=url(slug,t,w);variants.set(s,{t,w});variants.set('https://toolsmaya.com'+s,{t,w});
    const remote=cdn[s.slice(1)]?.url;
    if(remote&&/^https:\/\/files\.catbox\.moe\/[a-zA-Z0-9_-]+\.png$/i.test(remote))variants.set(remote,{t,w});
  }
  let result=html.replace(/<figure\b[^>]*>[\s\S]*?<\/figure>/gi,figure=>{
    if(/data-maya-screenshot=|data-maya-screenshot-device=|data-seo-hero\b/i.test(figure))return figure;
    const tag=figure.match(/<img\b[^>]*>/i)?.[0],v=tag&&variants.get(attr(tag,'src'));
    if(!v)return figure;
    const {t,w}=v,m=capture(root,slug,t,390),d=capture(root,slug,t,1280);
    if(seen.has(t))return '';
    seen.add(t);
    const start='<figure data-maya-screenshot="'+t+'"',end='<figcaption>'+title(t)+'</figcaption></figure>';
    if(m&&d){
      paired++;
      return start+' style="margin:16px 0"><picture><source media="(max-width: '+MOBILE_MAX+'px)" srcset="'+m.src+'" width="'+m.width+'" height="'+m.height+'">'+img(d,t)+'</picture>'+end;
    }
    // If a legacy counterpart is missing, show only on its actual device.
    // Never make up an image or substitute desktop for mobile.
    single++;
    const c=(w===390?m:d)??m??d;
    if(!c)return figure.replace(/<figure\b/i,'<figure data-maya-screenshot-device="'+(w===390?'mobile':'desktop')+'"');
    return start+' data-maya-screenshot-device="'+(c===m?'mobile':'desktop')+'" style="margin:16px 0">'+img(c,t)+end;
  });
  if(single&&!result.includes('id="tm-guide-device-screenshots"'))result=result.replace(/<\/head>/i,css+'\n</head>');
  return {html:result,paired,single};
}
export function requireGuidePairs(html,slug,options={}){
  const prepared=responsiveGuideScreenshots(html,slug,options);
  for(const t of stages)assert.ok(new RegExp('<figure data-maya-screenshot="'+t+'"[^>]*>\\s*<picture>').test(prepared.html),slug+' needs actual '+t+' screenshots at 390 and 1280 px in its worked example');
}
export function screenshotCheckScope(slugs){
  // One representative guide for shared presentation maintenance only; no
  // additional tool functional tests. Normal releases use the selected slug.
  if(slugs.length)return slugs;
  const sample='credit-card-payoff-calculator';
  return fs.existsSync('blog/'+sample+'.html')?[sample]:[];
}
export async function verifyGuideScreenshots(page,slug,width){
  const actual=await page.locator('figure[data-maya-screenshot]').evaluateAll(async figures=>Promise.all(figures.map(async f=>{
    const i=f.querySelector('img'),s=f.querySelector('picture source');
    const visible=f.getClientRects().length>0&&getComputedStyle(f).display!=='none';
    if(visible&&i){i.loading='eager';try{await i.decode();}catch{}}
    return {stage:f.dataset.mayaScreenshot,visible,decoded:i?.naturalWidth>0,src:i?.currentSrc,
      mobile:s?.getAttribute('srcset'),desktop:i?.getAttribute('src'),fit:i?.getBoundingClientRect().width<=document.documentElement.clientWidth+1};
  })));
  for(const t of stages){
    const found=actual.filter(x=>x.stage===t);assert.equal(found.length,1,slug+' needs one '+t+' screenshot');
    const x=found[0];
    assert.ok(x.visible&&x.decoded&&x.fit,slug+' '+t+' missing, broken or overflows at '+width+'px');
    assert.equal(x.mobile,url(slug,t,390));assert.equal(x.desktop,url(slug,t,1280));
    assert.equal(new URL(x.src).pathname,url(slug,t,width<=MOBILE_MAX?390:1280),slug+' wrong device screenshot '+width+'px');
  }
  console.log('RESPONSIVE SCREENSHOTS PASS '+slug+' '+width+'px (input + result)');
}
