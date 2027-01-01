import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('assets/js/admin-suggestion-approve-v1.js','utf8');
const owner='paresh10p@gmail.com', project='toolsmaya-web-46cb8', id='sug_123_good';
const base='projects/'+project+'/databases/(default)/documents/suggestions/'+id;
const flush=()=>new Promise(r=>setImmediate(r));
async function setup({email=owner,verified=true,claimsVerified=verified,aud=project,provider='google.com',
  signedIn=true,origin='https://toolsmaya.com',search='?id='+id,status='pending',patchStatus=200}={}){
  const nodes=Object.fromEntries(['status','detail','signin','signout','review','approve'].map(k=>[k,{disabled:true,textContent:''}]));
  const requests=[];let onChange;
  const user={uid:'demo',email,emailVerified:verified,getIdTokenResult:async()=>({token:'demo-token',claims:{email,email_verified:claimsVerified,aud,firebase:{sign_in_provider:provider}}})};
  const auth={currentUser:signedIn?user:null,onAuthStateChanged(fn){onChange=fn;return fn(this.currentUser)},async signInWithPopup(){this.currentUser=user;await onChange(user)},async signOut(){this.currentUser=null;await onChange(null)}};
  const getAuth=()=>auth;getAuth.GoogleAuthProvider=class {setCustomParameters(){}};
  const context={URL,URLSearchParams,location:{origin,search},document:{getElementById:k=>nodes[k]},firebase:{apps:[],initializeApp(){},auth:getAuth},
    fetch:async(url,opts)=>{requests.push({url:String(url),opts});if(url==='/__/firebase/init.json')return {ok:true,json:async()=>({projectId:project,authDomain:project+'.firebaseapp.com',apiKey:'demo'})};
      if(opts.method==='PATCH')return {ok:patchStatus===200,status:patchStatus,json:async()=>({})};
      return {ok:true,json:async()=>({name:base,updateTime:'2027-01-01T00:00:00Z',fields:{toolName:{stringValue:'<script>never html</script>'},type:{stringValue:'new'},status:{stringValue:status}}})};
    }};
  vm.runInNewContext(source,context);await flush();await flush();
  return {nodes,requests,auth,fire:async key=>{await nodes[key].onclick?.();await flush();}};
}
for(const opts of [{email:'wrong@example.com'},{verified:false},{claimsVerified:false},{aud:'other'},{provider:'password'}]){
  const t=await setup(opts);assert.equal(t.nodes.review.disabled,true);assert.equal(t.nodes.approve.disabled,true);await t.fire('review');await t.fire('approve');assert.equal(t.requests.length,1);
}
for(const opts of [{origin:'https://toolsmaya-live.pages.dev'},{search:'?id=foo%2Fbar'},{search:'?id=x&id=y'},{search:''}]){
  const t=await setup(opts);assert.equal(t.requests.length,0);assert.match(t.nodes.status.textContent,/Invalid/);
}
const t=await setup({signedIn:false});assert.equal(t.requests.length,1);await t.fire('signin');assert.equal(t.requests.length,1);assert.equal(t.nodes.review.disabled,false);assert.equal(t.nodes.approve.disabled,true);await t.fire('approve');assert.equal(t.requests.length,1);await t.fire('review');assert.equal(t.requests.length,2);assert.equal(t.nodes.approve.disabled,false);assert.equal(t.nodes.detail.textContent.includes('<script>never html</script>'),true);
const load=t.requests[1];assert.equal(load.opts.headers.Authorization,'Bearer demo-token');assert.deepEqual(new URL(load.url).searchParams.getAll('mask.fieldPaths'),['toolName','type','status']);
await t.fire('approve');assert.equal(t.requests.length,3);
const patch=t.requests[2];assert.equal(patch.opts.method,'PATCH');assert.equal(patch.opts.headers.Authorization,'Bearer demo-token');assert.equal(new URL(patch.url).searchParams.get('currentDocument.updateTime'),'2027-01-01T00:00:00Z');assert.equal(new URL(patch.url).searchParams.get('updateMask.fieldPaths'),'status');assert.deepEqual(JSON.parse(patch.opts.body),{fields:{status:{stringValue:'live'}}});assert.equal(t.nodes.approve.disabled,true);await t.fire('approve');assert.equal(t.requests.length,3);
const race=await setup({patchStatus:412});await race.fire('review');await race.fire('approve');assert.equal(race.requests.length,3);assert.match(race.nodes.status.textContent,/changed/);await race.fire('approve');assert.equal(race.requests.length,3);
const live=await setup({status:'live'});await live.fire('review');assert.equal(live.nodes.approve.disabled,true);await live.fire('approve');assert.equal(live.requests.length,2);
const logout=await setup();await logout.fire('review');await logout.fire('signout');await logout.fire('approve');assert.equal(logout.requests.length,2);
const app=fs.readFileSync('app.js','utf8');assert.doesNotMatch(app,/handleQuickApprove/);const redirect=app.match(/\(function redirectLegacySuggestionApproval\(\) \{[\s\S]+?\}\)\(\);/)[0];
const visited=[];vm.runInNewContext(redirect,{URLSearchParams,location:{search:'?approve_sug=sug_123_good',replace:u=>visited.push(u)}});assert.deepEqual(visited,['/admin-suggestion-approve?id=sug_123_good']);assert.doesNotMatch(redirect,/fetch|PATCH/);
console.log('PASS:  owner verified, non-owner/unverified/other project/provider denied, noncanonical/invalid link denied, explicit review + version-conditional confirmation, no blind retry/double commit, safe legacy redirect, sign-out clears approval');
