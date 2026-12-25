import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './release-gate.mjs';
const {server,baseURL}=await startServer();
let browser;
try{
  browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
  for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
    const context=await browser.newContext({viewport,serviceWorkers:'block'});
    try{
      const page=await context.newPage();
      await page.route('**/*',r=>r.request().url().startsWith(baseURL+'/')?r.continue():r.abort());
      for(const route of ['/','/about','/blog/','/stories/']){
        assert.ok((await page.goto(baseURL+route,{waitUntil:'domcontentloaded'}))?.ok(),'Page missing '+route);
        assert.ok(await page.locator('h1').first().isVisible(),'Missing visible heading '+route);
        if(route==='/'){
          assert.ok(await page.locator('#search-input').isVisible(),'Search not visible');
          await page.locator('#tools-grid .tool-card').first().waitFor({state:'visible',timeout:20000});
        }
        const result=await page.evaluate(()=>({title:document.title,canonical:document.querySelector('link[rel=canonical]')?.href,overflow:document.documentElement.scrollWidth>innerWidth+2}));
        assert.ok(result.title&&result.canonical?.startsWith('https://toolsmaya.com/'),'Missing metadata '+route);
        assert.equal(result.overflow,false,'Horizontal viewport overflow '+route+' '+viewport.width);
        console.log('SITE PASS '+route+' '+viewport.width+'px');
      }
    }finally{await context.close();}
  }
}finally{await browser?.close();await new Promise(r=>server.close(r));}
