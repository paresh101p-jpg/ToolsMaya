import fs from 'node:fs';
import {createHash} from 'node:crypto';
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
const storyImagePaths=html=>[...html.matchAll(ampImages())].map(m=>attr(m[0],'src')?.split('?')[0]).filter(Boolean);
const imageVersion=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,16);
export function mobileStoryScreenshots(slug,html,{strict=false,root='.',cdn={}}={}){
  assert.match(slug,/^[a-z0-9-]+$/);
  if(!/<amp-story\b/i.test(html))return {html,replaced:0,removed:0,recognized:0};
  const prefix='/assets/story/'+slug+'/';
  const local=src=>(src?.startsWith(SITE+prefix)?src.slice(SITE.length):src)?.split('?')[0];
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
  // Only v2 stories use content-bound image URLs; legacy story HTML stays unchanged.
  if(/<amp-story\b[^>]*class="tm-story-v2"/i.test(next)){
    next=next.replace(ampImages(),tag=>{
      const src=local(attr(tag,'src'));
      if(!src?.startsWith(prefix)||!/^[-a-z0-9]+\.png$/.test(src.slice(prefix.length)))return tag;
      return setAttr(tag,'src',src+'?v='+imageVersion(asset(src)));
    });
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
export async function verifyMobileStoryScreenshots(page,slug,{discoverRequired=false}={}){
  assertMobileStoryMarkup(slug,await page.content());
  const prefix='/assets/story/'+slug+'/';
  const images=await page.locator('amp-story-page amp-img').evaluateAll(async nodes=>{
    const selected=nodes.map(n=>({src:n.getAttribute('src'),width:Number(n.getAttribute('width')),height:Number(n.getAttribute('height'))})).filter(n=>/\/assets\/story\/[^/]+\/[a-z0-9-]+-390\.png(?:\?v=[a-f0-9]{16})?$/.test(n.src??''));
    const distinct=[...new Map(selected.map(n=>[n.src,n])).values()];
    return Promise.all(distinct.map(async n=>{
      const img=new Image();img.src=n.src;
      try{await img.decode();return {...n,actualWidth:img.naturalWidth,actualHeight:img.naturalHeight};}catch{return {...n,actualWidth:0,actualHeight:0};}
    }));
  });
  for(const stage of ['input','result'])assert.ok(images.some(i=>new URL(i.src,SITE).pathname===prefix+stage+'-390.png'),slug+' story mobile '+stage+' element missing');
  const versioned=await page.locator('amp-story.tm-story-v2').count();
  for(const i of images){
    if(versioned){const u=new URL(i.src,SITE);assert.equal(u.searchParams.get('v'),imageVersion(u.pathname.slice(1)),'Story image URL is not bound to exact capture bytes');}
    assert.ok(i.actualWidth>0&&i.actualWidth<=390,'Broken or non-mobile story screenshot '+i.src);
    assert.equal(i.actualWidth,i.width,'Wrong story image width '+i.src);
    assert.equal(i.actualHeight,i.height,'Wrong story image height '+i.src);
  }
  const preview=SITE+prefix+'discover-preview.png';
  const cover=SITE+prefix+'discover-cover.png';
  const landscape=SITE+prefix+'discover-landscape.png',square=SITE+prefix+'discover-square.png';
  const meta=await page.evaluate(()=>document.querySelector('meta[property="og:image"]')?.getAttribute('content'));
  if(discoverRequired||meta===preview){
    assert.equal(meta,preview,'Discover landscape preview missing '+slug);
    assert.equal(await page.locator('meta[name="twitter:image"]').getAttribute('content'),preview);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),storyURL(slug));
    assert.equal(await page.locator('amp-story').getAttribute('poster-portrait-src'),cover);
    assert.equal(await page.locator('amp-story').getAttribute('poster-landscape-src'),landscape);
    assert.equal(await page.locator('amp-story').getAttribute('poster-square-src'),square);
    for(const [url,width,height] of [[cover,1080,1440],[preview,1200,675],[landscape,960,720],[square,720,720]]){
      const actual=await page.evaluate(async u=>{const img=new Image();img.src=new URL(u).pathname;await img.decode();return [img.naturalWidth,img.naturalHeight];},url);
      assert.deepEqual(actual,[width,height],'Discover image decode/dimensions '+url);
    }
    console.log('DISCOVER STORY PASS '+slug+' (canonical, portrait cover, large landscape social preview, image decode)');
  }
  console.log('MOBILE WEB STORY PASS '+slug+' (mobile input/result, real image decode, no desktop screenshot)');
  if(versioned){
    const visualUrls=await page.locator('amp-story-page amp-img').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('src')));
    for(const src of visualUrls){const u=new URL(src,SITE);assert.equal(u.searchParams.get('v'),imageVersion(u.pathname.slice(1)),'Story visual URL fingerprint mismatch');}
  }
  await verifyStoryVisualLayout(page,slug);
}

