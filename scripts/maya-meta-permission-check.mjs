/**
 * Token-type-aware read-only Meta capability check. No POST/PUT/DELETE calls exist.
 * Secrets are accepted from CI only, never output, requested, saved, or exported.
 * No media containers/uploads, no account changes, and no paid API calls.
 */
import { pathToFileURL } from 'node:url';
const REPO='paresh101p-jpg/ToolsMaya';
const OWNER='paresh101p-jpg';
const PAGE_ID='1569577212896516';
const IG_ID='17841457986517414';
const BASE='https://graph.facebook.com/v27.0';
export function trustedEnvironment(e){
  return e.CI==='true'&&e.GITHUB_ACTIONS==='true'&&
    e.GITHUB_REPOSITORY===REPO&&e.GITHUB_ACTOR===OWNER&&e.GITHUB_TRIGGERING_ACTOR===OWNER&&
    e.GITHUB_EVENT_NAME==='workflow_dispatch'&&e.GITHUB_REF==='refs/heads/master'&&
    e.META_PERMISSION_ENVIRONMENT==='maya-social-permission-check'&&e.GITHUB_RUN_ATTEMPT==='1'&&
    e.META_PERMISSION_CONFIRMATION==='READ_ONLY_META_TRANSPORT_V2'&&
    /^[a-f0-9]{40}$/.test(e.META_PERMISSION_EXPECTED_SHA||'')&&
    e.META_PERMISSION_EXPECTED_SHA===e.GITHUB_SHA;
}

