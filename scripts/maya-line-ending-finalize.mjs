import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pngSize} from './story-content.mjs';
import {escapeHtml,renderEditorialBody} from './editorial-content.mjs';
const slug='line-ending-converter',file='scripts/editorial/'+slug+'.json';
const a=JSON.parse(fs.readFileSync(file,'utf8'));
for(const image of [a.story.poster,...a.story.pages.map(p=>p.image).filter(Boolean)])Object.assign(image,pngSize(image.src.slice(1)));
a.qualityReview.testEvidence='Local byte assertions and independent review passed; actual GitHub Chromium capture tested the mixed LF example at desktop and mobile. Full release gate covers all seven cases.';
fs.writeFileSync(file,JSON.stringify(a,null,2)+'\n');
const run=(...args)=>execFileSync('node',args,{stdio:'inherit'});
run('scripts/build_lite_catalog.mjs');
run('scripts/generate_stories.mjs','--slug='+slug);
run('scripts/generate_blogs.mjs','--slug='+slug,'--force','--no-humanize');
run('scripts/humanize_editorial.mjs','--slug='+slug,'--sync-only');
// Keep the site's generated shell and replace only metadata from the approved editorial source.
const blog='blog/'+slug+'.html';let html=fs.readFileSync(blog,'utf8');const esc=escapeHtml;
html=html.replace(/<title>[\s\S]*?<\/title>/,'<title>'+esc(a.title)+'</title>');
html=html.replace(/(<meta name="description" content=")[^"]*(")/,(_,p,q)=>p+esc(a.description)+q);
html=html.replace(/(<meta property="og:title" content=")[^"]*(")/,(_,p,q)=>p+esc(a.title)+q);
html=html.replace(/(<meta property="og:description" content=")[^"]*(")/,(_,p,q)=>p+esc(a.description)+q);
html=html.replace(/(<h1\b[^>]*>)[\s\S]*?(<\/h1>)/,(_,p,q)=>p+esc(a.headline)+q);
html=html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(full,raw)=>{
 const x=JSON.parse(raw);if(x['@type']==='Article'){x.headline=a.headline;x.description=a.description;x.datePublished=a.published;x.dateModified=a.updated;}return '<script type="application/ld+json">'+JSON.stringify(x).replace(/</g,'\\u003c')+'</script>';
});
if(!html.includes(renderEditorialBody(a)))throw Error('Approved editorial body missing');
fs.writeFileSync(blog,html);
run('scripts/build_seo.mjs','--slug='+slug);
run('scripts/update_home_seo.mjs');
run('scripts/split_sitemap.mjs');
