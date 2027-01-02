import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { renderEditorialBody } from './editorial-content.mjs';
import {renderLandingDetails} from './release-quality.mjs';
import {buildEditorialStory} from './story-content.mjs';
import {chromium} from 'playwright';
import {startServer,runBrowser} from './release-gate.mjs';
import {fixtureSelection,fixtureReview,fixtureLanding} from './release-fixture-research.mjs';
const root=fs.mkdtempSync(path.join(os.tmpdir(),'toolsmaya-release-fixture-'));
const gate=fileURLToPath(new URL('./release-gate.mjs',import.meta.url));
const put=(p,s)=>{const full=path.join(root,p);fs.mkdirSync(path.dirname(full),{recursive:true});fs.writeFileSync(full,s);};
const git=(...args)=>execFileSync('git',args,{cwd:root,stdio:'pipe'});
const run=(...args)=>spawnSync(process.execPath,[gate,'--base','HEAD',...args],{cwd:root,encoding:'utf8',timeout:120000});
try{
  git('init','-q');git('config','user.email','fixture@example.com');git('config','user.name','Fixture');
  put('tools_catalog.json','{"tools":[]}');
  put('index.html','<!doctype html><html><body><div id="tool-workspace"><input id="n" type="number"><button id="calc">Double</button><button id="reset">Reset</button><output id="result"></output></div><script type="module" src="/tools/double.js"></script></body></html>');
  git('add','tools_catalog.json','index.html');git('commit','-qm','baseline');
  const source="const n=document.querySelector('#n'),o=document.querySelector('#result');document.querySelector('#calc').onclick=()=>{o.textContent=n.value===''?'Invalid':String(Number(n.value)*2)};document.querySelector('#reset').onclick=()=>{n.value='';o.textContent=''};";
  put('tools/double.js',source);
  put('tools_catalog.json',JSON.stringify({tools:[{slug:'double',status:'live',name:'Double'}]}));
  const a={title:'How to double a number',description:'A useful guide to doubling numbers.',headline:'Double a number',published:'2026-01-01',updated:'2026-01-01',sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),sections:['Input','Output','Limits'].map(heading=>({heading,paragraphs:['Fixture text for '+heading+'.']})),faqs:[],sources:[{label:'Reference',url:'https://example.com'}],example:{input:'3',expected:'6'},research:{keyword:'double',market:'US',ideaSource:'https://example.com',checkedAt:'2026-01-01',volume:null}};
  a.research.selection=fixtureSelection();a.qualityReview={...fixtureReview,readerReview:{problem:'Fixture user needs to double an entered number.',practicalAction:'Enter a value and read the verified result.',limitations:'This fixture demonstrates simple numeric doubling.',troubleshooting:'Reset or correct an empty numeric value.',sources:[{url:'https://example.com',claim:'Fixture reference for test only'}],testCases:['normal','invalid','boundary','repeat','invalid recovery','fractional']}};a.landing=fixtureLanding;
  const assets=path.join(root,'assets/story/double');fs.mkdirSync(assets,{recursive:true});
  const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
  try{
    const page=await browser.newPage({viewport:{width:640,height:854}});
    for(const name of ['poster','input','result','tip']){
      await page.setContent('<h1>'+name+'</h1><p>Fixture visual for a doubling calculator</p>');
      await page.screenshot({path:path.join(assets,name+'.png')});
    }
    // The fixture must exercise the same four-capture contract as a real release.
    for(const width of [390,1280]){
      await page.setViewportSize({width,height:600});
      for(const stage of ['input','result']){
        await page.setContent('<h1>'+stage+'</h1><input value="3"><output>6</output>');
        await page.screenshot({path:path.join(assets,stage+'-'+width+'.png')});
      }
    }
    for(const [name,width,height] of [['discover-cover',1080,1440],['discover-preview',1200,675],['discover-landscape',960,720],['discover-square',720,720]]){
      await page.setViewportSize({width,height});
      await page.setContent('<h1>Fixture mobile captures</h1><input value="3"><output>6</output>');
      await page.screenshot({path:path.join(assets,name+'.png')});
    }
  }finally{await browser.close();}
  const digest=name=>crypto.createHash('sha256').update(fs.readFileSync(path.join(assets,name))).digest('hex');
  put('assets/story/double/discover-media.json',JSON.stringify({version:1,captures:Object.fromEntries(['input-390.png','result-390.png'].map(name=>[name,digest(name)])),assets:Object.fromEntries(['discover-cover.png','discover-preview.png','discover-landscape.png','discover-square.png'].map(name=>[name,digest(name)]))}));
  const image=name=>({src:'/assets/story/double/'+name+'.png',alt:name+' visual',width:Number(name.match(/-(390|1280)$/)?.[1]??640),height:/-(390|1280)$/.test(name)?600:854});
  a.story={presentationVersion:3,title:'Double a number visually',description:'A short visual walkthrough of a doubling calculator.',poster:image('poster'),pages:[
    {kind:'hook',heading:'Need twice a number?',body:'Here is the calculator.'},
    {kind:'step',heading:'Choose a value',body:'Start with a number.',cards:[{label:'Input',value:'Any finite number'}]},
    {kind:'step',heading:'Enter the value',body:'Type 3 in the input.',image:image('input-390')},
    {kind:'result',heading:'Read the answer',body:'The answer is 6.',image:image('result-390')},
    {kind:'tip',heading:'Try a different number',body:'The reset button clears the result.',cards:[{label:'Reset',value:'Start fresh'}]},
    {kind:'step',heading:'Negative numbers',body:'Negative values can be doubled.',cards:[{label:'Example',value:'-2 becomes -4'}]},
    {kind:'step',heading:'Decimals work too',body:'Enter a fractional number.',cards:[{label:'Example',value:'1.5 becomes 3'}]},
    {kind:'next',heading:'Try it yourself',body:'Open the tool or full guide.',cards:[{label:'Try a number',value:'Read the verified output'}]}
  ]};
  put('scripts/editorial/double.json',JSON.stringify(a));
  const cwd=process.cwd();try{process.chdir(root);put('stories/double.html',buildEditorialStory('double',a));}finally{process.chdir(cwd);}
  put('stories/index.html','<a href="/stories/double">Story</a>');
  put('tools/double.html','<!doctype html><html><head><title>'+a.landing.title+'</title><meta name="description" content="'+a.landing.description+'"><link rel="canonical" href="https://toolsmaya.com/tools/double"></head><body><h1>Double</h1><a href="/?tool=double">Tool</a><a href="/blog/double">Guide</a>'+renderLandingDetails(a)+'</body></html>');
  put('blog/double.html','<!doctype html><html><head><title>'+a.title+'</title><meta name="description" content="'+a.description+'"><link rel="canonical" href="https://toolsmaya.com/blog/double"><meta property="og:url" content="https://toolsmaya.com/blog/double"><script type="application/ld+json">'+JSON.stringify({'@type':'Article',headline:a.headline,datePublished:a.published,dateModified:a.updated})+'</script></head><body><article><h1>'+a.headline+'</h1><figure data-seo-hero><img src="/assets/story/double/poster.png" width="1200" height="630" style="max-width:100%;height:auto;display:block" /></figure><a href="/?tool=double">Tool</a><a href="/stories/double">Story</a>'+renderEditorialBody(a)+'</article></body></html>');
  put('sitemap.xml','<urlset><url><loc>https://toolsmaya.com/blog/double</loc></url><url><loc>https://toolsmaya.com/tools/double</loc></url><url><loc>https://toolsmaya.com/stories/double</loc><lastmod>2026-01-01</lastmod><image:image><image:loc>https://toolsmaya.com/assets/story/double/discover-preview.png</image:loc></image:image></url></urlset>');
  const spec=`export const cases=[
    {kind:'normal',name:'normal',async run({page,check,capture}){await page.locator('#n').fill('3');await page.locator('#calc').click();check(await page.locator('#result').innerText(),'6');await capture?.('verified',page.locator('#result'));await page.locator('#n').fill('5');await page.locator('#calc').click();check(await page.locator('#result').innerText(),'10');}},
    {kind:'invalid',name:'invalid',async run({page,check}){await page.locator('#calc').click();check(await page.locator('#result').innerText(),'Invalid');await page.locator('#n').fill('2');await page.locator('#calc').click();check(await page.locator('#result').innerText(),'4');}},
    {kind:'boundary',name:'boundary',async run({page,check}){await page.locator('#n').fill('0');await page.locator('#calc').click();check(await page.locator('#result').innerText(),'0');await page.locator('#n').fill('-1');await page.locator('#calc').click();check(await page.locator('#result').innerText(),'-2');}},
    {kind:'repeat',name:'repeat',async run({page,check}){await page.locator('#n').fill('4');await page.locator('#calc').click();check(await page.locator('#result').innerText(),'8');await page.locator('#reset').click();check(await page.locator('#result').innerText(),'');await page.locator('#n').fill('-2');await page.locator('#calc').click();check(await page.locator('#result').innerText(),'-4');}},
    {kind:'invalid',name:'invalid recovery',async run({page,check}){await page.locator('#n').fill('7');await page.locator('#calc').click();check(await page.locator('#result').innerText(),'14');await page.locator('#n').fill('');await page.locator('#calc').click();check(await page.locator('#result').innerText(),'Invalid');}},
    {kind:'boundary',name:'fractional',async run({page,check}){await page.locator('#n').fill('1.5');await page.locator('#calc').click();check(await page.locator('#result').innerText(),'3');await page.locator('#n').fill('0.25');await page.locator('#calc').click();check(await page.locator('#result').innerText(),'0.5');}}
  ];
  export const featureCoverage={version:1,features:[{name:'Doubling and reset',cases:cases.map(c=>c.name)}],controls:[{selector:'#n',cases:['normal']},{selector:'#calc',cases:['normal']},{selector:'#reset',cases:['repeat']}]};`;
  put('scripts/release-tests/double.mjs',spec);
  const guide=fs.readFileSync(path.join(root,'blog/double.html'),'utf8');
  put('blog/double.html',guide.replace('<title>'+a.title+'</title>','<title>Wrong title</title>').replace('width="1200"','width="1"'));
  const staticFail=run('--static-only');assert.equal(staticFail.status,1);assert.match(staticFail.stderr,/Stale title/);assert.match(staticFail.stderr,/Hero must have 1200 x 630/);
  put('blog/double.html',guide);
  const staticPass=run('--static-only');assert.equal(staticPass.status,0,staticPass.stderr);assert.match(staticPass.stdout,/STATIC GATE PASS/);assert.ok(!staticPass.stdout.includes('AMP PASS'));
  const positive=run();assert.equal(positive.status,0,positive.stdout+'\n'+positive.stderr);assert.match(positive.stdout,/12 real-browser cases/);assert.match(positive.stdout,/FEATURE COVERAGE PASS 1280px/);assert.match(positive.stdout,/FEATURE COVERAGE PASS 390px/);assert.match(positive.stdout,/AMP PASS/);assert.match(positive.stdout,/CONTENT PASS double 390px/);assert.match(positive.stdout,/DISCOVER STORY PASS double/);
  const captureScript=fileURLToPath(new URL('./capture-tool-media.mjs',import.meta.url));
  const captured=spawnSync(process.execPath,[captureScript,'--slug=double','--case=normal'],{cwd:root,encoding:'utf8',timeout:120000});
  assert.equal(captured.status,0,captured.stdout+'\n'+captured.stderr);
  for(const width of [1280,390])assert.ok(fs.existsSync(path.join(assets,'verified-'+width+'.png')));
  console.log('Screenshot capture PASS: verified expected result, desktop/mobile PNG files');
  const story=fs.readFileSync(path.join(root,'stories/double.html'),'utf8');
  put('stories/double.html',story.replace('The answer is 6.','The answer is 7.'));
  const stale=run();assert.equal(stale.status,1);assert.match(stale.stderr,/Stale story HTML/);
  put('stories/double.html',story);
  put('scripts/release-tests/double.mjs',spec.replace("innerText(),'6'","innerText(),'999'"));
  const negative=run();assert.equal(negative.status,1);assert.match(negative.stderr,/999/);
  fs.unlinkSync(path.join(root,'scripts/release-tests/double.mjs'));
  const missing=run();assert.equal(missing.status,1);assert.match(missing.stderr,/missing real-browser test contract/);
  // Exercise real versioned browser response proof across navigation, where
  // a late response.body() call can no longer recover the original bytes.
  const version='a'.repeat(24),appSource='window.fixtureApp=true;';
  put('app.js',appSource);
  const originalIndex=fs.readFileSync(path.join(root,'index.html'),'utf8');
  put('index.html',originalIndex.replace('src="/tools/double.js"','src="/tools/double.js?v='+version+'"').replace('</body>','<script src="/app.js?v='+version+'"></script></body>'));
  put('next.html','<!doctype html><html><body>Next page</body></html>');
  const previousCwd=process.cwd();let server,browserProof;
  try{
    process.chdir(root);
    const started=await startServer();server=started.server;
    browserProof=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
    const runtime={version,app:crypto.createHash('sha256').update(appSource).digest('hex'),tool:crypto.createHash('sha256').update(source).digest('hex')};
    const proofCase={kind:'normal',name:'exact response across navigation',async run({page,check,baseURL}){
      await page.locator('#n').fill('9');await page.locator('#calc').click();check(await page.locator('#result').innerText(),'18');
      check(await page.evaluate(()=>window.fixtureApp),true);
      await page.goto(baseURL+'/next.html',{waitUntil:'domcontentloaded'});
    }};
    assert.equal(await runBrowser(browserProof,'double',[proofCase],started.baseURL,{runtime,minChecks:2}),2);
    await assert.rejects(runBrowser(browserProof,'double',[proofCase],started.baseURL,{runtime:{...runtime,tool:'0'.repeat(64)}}),/Browser loaded different deployed bytes/);
    console.log('Exact runtime fixture PASS: browser bytes captured before navigation, wrong hash rejected');
  }finally{await browserProof?.close();if(server)await new Promise(resolve=>server.close(resolve));process.chdir(previousCwd);}
  console.log('Browser fixture PASS: 12 desktop/mobile cases; wrong expected output and missing spec both blocked.');
}finally{fs.rmSync(root,{recursive:true,force:true});}
