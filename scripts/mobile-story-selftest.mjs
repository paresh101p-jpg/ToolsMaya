import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {mobileStoryScreenshots,assertMobileStoryMarkup,requireDiscoverMedia,validateDiscoverStory} from './story-content.mjs';
const root=fs.mkdtempSync(path.join(os.tmpdir(),'maya-mobile-story-')),slug='fixture',prefix='/assets/story/'+slug+'/';
const dir=root+prefix;
const png=(name,w,h)=>{const b=Buffer.alloc(33);Buffer.from([137,80,78,71,13,10,26,10]).copy(b);b.write('IHDR',12);b.writeUInt32BE(w,16);b.writeUInt32BE(h,20);fs.writeFileSync(path.join(dir,name),b);};
const visual=(name,w,h)=>'<amp-img src="'+prefix+name+'" alt="Screenshot" width="'+w+'" height="'+h+'" layout="responsive" class="visual"></amp-img>';
const page=(n,visual,copy)=>'<amp-story-page id="page-'+n+'"><amp-story-grid-layer template="vertical"><h1>Panel '+n+'</h1>'+visual+'<p>'+copy+'</p></amp-story-grid-layer></amp-story-page>';
try{
 fs.mkdirSync(dir,{recursive:true});
 png('input-390.png',346,495);png('result-390.png',346,593);png('poster.png',720,960);
 const html='<amp-story poster-portrait-src="https://toolsmaya.com'+prefix+'poster.png">'+page(1,visual('input-1280.png',1020,192),'Hook text')+page(2,visual('input-390.png',346,495),'Exact input')+page(3,visual('result-1280.png',1020,575),'Exact result')+page(4,visual('result-390.png',346,593),'Tip')+page(5,'','Next')+'</amp-story>';
 const out=mobileStoryScreenshots(slug,html,{root,strict:true});
 assert.equal(out.replaced,2);assert.equal(out.removed,0);
 assertMobileStoryMarkup(slug,out.html);
 assert.ok(!out.html.includes('-1280.png'));
 for(const text of ['Hook text','Exact input','Exact result','Tip','Next'])assert.ok(out.html.includes(text));
 assert.ok(out.html.includes('src="'+prefix+'result-390.png" alt="Mobile tool result for the worked example" width="346" height="593"'));
 assert.ok(out.html.includes('src="'+prefix+'poster.png"'));
 assert.equal(mobileStoryScreenshots(slug,out.html,{root,strict:true}).html,out.html);
 const cdn='https://files.catbox.moe/fixture.png';
 assert.equal(mobileStoryScreenshots(slug,html.replace(prefix+'result-1280.png',cdn),{root,strict:true,cdn:{[(prefix+'result-1280.png').slice(1)]:{url:cdn}}}).html,out.html);
 // New Discover assets must match the current capture bytes and dimensions.
 png('discover-cover.png',1080,1440);png('discover-preview.png',1200,675);png('discover-landscape.png',960,720);png('discover-square.png',720,720);
 const digest=name=>createHash('sha256').update(fs.readFileSync(path.join(dir,name))).digest('hex');
 fs.writeFileSync(path.join(dir,'discover-media.json'),JSON.stringify({version:1,captures:Object.fromEntries(['input-390.png','result-390.png'].map(name=>[name,digest(name)])),assets:Object.fromEntries(['discover-cover.png','discover-preview.png','discover-landscape.png','discover-square.png'].map(name=>[name,digest(name)]))}));
 const cwd=process.cwd();try{
   process.chdir(root);assert.equal(requireDiscoverMedia(slug).preview,prefix+'discover-preview.png');
   png('input-390.png',345,495);assert.throws(()=>requireDiscoverMedia(slug),/Stale Discover source/);
   png('input-390.png',346,495);
   const compact={title:'A useful tool',pages:Array.from({length:5},()=>({heading:'Verified example',body:'See the output.'}))};
   validateDiscoverStory(slug,compact);
   assert.throws(()=>validateDiscoverStory(slug,{...compact,title:'a'.repeat(71)}),/70 characters/);
   assert.throws(()=>validateDiscoverStory(slug,{...compact,pages:compact.pages.map(p=>({...p,body:'a'.repeat(181)}))}),/180 characters/);
   fs.mkdirSync('stories');fs.writeFileSync('stories/legacy.html','legacy bytes');
   fs.writeFileSync('tools_catalog.json',JSON.stringify({tools:[{slug:'legacy',status:'live',name:'Legacy'}]}));
   execFileSync(process.execPath,[fileURLToPath(new URL('./generate_stories.mjs',import.meta.url))],{stdio:'pipe'});
   assert.equal(fs.readFileSync('stories/legacy.html','utf8'),'legacy bytes');
 }finally{process.chdir(cwd);}
 console.log('PASS Discover dimensions, stale-source rejection, concise copy and legacy preservation');
 fs.unlinkSync(path.join(dir,'result-390.png'));
 assert.throws(()=>mobileStoryScreenshots(slug,html,{root,strict:true}),/requires real mobile screenshot/);
 const legacy=mobileStoryScreenshots(slug,html,{root});
 assert.equal(legacy.removed,2);assert.ok(!legacy.html.includes('result-1280.png'));assert.ok(legacy.html.includes('Exact result'));
 console.log('PASS mobile Web Story normalization, dimensions, cover, CDN, idempotency, text preservation and missing-capture gate');
}finally{fs.rmSync(root,{recursive:true,force:true});}
