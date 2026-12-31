import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {catboxURL,imageHash,publishCatbox,releaseMediaScope,scopedMediaFile,protectedStoryMedia} from './catbox-media.mjs';
import {imageChoices} from './og-resolver.mjs';

const bytes=Buffer.from('fixture image bytes'),different=Buffer.from('different bytes');
const remote='https://files.catbox.moe/new.webp',old='https://files.catbox.moe/old.webp';
const image=b=>new Response(b,{headers:{'content-type':'image/webp','content-length':String(b.length)}});
let uploads=0,gets=0;
const mock=async (url,options)=>{
 assert.ok(options.headers['User-Agent'].startsWith('ToolsMaya-Media-Uploader/'));
 if(options.method==='POST'){
  uploads++;assert.equal(url,'https://catbox.moe/user/api.php');
  assert.equal(options.body.get('reqtype'),'fileupload');
  assert.equal(options.body.get('fileToUpload').type,'image/webp');
  assert.equal(options.body.get('fileToUpload').name,'selected.webp');
  return new Response(remote);
 }
 gets++;return image(url===old?different:bytes);
};
assert.deepEqual(await publishCatbox('selected.webp',bytes,old,{fetchImpl:mock}),{url:remote,reused:false});
assert.equal(uploads,1);assert.equal(gets,2);
assert.deepEqual(await publishCatbox('selected.webp',bytes,remote,{fetchImpl:mock}),{url:remote,reused:true});
assert.equal(uploads,1);
let denied=0;
await assert.rejects(publishCatbox('selected.webp',bytes,null,{fetchImpl:async()=>{denied++;return new Response('denied',{status:412});}}),/HTTP 412/);
assert.equal(denied,1,'Provider refusal must not retry');
await assert.rejects(publishCatbox('selected.webp',bytes,null,{fetchImpl:async(url,options)=>options.method==='POST'?new Response(remote):image(different)}),/do(?:es)? not match/);
assert.ok(!catboxURL('https://other.invalid/test.webp'));
assert.deepEqual(releaseMediaScope('["selected"]'),['selected']);
assert.throws(()=>releaseMediaScope('["../bad"]'));
assert.throws(()=>releaseMediaScope('["a","a"]'));
assert.ok(scopedMediaFile('assets/og/tool-selected.webp',['selected']));
assert.ok(!scopedMediaFile('assets/og/tool-selected-other.webp',['selected']));
assert.ok(protectedStoryMedia('assets/story/selected/result-1280.png'));
assert.ok(protectedStoryMedia('assets/story/selected/discover-cover.png'));

const root=fs.mkdtempSync(path.join(os.tmpdir(),'maya-catbox-')),cwd=process.cwd(),originalFetch=globalThis.fetch,originalScope=process.env.RELEASE_SCOPE;
const write=(file,content)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,content);};
try{
 process.chdir(root);process.env.RELEASE_SCOPE='["selected"]';
 write('assets/og/tool-selected.webp',bytes);write('assets/og/tool-other.webp',different);
 write('assets/story/selected/input-390.png',bytes);
 write('assets/story/selected/discover-cover.png',bytes);
 write('assets/og_cdn_map.json',JSON.stringify({'assets/og/tool-selected.webp':old,'assets/og/tool-other.webp':'https://files.catbox.moe/other.webp'}));
 const untouched={version:2,sha256:imageHash(different),url:'https://files.catbox.moe/other.webp',status:'catbox',fallback:'/assets/og/tool-other.webp'};
 write('assets/image-cdn-manifest.json',JSON.stringify({'assets/og/tool-other.webp':untouched}));
 write('tools_catalog.json',JSON.stringify({tools:[{slug:'selected',imageUrl:old},{slug:'other'}]}));
 const source='<meta property="og:image" content="'+old+'"><img src="/assets/story/selected/input-390.png">';
 write('blog/selected.html',source);write('blog/other.html','<img src="'+old+'">');
 write('stories/selected.html','<amp-img src="/assets/story/selected/discover-cover.png"></amp-img>');
 write('firebase.json',JSON.stringify({hosting:{ignore:[]}}));
 write('sitemap.xml','<urlset><url><loc>https://toolsmaya.com/blog/selected</loc><image:loc>'+old+'</image:loc></url><url><loc>https://toolsmaya.com/blog/other</loc><image:loc>'+old+'</image:loc></url></urlset>');
 let calls=0;
 globalThis.fetch=async(url,opts)=>{calls++;assert.equal(opts.method,'GET');assert.equal(url,old);return new Response('denied',{status:412});};
 await import('./publish-all-images.mjs?fixture=fallback');
 assert.equal(calls,1,'Do not retry an unavailable provider or upload unrelated/protected assets');
 assert.match(fs.readFileSync('blog/selected.html','utf8'),/https:\/\/toolsmaya\.com\/assets\/og\/tool-selected\.webp/);
 assert.equal(fs.readFileSync('blog/other.html','utf8'),'<img src="'+old+'">');
 assert.equal(fs.readFileSync('stories/selected.html','utf8'),'<amp-img src="/assets/story/selected/discover-cover.png"></amp-img>');
 const m=JSON.parse(fs.readFileSync('assets/image-cdn-manifest.json'));
 assert.deepEqual(m['assets/og/tool-other.webp'],untouched);
 assert.equal(m['assets/og/tool-selected.webp'].status,'local-fallback');
 assert.equal(imageChoices('selected',old).remote,null);
 assert.match(imageChoices('selected',old).meta,/https:\/\/toolsmaya\.com\/assets\/og\/tool-selected\.webp\?v=/);
 assert.ok(fs.readFileSync('sitemap.xml','utf8').includes('<loc>https://toolsmaya.com/blog/other</loc><image:loc>'+old));
 assert.equal(imageChoices('other',old).remote,untouched.url);
 process.env.RELEASE_SCOPE='[]';calls=0;
 await import('./publish-all-images.mjs?fixture=empty-scope');
 assert.equal(calls,0,'Infra-only release must not upload all assets');
 console.log('PASS Catbox multipart MIME, verified reuse/upload, mismatch rejection, HTTP 412 circuit breaker, selected-only fallback and legacy preservation');
}finally{
 globalThis.fetch=originalFetch;
 if(originalScope===undefined)delete process.env.RELEASE_SCOPE;else process.env.RELEASE_SCOPE=originalScope;
 process.chdir(cwd);fs.rmSync(root,{recursive:true,force:true});
}
