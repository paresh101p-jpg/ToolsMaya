// Deterministic comparison of researched candidates; evidence facts themselves
// still need independent inspection. Never interpret a computed score as Google rank.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {assertRotationCoverage,assertUpgradeReview} from './opportunity-rotation.mjs';
export const weights={demand:20,gap:20,search:15,distinct:15,feasibility:15,privacy:10,maintenance:5};
const str=v=>typeof v==='string'&&v.trim().length>0;
const url=v=>{try{return ['https:','http:'].includes(new URL(v).protocol);}catch{return false;}};
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v));
export function rankCandidates(candidates){
  assert.ok(Array.isArray(candidates),'Research candidate list required');
  assert.ok(candidates.filter(c=>c.mode==='new').length>=3&&candidates.filter(c=>['upgrade','repair'].includes(c.mode)).length>=3,'Compare at least 3 new and 3 existing opportunities');
  const seen=new Set();
  const scored=candidates.map(c=>{
    assert.ok(['new','upgrade','repair'].includes(c.mode)&&/^[a-z0-9-]+$/.test(c.slug||'')&&!seen.has(c.slug),'Invalid or duplicate opportunity slug');seen.add(c.slug);
    for(const key of ['problem','change','benefit','acceptance','keyword'])assert.ok(str(c[key]),'Missing '+key+' for '+c.slug);
    assert.ok(Array.isArray(c.evidence)&&c.evidence.length>=3,'Evidence required '+c.slug);
    for(const item of c.evidence)assert.ok((item.kind in weights||item.kind==='bug')&&url(item.url)&&date(item.checkedAt)&&str(item.observed),'Invalid evidence '+c.slug);
    assert.ok(new Set(c.evidence.map(e=>e.url)).size>=2,'Use at least two distinct evidence URLs '+c.slug);
    assert.ok(c.evidence.some(e=>e.kind==='gap'||e.kind==='bug'),'Missing specific gap/bug evidence '+c.slug);
    for(const [k,max] of Object.entries(weights)){
      const v=c.scores?.[k];assert.ok(Number.isInteger(v)&&v>=0&&v<=max,'Score outside range '+k+' '+c.slug);
      if(v>0)assert.ok(c.evidence.some(e=>e.kind===k),'Positive score without '+k+' evidence '+c.slug);
    }
    const score=Object.values(weights).reduce((sum,_,i)=>sum+c.scores[Object.keys(weights)[i]],0);
    const critical=c.mode==='repair'&&c.critical===true&&c.evidence.some(e=>e.kind==='bug')&&str(c.reproduction);
    const eligible=critical||(score>=75&&c.scores.demand>=5&&c.scores.gap>=5&&c.scores.distinct>=5&&c.scores.feasibility>=8);
    return {...c,score,critical,eligible};
  });
  return scored.sort((a,b)=>Number(b.eligible)-Number(a.eligible)||Number(b.critical)-Number(a.critical)||b.score-a.score||a.slug.localeCompare(b.slug));
}
export function validateSelection(slug,selection){
  assert.ok(selection&&selection.chosenSlug===slug&&date(selection.approvedAt)&&selection.approval==='approved','Missing recorded selection/approval '+slug);
  const ranked=rankCandidates(selection.candidates);
  if(selection.discoveryMode==='rotation')for(const c of ranked.filter(x=>x.mode!=='new'))assertUpgradeReview(c);
  assert.ok(ranked[0]?.eligible&&ranked[0].slug===slug,'Chosen opportunity must be best eligible ranked candidate '+slug);
  return ranked[0];
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  try{
    const rotationArg=process.argv.slice(3).find(a=>a.startsWith('--rotation='));
    const ranked=rankCandidates(JSON.parse(fs.readFileSync(process.argv[2],'utf8')));
    if(rotationArg)assertRotationCoverage(ranked,JSON.parse(fs.readFileSync(rotationArg.slice('--rotation='.length),'utf8')));
    console.log(JSON.stringify({recommended:ranked.find(c=>c.eligible)?.slug??null,ranked:ranked.map(({slug,mode,score,eligible,critical,benefit})=>({slug,mode,score,eligible,critical,benefit}))},null,2));
    if(!ranked.some(c=>c.eligible))process.exitCode=2;
  }catch(e){console.error(e.message);process.exitCode=1;}
}
