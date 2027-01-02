import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REEL_SLOT, REEL_CONFIRM, SOURCE, PINNED_REEL_SHA256, reelAuthorized, reelWindow, prepareReel } from './social-reel-canary-guard.mjs';
const sha='b'.repeat(40),now='2027-01-02T12:47:00Z';
const env={CI:'true',GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'paresh101p-jpg/ToolsMaya',GITHUB_ACTOR:'paresh101p-jpg',GITHUB_TRIGGERING_ACTOR:'paresh101p-jpg',
 GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REF:'refs/heads/master',GITHUB_RUN_ATTEMPT:'1',GITHUB_WORKFLOW_REF:'paresh101p-jpg/ToolsMaya/.github/workflows/maya-social-v2-reel-canary.yml@refs/heads/master',
 MAYA_SOCIAL_CANARY_CONFIRMATION:REEL_CONFIRM,MAYA_SOCIAL_CANARY_EXPECTED_SHA:sha,GITHUB_SHA:sha,MAYA_SOCIAL_CANARY_ENVIRONMENT:'maya-social-canary',
 MAYA_SOCIAL_IG_BUSINESS_VERIFIED:'true',MAYA_SOCIAL_SCOPES_VERIFIED:'true'};
test('draft intentionally has no approved exact reel hash, no mutation possible',()=>assert.equal(PINNED_REEL_SHA256,null));
test('normal evening canary strict owner/workflow/date and no replay',()=>{
 assert.equal(reelAuthorized(env,new Date(now)),true);
 for(const patch of [{GITHUB_REPOSITORY:'fork/repo'},{GITHUB_ACTOR:'other'},{GITHUB_TRIGGERING_ACTOR:'other'},{GITHUB_EVENT_NAME:'schedule'},{GITHUB_REF:'refs/heads/other'},{GITHUB_RUN_ATTEMPT:'2'},{GITHUB_WORKFLOW_REF:'other'},{MAYA_SOCIAL_CANARY_CONFIRMATION:'OFFLINE_ONLY'},{GITHUB_SHA:'a'.repeat(40)},{MAYA_SOCIAL_CANARY_ENVIRONMENT:'other'},{MAYA_SOCIAL_SCOPES_VERIFIED:'false'}])assert.equal(reelAuthorized({...env,...patch},new Date(now)),false);
 for(const dt of ['2027-01-02T12:46:59Z','2027-01-02T17:30:00Z','2027-01-03T12:47:00Z'])assert.equal(reelWindow(dt),false);
});
const fixture=()=>{
 const ops={};for(const d of ['igFeed','fbFeed','igStory','fbStory']){ops[d+':publish']={status:'done',value:{id:'1'}};ops[d+':verify']={status:'done',value:{verified:true,id:'1'}};}
 return {queue:{queue:[{...SOURCE}],posted:[]},ledger:{version:2,slots:{'2027-01-02:morning':{status:'complete',item:{slug:'image-compressor',type:'image'},operations:ops}},quarantine:{}},catalog:new Map([[SOURCE.slug,{name:'URL Encoder',description:'Encode URLs',features:[]}]])};
};
test('exact prior four receipts and exact existing queue identity required, no alternate source',()=>{
 const f=fixture();assert.equal(prepareReel(f).record.item.url,SOURCE.url);
 for(const mutate of [x=>x.ledger.slots['2027-01-02:morning'].status='reserved',x=>delete x.ledger.slots['2027-01-02:morning'].operations['fbStory:verify'],x=>x.ledger.slots[REEL_SLOT]={},x=>x.queue.posted.push({...SOURCE}),x=>x.queue.queue[0].url='https://files.catbox.moe/z.mp4',x=>x.queue.queue.push({...SOURCE})]){
  const g=fixture();mutate(g);assert.throws(()=>prepareReel(g));
 }
});
test('one-time workflow guard contains no credential before successful metadata and prior-state check',()=>{
 const s=readFileSync(new URL('../.github/workflows/maya-social-v2-reel-canary.yml',import.meta.url),'utf8');
 assert.doesNotMatch(s,/^\s*(schedule|pull_request|pull_request_target|push)\s*:/m);
 const [before,after]=s.split('\n  canary:'); assert.ok(after);assert.doesNotMatch(before,/secrets\./);assert.equal((s.match(/secrets\.META_ACCESS_TOKEN/g)||[]).length,1);
 for(const k of ['needs: guard','environment: maya-social-canary','github.run_attempt == 1','inputs.expected_sha == github.sha','MAYA_SOCIAL_REEL_SHA256: ${{ needs.guard.outputs.reel_sha256 }}','--reel-canary'])assert.ok(after.includes(k),k);
 assert.ok(before.includes('--verify-reel-media'));assert.ok(before.includes('apt-get install --no-install-recommends -y ffmpeg'));
});
