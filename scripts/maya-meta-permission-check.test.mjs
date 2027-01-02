import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { trustedEnvironment,verifyMetaCapabilities } from './maya-meta-permission-check.mjs';
const sha='a'.repeat(40);
const env={CI:'true',GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'paresh101p-jpg/ToolsMaya',
 GITHUB_ACTOR:'paresh101p-jpg',GITHUB_TRIGGERING_ACTOR:'paresh101p-jpg',GITHUB_EVENT_NAME:'workflow_dispatch',
 GITHUB_REF:'refs/heads/master',META_PERMISSION_ENVIRONMENT:'maya-social-permission-check',GITHUB_RUN_ATTEMPT:'1',
 META_PERMISSION_CONFIRMATION:'READ_ONLY_META_PERMISSIONS',META_PERMISSION_EXPECTED_SHA:sha,GITHUB_SHA:sha};
test('trusted environment guard: exact environment, master and first owner dispatch only',()=>{
 assert.equal(trustedEnvironment(env),true);
 for(const p of [{GITHUB_REF:'refs/heads/fork'},{META_PERMISSION_ENVIRONMENT:''},{META_PERMISSION_ENVIRONMENT:'other'},{GITHUB_EVENT_NAME:'pull_request'},
   {GITHUB_REPOSITORY:'fork/ToolsMaya'},{GITHUB_ACTOR:'other'},{GITHUB_TRIGGERING_ACTOR:'other'},{GITHUB_RUN_ATTEMPT:'2'},
   {META_PERMISSION_CONFIRMATION:'yes'},{GITHUB_SHA:'b'.repeat(40)},{META_PERMISSION_EXPECTED_SHA:'invalid'}])
  assert.equal(trustedEnvironment({...env,...p}),false);
});
const make=(option={})=>{
 const calls=[];const token='mock-token-not-real';
 const fetchImpl=async(raw,opt)=>{
   const u=new URL(raw);calls.push([u,opt]);
   let data,status=200;
   if(u.pathname.endsWith('/1569577212896516')&&u.search.includes('instagram_business'))data={id:'1569577212896516',instagram_business_account:{id:option.wrongAccount?'0':'17841457986517414'}};
   else if(u.pathname.endsWith('/17841457986517414')&&u.search.includes('account_type'))data=option.unsupportedBusiness?{error:{code:100,message:token+' 17841457986517414 secret raw message'}}:{account_type:option.creator?'MEDIA_CREATOR':'BUSINESS'};
   else if(u.pathname.endsWith('/17841457986517414'))data={id:'17841457986517414'};
   else if(u.pathname.endsWith('/me/permissions'))data={data:['instagram_basic','instagram_content_publish','pages_manage_posts','pages_read_engagement','pages_show_list'].map(permission=>({permission,status:option.denied===permission?'declined':'granted'}))};
   else if(u.pathname.endsWith('/me/accounts'))data={data:[{id:'1569577212896516',tasks:option.noTask?['ANALYZE']:['CREATE_CONTENT']}]};
   else if(u.pathname.endsWith('/stories'))data={data:[]};
   else if(u.pathname.endsWith('/content_publishing_limit'))data={data:[{quota_usage:option.quotaUsed??0,config:{quota_total:100}}]};
   else throw Error('unexpected endpoint');
   if(data.error)status=400;
   return {ok:status===200,status,json:async()=>data};
 };
 return {fetchImpl,calls,token};
};
test('all verified checks read exactly 8 fixed HTTPS Meta URLs and never request token field',async()=>{
 const fixture=make();const result=await verifyMetaCapabilities(fixture);
 assert.equal(result.pass,true);assert.equal(result.mutations,0);assert.equal(fixture.calls.length,8);
 for(const [u,o] of fixture.calls){assert.equal(u.hostname,'graph.facebook.com');assert.equal(u.protocol,'https:');assert.equal(o.method,'GET');assert.equal(o.redirect,'error');assert.equal(u.search.includes('access_token'),false);assert.equal(o.body,undefined);assert.equal(o.headers.Authorization,'Bearer '+fixture.token);}
 const output=JSON.stringify(result);assert.equal(output.includes(fixture.token),false);assert.equal(output.includes('1569577212896516'),false);assert.equal(output.includes('17841457986517414'),false);
});
test('unsupported Business field does not infer eligibility or expose raw error',async()=>{
 const fixture=make({unsupportedBusiness:true});const result=await verifyMetaCapabilities(fixture);
 assert.equal(result.pass,false);assert.equal(result.checks.instagramBusinessType.pass,false);
 assert.equal(result.checks.instagramBusinessType.errorCode,100);assert.equal(JSON.stringify(result).includes(fixture.token),false);
});
test('Creator, wrong account, missing permissions, missing content task and insufficient limit all blocked',async()=>{
 for(const option of [{creator:true},{wrongAccount:true},{denied:'instagram_content_publish'},{noTask:true},{quotaUsed:98}]){
   const f=make(option);const r=await verifyMetaCapabilities(f);assert.equal(r.pass,false);
 }
});
test('network failures produce only generic sanitized diagnostics',async()=>{
 const result=await verifyMetaCapabilities({token:'mock',fetchImpl:async()=>{throw new Error('private response token=mock with raw data')}});
 assert.equal(result.pass,false);assert.equal(JSON.stringify(result).includes('mock'),false);
 assert.equal(result.mutations,0);
});

test('workflow isolates credential step behind exact owner/master/SHA and required environment',()=>{
 const yaml=readFileSync(new URL('../.github/workflows/maya-social-v2-staging.yml',import.meta.url),'utf8');
 const [before,job]=yaml.split('\n  meta-permission-preflight:');
 assert.ok(job);assert.doesNotMatch(before,/secrets\./);
 assert.equal((yaml.match(/secrets\.META_ACCESS_TOKEN/g)||[]).length,1);
 assert.match(job,/needs: \[offline-tests, permission-dispatch-guard\]/);
 for(const exact of ["github.event_name == 'workflow_dispatch'", "github.repository == 'paresh101p-jpg/ToolsMaya'", "github.actor == 'paresh101p-jpg'", "github.triggering_actor == 'paresh101p-jpg'", "github.ref == 'refs/heads/master'", "github.run_attempt == 1", "inputs.confirmation == 'READ_ONLY_META_PERMISSIONS'", "inputs.expected_sha == github.sha", "environment: maya-social-permission-check", "META_PERMISSION_ENVIRONMENT: maya-social-permission-check"]) assert.ok(job.includes(exact),exact);
 assert.ok(job.indexOf('environment: maya-social-permission-check')<job.indexOf('secrets.META_ACCESS_TOKEN'));
 assert.ok(before.includes('[[ "$EXPECTED_SHA" =~ ^[a-f0-9]{40}$ ]]'));
 assert.ok(before.includes('test "$EXPECTED_SHA" = "$GITHUB_SHA"'));
 assert.doesNotMatch(yaml,/^\s*(schedule|pull_request_target)\s*:/m);
});
