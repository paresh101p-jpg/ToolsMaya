/* Deterministic hosting presentation transform. Run in a CLEAN disposable
   checkout AFTER source-level release tests, and test transformed output before deploy.
   No content, canonical article URL or tool JS changes. No uploads or API calls. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {imageChoices} from './og-resolver.mjs';
import {responsiveGuideScreenshots} from './responsive-guide-screenshots.mjs';
import {readPresentationScope,storyCacheDirectory,materializeStory} from './story-presentation-cache.mjs';
const presentationScope=readPresentationScope();
const presentationStoryCache=storyCacheDirectory(process.cwd());
const imageCDN=fs.existsSync('assets/image-cdn-manifest.json')?JSON.parse(fs.readFileSync('assets/image-cdn-manifest.json','utf8')):{};
let screenshotPairs=0,screenshotSingles=0;
const blogScriptVersion=fs.existsSync('blog.js')?createHash('sha256').update(fs.readFileSync('blog.js')).digest('hex').slice(0,12):null;
const SITE='https://toolsmaya.com';
const read=p=>fs.readFileSync(p,'utf8');
const write=(p,s)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s);};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const headerRE=/<header\b[^>]*class=["'][^"']*\btopbar\b[^"']*["'][^>]*>[\s\S]*?<\/header>/i;
const footerRE=/<footer\b[^>]*class=["'][^"']*\bsite-footer\b[^"']*["'][^>]*>[\s\S]*?<\/footer>/i;
// Bind shell and dynamic module requests to a deterministic runtime digest.
// Changing any tool module creates a distinct URL for browsers/CDNs with old caches.
const runtimeFiles=['app.js','hyperspace.js','sw.js',...fs.readdirSync('tools',{recursive:true}).filter(f=>/\.(?:js|mjs|wasm)$/.test(f)).map(f=>'tools/'+f)].sort();
const runtimeHash=createHash('sha256');
for(const f of runtimeFiles)runtimeHash.update(f+'\0').update(fs.readFileSync(f)).update('\0');
const runtimeVersion=runtimeHash.digest('hex').slice(0,24);
const appVersion=/app\.js\?v=[a-z0-9-]+/gi;
const sourceHome=read('index.html'),sourceWorker=read('sw.js');
assert.equal([...sourceHome.matchAll(appVersion)].length,2,'Expected app script and preload');
assert.equal([...sourceWorker.matchAll(appVersion)].length,1,'Expected worker app precache');
const home=sourceHome.replace(appVersion,'app.js?v='+runtimeVersion);
write('index.html',home);
write('sw.js',sourceWorker.replace(appVersion,'app.js?v='+runtimeVersion)
 .replace('toolsmaya-shell-v73','toolsmaya-shell-'+runtimeVersion)
 .replace('toolsmaya-tools-v73','toolsmaya-tools-'+runtimeVersion));
console.log('Runtime version '+runtimeVersion);
const header=home.match(headerRE)?.[0], originalFooter=home.match(footerRE)?.[0];
assert.ok(header&&originalFooter,'Homepage shell missing');
const catalog=JSON.parse(read('tools_catalog.json')).tools;
const bySlug=new Map(catalog.map(t=>[t.slug,t]));
const count=catalog.filter(t=>t.status==='live').length;
let footer=originalFooter
 .replace(/\d+\+ free,\s*privacy-first browser utilities\. Everything runs locally on your device — no sign-up, no file uploads\./,count+'+ browser utilities and guides. Check individual tools for privacy and service requirements.')
 .replace(/href="(?![\/#]|https?:|mailto:)([^"]+)"/g,'href="/$1"')
 .replace('<a href="/blog/">Blog &amp; Guides</a>','<a href="/blog/">Blog &amp; Guides</a>\n            <a href="/stories/">Web Stories</a>');
const standardHeader=header.replace('href="#" class="brand"','href="/" class="brand"')
 .replace(/<button id="free-ai-tools-btn"([^>]*)>([\s\S]*?)<\/button>/,'<a href="/?tm-action=ai" class="btn-ghost" style="text-decoration:none;">$2</a>')
 .replace(/<button id="header-bug-idea-btn"([^>]*)>([\s\S]*?)<\/button>/,'<a href="/?tm-action=feedback" class="btn-ghost" style="text-decoration:none;">$2</a>');
const navCSS=[...home.matchAll(/<style>([\s\S]*?)<\/style>/gi)].find(m=>m[1].includes(".topbar .topbar-inner"))?.[1]||"";
const footerCSS=[...home.matchAll(/<style>([\s\S]*?)<\/style>/gi)].find(m=>m[1].includes('.tm-footer-grid'))?.[1]||'';
assert.ok(footerCSS,'Homepage footer CSS missing');
const client=read('scripts/site-shell-client.js');
const clientPath='/assets/site-shell-'+createHash('sha256').update(client).digest('hex').slice(0,12)+'.js';
write(clientPath.slice(1),client);
const style=`<style id="tm-shared-chrome-css">
${navCSS}
${footerCSS}
/* overflow:hidden on mobile creates a scroll container and breaks sticky. */
html,body{overflow-x:clip!important;overflow-y:visible!important;max-width:100%}
body > header.topbar {position:sticky!important;top:10px!important;z-index:100!important;animation:none!important}
body > footer.site-footer {color:var(--muted);width:100%}
body > footer.site-footer nav a{color:var(--muted);text-decoration:none}
body > footer.site-footer nav a:hover,body > footer.site-footer nav a:focus-visible{color:var(--accent);text-decoration:underline}
.tm-blog-pages{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;margin:28px 0 8px}
.tm-blog-pages a,.tm-blog-pages span{min-width:34px;min-height:38px;padding:7px 10px;border-radius:9px;border:1px solid var(--border-outer);color:var(--text);background:var(--surface);text-decoration:none;text-align:center}
.tm-blog-pages [aria-current="page"]{background:var(--accent);color:var(--accent-text)}
.tm-blog-pages a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.tm-blog-count{color:var(--muted);text-align:center;margin-top:8px}
body.tm-stories-index{padding:0 0 16px;background:var(--bg);color:var(--text)}
body.tm-stories-index > h1{margin-top:30px}
body.tm-stories-index .grid{padding:0 16px}
body.tm-stories-index .sub{color:var(--muted)}
@media(max-width:768px){body > header.topbar{position:relative!important;top:auto!important}.tm-float-dock{top:10px!important}}
@media(max-width:640px){body > footer.site-footer .tm-footer-grid{grid-template-columns:repeat(2,minmax(0,1fr))}body > footer.site-footer nav a{overflow-wrap:anywhere}}
</style>`;
const script='<script src="'+clientPath+'" defer></script>';
function transform(html,file){
 if(/<html\b[^>]*(?:\samp(?:\s|>)|\s⚡)|<amp-story\b/i.test(html))return html; // AMP stories have their own required viewer
 if(/id="tm-shared-chrome-css"/.test(html))return html;
 const isHome=file==='index.html',storyIndex=file==='stories/index.html';
 if(!headerRE.test(html)&&!storyIndex)return html; // bespoke apps/extension pages keep own shell
 const stylesheet=/<link\b[^>]*href="[^"]*styles\.css[^"]*"[^>]*>/i;
 if(stylesheet.test(html))html=html.replace(stylesheet,'<link rel="stylesheet" href="/styles.css?v=20261227d" />');
 else html=html.replace('</head>','<link rel="stylesheet" href="/styles.css?v=20261227d" />\n</head>');
 const analyticsRe=/<script\b[^>]*src="[^"]*\/assets\/analytics\.js(?:\?[^"]*)?"[^>]*><\/script>/i;
 if(analyticsRe.test(html))html=html.replace(analyticsRe,'<script src="/assets/analytics.js?v=20261227d" defer></script>');
 html=html.replace('</head>',style+'\n'+script+'\n</head>');
 if(storyIndex)html=html.replace(/<body([^>]*)>/i,'<body$1 class="tm-stories-index">'+standardHeader);
 else html=html.replace(headerRE,()=>isHome?header:standardHeader);
 if(footerRE.test(html))html=html.replace(footerRE,()=>footer);
 else html=html.replace('</body>',footer+'\n</body>');
 if(isHome)html=html.replace(/<body\b/,'<body data-tm-home="1"');
 html=html.replace(/<section>\s*<h2[^>]*>\s*References\s*<\/h2>\s*<ul[^>]*>[\s\S]*?<\/ul>\s*<\/section>/gi,'');
 html=html.replace(/<h2[^>]*>\s*References\s*<\/h2>\s*<ul[^>]*>[\s\S]*?<\/ul>/gi,'');
 // All paths are root-relative so header/footer work at any nesting depth.
 return html;
}
const localOrFallback=(tag,slug)=>{
  const c=imageChoices(slug,bySlug.get(slug)?.imageUrl);
  let result=tag.replace(/\sdata-hide-on-error(?:="[^"]*")?/g,'').replace(/\bsrc="[^"]*"/i,'src="'+esc(c.display)+'"');
  return result.replace(/\sdata-tm-fallback="[^"]*"/g,'').replace(/\s*\/?>(?=$)/,' data-tm-fallback="'+esc(c.fallback)+'" />');
};
function articleImages(html,slug){
 const c=imageChoices(slug,bySlug.get(slug)?.imageUrl);
 // Use the matching local copy first; preserve existing valid Catbox mappings.
 html=html.replace(/(<figure\s+data-seo-hero[^>]*>[\s\S]*?)(<img\b[^>]*>)/i,(_,start,img)=>start+localOrFallback(img,slug));
 // Fix OG and schema only when the old local URL points at a nonexistent file.
 const wrong=SITE+'/assets/og/tool-'+slug+'.webp';
 if(!fs.existsSync('assets/og/tool-'+slug+'.webp'))html=html.replaceAll(wrong,c.meta);
 if(blogScriptVersion)html=html.replace(/\bsrc="\/blog\.js(?:\?[^"\s]*)?"/g,'src="/blog.js?v='+blogScriptVersion+'"');
 const responsive=responsiveGuideScreenshots(html,slug,{cdn:imageCDN});
 screenshotPairs+=responsive.paired;screenshotSingles+=responsive.single;
 return responsive.html;
}
const pageURL=n=>n===1?'/blog/':'/blog/page/'+n+'/';
function pagination(n,total,count){
 const start=Math.floor((n-1)/9)*9+1,end=Math.min(total,start+8);
 const links=[];
 if(n>1)links.push('<a href="'+pageURL(n-1)+'" rel="prev">Previous</a>');
 if(start>1)links.push('<a href="'+pageURL(start-1)+'" aria-label="Earlier pages">…</a>');
 for(let i=start;i<=end;i++)links.push(i===n?'<span aria-current="page">'+i+'</span>':'<a href="'+pageURL(i)+'">'+i+'</a>');
 if(end<total)links.push('<a href="'+pageURL(end+1)+'" aria-label="More pages">…</a>');
 if(n<total)links.push('<a href="'+pageURL(n+1)+'" rel="next">Next</a>');
 return '<nav class="tm-blog-pages" aria-label="Blog pages">'+links.join('')+'</nav><p class="tm-blog-count">Showing '+((n-1)*20+1)+'–'+Math.min(n*20,count)+' of '+count+' guides</p>';
}
function paginate(){
 const source=read('blog/index.html');
 assert.ok(!source.includes('class="tm-blog-pages"'),'Run prepare-hosting once in a fresh checkout');
 const grid=/<div class="tools-grid">([\s\S]*?)<\/div>\s*<p style="margin-top:24px/;
 const match=source.match(grid);
 assert.ok(match,'Blog grid structure missing');
 let cards=[...match[1].matchAll(/<a\s+href="([^"]+)"\s+class="tool-card"[^>]*>[\s\S]*?<\/a>/gi)];
 assert.ok(cards.length>0,'No blog cards');
 const slugs=cards.map(m=>m[1].replace(/^\/?blog\//,'').replace(/\.html$/,''));
 assert.equal(new Set(slugs).size,slugs.length,'Duplicate blog cards');
 assert.ok(slugs.every(s=>/^[a-z0-9-]+$/.test(s)&&fs.existsSync('blog/'+s+'.html')),'Invalid blog card route');
 const total=Math.ceil(cards.length/20);
 const fixed=cards.map((m,i)=>m[0].replace(/href="[^"]+"/,'href="/blog/'+slugs[i]+'"').replace(/<img\b[^>]*>/i,img=>localOrFallback(img,slugs[i])));
 for(let n=1;n<=total;n++){
  const file=n===1?'blog/index.html':'blog/page/'+n+'/index.html';
  const slice=fixed.slice((n-1)*20,n*20);
  let html=source.replace(match[1], () => '\n'+slice.join('\n')+'\n').replace('</div>\n\n    <p style="margin-top:24px','</div>\n'+pagination(n,total,cards.length)+'\n\n    <p style="margin-top:24px');
  if(!html.includes('class="tm-blog-pages"'))throw Error('Pagination insertion failed');
  // Separate canonical, visible item list and title for each crawlable archive.
  html=html.replace(/<link rel="canonical" href="[^"]+"\s*\/?\s*>/,'<link rel="canonical" href="'+SITE+pageURL(n)+'" />');
  if(n>1){
   const title='Tools Maya Blog — Page '+n,desc='Browse Tools Maya guides, page '+n+' of '+total+'. Discover practical tutorials for browser utilities and find the tools you need.';
   html=html.replace(/<title>[\s\S]*?<\/title>/,'<title>'+title+'</title>')
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/i,(_,a,b)=>a+esc(desc)+b)
    .replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/i,(_,a,b)=>a+SITE+pageURL(n)+b)
    .replace(/(<meta\s+(?:property="og:title"|name="twitter:title")\s+content=")[^"]*(")/gi,(_,a,b)=>a+esc(title)+b)
    .replace(/(<meta\s+(?:property="og:description"|name="twitter:description")\s+content=")[^"]*(")/gi,(_,a,b)=>a+esc(desc)+b);
  }
  html=html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g,(full,a,b,c)=>{
   try{let o=JSON.parse(b);if(o['@type']==='CollectionPage'){o.url=SITE+pageURL(n);if(n>1){o.name='Tools Maya Blog — Page '+n;o.description='Tools Maya guide archive, page '+n+' of '+total;}o.mainEntity.itemListElement=o.mainEntity.itemListElement.slice((n-1)*20,n*20);}return a+JSON.stringify(o).replace(/</g,'\\u003c')+c;}catch{return full;}
  });
  write(file,transform(html,file));
 }
 console.log('BLOG PAGINATION PASS: '+cards.length+' unique guides across '+total+' pages, 20 per page.');
}
function entries(dir){return fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>f.endsWith('.html')).map(f=>path.join(dir,f)):[];}
paginate();
const files=[...entries('.'),...entries('blog').filter(f=>f!=='blog/index.html'),...entries('tools'),...entries('stories').filter(f=>f==='stories/index.html'),...entries('prompts'),...entries('extensions')];
let patched=0;
for(const f of files){let html=read(f),next=transform(html,f);if(/^blog\/[a-z0-9-]+\.html$/.test(f)&&f!=='blog/index.html')next=articleImages(next,path.basename(f,'.html'));next=next.replace(/href="(https:\/\/toolsmaya\.com)?\/stories\/([a-z0-9-]+)\.html"/gi,(_,origin='',slug)=>'href="'+origin+'/stories/'+slug+'"');if(next!==html){write(f,next);patched++;}}
console.log('SHARED CHROME PASS: '+patched+' English pages; AMP layout untouched.');
// Preserve the deployed legacy mobile presentation. Reuse exact verified
// materialization for unchanged stories, and always prepare the selected story.
let storiesComputed=0,storiesUpdated=0,storiesReused=0,storyReplaced=0,storyRemoved=0;
for(const f of entries('stories').filter(f=>f!=='stories/index.html')){
 const slug=path.basename(f,'.html');if(!/^[a-z0-9-]+$/.test(slug))continue;
 const original=read(f),story=materializeStory({slug,source:original,cdn:imageCDN,scope:presentationScope,cacheDir:presentationStoryCache});
 if(story.reused)storiesReused++;else{storiesComputed++;if(story.html!==original)storiesUpdated++;}
 if(story.html!==original)write(f,story.html);
 storyReplaced+=story.replaced;storyRemoved+=story.removed;
}
console.log('MOBILE WEB STORIES: '+storiesComputed+' freshly processed ('+storiesUpdated+' source presentation changes), '+storiesReused+' exact cached stories reused, '+storyReplaced+' mobile capture substitutions, '+storyRemoved+' unavailable captures omitted.');
console.log('RESPONSIVE GUIDE SCREENSHOTS: '+screenshotPairs+' pairs, '+screenshotSingles+' legacy single-device captures.');

for(const f of [...fs.readdirSync('.').filter(f=>/^sitemap[\w-]*\.xml$/.test(f)),...['feed.xml','feed.json'].filter(f=>fs.existsSync(f))]){
 const original=read(f);
 const repaired=original.replace(/https:\/\/toolsmaya\.com\/assets\/og\/tool-([a-z0-9-]+)\.webp(?![?a-z0-9])/g,(url,slug)=>{
  if(fs.existsSync('assets/og/tool-'+slug+'.webp'))return url;
  return imageChoices(slug,bySlug.get(slug)?.imageUrl).meta;
 });
 if(repaired!==original)write(f,repaired);
}
