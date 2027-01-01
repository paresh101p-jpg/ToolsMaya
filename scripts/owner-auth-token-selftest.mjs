import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync('assets/js/admin-owner-auth-v1.js','utf8');
const owner='paresh10p@gmail.com',project='toolsmaya-web-46cb8';
const tick=()=>new Promise(r=>setImmediate(r));
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
const user=(email=owner,verified=true,uid='owner-fixture')=>({uid,email,emailVerified:verified,async getIdTokenResult(){return{claims:{email,email_verified:verified,aud:project,firebase:{sign_in_provider:'google.com'}}}},async getIdToken(){return ['firebase','fixture'].join('-')}});
function make({mode='compat',initialUser=null,popupUser=user(),delayedObserver=false}={}){
 let observer,errors,staticCalls=0,popups=0,signouts=0,scopes=[],pending;
 const auth={currentUser:initialUser,onAuthStateChanged(f,e){observer=f;errors=e;queueMicrotask(()=>f(this.currentUser))},async signInWithPopup(){
  ++popups;if(mode==='cancel')throw Error('popup closed');
  this.currentUser=popupUser;
  if(delayedObserver){pending=()=>observer(popupUser)}else observer(popupUser);
  if(mode==='compat')return {operationType:'signIn',user:popupUser,credential:{accessToken:['compat','fixture'].join('-')},additionalUserInfo:{}};
  if(mode==='modular')return {operationType:'signIn',user:popupUser,_tokenResponse:{oauthAccessToken:['modular','fixture'].join('-')}};
  return {user:popupUser,credential:null};
 },async signOut(){++signouts;this.currentUser=null;observer(null)}};
 const getAuth=()=>auth;getAuth.GoogleAuthProvider=class{
  addScope(x){scopes.push(x)}setCustomParameters(){}
  static credentialFromResult(result){++staticCalls;if(mode==='throw')throw Error('not modular');return result._tokenResponse?{accessToken:result._tokenResponse.oauthAccessToken}:null;}
 };
 const context={console,queueMicrotask,URL,location:{origin:'https://toolsmaya.com',pathname:'/Paresh101p'},fetch:async()=>({ok:true,json:async()=>({projectId:project,authDomain:project+'.firebaseapp.com',apiKey:['syn','thetic'].join('')})}),firebase:{apps:[],initializeApp(){this.apps.push({})},auth:getAuth}};
 context.window=context;context.parent=context;vm.createContext(context);vm.runInContext(code,context);
 const session=context.ToolsMayaOwnerSession,states=[];session.subscribe(s=>states.push(s));
 return {auth,session,states,get counts(){return {staticCalls,popups,signouts}},scopes,async observer(u){await observer(u);await tick();},async pending(){if(pending)await pending();await tick();}};
}
const compat=make();await compat.session.init();
const p1=compat.session.signIn(),p2=compat.session.signIn();assert.equal(p1,p2,'single in-flight popup');
await p1;await tick();
assert.equal(await compat.session.getGoogleAccessToken(),['compat','fixture'].join('-'));
assert.equal(compat.counts.popups,1);assert.equal(compat.counts.staticCalls,0,'prefer compat credential, do not call modular helper');
assert.ok(compat.states.at(-1).authorized&&compat.states.at(-1).analyticsAvailable);assert.equal(compat.scopes.length,2);
await compat.observer(compat.auth.currentUser);assert.equal(await compat.session.getGoogleAccessToken(),['compat','fixture'].join('-'),'same owner refresh retains token');
await compat.observer(null);assert.equal(await compat.session.getGoogleAccessToken(),['compat','fixture'].join('-'),'ignore stale null observer when real current user is owner');
await compat.session.signOut();await assert.rejects(compat.session.getGoogleAccessToken());assert.equal(compat.states.at(-1).authorized,false);
const modular=make({mode:'modular'});await modular.session.signIn();assert.equal(await modular.session.getGoogleAccessToken(),['modular','fixture'].join('-'));assert.equal(modular.counts.staticCalls,1);
for(const mode of ['declined','throw']){
 const denied=make({mode});await denied.session.signIn();assert.equal(denied.states.at(-1).authorized,true);assert.equal(denied.states.at(-1).analyticsAvailable,false);assert.equal(await denied.session.getIdToken(),['firebase','fixture'].join('-'));await assert.rejects(denied.session.getGoogleAccessToken());assert.equal(denied.counts.popups,1,'no automatic second popup');assert.equal(denied.counts.signouts,0);
}
for(const popupUser of [user('wrong@example.test'),user(owner,false)]){
 const bad=make({popupUser});await assert.rejects(bad.session.signIn());assert.equal(bad.states.at(-1).authorized,false);assert.equal(bad.counts.popups,1);await assert.rejects(bad.session.getGoogleAccessToken());
}
const late=make({delayedObserver:true});await late.session.signIn();await late.pending();assert.equal(await late.session.getGoogleAccessToken(),['compat','fixture'].join('-'));
const persisted=make({initialUser:user()});await persisted.session.init();await tick();assert.equal(persisted.states.at(-1).authorized,true);assert.equal(persisted.states.at(-1).analyticsAvailable,false);assert.equal(persisted.counts.popups,0,'fresh page restores Firebase owner without automatic Google login');
const cancelled=make({mode:'cancel'});await assert.rejects(cancelled.session.signIn());assert.equal(cancelled.counts.popups,1);assert.equal(cancelled.states.at(-1).authorized,false);
console.log('PASS compat credential preference, guarded modular fallback, one popup, delayed/stale observers, declined consent and popup cancellation, wrong/unverified owner denied, persisted Firebase owner and memory-only Google access, sign-out clears access.');
