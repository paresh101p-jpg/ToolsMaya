import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {responsiveGuideScreenshots,requireGuidePairs} from './responsive-guide-screenshots.mjs';
const root=fs.mkdtempSync(path.join(os.tmpdir(),'maya-responsive-')),slug='fixture';
const dir=path.join(root,'assets/story',slug),base='/assets/story/'+slug+'/';
const fig=src=>'<figure><img src="'+src+'"><figcaption>Original caption.</figcaption></figure>';
try{
  fs.mkdirSync(dir,{recursive:true});
  for(const t of ['input','result'])for(const w of [390,1280]){
    const b=Buffer.alloc(25);Buffer.from([137,80,78,71,13,10,26,10]).copy(b);
    b.write('IHDR',12);b.writeUInt32BE(w-44,16);b.writeUInt32BE(300,20);
    fs.writeFileSync(path.join(dir,t+'-'+w+'.png'),b);
  }
  const hero='<figure data-seo-hero><img src="/assets/og/test.webp"></figure>';
  const html='<html><head></head><body>'+hero+fig(base+'input-390.png')+fig(base+'result-1280.png')+'</body></html>';
  const p=responsiveGuideScreenshots(html,slug,{root});
  assert.equal(p.paired,2);assert.equal(p.single,0);assert.ok(p.html.includes(hero));
  for(const t of ['input','result']){
    assert.ok(p.html.includes('srcset="'+base+t+'-390.png" width="346" height="300"'));
    assert.ok(p.html.includes('src="'+base+t+'-1280.png"'));
  }
  assert.equal(responsiveGuideScreenshots(p.html,slug,{root}).html,p.html);
  requireGuidePairs(html,slug,{root});
  const remote='https://files.catbox.moe/fixture.png';
  assert.equal(responsiveGuideScreenshots(html.replace(base+'input-390.png',remote),slug,{root,cdn:{[base.slice(1)+'input-390.png']:{url:remote}}}).paired,2);
  assert.equal((responsiveGuideScreenshots(html.replace('</body>',fig(base+'input-1280.png')+'</body>'),slug,{root}).html.match(/data-maya-screenshot="input"/g)||[]).length,1);
  fs.unlinkSync(path.join(dir,'input-1280.png'));
  const legacy=responsiveGuideScreenshots(html,slug,{root});
  assert.equal(legacy.paired,1);assert.equal(legacy.single,1);
  assert.ok(legacy.html.includes('data-maya-screenshot-device="mobile"'));assert.ok(legacy.html.includes('id="tm-guide-device-screenshots"'));
  assert.throws(()=>requireGuidePairs(html,slug,{root}),/needs actual input screenshots/);
  console.log('PASS responsive screenshots: variants, dimensions, legacy, CDN, duplicates and scoped gate');
}finally{fs.rmSync(root,{recursive:true,force:true});}
