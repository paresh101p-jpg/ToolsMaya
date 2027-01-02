import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MORNING_CRONS,DESTINATIONS,morningWindow,morningAuthorized,assertCompleteSlot,priorGate,prepareMorning,morningPlanDigest} from './social-morning-guard.mjs';
const image={"type":"image","approved":true,"generation":"maya-pages-approved-v1","slug":"image-compressor","url":"https://toolsmaya-social-media.pages.dev/media/maya/image-compressor/original_3x4-edc46e053f09.jpg","file":"media/maya/image-compressor/original_3x4-edc46e053f09.jpg","feedUrl":"https://toolsmaya-social-media.pages.dev/media/maya/image-compressor/feed_4x5-d89348977825.jpg","storyUrl":"https://toolsmaya-social-media.pages.dev/media/maya/image-compressor/story_9x16-1cda8bcb7dae.jpg","sha256":"edc46e053f098809032512a22cc6b2c8e9944718a7f877e8866e8054e78fba93","feedSha256":"d89348977825518009badfd553bf69f87d5fa2971013a23299d8e6550503aaa1","storySha256":"1cda8bcb7dae21023f470f2bc934886101211d3c04834ef29c58332cbae5e57e","original":{"width":1080,"height":1440,"bytes":344096},"feed":{"width":1080,"height":1350,"bytes":317626,"format":"jpeg"},"story":{"width":1080,"height":1920,"bytes":352629,"format":"jpeg"}};
const env={CI:'true',GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'paresh101p-jpg/ToolsMaya',GITHUB_ACTOR:'paresh101p-jpg',GITHUB_TRIGGERING_ACTOR:'paresh101p-jpg',GITHUB_EVENT_NAME:'schedule',
 GITHUB_REF:'refs/heads/master',GITHUB_RUN_ATTEMPT:'1',GITHUB_WORKFLOW_REF:'paresh101p-jpg/ToolsMaya/.github/workflows/maya-social-morning.yml@refs/heads/master',
 GITHUB_SHA:'a'.repeat(40),MAYA_SOCIAL_MORNING_ENABLED:'true',MAYA_SOCIAL_CRON:MORNING_CRONS[0],MAYA_SOCIAL_MORNING_ENVIRONMENT:'maya-social-canary',MAYA_SOCIAL_IG_BUSINESS_VERIFIED:'true',MAYA_SOCIAL_SCOPES_VERIFIED:'true'};