// Inspect each actual AMP panel, not just its HTML/image tags. Navigation
// and layout checks run in both pre-deploy and post-deploy browser sessions.
export async function verifyStoryVisualLayout(page,slug){
  if(!await page.locator('amp-story.tm-story-v2').count())return; // untouched legacy story
  const pages=await page.locator('amp-story-page').count();
  const modern=await page.locator('.panel-v3').count();
  if(modern)assert.equal(pages,8,'Selected v3 story must have eight pages');
  await page.locator('amp-story-page[active]').waitFor({state:'attached',timeout:25000});
  for(let i=0;i<pages;i++){
    const current=page.locator('amp-story-page').nth(i);
    // Animation delays are short; active page layout is measurable even while fading.
    await current.locator('h1,h2').waitFor({state:'visible',timeout:12000});
    // Wait for AMP's short fade-in effects, then measure the final layout.
    // A fresh context per viewport avoids restoring an earlier panel.
    const id=await current.getAttribute('id');
    await page.waitForTimeout(modern?900:500);
    try{
      await page.waitForFunction(id=>{
        const p=document.getElementById(id);
        return p?.hasAttribute('active')&&[...p.querySelectorAll('[animate-in]')].every(e=>Number(getComputedStyle(e).opacity)>=.95);
      },id,{timeout:15000});
    }catch(error){
      const state=await current.evaluate(p=>({active:p.hasAttribute('active'),activeId:document.querySelector('amp-story-page[active]')?.id,effects:[...p.querySelectorAll('[animate-in]')].map(e=>({tag:e.tagName,opacity:getComputedStyle(e).opacity,transform:getComputedStyle(e).transform}))}));
      throw Error(slug+' story panel '+(i+1)+' at '+page.viewportSize()?.width+'px did not settle: '+JSON.stringify(state),{cause:error});
    }
    const measured=await current.evaluate(p=>{
      const panel=p.querySelector('.panel'),box=p.getBoundingClientRect();
      const bounds=[...panel.querySelectorAll('.brand,h1,h2,amp-img,.feature-cards,.copy,.cta,.guide')].map(el=>{
        const r=el.getBoundingClientRect(),style=getComputedStyle(el);
        return {kind:el.tagName,top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height,width:r.width,font:parseFloat(style.fontSize),clip:el.scrollHeight>el.clientHeight+3&&el.tagName!=='AMP-IMG'};
      });
      return {active:p.hasAttribute('active'),top:box.top,bottom:box.bottom,left:box.left,right:box.right,bounds,animations:panel.querySelectorAll('[animate-in]').length,visuals:panel.querySelectorAll('amp-img,.feature-cards').length,motionTypes:new Set([...panel.querySelectorAll('[animate-in]')].map(e=>e.getAttribute('animate-in'))).size};
    });
    assert.ok(measured.active,slug+' story panel '+(i+1)+' not active');
    assert.ok(measured.animations>=2,slug+' story lacks restrained entrance motion');
    if(modern){assert.equal(measured.visuals,1,'Each story page needs a visual');assert.ok(measured.motionTypes>=2,'V3 needs distinct text and visual motion');}
    for(const [j,r] of measured.bounds.entries()){
      assert.ok(r.height>0&&r.width>0&&!r.clip&&r.top>=measured.top+12&&r.bottom<=measured.bottom-8&&r.left>=measured.left-2&&r.right<=measured.right+2,
        slug+' story panel '+(i+1)+' clipped/outside safe area '+r.kind+' '+JSON.stringify(measured));
      if(r.kind==='H1'||r.kind==='H2')assert.ok(r.font>=21,'Story heading too small');
      if(r.kind==='P'&&j>0)assert.ok(r.font>=15,'Story copy too small');
      if(j>0)assert.ok(r.top>=measured.bounds[j-1].bottom-2,slug+' story elements overlap on panel '+(i+1));
    }
    if(i+1<pages){
      const next=page.locator('amp-story-page').nth(i+1);
      await page.keyboard.press('ArrowRight');
      try{await page.waitForFunction(id=>document.getElementById(id)?.hasAttribute('active'),await next.getAttribute('id'),{timeout:2500});}catch{}
      if(await next.getAttribute('active')===null){
        assert.notEqual(await current.getAttribute('active'),null,'Story skipped a panel');
        const box=await current.boundingBox();
        assert.ok(box,'Story page navigation bounds missing');
        await page.mouse.click(box.x+box.width-12,box.y+box.height*.46);
      }
      await page.waitForFunction(id=>document.getElementById(id)?.hasAttribute('active'),await next.getAttribute('id'),{timeout:12000});
    }
  }
  console.log('STORY VISUAL PASS '+slug+' '+page.viewportSize()?.width+'px ('+pages+' panels, safe layout, readable type, motion, navigation)');
}