const PERMISSIONS=['instagram_basic','instagram_content_publish','pages_manage_posts','pages_read_engagement','pages_show_list'];
const CONTENT_TASKS=['CREATE_CONTENT','PROFILE_PLUS_CREATE_CONTENT','PROFILE_PLUS_FULL_CONTROL'];
const numeric=x=>typeof x==='string'&&/^\d+$/.test(x);
export async function verifyMetaCapabilities({fetchImpl,token,pageId=PAGE_ID,igId=IG_ID}){
 if(typeof fetchImpl!=='function'||typeof token!=='string'||!token.trim()||!numeric(pageId)||!numeric(igId)||pageId===igId)
   throw Error('Missing approved Meta transport/account');
 const endpoints=Object.freeze({
  actor:'/me?fields=id',
  page:'/'+pageId+'?fields=id,instagram_business_account{id}',
  pagePosting:'/'+pageId+'?fields=id,can_post',
  instagram:'/'+igId+'?fields=id',
  permissions:'/me/permissions?limit=100',
  tasks:'/me/accounts?fields=id,tasks&limit=100',
  instagramStories:'/'+igId+'/stories?fields=id&limit=1',
  facebookStories:'/'+pageId+'/stories?limit=1',
  instagramQuota:'/'+igId+'/content_publishing_limit?fields=quota_usage,config'
 });
 const get=async key=>{
  if(!Object.hasOwn(endpoints,key))throw Error('Unknown capability check');
  try{
   const r=await fetchImpl(BASE+endpoints[key],{method:'GET',redirect:'error',headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(20000)});
   const j=await r.json().catch(()=>null);
   if(!r.ok||!j||j.error)return {ok:false,status:Number(r.status)||0,code:Number(j?.error?.code)||0};
   return {ok:true,value:j};
  }catch{return {ok:false,status:0,code:0};}
 };
 const checks={};
 const observe=(name,r,assertion)=>{
  const pass=r.ok&&Boolean(assertion(r.value));
  checks[name]={pass,status:r.ok?(pass?'verified':'not-confirmed'):'unverified-response'};
  if(!r.ok){checks[name].httpStatus=r.status;checks[name].errorCode=r.code;}
  return pass;
 };
 const requireCheck=async(name,key,assertion)=>observe(name,await get(key),assertion);
 const unknown=(name,status)=>{checks[name]={pass:false,status};};
 let actor='unverified';
 const me=await get('actor');
 const meOk=observe('actorRecognized',me,x=>numeric(x.id)&&x.id!==igId);
 if(meOk&&me.value.id===pageId)actor='expected-page';
 else if(meOk){
  // A different ID is not automatically a User. Only successful User edges
  // with the expected Page and its Content task confirm the supported route.
  const perms=await get('permissions'),tasks=await get('tasks');
  const scopes=observe('requiredCurrentPermissions',perms,x=>Array.isArray(x.data)&&PERMISSIONS.every(n=>x.data.some(p=>p.permission===n&&p.status==='granted')));
  const task=observe('pageContentTask',tasks,x=>Array.isArray(x.data)&&x.data.some(p=>p.id===pageId&&Array.isArray(p.tasks)&&CONTENT_TASKS.some(t=>p.tasks.includes(t))));
  // Conditional Business Manager grant permissions are separately reported,
  // never requested. The current docs describe extra ads scopes for that route.
  observe('conditionalManagerAdsGrants',perms,x=>Array.isArray(x.data)&&['ads_management','ads_read'].every(n=>x.data.some(p=>p.permission===n&&p.status==='granted')));
  if(scopes&&task)actor='user-with-expected-page-task';
 }
 if(actor==='expected-page'){
  unknown('requiredCurrentPermissions','not-introspectable-with-page-credential');
  unknown('pageContentTask','user-task-edge-not-applicable-to-page-credential');
  unknown('conditionalManagerAdsGrants','not-introspectable-with-page-credential');
 }
 unknown('instagramBusinessType','direct-account-settings-required');
 const actorConfirmed=actor!=='unverified';
 checks.actorBoundToExpectedPage={pass:actorConfirmed,status:actorConfirmed?'verified':'not-confirmed'};
 if(actorConfirmed){
  await requireCheck('expectedPageLinkedToInstagram','page',x=>x.id===pageId&&x.instagram_business_account?.id===igId);
  await requireCheck('facebookCanPost','pagePosting',x=>x.id===pageId&&x.can_post===true);
  await requireCheck('expectedInstagramAccount','instagram',x=>x.id===igId);
  await requireCheck('instagramStoryRead','instagramStories',x=>Array.isArray(x.data));
  // The existing original credential is tested read-only; no Page token
  // extraction in diagnostics. If user-bound, FB may require a Page token.
  if(actor==='expected-page')await requireCheck('facebookStoryRead','facebookStories',x=>Array.isArray(x.data));
  else unknown('facebookStoryRead','requires-verified-page-credential-at-publisher-runtime');
  await requireCheck('instagramRemainingPublishingAllowance','instagramQuota',x=>Array.isArray(x.data)&&Number.isInteger(x.data[0]?.quota_usage)&&Number.isInteger(x.data[0]?.config?.quota_total)&&x.data[0].config.quota_total-x.data[0].quota_usage>=4);
 }
 const required=['actorRecognized','actorBoundToExpectedPage','expectedPageLinkedToInstagram','facebookCanPost','expectedInstagramAccount','instagramStoryRead','instagramRemainingPublishingAllowance',...(actor==='expected-page'?['facebookStoryRead']:['requiredCurrentPermissions','pageContentTask'])];
 const diagnosticPass=required.every(n=>checks[n]?.pass===true);
 // This intentionally cannot mark publishing ready: supported API reads do
 // not prove the private Business/Creator setting or actual Story publish.
 return {diagnosticPass,activationReady:false,actor,checks,mutations:0,
  qualification:'Read-only transport evidence only. Business account type and any non-introspectable grants require independent verification; never activate from this result.'};
}
async function main(){
  if(!trustedEnvironment(process.env)){console.error('BLOCKED: trusted master, exact expected SHA, first owner dispatch and confirmation required. No Meta request attempted.');process.exitCode=1;return;}
  if(!process.env.META_ACCESS_TOKEN){console.error('BLOCKED: approved existing Meta secret unavailable. No Meta request attempted.');process.exitCode=1;return;}
  const result=await verifyMetaCapabilities({fetchImpl:fetch,token:process.env.META_ACCESS_TOKEN});
  console.log(JSON.stringify(result,null,2));
  console.log(result.diagnosticPass?'GET-ONLY TRANSPORT CHECK PASS; activation remains blocked, zero mutation.':'GET-ONLY TRANSPORT CHECK INCOMPLETE; zero mutation. Do not enable v2.');
  if(!result.diagnosticPass)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(()=>{console.error('GET-ONLY META PREFLIGHT BLOCKED by unexpected error; no credentials output.');process.exitCode=1;});
