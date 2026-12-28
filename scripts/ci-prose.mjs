// Compare changed article prose against its exact base. New serious issues fail the release;
// existing legacy diagnostics remain visible without blocking unrelated repairs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
import {JSDOM} from 'jsdom';
const base=process.argv[2];
if(!/^[0-9a-f]{40}$/.test(base||''))throw new Error('Expected base SHA');
const changed=execFileSync('git',['diff','--name-only','--diff-filter=ACM','-z',base,'HEAD'],{encoding:'utf8'}).split('\0');
const slugs=new Set(changed.map(f=>f.match(/^(?:blog\/([a-z0-9-]+)\.html|scripts\/editorial\/([a-z0-9-]+)\.json)$/)).filter(Boolean).map(m=>m[1]||m[2]).filter(s=>s!=='index'));
const root=fs.mkdtempSync(path.join(os.tmpdir(),'maya-prose-'));
const config=path.join(root,'.vale.ini');
fs.writeFileSync(config,'StylesPath = '+path.resolve('styles')+'\nMinAlertLevel = warning\n[*.txt]\nBasedOnStyles = ToolsMaya\n');
function article(slug,old){
 const read=f=>{if(old){const r=spawnSync('git',['show',base+':'+f],{encoding:'utf8'});return r.status===0?r.stdout:'';}return fs.existsSync(f)?fs.readFileSync(f,'utf8'):'';};
 const data=read('scripts/editorial/'+slug+'.json');
 if(data){
  const doc=JSON.parse(data);
  const pieces=(doc.sections||[]).flatMap(s=>s.paragraphs||[]);
  const dom=new JSDOM('<body>'+pieces.map(p=>'<p>'+p+'</p>').join('')+'</body>');
  const text=Array.from(dom.window.document.querySelectorAll('p')).map(p=>p.textContent).join('\n\n');dom.window.close();return text;
 }
 const html=read('blog/'+slug+'.html');if(!html)return '';
 const dom=new JSDOM(html);const el=dom.window.document.querySelector('article, main');
 const text=el?Array.from(el.querySelectorAll('p')).map(p=>p.textContent).join('\n\n'):'';
 dom.window.close();return text;
}
function counts(items){const result={};for(const id of items)result[id]=(result[id]||0)+1;return result;}
function lint(text){
 if(!text.trim())return {};
 const filename=path.join(root,'article.txt');fs.writeFileSync(filename,text);
 const v=spawnSync('vale',['--config='+config,'--output=JSON','--no-exit',filename],{encoding:'utf8',maxBuffer:8e6});
 if(v.status!==0)throw new Error('Vale execution failed');
 const alerts=Object.values(JSON.parse(v.stdout)).flat().filter(a=>a.Severity==='warning'||a.Severity==='error').map(a=>'Vale:'+a.Check);
 const lt=spawnSync('java',['-jar',process.env.MAYA_LT_JAR,'-l','en-US','--json',filename],{encoding:'utf8',maxBuffer:8e6,timeout:120000});
 if(lt.status!==0)throw new Error('LanguageTool execution failed');
 const grammar=JSON.parse(lt.stdout).matches.filter(m=>m.rule.issueType==='grammar').map(m=>'LanguageTool:'+m.rule.id);
 return counts([...alerts,...grammar]);
}
let failures=0;
try{
 if(process.argv.includes('--self-test')){
  const result=lint('They is happy. This is a game changer.');
  if(!Object.keys(result).some(k=>k.startsWith('Vale:'))||!Object.keys(result).some(k=>k.startsWith('LanguageTool:')))throw new Error('Offline prose diagnostic did not flag both deliberately incorrect samples');
  console.log('Vale and LanguageTool deliberate-error self-test passed');
 }
 for(const slug of slugs){
  const before=lint(article(slug,true)),after=lint(article(slug,false));
  for(const [rule,num] of Object.entries(after)){const prior=before[rule]||0;if(num>prior){console.error(slug+': new '+rule+' findings: '+(num-prior));failures++;}}
 }
}finally{fs.rmSync(root,{recursive:true,force:true});}
if(failures)throw new Error('New prose findings require correction before release');
console.log('Changed article prose gate passed ('+slugs.size+' articles)');
