
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--allow-file-access-from-files','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
try{
 const ctx=await browser.newContext();
 await ctx.route(/^https?:\/\//,route=>route.abort());
 const page=await ctx.newPage();
 await page.goto(new URL('./browser-selftest.html',import.meta.url).href);
 await page.waitForFunction(()=>['PASS','FAIL'].includes(document.documentElement.dataset.result),undefined,{timeout:10000});
 const detail=await page.locator('#result').textContent();
 assert.equal(await page.locator('html').getAttribute('data-result'),'PASS',detail);
 console.log(detail);
}finally{await browser.close();}
