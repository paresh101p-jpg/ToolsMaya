import test from 'node:test';
import assert from 'node:assert/strict';
import { CRONS,slotAt,plan,executeSlot,assertProbe,AmbiguousPublish,TemporaryStatus,publicMediaUrl } from './social-slot-engine.mjs';
import { createMetaClient } from './social-meta-client.mjs';
const baseGeneration='2027-maya-style';
const clone=x=>JSON.parse(JSON.stringify(x));
const img=(n=1,slug='age-calculator')=>{const h=(prefix)=>prefix+String(n).padStart(11,'0')+'0'.repeat(52);const url=(key,hash)=>'https://toolsmaya-social-media.pages.dev/media/maya/'+slug+'/'+key+'-'+hash.slice(0,12)+'.jpg';return {type:'image',url:url('original_3x4',h('c')),feedUrl:url('feed_4x5',h('a')),storyUrl:url('story_9x16',h('b')),
  file:'tool-'+n+'.jpg',slug,generation:baseGeneration,approved:true,sha256:h('c'),feedSha256:h('a'),storySha256:h('b'),original:{width:1080,height:1440,bytes:200000},
  feed:{width:1152,height:1440,bytes:210000,format:'jpeg'},story:{width:1080,height:1920,bytes:300000,format:'jpeg'}};};
