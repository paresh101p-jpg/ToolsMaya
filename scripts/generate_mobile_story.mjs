import fs from 'node:fs';
import path from 'node:path';
const slug=process.argv[2];
if(!slug||!/^[a-z0-9-]+$/.test(slug))throw Error('Specify one tool slug');
const catalog=JSON.parse(fs.readFileSync('tools_catalog.json','utf8'));
const tool=catalog.tools.find(t=>t.slug===slug&&t.status==='live');
if(!tool)throw Error('Unknown live tool: '+slug);
const asset=path.join('assets','story',slug);
for(const name of ['input-390.png','result-390.png','input-1280.png','result-1280.png']){
 if(!fs.existsSync(path.join(asset,name)))throw Error('Missing real screenshot: '+path.join(asset,name));
}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const name=esc(tool.name);
const slides=[['Input','input-390.png'],['Result','result-390.png']];
const html=`<!doctype html><html amp lang="en"><head><meta charset="utf-8"><title>${name} Mobile Walkthrough | Tools Maya</title><link rel="canonical" href="https://toolsmaya.com/stories/${slug}"><meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1"><script async src="https://cdn.ampproject.org/v0.js"></script><script async custom-element="amp-story" src="https://cdn.ampproject.org/v0/amp-story-1.0.js"></script><style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;animation:none}</style></noscript><style amp-custom>amp-story{font-family:Arial,sans-serif}h1{font-size:1.5rem;text-shadow:0 2px 8px #000} .caption{background:#101827d9;padding:16px;border-radius:14px;color:white}</style></head><body><amp-story standalone title="${name} Walkthrough" publisher="Tools Maya" publisher-logo-src="https://toolsmaya.com/favicon.svg" poster-portrait-src="https://toolsmaya.com/assets/story/${slug}/input-390.png">${slides.map(([label,file],i)=>`<amp-story-page id="step-${i+1}"><amp-story-grid-layer template="fill"><amp-img src="/assets/story/${slug}/${file}" width="390" height="844" layout="responsive" alt="${name} ${label} mobile screenshot"></amp-img></amp-story-grid-layer><amp-story-grid-layer template="vertical"><div class="caption"><h1>${name}: ${label}</h1></div></amp-story-grid-layer></amp-story-page>`).join('')}</amp-story></body></html>`;
fs.mkdirSync('stories',{recursive:true});
fs.writeFileSync(path.join('stories',slug+'.html'),html);
console.log('Generated mobile screenshot Web Story: '+slug);
