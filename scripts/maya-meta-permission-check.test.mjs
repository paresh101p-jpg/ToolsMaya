import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { trustedEnvironment,verifyMetaCapabilities } from './maya-meta-permission-check.mjs';
const sha='a'.repeat(40);
const env={CI:'true',GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'paresh101p-jpg/ToolsMaya',
 GITHUB_ACTOR:'paresh101p-jpg',GITHUB_TRIGGERING_ACTOR:'paresh101p-jpg',GITHUB_EVENT_NAME:'workflow_dispatch',
 GITHUB_REF:'refs/heads/master',META_PERMISSION_ENVIRONMENT:'maya-social-permission-check',GITHUB_RUN_ATTEMPT:'1',
 META_PERMISSION_CONFIRMATION:'READ_ONLY_META_TRANSPORT_V2',META_PERMISSION_EXPECTED_SHA:sha,GITHUB_SHA:sha};
test('trusted environment guard: exact environment, master and first owner dispatch only',()=>{
 assert.equal(trustedEnvironment(env),true);
 for(const p of [{GITHUB_REF:'refs/heads/fork'},{META_PERMISSION_ENVIRONMENT:''},{META_PERMISSION_ENVIRONMENT:'other'},{GITHUB_EVENT_NAME:'pull_request'},
   {GITHUB_REPOSITORY:'fork/ToolsMaya'},{GITHUB_ACTOR:'other'},{GITHUB_TRIGGERING_ACTOR:'other'},{GITHUB_RUN_ATTEMPT:'2'},
   {META_PERMISSION_CONFIRMATION:'yes'},{GITHUB_SHA:'b'.repeat(40)},{META_PERMISSION_EXPECTED_SHA:'invalid'}])
  assert.equal(trustedEnvironment({...env,...p}),false);
});

