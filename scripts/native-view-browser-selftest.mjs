import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './release-gate.mjs';

const {server,baseURL}=await startServer();
let browser;
try{
  browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
  for(const fixture of [
    {name:'normal Android browser',ua:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/125.0 Mobile Safari/537.36',expected:1},
    {name:'native marker',ua:'Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 Chrome/125.0 Mobile Safari/537.36 ToolsMayaNativeApp/1',expected:0},
    {name:'legacy native bridge',ua:'Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 Chrome/125.0 Mobile Safari/537.36',bridge:true,expected:0}
  ]){
    const context=await browser.newContext({viewport:{width:390,height:844},userAgent:fixture.ua,serviceWorkers:'block'});
    try{
      await context.addInitScript(({bridge})=>{
        Object.defineProperty(navigator,'webdriver',{get:()=>false});
        if(bridge)Object.defineProperty(window,'ToolsMayaBridge',{value:{},configurable:true});
      },{bridge:Boolean(fixture.bridge)});
      const page=await context.newPage();
      const commits=[];
      await page.route('**/*',async route=>{
        const req=route.request(),url=req.url();
        if(url.startsWith(baseURL+'/app.js?')||url===baseURL+'/app.js'){
          const response=await route.fetch();
          return route.fulfill({response,body:(await response.text())+'\n;window.__mayaTestWrite=incrementSharedWebView;'});
        }
        if(url.startsWith(baseURL+'/'))return route.continue();
        if(url.startsWith('https://firestore.googleapis.com/')&&url.includes(':commit')){
          const body=req.postDataJSON();
          if(body?.writes?.some(w=>w.updateTransforms?.some(t=>t.fieldPath==='webViews')))commits.push(body);
          return route.fulfill({status:200,contentType:'application/json',body:'{"writeResults":[{"transformResults":[{"integerValue":"100"},{"integerValue":"20"},{"timestampValue":"2026-12-31T00:00:00Z"}]}]}'});
        }
        return route.abort();
      });
      await page.goto(baseURL+'/?tool=age-calculator',{waitUntil:'domcontentloaded'});
      await page.locator('#tool-view:not(.hidden)').waitFor({state:'visible',timeout:20000});
      await page.waitForFunction(()=>typeof window.__mayaTestWrite==='function',{},{timeout:10000});
      await page.waitForTimeout(11500);
      assert.equal(commits.length,fixture.expected,fixture.name+' view timer');
      // Second direct call is either native-suppressed or reserved by the
      // normal browser per-day guard. No double count occurs.
      await page.evaluate(()=>window.__mayaTestWrite('age-calculator'));
      await page.waitForTimeout(250);
      assert.equal(commits.length,fixture.expected,fixture.name+' direct write guard');
      console.log('PASS '+fixture.name+': '+commits.length+' webViews commit(s)');
    }finally{await context.close();}
  }
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
