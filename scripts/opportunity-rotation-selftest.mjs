// Pure rotation regression tests: no external calls, repository writes, tools, or browsers.
import assert from 'node:assert/strict';
import {buildRotation,readApproval,trafficFromReport,assertRotationCoverage} from './opportunity-rotation.mjs';
import {rankCandidates,validateSelection} from './opportunity-score.mjs';
import {fixtureSelection} from './release-fixture-research.mjs';
const today='2026-12-29';
const t=(slug,updatedAt='2026-07-01',category='tools')=>({slug,name:slug,category,status:'live',updatedAt});
const old=Array.from({length:36},(_,i)=>t('old-'+String(i).padStart(2,'0'),'2026-07-01','cat-'+i%6));
const recent=t('recent-popular','2026-12-28');
const approved=t('approved-popular','2026-07-01');
const traffic=new Map([['approved-popular',{clicks:10000,impressions:20000}],['recent-popular',{clicks:9000,impressions:15000}],['old-01',{clicks:100,impressions:1000}],['old-02',{clicks:50,impressions:300}]]);
const approval={slug:'approved-popular',date:'2026-12-23',mode:'upgrade'};
const plan=buildRotation([...old,recent,approved],{today,traffic,approvals:[approval]});
const listed=p=>Object.values(p.lanes).flat().map(x=>x.slug);
assert.equal(plan.cooldownDays,90);
assert.equal(plan.bootstrap,false);
assert.equal(plan.ready,true);
assert.equal(listed(plan).length,12);
assert.equal(new Set(listed(plan)).size,12);
assert.ok(!listed(plan).includes('recent-popular'));
assert.ok(!listed(plan).includes('approved-popular'));
assert.ok(['old-01','old-02'].includes(plan.lanes.traffic[0].slug));
assert.ok(plan.lanes.traffic[0].reason.includes('Verified'));
assert.ok(plan.lanes.oldest.every(x=>x.ageDays>=90));
const same=buildRotation([...old,recent,approved],{today,traffic,approvals:[approval]});
assert.deepEqual(same,plan);
const picked=plan.lanes.oldest[0].slug;
const next=buildRotation([...old,recent,approved],{today,traffic,approvals:[approval,{slug:picked,date:today,mode:'upgrade'}]});
assert.ok(!listed(next).includes(picked),'A newly approved release cannot recur');
const declined=buildRotation(old,{today,exclude:[picked]});
assert.ok(!listed(declined).includes(picked));
const young=Array.from({length:40},(_,i)=>t('young-'+i,'2026-12-05','cat-'+i%4));
const bootstrap=buildRotation([...young,t('brand-new','2026-12-28'),t('recently-approved','2026-12-05'),t('future','2027-01-01'),t('no-date',null)],{today,approvals:[{slug:'recently-approved',date:today,mode:'repair'}]});
assert.equal(bootstrap.bootstrap,true);
assert.equal(bootstrap.lanes.oldest[0].ageDays,24);
assert.equal(bootstrap.ready,true);
assert.ok(listed(bootstrap).every(s=>s.startsWith('young-')));
assert.ok(bootstrap.lanes.traffic.every(x=>x.traffic===null&&x.reason.includes('not verified')));
const notReady=buildRotation([t('newest','2026-12-28')],{today});
assert.equal(notReady.ready,false);
const boundary=buildRotation([t('day90','2026-09-30'),...old],{today,approvals:[{slug:'day90',date:'2026-09-30',mode:'upgrade'}]});
assert.equal(boundary.protectedCount,0);
// An approval can be much older than the completed update: never use
// the young-catalog fallback before 90 days from the latest known update.
const lateApproval={slug:'late-update',date:'2026-08-01',mode:'upgrade'};
const late=buildRotation([...young,t('late-update','2026-12-05')],{today,approvals:[lateApproval]});
assert.equal(late.bootstrap,true);
assert.equal(late.protectedCount,1);
assert.ok(!listed(late).includes('late-update'));
const after90=buildRotation([...old,t('late-update','2026-12-05')],{today:'2027-03-05',approvals:[lateApproval]});
assert.equal(after90.protectedCount,0);
const editorialApproval=readApproval('fixture',{updated:'2026-12-20',published:'2026-01-01',research:{selection:fixtureSelection('fixture')}});
assert.equal(editorialApproval.date,'2026-12-20');
const anotherDate=buildRotation(old,{today:'2026-12-30'});
assert.notEqual(anotherDate.lanes.oldest[0].slug,buildRotation(old,{today}).lanes.oldest[0].slug);
const trafficParsed=trafficFromReport({searchConsole:{status:'Available',market:'USA',pages:[{url:'https://toolsmaya.com/tools/old-01',clicks:5,impressions:10},{url:'https://toolsmaya.com/blog/old-01',clicks:2,impressions:20},{url:'https://not-toolsmaya.com/tools/old-02',clicks:9,impressions:10}]}});
assert.deepEqual(trafficParsed.get('old-01'),{clicks:7,impressions:30});
assert.equal(trafficParsed.size,1);
assert.equal(trafficFromReport({searchConsole:{status:'Not verified',pages:[]}}).size,0);
assert.equal(readApproval('different',{research:{selection:fixtureSelection('fixture')}}),null);
assert.equal(readApproval('fixture',{research:{selection:fixtureSelection('fixture')}}).mode,'new');
const choices=fixtureSelection('new-fixture').candidates;
for(const [i,lane] of ['traffic','oldest','opportunity'].entries()){
  const c=choices[3+i];
  const source=kind=>c.evidence.find(e=>e.kind===kind).url;
  choices[3+i]={...c,slug:plan.lanes[lane][0].slug,upgradeReview:{
    missingFeatures:{status:'finding',observation:'Synthetic feature gap',evidenceUrls:[source('gap')]},
    errors:{status:'not-verified',observation:'No browser test on preliminary candidate',evidenceUrls:[]},
    seo:{status:'no-finding',observation:'No known static SEO issue in synthetic review',evidenceUrls:[source('search')]}
  }};
}
assertRotationCoverage(rankCandidates(choices),plan);
const noReview=choices.map((c,i)=>i===3?{...c,upgradeReview:undefined}:c);
assert.throws(()=>assertRotationCoverage(rankCandidates(noReview),plan),/missingFeatures review/);
const noSEO=choices.map((c,i)=>i===4?{...c,upgradeReview:{...c.upgradeReview,seo:undefined}}:c);
assert.throws(()=>assertRotationCoverage(rankCandidates(noSEO),plan),/seo review/);
const fakeEvidence=choices.map((c,i)=>i===5?{...c,upgradeReview:{...c.upgradeReview,errors:{status:'finding',observation:'Unsupported',evidenceUrls:['https://example.com/fake']}}}:c);
assert.throws(()=>assertRotationCoverage(rankCandidates(fakeEvidence),plan),/Unrecorded evidence URL/);
const badFinding=choices.map((c,i)=>i===3?{...c,upgradeReview:{...c.upgradeReview,errors:{status:'finding',observation:'Unsupported bug',evidenceUrls:[c.evidence[0].url]}}}:c);
assert.throws(()=>assertRotationCoverage(rankCandidates(badFinding),plan),/Finding lacks relevant evidence/);
const selection={...fixtureSelection('new-fixture'),discoveryMode:'rotation',candidates:choices};
assert.equal(validateSelection('new-fixture',selection).slug,'new-fixture');
assert.throws(()=>validateSelection('new-fixture',{...selection,candidates:noReview}),/missingFeatures review/);
// Backward compatibility: old committed selections still validate unchanged.
assert.equal(validateSelection('legacy-fixture',fixtureSelection('legacy-fixture')).slug,'legacy-fixture');
const duplicateLane=choices.map(c=>c.slug===plan.lanes.opportunity[0].slug?{...c,slug:plan.lanes.traffic[1].slug}:c);
assert.throws(()=>assertRotationCoverage(rankCandidates(duplicateLane),plan),/distinct existing Tool/);
const outside=choices.map(c=>c.slug===plan.lanes.opportunity[0].slug?{...c,slug:'outside-plan'}:c);
assert.throws(()=>assertRotationCoverage(rankCandidates(outside),plan),/outside rotation/);
const urgent=outside.map(c=>c.slug==='outside-plan'?{...c,mode:'repair',critical:true,reproduction:'Reproduced critical result failure',evidence:[...c.evidence,{kind:'bug',url:'https://example.com/bug',checkedAt:today,observed:'Independent confirmed fixture'}]}:c);
assertRotationCoverage(rankCandidates(urgent),plan);
console.log('Upgrade rotation self-tests PASS (90-day latest-update cooldown, oldest bootstrap, distinct lanes, all three review areas, evidence checks, historical compatibility, critical exception).');