const reel=(n=1,slug='age-calculator')=>({type:'reel',url:'https://files.catbox.moe/video'+n+'.mp4',file:'reel'+n+'.mp4',slug});
const catalog=new Map(['age-calculator','net-worth-calculator'].map(slug=>[slug,{name:slug,description:'Verified tool description',features:['Example feature']}]));
const fixture=(q=[],images=[img()],posted=[])=>({queue:{queue:q,posted},approvedImages:images,ledger:{version:2,slots:{}},catalog,generation:baseGeneration,slotKey:'2027-01-02:morning'});
test('IST slots use staggered morning & evening windows',()=>{
  assert.equal(CRONS['47 2 * * *'],'morning');
  assert.deepEqual(slotAt('2027-01-02T02:47:00Z','morning'),{key:'2027-01-02:morning',slot:'morning',eligible:true});
  assert.equal(slotAt('2027-01-02T15:17:00Z','morning').eligible,false);
  assert.equal(slotAt('2027-01-02T21:42:00Z','evening').eligible,false);
  assert.equal(slotAt('2027-01-02T12:47:00Z','evening').eligible,true);
});
test('morning chooses approved image rather than reel',()=>assert.equal(plan(fixture([reel()])).record.item.type,'image'));
test('evening chooses actual reel in existing queue even when image available',()=>{
 const f=fixture([reel()]);f.slotKey='2027-01-02:evening';assert.equal(plan(f).record.item.type,'reel');
});
test('same tool may have distinct approved image and prior reel',()=>{
 const f=fixture([],[img()],[reel()]);assert.equal(plan(f).record.item.type,'image');
});
test('new generation image can follow existing legacy same-tool image',()=>{
 const f=fixture([],[img()],[{url:'https://files.catbox.moe/old.jpg',slug:'age-calculator',type:'image'}]);assert.equal(plan(f).status,'planned');
});
test('true exhaustion permits evening image, previously posted URLs excluded',()=>{
 const f=fixture([reel()],[img()],[reel()]); f.slotKey='2027-01-02:evening';const p=plan(f);assert.equal(p.record.item.type,'image');assert.equal(p.reason,'reels exhausted');
});
test('unused reel with invalid slug blocks fallback',()=>{
 const f=fixture([reel(1,'unknown')]);f.slotKey='2027-01-02:evening';assert.equal(plan(f).status,'blocked');
});
test('unused malformed reel URL blocks fallback rather than drop',()=>{
 const f=fixture([{...reel(),url:'https://untrusted.invalid/video.mp4'}]);f.slotKey='2027-01-02:evening';assert.equal(plan(f).status,'blocked');
});
test('pending reel not considered exhausted',()=>{
 const f=fixture([reel()]);f.slotKey='2027-01-02:evening';f.ledger.slots['2027-01-01:evening']={status:'reserved',item:reel()};assert.equal(plan(f).status,'blocked');
});
test('only evidence-backed owner approved permanent quarantine counts as classified exhaustion',()=>{
 const x=reel(1,'unknown'),f=fixture([x]);f.slotKey='2027-01-02:evening';
 f.ledger.quarantine={[x.url]:{approvedByOwner:true,file:x.file,reason:'transient-catbox',evidence:'HTTP 503 received',reviewedAt:'2027-01-01T00:00:00Z'}};
 assert.equal(plan(f).status,'blocked');
 f.ledger.quarantine[x.url].reason='invalid-media-confirmed';f.ledger.quarantine[x.url].approvedByOwner=false;
 assert.equal(plan(f).status,'blocked');
 f.ledger.quarantine[x.url].approvedByOwner=true;f.ledger.quarantine[x.url].evidence='Confirmed video too short in original file';
 assert.equal(plan(f).record.item.type,'image');
});
test('draft image or invalid dimensions cannot schedule',()=>{
 const f=fixture([], [{...img(),approved:false}]);assert.equal(plan(f).status,'empty');
 f.approvedImages=[{...img(),feed:{width:1080,height:1440,bytes:10000,format:'jpeg'}}];assert.equal(plan(f).status,'blocked');
});
test('exact URL/file/hash used or prior same generation slug never reused',()=>{
 const f=fixture([],[img(1),img(2),img(3,'net-worth-calculator')]);f.ledger.slots['2027-01-01:morning']={status:'complete',item:img(1)};
 assert.equal(plan(f).record.item.slug,'net-worth-calculator');
});
test('legacy partial checkpoint requires review (not silently dropped)',()=>{
 assert.equal(plan(fixture([{...reel(),metaCheckpoint:{fbId:'1'}}])).status,'blocked');
});
test('publicMediaUrl blocks credential URLs and redirects via alternative hosts',()=>{
 assert.equal(publicMediaUrl('https://files.catbox.moe/video1.mp4'),'https://files.catbox.moe/video1.mp4');
 for(const v of ['https://evil.invalid/file.mp4','https://files.catbox.moe@evil.invalid/file.mp4','http://files.catbox.moe/a.jpg','https://files.catbox.moe/a.jpg?redirect=1'])assert.equal(publicMediaUrl(v),null);
});
test('supported FB + IG Reel/Story format, duration and minimum resolution preflight',()=>{
 const m={duration:15,fps:30,width:1080,height:1920,codec:'h264',bytes:10000000};assert.doesNotThrow(()=>assertProbe(m,'reel'));
 for(const patch of [{duration:61},{height:720},{fps:20},{width:undefined},{bytes:undefined}])assert.throws(()=>assertProbe({...m,...patch},'reel'));
});
function fakeApi(fault=null) {
 const calls=[];let state={};
 const api={async prepare(d){calls.push('prepare:'+d);return{id:d}},
 async waitReady(d){calls.push('ready:'+d);if(fault==='ready:'+d)throw new TemporaryStatus('processing')},
 async publish(d){calls.push('publish:'+d);state[d]={id:d};if(fault==='publish:'+d)throw Error('connection lost');return state[d]},
 async reconcile(d){calls.push('reconcile:'+d);return fault==='reconcile-null'?null:state[d]||null}};
 return {api,calls,state};
}
async function execFixture(f,api,save,preflight=async()=>{}) {
 return executeSlot({...f,api,store:{save},preflight});
}
test('all 4 independent destinations post once, then rerun no new requests; queue unchanged',async()=>{
 const f=fixture([reel()]);const {api,calls}=fakeApi();const q=clone(f.queue);const durable=[];
 let r=await execFixture(f,api,async x=>durable.push(x));assert.equal(r.status,'complete');assert.equal(calls.filter(x=>x.startsWith('publish:')).length,4);
 r=await execFixture(f,api,async()=>{});assert.equal(r.status,'already-complete');assert.equal(calls.filter(x=>x.startsWith('publish:')).length,4);assert.deepEqual(f.queue,q);
 assert.equal(Object.keys(durable[0].slots).length,1);
});
test('reservation is durable before any network mutation',async()=>{
 const f=fixture();const {api,calls}=fakeApi();await assert.rejects(execFixture(f,api,async()=>{throw Error('persist failed')}),/persist failed/);assert.equal(calls.length,0);
});
test('preflight failure does not publish/select a different candidate',async()=>{
 const f=fixture([reel()]);f.slotKey='2027-01-02:evening';const {api,calls}=fakeApi();await assert.rejects(execFixture(f,api,async()=>{},async()=>{throw Error('Catbox temporarily unavailable')}),/Catbox/);
 assert.equal(calls.length,0);assert.equal(plan(f).record.item.type,'reel');
});
test('processing timeout does not permit publish; retry same slot reuses prepared container',async()=>{
 const f=fixture();const a=fakeApi('ready:igFeed');await assert.rejects(execFixture(f,a.api,async()=>{}),TemporaryStatus);assert.deepEqual(a.calls,['prepare:igFeed','ready:igFeed']);
 const b=fakeApi();await execFixture(f,b.api,async()=>{});assert.equal(b.calls.includes('prepare:igFeed'),false);assert.equal(b.calls.includes('publish:igFeed'),true);
});
test('lost response after public publish gets authoritative readback; no duplicate publish',async()=>{
 const f=fixture();const a=fakeApi('publish:fbFeed');await assert.rejects(execFixture(f,a.api,async()=>{}),/connection lost/);
 await execFixture(f,a.api,async()=>{});assert.equal(a.calls.filter(x=>x==='publish:fbFeed').length,1);assert.equal(a.calls.filter(x=>x==='publish:igFeed').length,1);
 assert.equal(a.calls.filter(x=>x==='reconcile:fbFeed').length,1);
});
test('ambiguous actual publish with no readback refusal stops instead of posting twice',async()=>{
 const f=fixture();const a=fakeApi('publish:fbFeed');await assert.rejects(execFixture(f,a.api,async()=>{}),/connection lost/);
 const b=fakeApi('reconcile-null');await assert.rejects(execFixture(f,b.api,async()=>{}),AmbiguousPublish);assert.equal(b.calls.filter(x=>x.startsWith('publish:')).length,0);
});
test('post crash after durable inflight never blindly retries',async()=>{
 const f=fixture();const a=fakeApi();f.ledger.slots[f.slotKey]=plan(f).record;
 f.ledger.slots[f.slotKey].operations={'igFeed:prepare':{status:'done',value:{id:'123'}},'igFeed:publish':{status:'inflight'}};
 await assert.rejects(execFixture(f,a.api,async()=>{}),AmbiguousPublish);assert.equal(a.calls.filter(x=>x.startsWith('publish:')).length,0);
});
function mockTransport(fault,options={}) {
 const calls=[];let i=100;const published=new Map();
 const fetchImpl=async(raw,opts)=>{
  const u=new URL(raw);const path=u.pathname;const body=opts.body?JSON.parse(opts.body):null;calls.push({host:u.hostname,path,query:u.search,method:opts.method,body,headers:opts.headers});
  let json;
  if(opts.method==='GET'&&path.endsWith('/me'))json={id:options.user?(opts.headers.Authorization==='Bearer mock-page-credential'?(options.wrongDerivative?'99':'11'):'77'):'11'};
  else if(opts.method==='GET'&&path.endsWith('/me/permissions'))json={data:['instagram_basic','instagram_content_publish','pages_manage_posts','pages_read_engagement','pages_show_list'].map(permission=>({permission,status:options.scopesMissing&&permission==='pages_manage_posts'?'declined':'granted'}))};
  else if(opts.method==='GET'&&path.endsWith('/me/accounts'))json={data:[{id:'11',tasks:['PROFILE_PLUS_FULL_CONTROL']}]};
  else if(opts.method==='GET'&&path.endsWith('/11')&&u.search.includes('access_token'))json={id:'11',access_token:'mock-page-credential'};
  else if(opts.method==='GET'&&path.endsWith('/11')&&u.search.includes('instagram_business'))json={id:'11',instagram_business_account:{id:'22'}};
  else if(opts.method==='GET'&&path.endsWith('/11')&&u.search.includes('can_post'))json={id:'11',can_post:true};
  else if(opts.method==='GET'&&path.endsWith('/22')&&u.search.includes('fields=id'))json={id:'22'};
  else if(opts.method==='GET'&&path.endsWith('content_publishing_limit'))json={data:[{quota_usage:0,config:{quota_total:100}}]};
  else if(opts.method==='GET'&&u.search.includes('status_code'))json={status_code:fault==='processing'?'IN_PROGRESS':'FINISHED'};
  else if(opts.method==='GET'&&u.search.includes('status'))json={status:{uploading_phase:{status:'complete'},publishing_phase:{publish_status:published.has(path.split('/').at(-1))?'published':'not_published'}}};
  else if(opts.method==='GET'&&path.endsWith('/stories'))json={data:[...published].map(([id,post_id])=>({media_id:id,post_id,status:'PUBLISHED'}))};
  else if(u.hostname==='rupload.facebook.com')json={success:true};
  else if(path.endsWith('/media'))json={id:String(++i)};
  else if(path.endsWith('/media_publish'))json={id:String(++i)};
  else if(body?.upload_phase==='start'){const id=String(++i);json={video_id:id,upload_url:'https://rupload.facebook.com/video-upload/v27.0/'+id};}
  else if(body?.upload_phase==='finish'||path.endsWith('/photo_stories')){const post_id='11_'+String(++i);published.set(String(body.video_id||body.photo_id),post_id);json={success:true,post_id};}
  else if(path.endsWith('/photos'))json={id:String(++i),...(body.published?{post_id:String(++i)}:{})};
  else throw Error('unexpected mocked request '+path);
  return {ok:true,status:200,json:async()=>json};
 };
 return {fetchImpl,calls};
}
test('official IG image/story and FB photo/story endpoints: separate unpublished Story asset',async()=>{
 const m=mockTransport();const api=createMetaClient({fetchImpl:m.fetchImpl,token:'mock',pageId:'11',igId:'22',businessConfirmed:true,scopeEvidenceConfirmed:true,sleep:async()=>{}});
 await api.preflightAccount();const f=fixture();await execFixture(f,api,async()=>{});
 const ig=m.calls.filter(x=>x.path.endsWith('/media'));
 assert.equal(ig.length,2);assert.equal(ig[0].body.image_url,img().feedUrl);assert.equal(ig[1].body.image_url,img().storyUrl);assert.equal(ig[1].body.media_type,'STORIES');
 assert.equal(ig[1].body.caption,undefined);assert.equal(ig[1].body.is_ai_generated,true);
 const fb=m.calls.filter(x=>x.path.endsWith('/photos'));assert.equal(fb[0].body.published,true);
 assert.equal(fb[1].body.published,false);assert.equal(fb[1].body.url,img().storyUrl);
 assert.ok(m.calls.some(x=>x.path.endsWith('/photo_stories')));
});
test('dedicated FB Reel+video stories and IG media_type REELS/STORIES',async()=>{
 const m=mockTransport();const api=createMetaClient({fetchImpl:m.fetchImpl,token:'mock',pageId:'11',igId:'22',businessConfirmed:true,scopeEvidenceConfirmed:true,sleep:async()=>{}});
 await api.preflightAccount();const f=fixture([reel()]);f.slotKey='2027-01-02:evening';await execFixture(f,api,async()=>{});
 assert.equal(m.calls.filter(x=>x.path.endsWith('video_reels')&&x.body.upload_phase==='start').length,1);
 assert.equal(m.calls.filter(x=>x.path.endsWith('video_stories')&&x.body.upload_phase==='start').length,1);
 assert.ok(m.calls.some(x=>x.path.endsWith('video_reels')&&x.body.video_state==='PUBLISHED'));
 assert.equal(m.calls.filter(x=>x.host==='rupload.facebook.com').length,2);
 assert.equal(m.calls.filter(x=>x.path.endsWith('/media')&&x.body.media_type==='REELS').length,1);
 assert.equal(m.calls.filter(x=>x.path.endsWith('/media')&&x.body.media_type==='STORIES').length,1);
});
test('Instagram IN_PROGRESS timeout no publish, bounded polling',async()=>{
 const m=mockTransport('processing');const api=createMetaClient({fetchImpl:m.fetchImpl,token:'mock',pageId:'11',igId:'22',businessConfirmed:true,scopeEvidenceConfirmed:true,sleep:async()=>{}});
 await api.preflightAccount();const f=fixture();await assert.rejects(execFixture(f,api,async()=>{}),TemporaryStatus);
 assert.equal(m.calls.filter(x=>x.path.endsWith('/media_publish')).length,0);
 assert.equal(m.calls.filter(x=>x.query.includes('status_code')).length,6);
});
test('Business account eligibility gate prevents unauthorized story API',async()=>{
 const m=mockTransport();const api=createMetaClient({fetchImpl:m.fetchImpl,token:'mock',pageId:'11',igId:'22'});
 await assert.rejects(api.preflightAccount(),/Business/);assert.equal(m.calls.length,0);
});