const make=(option={})=>{
 const calls=[];const token='mock-existing-credential';const arbitrary='909090909091';
 const fetchImpl=async(raw,opt)=>{
  const u=new URL(raw);calls.push([u,opt]);let data,status=200;
  if(u.pathname.endsWith('/me'))data={id:option.actor==='user'||option.actor==='wrong-page'?arbitrary:option.actor==='ig'?'17841457986517414':'1569577212896516'};
  else if(u.pathname.endsWith('/1569577212896516')&&u.search.includes('instagram_business'))data={id:'1569577212896516',instagram_business_account:{id:option.wrongAccount?'0':'17841457986517414'}};
  else if(u.pathname.endsWith('/1569577212896516')&&u.search.includes('can_post'))data={id:'1569577212896516',can_post:!option.noPost};
  else if(u.pathname.endsWith('/17841457986517414'))data={id:'17841457986517414'};
  else if(u.pathname.endsWith('/me/permissions'))data=option.actor==='wrong-page'?{error:{code:100,message:token+' '+arbitrary}}:{data:['instagram_basic','instagram_content_publish','pages_manage_posts','pages_read_engagement','pages_show_list',...(option.ads?['ads_management','ads_read']:[])].map(permission=>({permission,status:option.denied===permission?'declined':'granted'}))};
  else if(u.pathname.endsWith('/me/accounts'))data=option.actor==='wrong-page'?{error:{code:100,message:token+' '+arbitrary}}:{data:[{id:option.wrongPage?'2':'1569577212896516',tasks:option.noTask?['ANALYZE']:[option.task||'CREATE_CONTENT']}]};
  else if(u.pathname.endsWith('/stories'))data=option.storyError?{error:{code:200,message:token+' '+arbitrary}}:{data:[]};
  else if(u.pathname.endsWith('/content_publishing_limit'))data={data:[{quota_usage:option.quotaUsed??0,config:{quota_total:100}}]};
  else throw Error('unexpected endpoint');
  if(data.error)status=400;
  return {ok:status===200,status,json:async()=>data};
 };
 return {fetchImpl,calls,token,arbitrary};
};
function assertRedacted(result,fixture){
 assert.equal(result.mutations,0);assert.equal(result.activationReady,false);
 const out=JSON.stringify(result);
 for(const forbidden of [fixture.token,fixture.arbitrary,'1569577212896516','17841457986517414'])assert.equal(out.includes(forbidden),false);
 for(const [u,o] of fixture.calls){
  assert.equal(u.hostname,'graph.facebook.com');assert.equal(u.protocol,'https:');assert.equal(o.method,'GET');assert.equal(o.redirect,'error');
  assert.equal(u.search.includes('access_token'),false);assert.equal(u.search.includes('account_type'),false);assert.equal(o.body,undefined);
  assert.equal(o.headers.Authorization,'Bearer '+fixture.token);
 }
}
test('Page credential first probes exact /me; no User-only grants/tasks or unsupported account type reads',async()=>{
 const x=make();const r=await verifyMetaCapabilities(x);assert.equal(r.diagnosticPass,true);assert.equal(r.actor,'expected-page');
 assert.equal(x.calls.length,7);assert.equal(x.calls[0][0].pathname,'/v27.0/me');assert.equal(x.calls[0][0].search,'?fields=id');
 assert.equal(x.calls.some(([u])=>u.pathname.includes('/me/permissions')||u.pathname.includes('/me/accounts')),false);
 assert.equal(r.checks.requiredCurrentPermissions.pass,false);assert.equal(r.checks.instagramBusinessType.pass,false);
 assert.equal(r.checks.facebookCanPost.pass,true);assertRedacted(r,x);
});
test('User credential verifies exact Page and minimum existing scopes and accepts modern Content/full control tasks',async()=>{
 for(const task of ['CREATE_CONTENT','PROFILE_PLUS_CREATE_CONTENT','PROFILE_PLUS_FULL_CONTROL']){
  const x=make({actor:'user',task,ads:true});const r=await verifyMetaCapabilities(x);
  assert.equal(r.diagnosticPass,true);assert.equal(r.actor,'user-with-expected-page-task');assert.equal(r.checks.requiredCurrentPermissions.pass,true);
  assert.equal(r.checks.pageContentTask.pass,true);assert.equal(r.checks.conditionalManagerAdsGrants.pass,true);
  assert.equal(r.checks.facebookStoryRead.pass,false);assertRedacted(r,x);
 }
});
test('Unexpected ID cannot be assumed User; unsupported or missing User grants/tasks fail closed',async()=>{
 for(const option of [{actor:'wrong-page'},{actor:'ig'},{actor:'user',denied:'instagram_content_publish'},{actor:'user',wrongPage:true},{actor:'user',noTask:true}]){
  const x=make(option);const r=await verifyMetaCapabilities(x);assert.equal(r.diagnosticPass,false);assert.equal(r.actor,'unverified');assertRedacted(r,x);
 }
});
test('Page posting, identity, Story read or quota issues block diagnostic',async()=>{
 for(const option of [{noPost:true},{wrongAccount:true},{storyError:true},{quotaUsed:98}]){
  const x=make(option);const r=await verifyMetaCapabilities(x);assert.equal(r.diagnosticPass,false);assertRedacted(r,x);
 }
});
test('network failures produce only generic sanitized diagnostics',async()=>{
 const result=await verifyMetaCapabilities({token:'mock',fetchImpl:async()=>{throw new Error('private response token=mock with raw data')}});
 assert.equal(result.diagnosticPass,false);assert.equal(JSON.stringify(result).includes('mock'),false);assert.equal(result.mutations,0);
});
test('workflow isolates credential step behind exact owner/master/SHA and required environment',()=>{
 const yaml=readFileSync(new URL('../.github/workflows/maya-social-v2-staging.yml',import.meta.url),'utf8');
 const [before,job]=yaml.split('\n  meta-permission-preflight:');
 assert.ok(job);assert.doesNotMatch(before,/secrets\./);
 assert.equal((yaml.match(/secrets\.META_ACCESS_TOKEN/g)||[]).length,1);
 assert.match(job,/needs: \[offline-tests, permission-dispatch-guard\]/);
 for(const exact of ["github.event_name == 'workflow_dispatch'", "github.repository == 'paresh101p-jpg/ToolsMaya'", "github.actor == 'paresh101p-jpg'", "github.triggering_actor == 'paresh101p-jpg'", "github.ref == 'refs/heads/master'", "github.run_attempt == 1", "inputs.confirmation == 'READ_ONLY_META_TRANSPORT_V2'", "inputs.expected_sha == github.sha", "environment: maya-social-permission-check", "META_PERMISSION_ENVIRONMENT: maya-social-permission-check"]) assert.ok(job.includes(exact),exact);
 assert.ok(job.indexOf('environment: maya-social-permission-check')<job.indexOf('secrets.META_ACCESS_TOKEN'));
 assert.ok(before.includes('[[ "$EXPECTED_SHA" =~ ^[a-f0-9]{40}$ ]]'));
 assert.ok(before.includes('test "$EXPECTED_SHA" = "$GITHUB_SHA"'));
 assert.doesNotMatch(yaml,/^\s*(schedule|pull_request_target)\s*:/m);
});
