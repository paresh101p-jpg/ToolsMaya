import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CANARY_SLOT, CANARY_CONFIRM, canaryAuthorized, canaryWindow, prepareCanary, verifyLegacyPaused } from './social-canary-guard.mjs';
const sha='b'.repeat(40),now='2027-01-02T11:55:00Z';
const env={CI:'true',GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'paresh101p-jpg/ToolsMaya',GITHUB_ACTOR:'paresh101p-jpg',GITHUB_TRIGGERING_ACTOR:'paresh101p-jpg',
 GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REF:'refs/heads/master',GITHUB_RUN_ATTEMPT:'1',GITHUB_WORKFLOW_REF:'paresh101p-jpg/ToolsMaya/.github/workflows/maya-social-v2-canary.yml@refs/heads/master',
 MAYA_SOCIAL_CANARY_CONFIRMATION:CANARY_CONFIRM,MAYA_SOCIAL_CANARY_EXPECTED_SHA:sha,GITHUB_SHA:sha,MAYA_SOCIAL_CANARY_ENVIRONMENT:'maya-social-canary',
 MAYA_SOCIAL_IG_BUSINESS_VERIFIED:'true',MAYA_SOCIAL_SCOPES_VERIFIED:'true'};
test('single canary authorization exact owner, workflow, date, approval, SHA and first attempt only',()=>{
 assert.equal(canaryAuthorized(env,new Date(now)),true);
 for(const patch of [{GITHUB_REPOSITORY:'fork/repo'},{GITHUB_ACTOR:'other'},{GITHUB_TRIGGERING_ACTOR:'other'},{GITHUB_EVENT_NAME:'schedule'},{GITHUB_REF:'refs/heads/other'},{GITHUB_RUN_ATTEMPT:'2'},{GITHUB_WORKFLOW_REF:'other'},{MAYA_SOCIAL_CANARY_CONFIRMATION:'OFFLINE_ONLY'},{GITHUB_SHA:'a'.repeat(40)},{MAYA_SOCIAL_CANARY_ENVIRONMENT:'other'},{MAYA_SOCIAL_SCOPES_VERIFIED:'false'}])
  assert.equal(canaryAuthorized({...env,...patch},new Date(now)),false);
 for(const dt of ['2027-01-02T11:53:59Z','2027-01-02T17:30:00Z','2027-01-03T11:55:00Z'])assert.equal(canaryWindow(dt),false);
});
test('legacy workflow must be exact disabled manually with no queued, running, pending or waiting runs',async()=>{
 const calls=[];const fixture=(state='disabled_manually',busy=false)=>async(raw,o)=>{
  const u=new URL(raw);calls.push(u);assert.equal(o.method,'GET');assert.equal(u.hostname,'api.github.com');assert.equal(o.redirect,'error');
  assert.ok(u.pathname.includes('/paresh101p-jpg/ToolsMaya/actions/workflows/456345302'));
  return {ok:true,json:async()=>u.pathname.endsWith('/456345302')?{id:456345302,path:'.github/workflows/daily-insta-fb.yml',state}:{total_count:busy&&u.searchParams.get('status')==='in_progress'?1:0,workflow_runs:[]}};
 };
 assert.equal(await verifyLegacyPaused({credential:'mock',fetchImpl:fixture()}),true);assert.equal(calls.length,6);
 await assert.rejects(verifyLegacyPaused({credential:'mock',fetchImpl:fixture('active')}),/paused/);
 await assert.rejects(verifyLegacyPaused({credential:'mock',fetchImpl:fixture('disabled_manually',true)}),/unfinished/);
 await assert.rejects(verifyLegacyPaused({credential:'mock',fetchImpl:async()=>{throw Error('network')}}),/Cannot verify/);
});
const image={"type":"image","approved":true,"generation":"maya-pages-approved-v1","slug":"image-compressor","url":"https://toolsmaya-social-media.pages.dev/media/maya/image-compressor/original_3x4-edc46e053f09.jpg","file":"media/maya/image-compressor/original_3x4-edc46e053f09.jpg","feedUrl":"https://toolsmaya-social-media.pages.dev/media/maya/image-compressor/feed_4x5-d89348977825.jpg","storyUrl":"https://toolsmaya-social-media.pages.dev/media/maya/image-compressor/story_9x16-1cda8bcb7dae.jpg","sha256":"edc46e053f098809032512a22cc6b2c8e9944718a7f877e8866e8054e78fba93","feedSha256":"d89348977825518009badfd553bf69f87d5fa2971013a23299d8e6550503aaa1","storySha256":"1cda8bcb7dae21023f470f2bc934886101211d3c04834ef29c58332cbae5e57e","original":{"width":1080,"height":1440,"bytes":344096},"feed":{"width":1080,"height":1350,"bytes":317626,"format":"jpeg"},"story":{"width":1080,"height":1920,"bytes":352629,"format":"jpeg"}};
const fixture=()=>({queue:{queue:[],posted:[]},ledger:{version:2,slots:{},quarantine:{}},catalog:new Map([['image-compressor',{name:'Image Compressor',description:'Local image compression',features:[]}]]),
 fetchManifest:async()=>({generation:'maya-pages-approved-v1',approvedGeneration:true,images:[image],snapshot:{}})});
test('canary chooses only the exact approved immutable source and natural date reservation',async()=>{
 const f=fixture(),result=await prepareCanary(f);assert.equal(result.slotKey,CANARY_SLOT);assert.equal(result.record.item.slug,'image-compressor');
 assert.equal(result.record.item.feedSha256,image.feedSha256);assert.equal(result.approvedImages.length,1);
});
test('used source, previously reserved date, bad hash or legacy partial cannot publish a different item',async()=>{
 const a=fixture();a.queue.posted=[{url:image.url}];await assert.rejects(prepareCanary(a),/already used/);
 const b=fixture();b.ledger.slots[CANARY_SLOT]={item:image};await assert.rejects(prepareCanary(b),/already reserved/);
 const c=fixture();c.fetchManifest=async()=>({approvedGeneration:true,images:[{...image,feedSha256:'a'.repeat(64)}]});await assert.rejects(prepareCanary(c),/immutable hashes/);
 const d=fixture();d.queue.queue=[{type:'reel',metaCheckpoint:{fbId:'fake'}}];await assert.rejects(prepareCanary(d),/already used/);
});
test('workflow has manual-only approved guard, exact environment and one existing Meta credential',()=>{
 const s=readFileSync(new URL('../.github/workflows/maya-social-v2-canary.yml',import.meta.url),'utf8');
 assert.doesNotMatch(s,/^\s*(schedule|pull_request|pull_request_target|push)\s*:/m);
 assert.equal((s.match(/secrets\.META_ACCESS_TOKEN/g)||[]).length,1);
 const [before,after]=s.split('\n  canary:');
 assert.ok(after);assert.doesNotMatch(before,/secrets\./);
 for(const key of ["github.actor == 'paresh101p-jpg'","github.triggering_actor == 'paresh101p-jpg'","github.ref == 'refs/heads/master'","github.run_attempt == 1","inputs.expected_sha == github.sha","inputs.confirmation == 'PUBLISH_IMAGE_COMPRESSOR_ONCE'","environment: maya-social-canary","needs: guard","ref: social-publish-ledger-v2","run: node scripts/social-runner-v2.mjs --canary ."])assert.ok(after.includes(key),key);
 assert.ok(before.includes('verifyLegacyPaused'));assert.ok(before.includes('node --test'));
});