test('exact Page credential used directly for both networks, no token extraction or new scopes',async()=>{
 const m=mockTransport();const api=createMetaClient({fetchImpl:m.fetchImpl,token:'mock',pageId:'11',igId:'22',businessConfirmed:true,scopeEvidenceConfirmed:true,sleep:async()=>{}});
 await api.preflightAccount();const f=fixture();await execFixture(f,api,async()=>{});
 assert.equal(m.calls.some(x=>x.query.includes('access_token')||x.path.includes('/me/accounts')||x.path.includes('/me/permissions')),false);
 for(const c of m.calls.filter(x=>x.method==='POST'))assert.equal(c.headers.Authorization,'Bearer mock');
});
test('verified User route reads only exact authorized derivative for Facebook; Instagram retains original credential',async()=>{
 const m=mockTransport(null,{user:true});const api=createMetaClient({fetchImpl:m.fetchImpl,token:'mock',pageId:'11',igId:'22',businessConfirmed:true,scopeEvidenceConfirmed:true,sleep:async()=>{}});
 await api.preflightAccount();await execFixture(fixture(),api,async()=>{});
 const extracts=m.calls.filter(x=>x.query.includes('access_token'));assert.equal(extracts.length,1);assert.ok(extracts[0].path.endsWith('/11'));
 assert.ok(m.calls.some(x=>x.path.endsWith('/me')&&x.headers.Authorization==='Bearer mock-page-credential'));
 for(const c of m.calls.filter(x=>x.method==='POST'&&x.path.includes('/22/')))assert.equal(c.headers.Authorization,'Bearer mock');
 for(const c of m.calls.filter(x=>x.method==='POST'&&x.path.includes('/11/')))assert.equal(c.headers.Authorization,'Bearer mock-page-credential');
});
test('unverified scope evidence blocks before network; bad User grants or derivative identity block without any post',async()=>{
 const a=mockTransport();const initial=createMetaClient({fetchImpl:a.fetchImpl,token:'mock',pageId:'11',igId:'22',businessConfirmed:true});
 await assert.rejects(initial.preflightAccount(),/permissions/);assert.equal(a.calls.length,0);
 for(const options of [{user:true,scopesMissing:true},{user:true,wrongDerivative:true}]){
  const m=mockTransport(null,options);const api=createMetaClient({fetchImpl:m.fetchImpl,token:'mock',pageId:'11',igId:'22',businessConfirmed:true,scopeEvidenceConfirmed:true});
  await assert.rejects(api.preflightAccount());assert.equal(m.calls.some(c=>c.method==='POST'),false);
 }
});

