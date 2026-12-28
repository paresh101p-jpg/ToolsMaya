// Run real Lighthouse against the candidate hosting presentation, not the old public website.
import {spawn,execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {startServer} from './release-gate.mjs';
const scope=JSON.parse(process.argv[2]||'[]');
let base=process.env.RELEASE_BASE||'';
if(!/^[0-9a-f]{40}$/.test(base)||/^0+$/.test(base))base=execFileSync('git',['rev-parse','HEAD^'],{encoding:'utf8'}).trim();
const files=execFileSync('git',['diff','--name-only',base,'HEAD'],{encoding:'utf8'}).split('\n');
const shell=files.some(f=>/^(?:index\.html|app\.js|styles\.css|firebase\.json|maya-magic-scroll\.(?:js|css))$/.test(f));
if(!scope.length&&!shell){console.log('No candidate page changed; Lighthouse not needed for this diff');process.exit(0);}
const routes=new Set(['/']);
for(const slug of scope.slice(0,1)){routes.add('/tools/'+slug);if(fs.existsSync('blog/'+slug+'.html'))routes.add('/blog/'+slug);}
const {server,baseURL}=await startServer();const temp=fs.mkdtempSync(path.join(os.tmpdir(),'maya-lighthouse-'));
const thresholds=JSON.parse(fs.readFileSync('.lighthouserc.json','utf8')).ci.assert.assertions;
try{
 for(const route of routes){
  const output=path.join(temp,'report.json');
  await new Promise((resolve,reject)=>{
   const proc=spawn('npx',['--yes','lighthouse@12',baseURL+route,'--preset=desktop','--only-categories=performance,accessibility,best-practices,seo','--output=json','--output-path='+output,'--chrome-flags=--headless --no-sandbox','--quiet'],{stdio:'inherit'});proc.on('error',reject);proc.on('exit',c=>c===0?resolve():reject(Error('Lighthouse execution failed: '+c)));});
  const report=JSON.parse(fs.readFileSync(output,'utf8'));
  for(const [key,[severity,{minScore}]] of Object.entries(thresholds)){
   const name=key.split(':')[1],score=report.categories[name]?.score;
   console.log(route,name,score,'required',minScore);
   if(severity==='error'&&!(score>=minScore))throw new Error('Lighthouse threshold failed for '+route+' '+name);
  }
 }
}finally{await new Promise(r=>server.close(r));fs.rmSync(temp,{recursive:true,force:true});}
