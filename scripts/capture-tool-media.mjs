/* Capture real tool state after independent expected-output Playwright assertions.
   No image generation or paid service. Never run using private files/user inputs. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import {startServer,validateCases} from './release-gate.mjs';
import {pngSize} from './story-content.mjs';
const args=process.argv.slice(2),val=k=>args.find(x=>x.startsWith(k+'='))?.slice(k.length+1);
const slug=val('--slug'),name=val('--case'),label=val('--label')||'tested-result';
assert.match(slug??'',/^[a-z0-9-]+$/);assert.match(label,/^[a-z0-9-]+$/);
const spec=await import(pathToFileURL(path.resolve('scripts/release-tests/'+slug+'.mjs')).href);
validateCases(spec.cases);
const selected=spec.cases.find(c=>c.name===name);
assert.ok(selected,'Choose an exact release-test case name using --case=...');
const {server,baseURL}=await startServer();let browser;
try {
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
 const images=[];
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await browser.newContext({viewport,acceptDownloads:true,serviceWorkers:'block'});const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  let checks=0;const check=(actual,expected,message)=>{assert.deepEqual(actual,expected,message);checks++;};
  const captures=[];
  const capture=async (stage,locator)=>{assert.match(stage,/^[a-z0-9-]+$/);if(stage.startsWith('story-')&&viewport.width!==390)return;assert.ok(await locator.isVisible(),'Capture target not visible');captures.push({stage,buffer:await locator.screenshot({animations:'disabled',timeout:12000})});};
  try{
   assert.ok((await page.goto(baseURL+'/?tool='+slug,{waitUntil:'domcontentloaded'}))?.ok());
   await selected.run({page,context,check,assert,baseURL,slug,viewport,capture});
   assert.ok(checks>0,'Expected-output assertion required');assert.deepEqual(errors,[]);
   if(!captures.length)await capture(label,page.locator('#tool-workspace'));
   for(const {stage,buffer} of captures){
    const file='assets/story/'+slug+'/'+stage+'-'+viewport.width+'.png';fs.mkdirSync(path.dirname(file),{recursive:true});
    fs.writeFileSync(file,buffer);const size=pngSize(file);
    images.push({src:'/'+file,...size,case:name,checks,viewport:viewport.width});
   }
  }finally{await context.close();}
 }
 console.log(JSON.stringify({slug,case:name,images},null,2));
}finally{await browser?.close();await new Promise(r=>server.close(r));}
