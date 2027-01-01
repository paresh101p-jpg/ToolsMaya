// Optional local-browser regression smoke test. Block every non-loopback request;
// use committed tool release assertions. Requires installed playwright.
import assert from 'node:assert/strict';
import {runBrowser} from './release-gate.mjs';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const base=process.env.LOCAL_PAGES_URL||'http://127.0.0.1:8790';
assert.match(base,/^http:\/\/(?:127\.0\.0\.1|localhost):\d+$/);
const lib=process.env.PLAYWRIGHT_MODULE?await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href):await import('playwright');
let executable=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
if(!executable&&process.env.LOCAL_CHROMIUM_MODULE){const c=(await import(pathToFileURL(process.env.LOCAL_CHROMIUM_MODULE).href)).default;executable=await c.executablePath();}
const browser=await lib.chromium.launch({headless:true,...(executable?{executablePath:executable}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
const guarded={newContext:async opt=>{const c=await browser.newContext(opt);await c.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base?r.continue():r.abort('blockedbyclient')});return c}};
const selected=['age-calculator','world-time-converter','us-freelance-invoice-generator'];
const runtimeVersion=fs.readFileSync('index.html','utf8').match(/app\.js\?v=([a-f0-9]{24})/)?.[1];
assert.ok(runtimeVersion);
const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
let tests=0;
try{
 for(const slug of selected){
  const {cases}=await import('./release-tests/'+slug+'.mjs');
  const test=cases.find(c=>c.kind==='normal');
  tests+=await runBrowser(guarded,slug,[test],base,{runtime:{version:runtimeVersion,app:hash('app.js'),tool:hash('tools/'+slug+'.js')}});
 }
 console.log('BROWSER PASS: '+tests+' desktop/mobile normal scenarios; external network blocked.');
} finally{await browser.close()}
