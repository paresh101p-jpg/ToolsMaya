import fs from 'node:fs';
import assert from 'node:assert/strict';
import {escapeHtml as e} from './editorial-content.mjs';

const SITE='https://toolsmaya.com';
const text=(v,max)=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=max;
export const storyURL=slug=>SITE+'/stories/'+slug;
export function pngSize(file){
  const b=fs.readFileSync(file);
  assert.ok(b.length>=33&&b.length<=2*1024*1024&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&b.toString('ascii',12,16)==='IHDR','Invalid or oversized story PNG '+file);
  const width=b.readUInt32BE(16),height=b.readUInt32BE(20);
  assert.ok(width>0&&height>0&&width<=2400&&height<=2400,'Invalid image dimensions '+file);
  return {width,height};
}

// A portrait Web Story always uses the real 390px capture even on desktop.
// This is shared by the generator and the disposable Hosting preparation.
const ampImages=()=>/<amp-img\b[^>]*>[\s\S]*?<\/amp-img>/gi;
const attr=(tag,key)=>tag.match(new RegExp('\\b'+key+'="([^"]*)"','i'))?.[1];
const setAttr=(tag,key,value)=>tag.replace(new RegExp('\\b'+key+'="[^"]*"','i'),()=>key+'="'+value+'"');
const storyImagePaths=html=>[...html.matchAll(ampImages())].map(m=>attr(m[0],'src')).filter(Boolean);
export function mobileStoryScreenshots(slug,html,{strict=false,root='.',cdn={}}={}){
  assert.match(slug,/^[a-z0-9-]+$/);
  if(!/<amp-story\b/i.test(html))return {html,replaced:0,removed:0,recognized:0};
  const prefix='/assets/story/'+slug+'/';
  const local=src=>src?.startsWith(SITE+prefix)?src.slice(SITE.length):src;
  const stagePattern=new RegExp('^'+prefix+'([a-z0-9-]+)-(390|1280)\\.png$');
  const remote=new Map();
  for(const [file,item] of Object.entries(cdn)){
    if(stagePattern.test('/'+file)&&/^https:\/\/files\.catbox\.moe\/[a-zA-Z0-9_-]+\.png$/i.test(item?.url??''))remote.set(item.url,'/'+file);
  }
  let recognized=0,replaced=0,removed=0;
  const asset=src=>root+'/'+src.slice(1);
  let next=html.replace(ampImages(),tag=>{
    const original=attr(tag,'src'),src=local(remote.get(original)??original),match=src?.match(stagePattern);
    if(!match)return tag;
    recognized++;
    const stage=match[1],mobile=prefix+stage+'-390.png';
    let size;
    try{size=pngSize(asset(mobile));assert.ok(size.width<=390,'Mobile capture wider than 390px '+mobile);}
    catch(error){
      if(strict)throw Error(slug+' requires real mobile screenshot '+mobile+': '+error.message);
      removed++;return ''; // Keep the text, never show a desktop fallback.
    }
    let out=setAttr(setAttr(setAttr(tag,'src',mobile),'width',size.width),'height',size.height);
    if(match[2]==='1280'){
      const caption=stage==='input'?'Mobile tool input for the worked example':stage==='result'?'Mobile tool result for the worked example':'Mobile view of the tool';
      out=setAttr(out,'alt',caption);
    }
    if(out!==tag)replaced++;
    return out;
  });
  // When four device views collapse into two real states, use the existing
  // portrait cover as the hook visual. Preserve input/result panels and text.
  if(recognized&&new Set(storyImagePaths(next)).size<3){
    const poster=local(attr(next.match(/<amp-story\b[^>]*>/i)?.[0]??'','poster-portrait-src'));
    if(poster?.startsWith(prefix)&&/^[a-z0-9-]+\.png$/.test(poster.slice(prefix.length))){
      try{
        const size=pngSize(asset(poster));
        assert.ok(size.width>=640&&size.height>=853&&Math.abs(size.width/size.height-.75)<.01,'Invalid portrait cover');
        if(!storyImagePaths(next).includes(poster)){
          const cover='<amp-img src="'+poster+'" alt="Tools Maya portrait story cover" width="'+size.width+'" height="'+size.height+'" layout="responsive" class="visual"></amp-img>';
          next=next.replace(/<amp-story-page\b[^>]*>[\s\S]*?<\/amp-story-page>/i,page=>/<amp-img\b/i.test(page)?page.replace(ampImages(),()=>cover):page.replace(/<\/h1>/i,()=>'</h1>\n        '+cover));
        }
      }catch(error){if(strict)throw error;}
    }
  }
  if(strict)assertMobileStoryMarkup(slug,next);
  return {html:next,replaced,removed,recognized};
}
export function assertMobileStoryMarkup(slug,html){
  const prefix='/assets/story/'+slug+'/';
  const sources=storyImagePaths(html);
  for(const stage of ['input','result'])assert.ok(sources.includes(prefix+stage+'-390.png'),slug+' story missing genuine mobile '+stage+' screenshot');
  assert.ok(!sources.some(src=>/\/assets\/story\/[^/]+\/[^/]+-1280\.png(?:[?#]|$)/i.test(src)),slug+' story still has a desktop screenshot');
  assert.ok(new Set(sources).size>=3,slug+' needs three distinct story visuals including mobile input/result and portrait cover');
}
export async function verifyMobileStoryScreenshots(page,slug){
  assertMobileStoryMarkup(slug,await page.content());
  const prefix='/assets/story/'+slug+'/';
  const images=await page.locator('amp-story-page amp-img').evaluateAll(async nodes=>{
    const selected=nodes.map(n=>({src:n.getAttribute('src'),width:Number(n.getAttribute('width')),height:Number(n.getAttribute('height'))})).filter(n=>/\/assets\/story\/[^/]+\/[a-z0-9-]+-390\.png$/.test(n.src??''));
    const distinct=[...new Map(selected.map(n=>[n.src,n])).values()];
    return Promise.all(distinct.map(async n=>{
      const img=new Image();img.src=n.src;
      try{await img.decode();return {...n,actualWidth:img.naturalWidth,actualHeight:img.naturalHeight};}catch{return {...n,actualWidth:0,actualHeight:0};}
    }));
  });
  for(const stage of ['input','result'])assert.ok(images.some(i=>i.src===prefix+stage+'-390.png'),slug+' story mobile '+stage+' element missing');
  for(const i of images){
    assert.ok(i.actualWidth>0&&i.actualWidth<=390,'Broken or non-mobile story screenshot '+i.src);
    assert.equal(i.actualWidth,i.width,'Wrong story image width '+i.src);
    assert.equal(i.actualHeight,i.height,'Wrong story image height '+i.src);
  }
  console.log('MOBILE WEB STORY PASS '+slug+' (mobile input/result, real image decode, no desktop screenshot)');
}

export function validateStory(slug,a,{checkAssets=true}={}){
  const s=a.story;
  assert.match(slug,/^[a-z0-9-]+$/);
  assert.ok(s&&text(s.title,90)&&text(s.description,170),'Missing custom story title/description '+slug);
  assert.ok(Array.isArray(s.pages)&&s.pages.length>=5&&s.pages.length<=8,'Story requires 5–8 panels '+slug);
  assert.deepEqual(s.pages[0]?.kind,'hook');assert.deepEqual(s.pages.at(-1)?.kind,'next');
  for(const k of ['step','result','tip'])assert.ok(s.pages.some(p=>p.kind===k),'Story lacks '+k);
  const headings=new Set(),visuals=new Set();
  const validateImage=(v,poster=false)=>{
    assert.ok(v&&typeof v.src==='string'&&v.src.startsWith('/assets/story/'+slug+'/')&&/^[a-z0-9-]+\.png$/.test(v.src.split('/').at(-1))&&v.src.split('/').length===5,'Use own local story PNG for '+slug);
    assert.ok(text(v.alt,140),'Story image alt required');
    assert.ok(Number.isInteger(v.width)&&Number.isInteger(v.height)&&v.width>0&&v.height>0,'Story image dimensions required');
    if(poster)assert.ok(v.width>=640&&v.height>=853&&Math.abs(v.width/v.height-.75)<.01,'Poster must be at least 640x853 and 3:4');
    if(checkAssets)assert.deepEqual(pngSize(v.src.slice(1)),{width:v.width,height:v.height},'Story image dimensions mismatch');
  };
  validateImage(s.poster,true);
  for(const p of s.pages){
    assert.ok(['hook','step','result','tip','next'].includes(p.kind)&&text(p.heading,75)&&text(p.body,240)&&p.body.split(/\s+/).length<=40,'Invalid/too long story panel '+slug);
    const h=p.heading.toLowerCase();assert.ok(!headings.has(h),'Duplicate story heading');headings.add(h);
    if(p.image){validateImage(p.image);visuals.add(p.image.src);}
  }
  assert.ok(visuals.size>=3,'Story needs at least 3 distinct tool-specific visuals');
  assert.ok(s.pages.some(p=>p.kind==='result'&&p.body.includes(a.example.expected)),'Story result must show exact tested article example');
  assert.ok(s.pages.some(p=>p.kind==='step'&&p.body.includes(a.example.input)),'Story step must show exact tested article input');
  return s;
}
export function buildEditorialStory(slug,a){
  const s=validateStory(slug,a);
  // Step/result must use the corresponding real captured state.
  for(const [kind,stage] of [['step','input'],['result','result']])assert.ok(s.pages.some(p=>p.kind===kind&&new RegExp('^/assets/story/'+slug+'/'+stage+'-(390|1280)\\.png$').test(p.image?.src??'')),slug+' story '+kind+' must use the captured '+stage+' image');
  const canonical=storyURL(slug);
  const schema=JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:s.title,description:s.description,image:SITE+s.poster.src,datePublished:a.published,dateModified:a.updated,author:{'@type':'Organization',name:'Tools Maya'},publisher:{'@type':'Organization',name:'Tools Maya'},mainEntityOfPage:canonical}).replace(/</g,'\\u003c');
  const slides=s.pages.map((p,i)=>`    <amp-story-page id="page-${i+1}">
      <amp-story-grid-layer template="vertical" class="panel ${i%2?'light':'dark'}">
        <p class="brand">Tools Maya · Maya</p>
        <${i?'h2':'h1'}>${e(p.heading)}</${i?'h2':'h1'}>
        ${p.image?`<amp-img src="${e(p.image.src)}" alt="${e(p.image.alt)}" width="${p.image.width}" height="${p.image.height}" layout="responsive" class="visual"></amp-img>`:''}
        <p class="copy">${e(p.body)}</p>
        ${i===s.pages.length-1?`<a class="cta" href="${SITE}/?tool=${slug}">Try the tool</a><a class="guide" href="${SITE}/blog/${slug}">Read the full guide</a>`:''}
      </amp-story-grid-layer>
    </amp-story-page>`).join('\n');
  const html=`<!doctype html>
<html amp lang="en-US">
<head>
  <meta charset="utf-8">
  <title>${e(s.title)}</title>
  <meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1">
  <link rel="canonical" href="${canonical}">
  <meta name="description" content="${e(s.description)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <meta property="og:title" content="${e(s.title)}">
  <meta property="og:description" content="${e(s.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${SITE+e(s.poster.src)}">
  <script async src="https://cdn.ampproject.org/v0.js"></script>
  <script async custom-element="amp-story" src="https://cdn.ampproject.org/v0/amp-story-1.0.js"></script>
  <script type="application/ld+json">${schema}</script>
  <style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style>
  <noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>
  <style amp-custom>
    amp-story{font-family:system-ui,sans-serif}
    .panel{padding:48px 24px 38px;align-content:center}
    .dark{background:#142a32;color:#f4faf9}.light{background:#f3f6f3;color:#142a32}
    .brand{font-size:13px;font-weight:650;margin:0 0 16px}
    h1,h2{font-size:29px;line-height:1.15;letter-spacing:-.02em;margin:0 0 18px}
    .copy{font-size:19px;line-height:1.38;margin:18px 0 12px;overflow-wrap:anywhere}
    .visual{border-radius:10px;overflow:hidden;max-height:300px}
    .visual img{object-fit:contain}
    .cta,.guide{display:block;font-size:17px;padding:12px 16px;margin:8px 0;border-radius:9px;text-align:center;text-decoration:none}
    .cta{background:#f4cf9d;color:#142a32;font-weight:700}
    .guide{color:inherit;border:1px solid currentColor}
  </style>
</head>
<body>
  <amp-story standalone title="${e(s.title)}" publisher="Tools Maya" publisher-logo-src="${SITE}/assets/icon-192.png" poster-portrait-src="${SITE+e(s.poster.src)}">
${slides}
  </amp-story>
</body>
</html>
`;
  // New stories opt into clean blank-line formatting; preserve exact legacy bytes.
  const formatted=s.formatVersion===2?html.replace(/[ \t]+$/gm,''):html;
  return mobileStoryScreenshots(slug,formatted,{strict:true}).html;
}
export function checkStoryPage(slug,a,urls){
  const expected=buildEditorialStory(slug,a);
  const file='stories/'+slug+'.html';
  assert.equal(fs.readFileSync(file,'utf8'),expected,'Stale story HTML '+slug);
  assert.ok(urls.includes(storyURL(slug)),'Story omitted from sitemap '+slug);
  assert.ok(fs.readFileSync('stories/index.html','utf8').includes('/stories/'+slug),'Story index missing '+slug);
  return file;
}