const day='2027-01-03:morning',now='2027-01-03T02:47:00Z';
const complete=k=>({slotKey:k,status:'complete',item:{slug:'image-compressor',type:'image'},operations:Object.fromEntries(DESTINATIONS.flatMap((d,i)=>[[d+':publish',{status:'done',value:{id:String(i+1)}}],[d+':verify',{status:'done',value:{id:String(i+1),verified:true}}]]))});
const fixture=()=>({queue:{queue:[],posted:[]},ledger:{version:2,slots:{},quarantine:{}},catalog:new Map([['image-compressor',{name:'Image Compressor',description:'Local image compression',features:[]}]]),slotKey:day,fetchManifest:async()=>({generation:'maya-pages-approved-v1',approvedGeneration:true,images:[image],snapshot:{'image-compressor':'a'.repeat(64)}})});
test('default off; exact owner/master schedule, first run and primary/recovery same IST date only',()=>{
 assert.equal(morningAuthorized(env,new Date(now)),true);
 assert.equal(morningAuthorized({...env,MAYA_SOCIAL_CRON:MORNING_CRONS[1]},new Date('2027-01-03T04:47:00Z')),true);
 assert.equal(morningWindow(now).key,morningWindow('2027-01-03T04:47:00Z').key);
 for(const patch of [{MAYA_SOCIAL_MORNING_ENABLED:undefined},{MAYA_SOCIAL_MORNING_ENABLED:'false'},{GITHUB_REPOSITORY:'fork/repo'},{GITHUB_ACTOR:'other'},{GITHUB_TRIGGERING_ACTOR:'other'},{GITHUB_EVENT_NAME:'workflow_dispatch'},{GITHUB_REF:'refs/heads/other'},{GITHUB_RUN_ATTEMPT:'2'},{GITHUB_WORKFLOW_REF:'other'},{MAYA_SOCIAL_CRON:'47 12 * * *'},{MAYA_SOCIAL_MORNING_ENVIRONMENT:'other'}])assert.equal(morningAuthorized({...env,...patch},new Date(now)),false);
 for(const dt of ['2027-01-03T02:46:59Z','2027-01-03T06:30:00Z','2027-01-03T12:47:00Z'])assert.equal(morningWindow(dt).eligible,false);
});
test('global prior lock and no retry even reserved without POST; exact four receipts verified before complete',()=>{
 const l=fixture().ledger;
 assert.equal(priorGate(l,day),'available');
 l.slots[day]=complete(day);assert.equal(priorGate(l,day),'already-complete');
 for(const mutate of [x=>x.status='reserved',x=>delete x.operations['fbStory:verify'],x=>x.operations['igFeed:verify'].value.verified=false,x=>x.operations['fbFeed:verify'].value.id='999',x=>x.operations['igStory:publish'].value.id=null]){
   const x=complete(day);mutate(x);assert.throws(()=>assertCompleteSlot(x,day));
 }
 const prev='2027-01-02:morning';delete l.slots[day];l.slots[prev]=complete(prev);assert.equal(priorGate(l,day),'available');
 l.slots[prev].status='reserved';assert.throws(()=>priorGate(l,day),/Unreconciled/);
});
test('only approved manifest image and exact guard digest bound to slot, source, manifest and ledger head',async()=>{
 const f=fixture(),r=await prepareMorning(f);assert.equal(r.record.item.type,'image');
 const digest=morningPlanDigest(r,'a'.repeat(40));assert.match(digest,/^[a-f0-9]{64}$/);
 assert.notEqual(digest,morningPlanDigest(r,'b'.repeat(40)));
 const changed={...r,snapshot:{...r.snapshot,other:'b'.repeat(64)}};assert.notEqual(digest,morningPlanDigest(changed,'a'.repeat(40)));
 const completeF=fixture();completeF.ledger.slots[day]=complete(day);completeF.fetchManifest=async()=>{throw Error('must not call')};assert.equal((await prepareMorning(completeF)).status,'already-complete');
 const empty=fixture();empty.queue.posted=[{url:image.url}];assert.equal((await prepareMorning(empty)).status,'empty');
 const partial=fixture();partial.queue.queue=[{metaCheckpoint:{fbId:'fake'}}];await assert.rejects(prepareMorning(partial),/unresolved/);
 const unavailable=fixture();unavailable.fetchManifest=async()=>{throw Error('HTTP503')};await assert.rejects(prepareMorning(unavailable),/HTTP503/);
});
test('production workflow schedule-only, enabled variable required in both jobs; no secret in guard',()=>{
 const s=readFileSync(new URL('../.github/workflows/maya-social-morning.yml',import.meta.url),'utf8'),[before,after]=s.split('\n  publish:');
 assert.ok(after);assert.doesNotMatch(s,/^\s*(workflow_dispatch|pull_request|pull_request_target|push)\s*:/m);
 const cron=[...s.matchAll(/cron: '([^']+)'/g)].map(x=>x[1]);assert.deepEqual(cron,MORNING_CRONS);
 assert.doesNotMatch(before,/secrets\./);assert.equal((s.match(/secrets\.META_ACCESS_TOKEN/g)||[]).length,1);
 for(const key of ["vars.MAYA_SOCIAL_MORNING_ENABLED == 'true'","github.event_name == 'schedule'","github.ref == 'refs/heads/master'","github.run_attempt == 1"])assert.ok(before.includes(key)&&after.includes(key),key);
 assert.ok(after.includes('needs: guard'));assert.ok(after.includes("needs.guard.outputs.ready == 'true'"));assert.ok(after.includes('environment: maya-social-canary'));
});
