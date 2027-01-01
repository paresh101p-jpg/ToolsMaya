import fs from 'node:fs';
import http from 'node:http';
import assert from 'node:assert/strict';
import {buildEditorialStory,validateStory,pngSize,verifyMobileStoryScreenshots} from './story-content.mjs';

const slug='us-freelance-invoice-generator';
const original=JSON.parse(fs.readFileSync('scripts/editorial/'+slug+'.json','utf8'));
const prefix='/assets/story/'+slug+'/';
const image=(name,alt)=>({src:prefix+name,alt,...pngSize((prefix+name).slice(1))});
const a={...original,story:{
  presentationVersion:3,
  title:'Create a clean freelance invoice',description:'A visual walkthrough of a freelance invoice with calculated line items and an example total.',
  poster:original.story.poster,
  pages:[
    {kind:'hook',heading:'Create a clean invoice',body:'From billable work to a print-ready invoice.'},
    {kind:'step',heading:'Add billing details',body:'Enter business and client names.',cards:[{label:'From',value:'Business details'},{label:'Bill to',value:'Client details'}]},
    {kind:'step',heading:'List every service',body:'Example: '+original.example.input,image:image('input-390.png','Verified mobile input')},
    {kind:'result',heading:'Check the invoice total',body:original.example.expected,image:image('result-390.png','Verified mobile result')},
    {kind:'tip',heading:'Check local rules',body:'Verify whether the applicable tax rate is correct.',cards:[{label:'Check the rate',value:'Base rate may differ locally'},{label:'Service',value:'Verify taxability'}]},
    {kind:'step',heading:'Flexible billing',body:'Select the display currency.',cards:[{label:'Currency display',value:'Currency options'},{label:'Payment QR',value:'Share payment links'}]},
    {kind:'step',heading:'Plan ahead',body:'Use estimates and expense references for planning.',cards:[{label:'Estimate',value:'Enter income and rates'},{label:'Expenses',value:'Add receipt references'}]},
    {kind:'next',heading:'Your invoice is ready',body:'Review details, then print or save a PDF.',cards:[{label:'Free and local',value:'Browser-based tool'}]}
  ]
}};
const edit=fn=>{const x=structuredClone(a);fn(x.story);return x;};
const h=buildEditorialStory(slug,a);
assert.equal((h.match(/<amp-story-page /g)||[]).length,8);
assert.equal((h.match(/class="panel panel-v3/g)||[]).length,8);
assert.equal((h.match(/class="feature-cards"/g)||[]).length,5);
assert.equal((h.match(/story-design-8/g)||[]).length,8);
for(const layout of ['hook','setup','input','result','tip','feature','example','action'])assert.equal((h.match(new RegExp('layout-'+layout+'\\"','g'))||[]).length,1);
for(const motion of ['fly-in-bottom','fly-in-right','fly-in-left','fly-in-top','fade-in'])assert.ok(h.includes('animate-in="'+motion+'"'));
assert.throws(()=>buildEditorialStory(slug,edit(s=>s.pages.splice(5,1))),/eight/);
assert.throws(()=>buildEditorialStory(slug,edit(s=>delete s.pages[5].cards)),/native data/);
assert.throws(()=>validateStory(slug,edit(s=>s.pages[2].image.src=s.pages[2].image.src.replace('390','1280')),{checkAssets:false}),/Exact mobile/);
assert.throws(()=>validateStory(slug,edit(s=>s.pages[5].heading=s.pages[4].heading),{checkAssets:false}),/Duplicate story heading/);
assert.throws(()=>validateStory(slug,edit(s=>s.pages[2].body='Unverified input'),{checkAssets:false}),/exact tested article input/);
assert.throws(()=>validateStory(slug,edit(s=>s.pages[3].body='Unverified output'),{checkAssets:false}),/exact tested article example/);
assert.throws(()=>validateStory(slug,edit(s=>s.pages[5].body='x'.repeat(180)),{checkAssets:false}),/180 visible/);
assert.throws(()=>validateStory(slug,edit(s=>{delete s.pages[5].cards;s.pages[5].storyVisual={...s.pages[2].image,src:prefix+'story-currency-1280.png'};}),{checkAssets:false}),/story-<feature>-390/);
console.log('PASS eight-slide structure, meaningful visual, motion, content, mobile and overflow source guards');
if(!process.argv.includes('--static-only')){
  const validator=(await import('amphtml-validator')).default;
  const amp=await validator.getInstance();
  const result=amp.validateString(h);assert.equal(result.status,'PASS',JSON.stringify(result.errors));
  console.log('AMP PASS v3 story fixture');
  // Fixture only. Serve exact real capture bytes locally. No live or Firebase writes.
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/story-v3-fixture'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(h);return;}
    if(url.pathname.startsWith(prefix)&&/^[a-z0-9-]+\.png$/.test(url.pathname.slice(prefix.length))){
      const file=url.pathname.slice(1);
      if(fs.existsSync(file)){res.writeHead(200,{'Content-Type':'image/png'});fs.createReadStream(file).pipe(res);return;}
    }
    res.writeHead(404);res.end();
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const {chromium}=await import('playwright');let browser;
  try{
    browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
    for(const viewport of [{width:320,height:568},{width:390,height:844},{width:1280,height:800}]){
      const context=await browser.newContext({viewport,serviceWorkers:'block'});
      try{
        const page=await context.newPage();
        assert.ok((await page.goto('http://127.0.0.1:'+server.address().port+'/story-v3-fixture',{waitUntil:'domcontentloaded'}))?.ok());
        await verifyMobileStoryScreenshots(page,slug,{discoverRequired:true});
      }finally{await context.close();}
    }
    console.log('PASS 24 v3 story pages across 320px, 390px and desktop');
  }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
}