export function validateStory(slug,a,{checkAssets=true,requireEight=false}={}){
  const s=a.story;
  assert.match(slug,/^[a-z0-9-]+$/);
  assert.ok(s&&text(s.title,90)&&text(s.description,170),'Missing custom story title/description '+slug);
  const modern=requireEight||s.presentationVersion===3;
  assert.ok(Array.isArray(s.pages)&&s.pages.length>=5&&s.pages.length<=8,'Story requires 5–8 panels '+slug);
  if(modern){
    assert.equal(s.presentationVersion,3,'Selected story requires presentationVersion: 3 '+slug);
    assert.deepEqual(s.pages.map(p=>p.kind),['hook','step','step','result','tip','step','step','next'],'Selected story requires exactly eight purposeful panels '+slug);
  }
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
  for(const [i,p] of s.pages.entries()){
    assert.ok(['hook','step','result','tip','next'].includes(p.kind)&&text(p.heading,75)&&text(p.body,240)&&p.body.split(/\s+/).length<=40,'Invalid/too long story panel '+slug);
    const h=p.heading.toLowerCase();assert.ok(!headings.has(h),'Duplicate story heading');headings.add(h);
    if(p.image){validateImage(p.image);visuals.add(p.image.src);}
    if(modern){
      if(i===2||i===3){
        const stage=i===2?'input':'result';
        assert.equal(p.image?.src,'/assets/story/'+slug+'/'+stage+'-390.png','Exact mobile '+stage+' capture required');
        assert.ok(!p.storyVisual&&!p.cards,'Keep worked-example panel focused on actual screenshot');
      }else if(i!==0)assert.ok(!p.image,'Use storyVisual for story-only captures, not blog image');
      if(p.storyVisual){
        validateImage(p.storyVisual);
        assert.match(p.storyVisual.src,new RegExp('^/assets/story/'+slug+'/story-[a-z0-9-]+-390\\.png$'),'Use story-<feature>-390.png');
        assert.ok(p.storyVisual.width<=390,'Story-only screenshot must be mobile');
        assert.ok(!visuals.has(p.storyVisual.src),'Duplicate story visual');
        visuals.add(p.storyVisual.src);
      }
      if(p.cards!==undefined){
        assert.ok(Array.isArray(p.cards)&&p.cards.length>=1&&p.cards.length<=2,'Use one or two meaningful feature/data cards');
        for(const c of p.cards)assert.ok(c&&text(c.label,38)&&text(c.value,55),'Invalid feature/data card');
      }
      if(i===0)assert.ok(!p.storyVisual&&!p.cards,'Cover uses composed verified mobile media');
      else if(i!==2&&i!==3)assert.ok(Boolean(p.storyVisual)!==Boolean(p.cards),'Each panel needs one tool-specific image OR one/two native data cards');
      const total=['Tools Maya',p.heading,p.body,...(p.cards??[]).flatMap(c=>[c.label,c.value]),i===7?'Try the tool Read the full guide':''].join(' ').length;
      if(i!==2&&i!==3)assert.ok(total<=180,'Keep non-example panel within 180 visible characters: '+(i+1));
    }
  }
  if(modern){
    visuals.add(s.poster.src);
    if(checkAssets){
      const captures=[...visuals].filter(src=>src.endsWith('-390.png'));
      assert.equal(new Set(captures.map(src=>imageVersion(src.slice(1)))).size,captures.length,'Duplicate actual screenshot bytes');
    }
  }
  assert.ok(visuals.size>=3,'Story needs at least 3 distinct tool-specific visuals');
  assert.ok(s.pages.some(p=>p.kind==='result'&&p.body.includes(a.example.expected)),'Story result must show exact tested article example');
  assert.ok(s.pages.some(p=>p.kind==='step'&&p.body.includes(a.example.input)),'Story step must show exact tested article input');
  return s;
}
// Only selected releases use this stricter contract; legacy HTML is not rebuilt.
export function requireDiscoverMedia(slug){
  assert.match(slug,/^[a-z0-9-]+$/);
  const prefix='/assets/story/'+slug+'/';
  const file=name=>prefix.slice(1)+name;
  const digest=name=>createHash('sha256').update(fs.readFileSync(file(name))).digest('hex');
  const manifest=JSON.parse(fs.readFileSync(file('discover-media.json'),'utf8'));
  assert.equal(manifest.version,1,'Unsupported Discover media version');
  for(const name of ['input-390.png','result-390.png']){
    assert.ok(pngSize(file(name)).width<=390,'Discover source must be a real mobile capture');
    assert.equal(manifest.captures?.[name],digest(name),'Stale Discover source '+name);
  }
  for(const [name,width,height] of [['discover-cover.png',1080,1440],['discover-preview.png',1200,675],['discover-landscape.png',960,720],['discover-square.png',720,720]]){
    assert.deepEqual(pngSize(file(name)),{width,height},'Wrong Discover dimensions '+name);
    assert.equal(manifest.assets?.[name],digest(name),'Stale Discover image '+name);
  }
  return {cover:prefix+'discover-cover.png',preview:prefix+'discover-preview.png',landscape:prefix+'discover-landscape.png',square:prefix+'discover-square.png'};
}
export function validateDiscoverStory(slug,s){
  assert.ok(s.title.length<=70,slug+' story title must be concise (70 characters maximum)');
  const lengths=s.pages.map((p,i)=>['Tools Maya',p.heading,p.body,i===s.pages.length-1?'Try the tool Read the full guide':''].filter(Boolean).join(' ').length);
  assert.ok(lengths.filter(n=>n<=180).length>lengths.length/2,slug+' text exceeds 180 characters on most panels; shorten hook, tip and next action without changing verified input/result');
}
export function buildEditorialStory(slug,a){
  const s=validateStory(slug,a,{requireEight:true});
  validateDiscoverStory(slug,s);
  const media=requireDiscoverMedia(slug);
  // Step/result must use the corresponding real captured state.
  for(const [kind,stage] of [['step','input'],['result','result']])assert.ok(s.pages.some(p=>p.kind===kind&&new RegExp('^/assets/story/'+slug+'/'+stage+'-(390|1280)\\.png$').test(p.image?.src??'')),slug+' story '+kind+' must use the captured '+stage+' image');
  const canonical=storyURL(slug);
  const schema=JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:s.title,description:s.description,image:[{'@type':'ImageObject',url:SITE+media.cover,width:1080,height:1440},{'@type':'ImageObject',url:SITE+media.preview,width:1200,height:675}],datePublished:a.published,dateModified:a.updated,author:{'@type':'Organization',name:'Tools Maya'},publisher:{'@type':'Organization',name:'Tools Maya',logo:{'@type':'ImageObject',url:SITE+'/assets/icon-192.png',width:192,height:192}},mainEntityOfPage:canonical}).replace(/</g,'\\u003c');
  const slides=s.pages.map((p,i)=>{
    const visual=i===0?{src:media.cover,alt:'Mobile tool walkthrough cover',width:1080,height:1440}:p.image??p.storyVisual;
    const heading=i?'h2':'h1',next=i===7;
    const accent=['mint','blue','amber','mint','amber','violet','blue','mint'][i];
    const movement=i%2?'fly-in-left':'fly-in-right';
    const visualMotion=(i===0||i===3)?'zoom-in':movement;
    const cards=p.cards?`<div class="feature-cards" animate-in="${movement}" animate-in-duration="450ms" animate-in-delay="250ms">${p.cards.map(c=>`<div class="feature-card"><span class="feature-label">${e(c.label)}</span><strong>${e(c.value)}</strong></div>`).join('')}</div>`:'';
    return `    <amp-story-page id="page-${i+1}">
      <amp-story-grid-layer template="vertical" class="panel panel-v3 panel-${p.kind} story-${accent}">
        <p class="brand">Tools Maya · ${i+1}/8</p>
        <${heading} animate-in="fly-in-bottom" animate-in-duration="330ms">${e(p.heading)}</${heading}>
        ${visual?`<amp-img src="${e(visual.src)}" alt="${e(visual.alt)}" width="${visual.width}" height="${visual.height}" layout="responsive" class="visual" animate-in="${visualMotion}" ${visualMotion==='zoom-in'?'scale-start="0.96" scale-end="1"':''} animate-in-duration="450ms" animate-in-delay="200ms"></amp-img>`:cards}
        <p class="copy${p.kind==='tip'?' tip-card':p.kind==='result'?' result-card':''}" animate-in="fade-in" animate-in-duration="330ms" animate-in-delay="500ms">${e(p.body)}</p>
        ${next?`<a class="cta" href="${SITE}/?tool=${slug}">Try the tool</a><a class="guide" href="${SITE}/blog/${slug}">Read the full guide</a>`:''}
      </amp-story-grid-layer>
    </amp-story-page>`;}).join('\n');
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
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Tools Maya">
  <meta property="og:image" content="${SITE+media.preview}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="675">
  <meta property="og:image:alt" content="${e(s.title)} — real mobile tool views">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${e(s.title)}">
  <meta name="twitter:description" content="${e(s.description)}">
  <meta name="twitter:image" content="${SITE+media.preview}">
  <meta name="twitter:image:alt" content="${e(s.title)} — real mobile tool views">
  <script async src="https://cdn.ampproject.org/v0.js"></script>
  <script async custom-element="amp-story" src="https://cdn.ampproject.org/v0/amp-story-1.0.js"></script>
  <script type="application/ld+json">${schema}</script>
  <style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style>
  <noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>
  <style amp-custom>
    amp-story{font-family:system-ui,sans-serif}
    .panel{padding:54px 24px 42px;align-content:center;box-sizing:border-box}
    .dark{background:linear-gradient(155deg,#101b3b,#132f43 58%,#153d3b);color:#f7faff}
    .light{background:linear-gradient(150deg,#f8fafc,#e0f2fe);color:#14243b}
    .panel-result{background:linear-gradient(155deg,#102d37,#123c39 65%,#102e46);color:#f5fffc}
    .panel-tip{background:linear-gradient(150deg,#fffbeb,#f3e8ff);color:#2c2141}
    .panel-next{background:linear-gradient(150deg,#172554,#312e81);color:#fff}
    .brand{font-size:13px;font-weight:700;letter-spacing:.07em;margin:0 0 12px;color:inherit}
    h1,h2{font-size:30px;line-height:1.13;letter-spacing:-.025em;margin:0 0 13px;overflow-wrap:anywhere}
    h1{font-size:34px}
    .copy{font-size:18px;line-height:1.43;margin:12px 0 8px;overflow-wrap:anywhere}
    .visual{border:1px solid rgba(128,162,190,.45);border-radius:15px;overflow:hidden;max-height:43vh;width:100%;background:rgba(0,0,0,.09)}
    .visual img{object-fit:contain}
    .panel-hook .visual{max-height:43vh;max-width:100%}
    .result-card,.tip-card{padding:14px;border-radius:14px;border-left:4px solid #10b981;background:rgba(255,255,255,.1)}
    .tip-card{border-color:#b45309;background:rgba(255,255,255,.68);font-size:20px;font-weight:600;line-height:1.47;padding:20px}
    .cta,.guide{display:block;font-size:17px;line-height:1.3;padding:13px 16px;margin:8px 0;border-radius:12px;text-align:center;text-decoration:none}
    .cta{background:#a7f3d0;color:#12332c;font-weight:750}
    .guide{color:inherit;border:1px solid currentColor}
    /* Approved dark mobile-first style for selected v3 stories. */
    amp-story-grid-layer.panel.panel-v3{padding:48px 22px 34px;align-content:center;color:#f4f8ff;background:radial-gradient(ellipse at 92% 20%,#193f4c 0%,#0e182b 50%,#080f1e 100%);--story-accent:#74e8c9}
    .panel-v3.story-blue{--story-accent:#91bdff;background:radial-gradient(ellipse at 90% 20%,#1b3b61 0%,#101b32 54%,#080f1e 100%)}
    .panel-v3.story-amber{--story-accent:#fdc778;background:radial-gradient(ellipse at 90% 20%,#3b2c25 0%,#151b30 54%,#080f1e 100%)}
    .panel-v3.story-violet{--story-accent:#bca6ff;background:radial-gradient(ellipse at 90% 20%,#31294f 0%,#141c33 54%,#080f1e 100%)}
    .panel-v3 h1,.panel-v3 h2{line-height:1.25;overflow-wrap:anywhere}
    .panel-v3 .brand{color:var(--story-accent);font-weight:800;margin-bottom:8px}
    .panel-v3 .visual{background:#12243b;border-color:#526b88;border-radius:14px}
    .panel-v3 .copy{color:#dce8f9;line-height:1.35;margin:9px 0 4px}
    .panel-v3 .result-card,.panel-v3 .tip-card{background:#162b40;color:#edf6ff;border-left:3px solid var(--story-accent);padding:10px;font-size:16px}
    .feature-cards{display:grid;gap:9px;width:100%;margin:3px 0 9px}
    .feature-card{display:grid;gap:4px;padding:12px;border:1px solid #486681;border-radius:12px;background:#172a44;overflow-wrap:anywhere}
    .feature-card strong{font-size:21px;line-height:1.2;color:#f4f8ff}
    .feature-label{font-size:13px;line-height:1.2;font-weight:700;color:var(--story-accent)}
    .panel-v3 .cta{background:var(--story-accent);color:#092c33}
    .panel-v3 .guide{color:#e7f0ff}
    @media (max-height:720px){.panel{padding:43px 18px 30px}h1{font-size:28px}h2{font-size:25px}.copy{font-size:16px;line-height:1.35;margin:9px 0 6px}.visual,.panel-hook .visual{max-height:36vh}.tip-card{padding:14px;font-size:17px}.cta,.guide{font-size:16px;padding:10px;margin:6px 0}}
    @media (max-height:720px){amp-story-grid-layer.panel.panel-v3{padding:43px 17px 26px}.feature-card{padding:9px}.feature-card strong{font-size:19px}.panel-v3 .visual{max-height:36vh}}
    @media (max-height:590px){.panel{padding:36px 15px 24px}h1{font-size:24px}h2{font-size:22px}.copy{font-size:15px;line-height:1.32}.visual,.panel-hook .visual{max-height:30vh}.result-card,.tip-card{padding:10px}.brand{margin-bottom:7px}}
    @media (max-height:590px){amp-story-grid-layer.panel.panel-v3{padding:34px 14px 22px}.panel-v3 .visual{max-height:29vh}.feature-cards{gap:6px;margin:2px 0 6px}.feature-card{padding:8px;gap:3px}.feature-card strong{font-size:17px}.feature-label{font-size:12px}.panel-v3 .cta,.panel-v3 .guide{font-size:15px;padding:8px;margin:4px 0}.panel-v3 .result-card,.panel-v3 .tip-card{font-size:15px;padding:8px}}
  </style>
</head>
<body>
  <amp-story standalone class="tm-story-v2" title="${e(s.title)}" publisher="Tools Maya" publisher-logo-src="${SITE}/assets/icon-192.png" poster-portrait-src="${SITE+media.cover}" poster-landscape-src="${SITE+media.landscape}" poster-square-src="${SITE+media.square}">
${slides}
  </amp-story>
</body>
</html>
`;
  // Only selected stories reach the generator. Keep the generated HTML clean.
  const formatted=html.replace(/[ \t]+$/gm,'');
  return mobileStoryScreenshots(slug,formatted,{strict:true}).html;
}
export function checkStoryPage(slug,a,urls){
  const expected=buildEditorialStory(slug,a);
  const file='stories/'+slug+'.html';
  assert.equal(fs.readFileSync(file,'utf8'),expected,'Stale story HTML '+slug);
  assert.ok(urls.includes(storyURL(slug)),'Story omitted from sitemap '+slug);
  const entry=fs.readFileSync('sitemap.xml','utf8').split('</url>').find(part=>part.includes('<loc>'+storyURL(slug)+'</loc>'))??'';
  assert.ok(entry.includes('<image:loc>'+SITE+'/assets/story/'+slug+'/discover-preview.png</image:loc>'),'Story sitemap missing Discover preview '+slug);
  assert.ok(entry.includes('<lastmod>'+a.updated+'</lastmod>'),'Story sitemap lastmod differs from approved editorial date '+slug);
  assert.ok(fs.readFileSync('stories/index.html','utf8').includes('/stories/'+slug),'Story index missing '+slug);
  return file;
}
