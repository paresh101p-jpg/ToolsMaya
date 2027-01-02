import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';
import {startServer,runBrowser} from './release-gate.mjs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {validateCases} from './release-gate.mjs';
import {assertCompleteScope} from './managed-release-scope.mjs';
import {screenshotCheckScope,verifyGuideScreenshots} from './responsive-guide-screenshots.mjs';
import {verifyMobileStoryScreenshots} from './story-content.mjs';
assert.ok(process.env.RELEASE_SCOPE!==undefined,'Explicit diff-derived RELEASE_SCOPE required');
 const scope=assertCompleteScope(JSON.parse(process.env.RELEASE_SCOPE));
 if(process.env.AFFECTED_SCOPE!==undefined)assertCompleteScope(scope,JSON.parse(process.env.AFFECTED_SCOPE));
// The existing required shell CI covers shared popup changes without a full
// inventory traversal or any new privileged workflow. CI supplies RELEASE_BASE.
const popupFiles = process.env.RELEASE_BASE
 ? execFileSync('git',['diff','--name-only',process.env.RELEASE_BASE,'HEAD'],{encoding:'utf8'}).split(/\r?\n/)
 : [];
if (!process.env.RELEASE_BASE || popupFiles.some(f=>/^(hyperspace\.(js|css)|scripts\/(desktop-actions-browser-selftest|site-shell-browser-test)\.mjs)$/.test(f))) {
 await import('./desktop-actions-browser-selftest.mjs');
}
const screenshotSlugs=screenshotCheckScope(scope);
const dirs=fs.existsSync('blog/page')?fs.readdirSync('blog/page').filter(n=>/^\d+$/.test(n)).map(Number).sort((a,b)=>a-b):[];
const pages=[1,...dirs];
const route=n=>n===1?'/blog/':'/blog/page/'+n+'/';
const all=new Set();
for(const n of pages){
 const f=n===1?'blog/index.html':'blog/page/'+n+'/index.html',html=fs.readFileSync(f,'utf8');
 const slugs=[...html.matchAll(/<a href="\/blog\/([a-z0-9-]+)" class="tool-card"/g)].map(m=>m[1]);
 assert.ok(slugs.length>0&&slugs.length<=20,'Invalid card count '+f);
 if(n!==pages.at(-1))assert.equal(slugs.length,20);
 for(const s of slugs){assert.ok(!all.has(s),'Repeated guide '+s);all.add(s);}
 assert.ok(html.includes('rel="canonical" href="https://toolsmaya.com'+route(n)+'"'),'Wrong pagination canonical '+f);
 if(n>1){assert.ok(html.includes('<title>Tools Maya Blog — Page '+n+'</title>'));const og=html.match(/property="og:url" content="([^"]+)"/);if(og)assert.equal(og[1],'https://toolsmaya.com'+route(n));}
 for(const m of html.matchAll(/<img\b[^>]*\bsrc="(\/assets\/og\/[^"]+)"/g)){assert.ok(fs.existsSync(m[1].slice(1).split('?')[0]),'Broken local image '+m[1]);}
}
const expected=fs.readdirSync('blog').filter(f=>f.endsWith('.html')&&f!=='index.html').length;
assert.equal(all.size,expected,'Blog archive omitted guide');
const {server,baseURL}=await startServer();let browser;
try {
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await browser.newContext({viewport,serviceWorkers:'block'});
  const page=await context.newPage();page.setDefaultTimeout(15000);
  await page.route('**/*',r=>r.request().url().startsWith(baseURL+'/')?r.continue():r.abort());
  const routes=[...new Set(['/','/about','/contact','/privacy-policy','/tools/','/blog/',...scope.flatMap(slug=>['/tools/'+slug,'/blog/'+slug]),...screenshotSlugs.map(slug=>'/blog/'+slug),'/stories/',route(2),route(pages.at(-1))])];
  let footer;
  for(const r of routes){
   assert.ok((await page.goto(baseURL+r,{waitUntil:'domcontentloaded'}))?.ok(),'Missing route '+r);
   try { await page.locator('body > header.topbar').waitFor({state:'visible',timeout:15000}); } catch (error) { console.warn('Header visibility retry on '+r+': '+error.message); await page.reload({waitUntil:'domcontentloaded'}); await page.locator('body > header.topbar').waitFor({state:'visible',timeout:15000}); }await page.locator('body > footer.site-footer').waitFor({state:'attached'});
   const info=await page.evaluate(()=>({position:getComputedStyle(document.querySelector('body > header.topbar')).position,overflow:document.documentElement.scrollWidth>innerWidth+2,links:[...document.querySelectorAll('body > footer.site-footer a')].map(a=>a.getAttribute('href'))}));
   assert.equal(info.position,viewport.width<=768?'relative':'sticky',r);assert.equal(info.overflow,false,r+' overflow');
   if(!footer)footer=info.links;else assert.deepEqual(info.links,footer,'Footer differs '+r);
   if(r.startsWith('/blog/')&&screenshotSlugs.includes(r.slice(6)))await verifyGuideScreenshots(page,r.slice(6),viewport.width);
   if(r!=='/'&&viewport.width>768){
    assert.equal(await page.locator('header.topbar a[href="/blog/"]').count(),1);
    await page.evaluate(()=>window.scrollTo(0,Math.min(800,document.documentElement.scrollHeight-innerHeight)));
    await page.waitForTimeout(100);
    const box=await page.locator('header.topbar').boundingBox();
    assert.ok(box&&box.y>=-1&&box.y<=20,'Header not sticking '+r+' '+JSON.stringify(box));
   }
   if(r===route(1)||r===route(2)||r===route(pages.at(-1))){
    const cards=page.locator('main .tools-grid > a.tool-card');
    const n=await cards.count();assert.ok(n>0&&n<=20);
    if(r!==route(pages.at(-1)))assert.equal(n,20);
    await page.evaluate(()=>document.querySelectorAll('main .tools-grid img').forEach(i=>{i.loading='eager';}));
    await page.waitForFunction(()=>[...document.querySelectorAll('main .tools-grid img')].every(i=>i.complete&&i.naturalWidth>0),{},{timeout:20000});
    const decode=await page.evaluate(async()=>Promise.all([...document.querySelectorAll('main .tools-grid img')].map(async i=>{try{await i.decode();return i.naturalWidth>0;}catch{return false;}})));
    assert.ok(decode.every(Boolean),'Blog thumbnails failed to decode '+r);
   }
   console.log('SHELL PASS '+r+' '+viewport.width+'px');
  }
  await page.goto(baseURL+'/blog/',{waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('.tm-blog-pages [aria-current="page"]').innerText(),'1');
  await page.locator('.tm-blog-pages a[rel="next"]').click();
  await page.waitForURL('**/blog/page/2/');
  assert.equal(await page.locator('.tm-blog-pages [aria-current="page"]').innerText(),'2');
  await page.locator('.tm-blog-pages a[rel="prev"]').click();
  await page.waitForURL('**/blog/');
  const navBtn=page.locator('#tm-nav-toggle');
  if(await navBtn.isVisible())await navBtn.click();
  await page.locator('#theme-toggle').click();
  await page.waitForFunction(()=>document.documentElement.getAttribute('data-theme')==='dark',{},{timeout:3000});
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  if(await navBtn.isVisible()&&!(await page.locator('#theme-toggle').isVisible()))await navBtn.click();
  await page.locator('#theme-toggle').click();
  await page.waitForFunction(()=>document.documentElement.getAttribute('data-theme')===null,{},{timeout:3000});
  assert.equal(await page.locator('html').getAttribute('data-theme'),null);
  if(viewport.width===390){
   const validator=(await import('amphtml-validator')).default,amp=await validator.getInstance();
   for(const slug of screenshotSlugs){
    const html=fs.readFileSync('stories/'+slug+'.html','utf8'),result=amp.validateString(html);
    assert.equal(result.status,'PASS',slug+' mobile story AMP '+JSON.stringify(result.errors));
    // The deterministic shell test blocks external services. AMP stories
    // require their official runtime to activate panels and run animations;
    // allow exactly that CDN in a fresh story-only context.
    const storyContext=await browser.newContext({viewport,serviceWorkers:'block'});
    try{
     await storyContext.route('**/*',r=>{
      const origin=new URL(r.request().url()).origin;
      return origin===new URL(baseURL).origin||origin==='https://cdn.ampproject.org'?r.continue():r.abort();
     });
     const storyPage=await storyContext.newPage();
     assert.ok((await storyPage.goto(baseURL+'/stories/'+slug,{waitUntil:'domcontentloaded'}))?.ok(),'Missing story '+slug);
     await verifyMobileStoryScreenshots(storyPage,slug,{discoverRequired:scope.includes(slug)});
    }finally{await storyContext.close();}
   }
  }
  await context.close();
 }
 const version=fs.readFileSync('index.html','utf8').match(/app\.js\?v=([0-9a-f]{24})/i)?.[1];
 assert.ok(version,'Missing generated runtime version');
 const digest=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
 assert.ok(fs.readFileSync('sw.js','utf8').includes('app.js?v='+version),'Worker precache version mismatch');

 const app=digest('app.js');
 let passed=0;
 for(const slug of scope){
  const {cases}=await import(pathToFileURL(path.resolve('scripts/release-tests/'+slug+'.mjs')).href);
  validateCases(cases);
  const runtime={version,app,tool:digest('tools/'+slug+'.js')};
  passed+=await runBrowser(browser,slug,cases.filter(c=>c.kind==='normal'),baseURL,{runtime});
 }
 console.log('EXACT HOSTING RUNTIME PASS: '+scope.length+' tools, '+passed+' primary desktop/mobile browser cases.');
 console.log('Hosting presentation PASS: '+all.size+' unique blog links, '+pages.length+' paginated routes, shared sticky header/footer, real image decode and navigation.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