test('canary saves receipt before per-destination verification and stops on partial result without another post',async()=>{
 const f=fixture(),a=fakeApi(),saved=[];
 await assert.rejects(executeSlot({...f,api:a.api,store:{save:async l=>saved.push(l)},preflight:async()=>{},verifyReceipt:async dest=>{
  assert.equal(saved.at(-1).slots[f.slotKey].operations[dest+':publish'].status,'done');
  throw new TemporaryStatus('not visible yet');
 }}),TemporaryStatus);
 assert.equal(a.calls.filter(x=>x.startsWith('publish:')).length,1);
 assert.equal(f.ledger.slots[f.slotKey].operations['igFeed:publish'].status,'done');
});
test('canary exact public verification for all four image destinations, receipt mismatch fails without any POST',async()=>{
 const m=mockTransport(),f=fixture(),item=plan(f).record.item;
 let wrong=false;const seen=[];
 const fetchImpl=async(raw,opts)=>{
  const u=new URL(raw);
  if(u.pathname.endsWith('/123')&&u.search.includes('permalink')){seen.push('igFeed');return {ok:true,status:200,json:async()=>({id:'123',media_type:'IMAGE',caption:wrong?'wrong':item.caption,permalink:'https://www.instagram.com/p/mock/'})};}
  if(u.pathname.endsWith('/11_456')){seen.push('fbFeed');return {ok:true,status:200,json:async()=>({id:'11_456',is_published:true,message:item.caption,permalink_url:'https://www.facebook.com/mock'})};}
  if(u.pathname.endsWith('/22/stories')&&u.search.includes('media_type')){seen.push('igStory');return {ok:true,status:200,json:async()=>({data:[{id:'789',media_type:'IMAGE'}]})};}
  if(u.pathname.endsWith('/11/stories')&&u.search.includes('limit=100')){seen.push('fbStory');return {ok:true,status:200,json:async()=>({data:[{post_id:'11_999',media_id:'777',status:'PUBLISHED',media_type:'photo',creation_time:Math.floor(Date.now()/1000)}]})};}
  return m.fetchImpl(raw,opts);
 };
 const api=createMetaClient({fetchImpl,token:'mock',pageId:'11',igId:'22',businessConfirmed:true,scopeEvidenceConfirmed:true,sleep:async()=>{}});
 await api.preflightAccount();
 for(const [dest,handle,receipt] of [['igFeed',{}, {id:'123'}],['fbFeed',{}, {id:'11_456',postId:'11_456'}],['igStory',{}, {id:'789'}],['fbStory',{id:'777'}, {id:'11_999',acceptedAt:Date.now()}]])
  assert.equal((await api.verifyImageReceipt(dest,handle,receipt,item)).verified,true);
 assert.deepEqual(seen,['igFeed','fbFeed','igStory','fbStory']);
 wrong=true;await assert.rejects(api.verifyImageReceipt('igFeed',{}, {id:'123'},item),TemporaryStatus);
 await assert.rejects(api.verifyImageReceipt('fbFeed',{}, {id:'456'},item),/without Page post ID/);
 assert.equal(m.calls.some(x=>x.method==='POST'),false);
});

