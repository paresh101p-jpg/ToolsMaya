// Local-only opportunity inventory. Aggregate parsing remains for historical unit tests.
// Never query Firestore or other providers automatically.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {buildRotation,readApproval,trafficFromReport} from './opportunity-rotation.mjs';

const n=v=>{const x=Number(v?.integerValue??v?.doubleValue);return Number.isSafeInteger(x)&&x>=0?x:null;};
export function aggregate(rows,kind){
  assert.ok(Array.isArray(rows),'Invalid aggregate response');
  const result=new Map();
  for(const row of rows){
    const f=row?.document?.fields;if(!f)continue;
    const slug=f.slug?.stringValue;
    if(!/^[a-z0-9-]+$/.test(slug||''))continue;
    if(kind==='tool_stats'){
      const views=n(f.views);if(views!==null)result.set(slug,{views,webViews:n(f.webViews),appViews:n(f.appViews)});
    }else{
      const count=n(f.ratingCount),sum=n(f.ratingSum);
      if(count&&sum!==null&&sum>=count&&sum<=5*count)result.set(slug,{count,mean:Math.round(sum/count*100)/100});
    }
  }
  return result;
}
export function shortlist(catalog,views,ratings){
  return catalog.filter(t=>t.status==='live').map(t=>({
    slug:t.slug,name:t.name,category:t.category,needsFix:t.needsFix===true,
    lastUpdated:t.updatedAt??null,features:t.features??[],
    publicViews:views.get(t.slug)??null,publicRating:ratings.get(t.slug)??null
  })).sort((a,b)=>Number(b.needsFix)-Number(a.needsFix)||(b.publicViews?.views??-1)-(a.publicViews?.views??-1)||a.slug.localeCompare(b.slug)).slice(0,30);
}
function main(){
  const args=process.argv.slice(2);
  const value=key=>{const matches=args.filter(x=>x.startsWith(key+'='));assert.ok(matches.length<=1,'Duplicate '+key);return matches[0]?.slice(key.length+1);};
  for(const arg of args)assert.ok(/^(--signals|--exclude|--date)=.+$/.test(arg),'Unknown option '+arg);
  const catalog=JSON.parse(fs.readFileSync('tools_catalog.json','utf8')).tools;
  const approvals=[];
  if(fs.existsSync('scripts/editorial'))for(const file of fs.readdirSync('scripts/editorial').filter(x=>/^[a-z0-9-]+\.json$/.test(x))){
    const slug=file.slice(0,-5);
    const approval=readApproval(slug,JSON.parse(fs.readFileSync(path.join('scripts/editorial',file),'utf8')));
    if(approval)approvals.push(approval);
  }
  const hintFile='scripts/pending-upgrades.json';
  const hints=fs.existsSync(hintFile)?JSON.parse(fs.readFileSync(hintFile,'utf8')).tools??[]:[];
  const signalFile=value('--signals');
  const traffic=signalFile?trafficFromReport(JSON.parse(fs.readFileSync(signalFile,'utf8'))):new Map();
  const today=value('--date')??new Date(Date.now()+330*60_000).toISOString().slice(0,10);
  const plan=buildRotation(catalog,{today,approvals,traffic,hints,exclude:(value('--exclude')??'').split(',')});
  console.log(JSON.stringify(plan,null,2));
  if(!plan.ready)process.exitCode=2;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{main();}catch(e){console.error(e.message);process.exitCode=1;}}
