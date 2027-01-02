/**
 * One-time read-only Meta capability check. No POST/PUT/DELETE calls exist.
 * Secrets are accepted from CI only, never output, requested, saved, or exported.
 * No media containers/uploads, no account changes, and no paid API calls.
 */
import { pathToFileURL } from 'node:url';
const REPO='paresh101p-jpg/ToolsMaya';
const OWNER='paresh101p-jpg';
const PAGE_ID='1569577212896516';
const IG_ID='17841457986517414';
const BASE='https://graph.facebook.com/v27.0';
const PERMISSIONS=['instagram_basic','instagram_content_publish','pages_manage_posts','pages_read_engagement','pages_show_list'];
const ENDPOINTS=Object.freeze({
  page:'/'.concat(PAGE_ID,'?fields=id,instagram_business_account{id}'),
  instagram:'/'.concat(IG_ID,'?fields=id'),
  business:'/'.concat(IG_ID,'?fields=account_type'),
  permissions:'/me/permissions?limit=100',
  tasks:'/me/accounts?fields=id,tasks&limit=100',
  instagramStories:'/'.concat(IG_ID,'/stories?fields=id&limit=1'),
  facebookStories:'/'.concat(PAGE_ID,'/stories?limit=1'),
  instagramQuota:'/'.concat(IG_ID,'/content_publishing_limit?fields=quota_usage,config')
});
export function trustedEnvironment(e){
  return e.CI==='true'&&e.GITHUB_ACTIONS==='true'&&
    e.GITHUB_REPOSITORY===REPO&&e.GITHUB_ACTOR===OWNER&&e.GITHUB_TRIGGERING_ACTOR===OWNER&&
    e.GITHUB_EVENT_NAME==='workflow_dispatch'&&e.GITHUB_REF==='refs/heads/master'&&
    e.META_PERMISSION_ENVIRONMENT==='maya-social-permission-check'&&e.GITHUB_RUN_ATTEMPT==='1'&&
    e.META_PERMISSION_CONFIRMATION==='READ_ONLY_META_PERMISSIONS'&&
    /^[a-f0-9]{40}$/.test(e.META_PERMISSION_EXPECTED_SHA||'')&&
    e.META_PERMISSION_EXPECTED_SHA===e.GITHUB_SHA;
}
export async function verifyMetaCapabilities({fetchImpl,token}){
  if(typeof fetchImpl!=='function'||typeof token!=='string'||!token.trim())throw Error('Missing approved Meta secret or transport');
  // Intentionally no generic API path argument outside this module: all
  // endpoints fixed, read-only and limited to the existing account.
  const get=async key=>{
    if(!Object.hasOwn(ENDPOINTS,key))throw Error('Unknown check');
    try{
      const r=await fetchImpl(BASE+ENDPOINTS[key],{method:'GET',redirect:'error',
        headers:{Authorization:'Bearer '+token,Accept:'application/json'},
        signal:AbortSignal.timeout(20000)});
      const j=await r.json().catch(()=>null);
      if(!r.ok||!j||j.error)return {ok:false,status:Number(r.status)||0,code:Number(j?.error?.code)||0};
      return {ok:true,value:j};
    }catch{return {ok:false,status:0,code:0};}
  };
  const checks={};
  async function check(name,key,assertion){
    const r=await get(key);
    // Return only booleans and generic HTTP/error codes. Never return account
    // identifiers, username, permission payloads, page content, URLs or tokens.
    checks[name]={pass:r.ok&&Boolean(assertion(r.value)),status:r.ok?'verified-response':'unverified-response'};
    if(!r.ok){checks[name].httpStatus=r.status;checks[name].errorCode=r.code;}
  }
  await check('expectedPageLinkedToInstagram','page',x=>String(x.id)===PAGE_ID&&String(x.instagram_business_account?.id)===IG_ID);
  await check('expectedInstagramAccount','instagram',x=>String(x.id)===IG_ID);
  // Some Facebook Login API versions don't expose account_type. Missing or
  // unsupported field is UNVERIFIED, never infer Business simply because a
  // linked account exists or old Creator posts work.
  await check('instagramBusinessType','business',x=>x.account_type==='BUSINESS');
  await check('requiredCurrentPermissions','permissions',x=>Array.isArray(x.data)&&PERMISSIONS.every(name=>x.data.some(p=>p.permission===name&&p.status==='granted')));
  await check('pageContentTask','tasks',x=>Array.isArray(x.data)&&x.data.some(p=>String(p.id)===PAGE_ID&&Array.isArray(p.tasks)&&p.tasks.includes('CREATE_CONTENT')));
  await check('instagramStoryRead','instagramStories',x=>Array.isArray(x.data));
  await check('facebookStoryRead','facebookStories',x=>Array.isArray(x.data));
  await check('instagramRemainingPublishingAllowance','instagramQuota',x=>Array.isArray(x.data)&&
    Number.isInteger(x.data[0]?.quota_usage)&&Number.isInteger(x.data[0]?.config?.quota_total)&&x.data[0].config.quota_total-x.data[0].quota_usage>=4);
  return {pass:Object.values(checks).every(c=>c.pass),checks,mutations:0,
    qualification:'Read-only eligibility checks do not prove actual publication.'};
}
async function main(){
  if(!trustedEnvironment(process.env)){console.error('BLOCKED: protected trusted master, exact expected SHA, first owner dispatch and confirmation required. No Meta request attempted.');process.exitCode=1;return;}
  if(!process.env.META_ACCESS_TOKEN){console.error('BLOCKED: approved existing Meta secret unavailable. No Meta request attempted.');process.exitCode=1;return;}
  const result=await verifyMetaCapabilities({fetchImpl:fetch,token:process.env.META_ACCESS_TOKEN});
  console.log(JSON.stringify(result,null,2));
  console.log(result.pass?'GET-ONLY META PREFLIGHT PASS; zero mutation.':'GET-ONLY META PREFLIGHT INCOMPLETE; zero mutation. Do not enable v2.');
  if(!result.pass)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(()=>{console.error('GET-ONLY META PREFLIGHT BLOCKED by unexpected error; no credentials output.');process.exitCode=1;});