test('FB reel finish stores success immediately and video Story readback identifies unique exact uploaded media, not receipt ID',async()=>{
 const m=mockTransport(), f=fixture([reel()]);f.slotKey='2027-01-02:evening';
 const item=plan(f).record.item;
 let mode='valid';const some=Date.now();
 const fetchImpl=async(raw,o)=>{
  const u=new URL(raw);
  if(o.method==='GET'&&u.pathname.endsWith('/11/stories')&&u.search.includes('limit=100')){
   const row={post_id:'11_4321',media_id:'777',status:'PUBLISHED',media_type:'video',creation_time:Math.floor(some/1000)};
   return {ok:true,status:200,json:async()=>({data:mode==='valid'?[row]:mode==='ambiguous'?[row,{...row,post_id:'11_4322'}]:[{...row,media_id:'888'}]})};
  }
  if(o.method==='GET'&&u.pathname.endsWith('/11/video_reels'))return {ok:true,status:200,json:async()=>({data:[{id:'776'}]})};
  if(o.method==='GET'&&u.pathname.endsWith('/776'))return {ok:true,status:200,json:async()=>({status:{publishing_phase:{publish_status:'published'}}})};
  if(o.method==='GET'&&u.pathname.endsWith('/900')&&u.search.includes('permalink'))return {ok:true,status:200,json:async()=>({id:'900',media_type:'VIDEO',caption:item.caption,permalink:'https://www.instagram.com/reel/mock/'})};
  if(o.method==='GET'&&u.pathname.endsWith('/22/stories')&&u.search.includes('media_type'))return {ok:true,status:200,json:async()=>({data:[{id:'901',media_type:'VIDEO'}]})};
  return m.fetchImpl(raw,o);
 };
 const api=createMetaClient({fetchImpl,token:'mock',pageId:'11',igId:'22',businessConfirmed:true,scopeEvidenceConfirmed:true,sleep:async()=>{}});
 await api.preflightAccount();
 const receipt=await api.publish('fbStory',{id:'777',suffix:'video_stories'},item);
 assert.equal(receipt.confirmed,'response');assert.equal(receipt.videoId,'777');assert.ok(receipt.acceptedAt);
 const verified=await api.verifyReceipt('fbStory',{id:'777'},receipt,item);
 assert.equal(verified.publishedPostId,'11_4321');assert.equal(verified.id,receipt.id);assert.equal(verified.mediaId,'777');
 for(const bad of ['ambiguous','wrong']){mode=bad;await assert.rejects(api.verifyReceipt('fbStory',{id:'777'},receipt,item),TemporaryStatus);}
 for(const [d,h,r] of [['igFeed',{}, {id:'900'}],['fbFeed',{id:'776'},{id:'776',videoId:'776'}],['igStory',{}, {id:'901'}]])assert.equal((await api.verifyReceipt(d,h,r,item)).verified,true);
 assert.equal(m.calls.filter(x=>x.method==='POST').length,1);
});
