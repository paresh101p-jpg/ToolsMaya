// Read only aggregate public counters already used by ToolsMaya's frontend.
// Never retrieve review comments, email addresses, user IDs or analytics tokens.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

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
async function main(){
  const source=fs.readFileSync('app.js','utf8');
  const project=source.match(/const FS_PROJECT\s*=\s*['"]([a-z0-9-]+)['"]/)?.[1];
  const key=source.match(/const FS_KEY\s*=\s*['"]([^'"]+)['"]/)?.[1];
  if(project!=='toolsmaya-web-46cb8'||!key)throw Error('Public frontend counters unavailable; do not guess');
  const endpoint='https://firestore.googleapis.com/v1/projects/'+project+'/databases/(default)/documents:runQuery';
  const query=async(kind,fields)=>{
    try{
      const res=await fetch(endpoint+'?key='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:kind}],select:{fields:fields.map(fieldPath=>({fieldPath}))},limit:1000}}),signal:AbortSignal.timeout(15000)});
      if(!res.ok)throw Error('HTTP '+res.status);
      const rows=await res.json();return {data:aggregate(rows,kind),status:'Observed public aggregate; not unique visitors, US traffic, search volume, or verified users'};
    }catch(e){return {data:new Map(),status:'Not verified ('+(e.name==='TimeoutError'?'timeout':'unavailable')+')'};}
  };
  const [views,ratings]=await Promise.all([query('tool_stats',['slug','views','webViews','appViews']),query('tool_rating_stats',['slug','ratingSum','ratingCount'])]);
  const catalog=JSON.parse(fs.readFileSync('tools_catalog.json','utf8')).tools;
  console.log(JSON.stringify({checkedAt:new Date().toISOString(),source:endpoint,viewsStatus:views.status,ratingsStatus:ratings.status,
    caution:'Public counters can include repeated or manipulated events. Use only as weak prioritization signals alongside actual user need, verified feature gap, and optional Search Console/GA4.',
    shortlist:shortlist(catalog,views.data,ratings.data)},null,2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
