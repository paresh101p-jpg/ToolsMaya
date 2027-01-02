// Manual isolated staging upload only. No network or secrets during import/self-test.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const ACCOUNT='557207a888f2c50b3d1a8e1f90254636';
const SCRIPT='toolsmaya-community-staging';
const ORIGIN='https://toolsmaya-community-staging.paresh101p7744.workers.dev';
const API=`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}`;
const EXACT_SCRIPT=`${API}/workers/scripts/${SCRIPT}`;
const EXPECTED_SECRETS=['COMMUNITY_SESSION_SECRET','COMMUNITY_SNAPSHOT_SECRET','TURNSTILE_SECRET'].sort();
const WORKER_SHA='e2d4177930954a69484327fb0152c83d321fdf76f609c0f23bedf6fcc9f97804';
const META_SHA='45207ff02c308980293ddf5702a04a0f6da2e7294670bf68bb6a82eccf2fdf74';
const digest=b=>createHash('sha256').update(b).digest('hex');
function loadExact(dir){const worker=fs.readFileSync(path.join(dir,'worker.mjs')),metadata=fs.readFileSync(path.join(dir,'metadata.json'));if(digest(worker)!==WORKER_SHA||digest(metadata)!==META_SHA)throw Error('Artifact digest mismatch');return {worker,metadata};}
function checkMetadata(raw){const m=JSON.parse(raw);assert.deepEqual(m,{main_module:'worker.mjs',compatibility_date:'2026-12-31',bindings:[{type:'plain_text',name:'COMMUNITY_MODE',text:'staging'},{type:'plain_text',name:'COMMUNITY_ORIGIN',text:ORIGIN},{type:'durable_object_namespace',name:'COMMUNITY_STATE',class_name:'CommunityState'},...['COMMUNITY_SESSION_SECRET','COMMUNITY_SNAPSHOT_SECRET','TURNSTILE_SECRET'].map(name=>({type:'inherit',name}))],migrations:{new_tag:'community-stage-v1',new_sqlite_classes:['CommunityState']},observability:{enabled:false},annotations:{workers_message:'Isolated community staging only; reviewed direct single-module upload'}});}
async function checked(request,label){let r,data;try{r=await request;data=await r.json();}catch{throw Error(`${label}: transport or JSON error; stop and inspect stage, never retry`);}if(!r.ok||data?.success!==true){const codes=(Array.isArray(data?.errors)?data.errors:[]).map(x=>x?.code).filter(Number.isSafeInteger).slice(0,5);throw Error(`${label}: HTTP ${r.status} provider codes ${codes.join(',')||'none'}; stop, no retry`);}return data.result;}
const options={redirect:'error',cache:'no-store',signal:undefined};
// Dependency injection is used solely by offline self-test. Real invocation is fixed target.
export async function preflightAndUpload({fetcher,account,token,bundle,confirmation,log=console.log}){
 if(account!==ACCOUNT||typeof token!=='string'||token.length<20||confirmation!=='DEPLOY_COMMUNITY_DIRECT_STAGE_ONCE')throw Error('Exact stage authorization or confirmation missing');
 if(digest(bundle.worker)!==WORKER_SHA||digest(bundle.metadata)!==META_SHA)throw Error('Artifact digest mismatch');checkMetadata(bundle.metadata);
 const call=(url,method='GET',body)=>fetcher(url,{...options,method,signal:AbortSignal.timeout(30000),headers:{authorization:'Bearer '+token},...(body?{body}:{})});
 const active=await checked(call(API+'/tokens/verify'),'Account token verify');
 if(active?.status!=='active'||(active.expires_on&&!(Date.parse(active.expires_on)>Date.now())))throw Error('Account token not active');
 const settings=await checked(call(EXACT_SCRIPT+'/settings'),'Exact stage settings');
 const bindings=settings?.bindings;
 if(!Array.isArray(bindings)||bindings.length!==3||bindings.some(x=>x?.type!=='secret_text')||JSON.stringify(bindings.map(x=>x.name).sort())!==JSON.stringify(EXPECTED_SECRETS))throw Error('Expected precisely three encrypted stage secrets; no upload');
 const root=await fetcher(ORIGIN+'/',{...options,method:'GET',signal:AbortSignal.timeout(15000)});
 if(root.status!==200||(await root.text()).trim()!=='Hello World!')throw Error('Stage not blank; no upload');
 log('PASS: account token active, exact stage binding names, blank root. One upload permitted.');
 const form=new FormData();form.append('metadata',new Blob([bundle.metadata],{type:'application/json'}));form.append('worker.mjs',new Blob([bundle.worker],{type:'application/javascript+module'}),'worker.mjs');
 // The only provider mutation. Never retry even on timeout or malformed response.
 await checked(call(EXACT_SCRIPT+'?bindings_inherit=strict','PUT',form),'Exact stage PUT');
 log('PASS: isolated stage script upload accepted. No production routes or assets API.');
}
export async function verifySnapshot({fetcher,secret,log=console.log}){
 if(typeof secret!=='string'||secret.length<32)throw Error('Stage snapshot verification secret unavailable');
 const get=(p,opts={})=>fetcher(ORIGIN+p,{...options,signal:AbortSignal.timeout(20000),...opts});
 // One read after fixed propagation wait at workflow level; no deployment retry.
 const page=await get('/');if(page.status!==200||!(await page.text()).includes('Isolated ToolsMaya community verification')||!page.headers.get('x-robots-tag')?.includes('noindex')||page.headers.get('cache-control')!=='private, no-store')throw Error('Stage landing verification failed');
 if((await get('/api/community/snapshot')).status!==403)throw Error('Snapshot authorization failed');
 const post=(p,origin,body)=>get('/api/community/'+p,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)});
 if((await post('session','https://invalid.example',{challenge:'never-used'})).status!==403)throw Error('Cross-origin denial failed');
 if((await post('event',ORIGIN,{event:{},challenge:''})).status!==401)throw Error('Anonymous event denial failed');
 const r=await get('/api/community/snapshot',{headers:{authorization:'Bearer '+secret}});if(r.status!==200)throw Error('Snapshot verification failed');
 const s=await r.json();if(s.schema!==1||!Number.isSafeInteger(s.generatedAt)||Object.keys(s).sort().join(',')!=='generatedAt,live,ratings,reviews,schema,stats'||[s.stats,s.ratings,s.reviews,s.live].some(x=>!x||Array.isArray(x)||typeof x!=='object'||Object.keys(x).length!==0))throw Error('Expected empty isolated stage snapshot');
 log('PASS: isolated landing, denied requests and authenticated empty stage snapshot.');
}
async function selftest(dir){const bundle=loadExact(dir);checkMetadata(bundle.metadata);const fixture=crypto.randomUUID()+crypto.randomUUID();const success=result=>Response.json({success:true,result});let calls=[];
 const make=({invalidToken=false,invalidSettings=false,notBlank=false,uploadError=false}={})=>async(url,opts)=>{calls.push([url,opts.method]);assert.equal(opts.redirect,'error');if(url===API+'/tokens/verify'){assert.equal(opts.headers.authorization,'Bearer '+fixture);return success({status:invalidToken?'disabled':'active'});}if(url===EXACT_SCRIPT+'/settings'){return success({bindings:invalidSettings?[]:EXPECTED_SECRETS.map(name=>({type:'secret_text',name}))});}if(url===ORIGIN+'/'){assert.equal(opts.headers,undefined);return new Response(notBlank?'not blank':'Hello World!');}if(url===EXACT_SCRIPT+'?bindings_inherit=strict'){assert.equal(opts.method,'PUT');assert.deepEqual([...opts.body.keys()],['metadata','worker.mjs']);assert.equal(opts.body.get('metadata').type,'application/json');assert.equal(opts.body.get('worker.mjs').type,'application/javascript+module');assert.equal(digest(Buffer.from(await opts.body.get('worker.mjs').arrayBuffer())),WORKER_SHA);return uploadError?Response.json({success:false,errors:[{code:10000}]},{status:403}):success({});}throw Error('Unexpected URL');};
 const run=options=>preflightAndUpload({fetcher:make(options),account:ACCOUNT,token:fixture,bundle,confirmation:'DEPLOY_COMMUNITY_DIRECT_STAGE_ONCE',log:()=>{}});
 for(const [options,count] of [[{invalidToken:true},1],[{invalidSettings:true},2],[{notBlank:true},3],[{uploadError:true},4]]){calls=[];await assert.rejects(run(options));assert.equal(calls.length,count);assert.equal(calls.filter(x=>x[1]==='PUT').length,count===4?1:0);}
 calls=[];await run({});assert.equal(calls.length,4);assert.equal(calls.filter(x=>x[1]==='PUT').length,1);calls=[];await assert.rejects(preflightAndUpload({fetcher:make(),account:'wrong',token:fixture,bundle,confirmation:'DEPLOY_COMMUNITY_DIRECT_STAGE_ONCE'}));assert.equal(calls.length,0);
 calls=[];await assert.rejects(preflightAndUpload({fetcher:make(),account:ACCOUNT,token:fixture,bundle:{...bundle,worker:Buffer.from('wrong')},confirmation:'DEPLOY_COMMUNITY_DIRECT_STAGE_ONCE'}));assert.equal(calls.length,0);
 console.log('PASS: offline upload transport, scope, artifact hashes, exact preflights, strict multipart, zero unauthorized calls and no retry.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [mode,dir]=process.argv.slice(2);
 if(mode==='selftest')await selftest(dir);
 else if(mode==='upload'&&process.env.GITHUB_REPOSITORY==='paresh101p-jpg/ToolsMaya'&&process.env.GITHUB_REF==='refs/heads/master'&&process.env.GITHUB_EVENT_NAME==='workflow_dispatch'&&process.env.GITHUB_RUN_ATTEMPT==='1'&&process.env.GITHUB_ACTOR==='paresh101p-jpg'&&process.env.GITHUB_TRIGGERING_ACTOR==='paresh101p-jpg')await preflightAndUpload({fetcher:fetch,account:process.env.STAGE_ACCOUNT_ID,token:process.env.STAGE_EDITOR_TOKEN,bundle:loadExact(dir),confirmation:process.env.STAGE_CONFIRMATION});
 else if(mode==='verify'&&process.env.GITHUB_REPOSITORY==='paresh101p-jpg/ToolsMaya'&&process.env.GITHUB_REF==='refs/heads/master'&&process.env.GITHUB_EVENT_NAME==='workflow_dispatch'&&process.env.GITHUB_RUN_ATTEMPT==='1'&&process.env.GITHUB_ACTOR==='paresh101p-jpg'&&process.env.GITHUB_TRIGGERING_ACTOR==='paresh101p-jpg')await verifySnapshot({fetcher:fetch,secret:process.env.STAGE_SNAPSHOT_SECRET});
 else throw Error('Refuse invocation outside exact approved staging workflow');
}
