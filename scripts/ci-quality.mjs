// Check the exact release diff; unrelated historical findings cannot block a scoped repair.
import fs from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import {JSDOM} from 'jsdom';
const base=process.argv[2];
if(!/^[0-9a-f]{40}$/.test(base||'')) throw new Error('Expected exact base SHA');
const changed=execFileSync('git',['diff','--name-only','--diff-filter=ACM','-z',base,'HEAD'],{encoding:'utf8'}).split('\0').filter(Boolean);
const js=changed.filter(p=>/^(?:tools\/[^/]+\.js|scripts\/.+\.mjs|app\.js|eslint\.config\.mjs)$/.test(p));
const workflows=changed.filter(p=>/^\.github\/workflows\/[^/]+\.ya?ml$/.test(p));
const prose=changed.filter(p=>/^blog\/[a-z0-9-]+\.html$/.test(p)&&p!=='blog/index.html');
console.log(JSON.stringify({js,workflows,prose}));
if(process.argv.includes('--scope')) process.exit(0);
function run(command,args){const result=spawnSync(command,args,{stdio:'inherit'}); if(result.error||result.status!==0) throw new Error(command+' failed');}
if(js.length) run('npx',['--yes','eslint@9',...js]);
if(workflows.length) run('actionlint',['-shellcheck=','-pyflakes=',...workflows]);
// Explicit internal URL validation on changed article content. External source verification belongs to the scoped editorial/release review; no recurring full-site network crawl.
const catalog=JSON.parse(fs.readFileSync('tools_catalog.json','utf8')).tools;
const slugs=new Set(catalog.map(x=>x.slug));
for(const file of prose){
 const dom=new JSDOM(fs.readFileSync(file,'utf8'),{url:'https://toolsmaya.com/'+file.replace(/\.html$/,'')});
 const body=dom.window.document.querySelector('article')||dom.window.document.querySelector('main')||dom.window.document.body;
 for(const el of body.querySelectorAll('a[href]')){
   const href=el.getAttribute('href'); if(!href||href.startsWith('#'))continue;
   let url;try{url=new URL(href,dom.window.location.href);}catch{throw new Error(file+': invalid URL');}
   if(url.origin!=='https://toolsmaya.com')continue;
   const slug=url.pathname.match(/^\/tools\/([a-z0-9-]+)\/?$/)?.[1]||url.searchParams.get('tool');
   if(slug){if(!slugs.has(slug))throw new Error(file+': unknown tool '+slug);continue;}
   if(url.pathname==='/'||url.pathname==='/tools/'||url.pathname==='/tools')continue;
   const p=decodeURIComponent(url.pathname).replace(/^\/+|\/+$/g,'');
   if(p.split('/').includes('..'))throw new Error('Invalid local URL');
   if(![p,p+'.html',p+'/index.html'].some(x=>fs.existsSync(x)))throw new Error(file+': broken internal link '+url.pathname);
 }
 dom.window.close();
}
console.log('Changed files strict checks passed');
