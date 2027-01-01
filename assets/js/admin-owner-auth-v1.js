'use strict';
// One same-origin Firebase Auth instance, one verified owner session.
// Google API access token is memory-only; never log/persist/share cross-origin.
(() => {
  const owner='paresh10p@gmail.com',project='toolsmaya-web-46cb8';
  const canonical=location.origin==='https://toolsmaya.com';
  const embedded=window.parent!==window;
  if(embedded){
    try{
      if(canonical&&window.parent.location.origin===location.origin&&window.parent.location.pathname==='/Paresh101p'&&window.parent.ToolsMayaOwnerSession){
        window.ToolsMayaOwnerSession=window.parent.ToolsMayaOwnerSession;return;
      }
    }catch{}
    // Direct or third-party frames never initialize a second auth session.
    location.replace('/Paresh101p');return;
  }
  if(!canonical||location.pathname!=='/Paresh101p')return;
  let auth=null,config=null,current=null,googleToken=null,googleTokenUid=null,initial=null,authEpoch=0,signInEpoch=0,signInFlight=null;
  const hasGoogleAccess=()=>!!current&&!!googleToken&&googleTokenUid===current.uid;
  const clearToken=()=>{googleToken=null;googleTokenUid=null;};
  const listeners=new Set();
  function emit(message=''){for(const cb of listeners){try{cb({authorized:!!current,analyticsAvailable:hasGoogleAccess(),message});}catch{}}}
  async function check(user){
    if(!user||user.email!==owner||user.emailVerified!==true)return false;
    const {claims}=await user.getIdTokenResult();
    return claims.email===owner&&claims.email_verified===true&&claims.aud===project&&claims.firebase?.sign_in_provider==='google.com';
  }
  async function accept(user){
    // An observer may finish after a newer popup result or sign-out. Ignore
    // events that no longer describe the actual Firebase session.
    if(auth?.currentUser?.uid!==user?.uid)return;
    const epoch=++authEpoch;
    try{
      const verified=await check(user);
      if(epoch!==authEpoch||auth?.currentUser?.uid!==user?.uid)return;
      if(!verified){current=null;clearToken();emit(user?'Access denied: verified owner Google account required.':'Sign in with Google.');if(user)await auth.signOut();return;}
      if(googleTokenUid&&googleTokenUid!==user.uid)clearToken();current=user;emit();
    }catch{if(epoch===authEpoch){current=null;clearToken();emit('Unable to verify owner session. Sign in again.');}}
  }
  function sdk(src){return new Promise((resolve,reject)=>{const tag=document.createElement('script');tag.src=src;tag.onload=resolve;tag.onerror=reject;document.head.appendChild(tag);});}
  function init(){
    if(initial)return initial;
    initial=(async()=>{
      try{
        if(typeof firebase==='undefined'){
          await sdk('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
          await sdk('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js');
        }
        const r=await fetch('/__/firebase/init.json',{cache:'no-store'});if(!r.ok)throw Error('config');
        config=await r.json();
        if(config.projectId!==project||config.authDomain!==project+'.firebaseapp.com')throw Error('config');
        if(!firebase.apps.length)firebase.initializeApp(config);auth=firebase.auth();
        auth.onAuthStateChanged(user=>accept(user),()=>{++authEpoch;current=null;clearToken();emit('Authentication unavailable.');});
        return true;
      }catch{emit('Authentication unavailable. Reload this page to retry.');return false;}
    })();return initial;
  }
  // Firebase v10.14.1 compat returns result.credential. The modular
  // credentialFromResult helper expects private _tokenResponse on a modular
  // result, which the compat wrapper deliberately does not include.
  function googleAccessFromResult(result){
    const token=credential=>typeof credential?.accessToken==='string'&&credential.accessToken.trim()?credential.accessToken:null;
    const direct=token(result?.credential);
    if(direct)return direct;
    try{
      const provider=firebase.auth.GoogleAuthProvider;
      return typeof provider.credentialFromResult==='function'?token(provider.credentialFromResult(result)):null;
    }catch{return null;}
  }
  function signIn(){
    // Portal login and embedded reconnect share one popup, never auto-retry.
    if(signInFlight)return signInFlight;
    const attempt=++signInEpoch;
    signInFlight=(async()=>{
      if(!await init()||!auth||attempt!==signInEpoch)throw Error('Authentication unavailable.');
      const provider=new firebase.auth.GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/analytics.readonly');
      provider.addScope('https://www.googleapis.com/auth/webmasters.readonly');
      provider.setCustomParameters({prompt:'select_account',login_hint:owner});
      const result=await auth.signInWithPopup(provider);
      if(!await check(result?.user)){
        ++authEpoch;current=null;clearToken();await auth.signOut();emit('Verified owner Google account required.');
        throw Error('Verified owner Google account required.');
      }
      if(attempt!==signInEpoch||auth.currentUser?.uid!==result.user.uid){
        if(attempt!==signInEpoch&&auth.currentUser?.uid===result.user.uid)await auth.signOut();
        throw Error('Owner session changed.');
      }
      // Associate the token and verified user in one operation. A queued older
      // auth observer cannot replace them; same-UID refresh keeps the token.
      const token=googleAccessFromResult(result);
      ++authEpoch;current=result.user;googleToken=token;googleTokenUid=token?result.user.uid:null;
      emit(token?'':'Owner signed in; reconnect Analytics only if needed.');
    })().finally(()=>{signInFlight=null;});
    return signInFlight;
  }
  async function signOut(){
    ++signInEpoch;++authEpoch;current=null;clearToken();emit('Signed out.');
    if(auth)await auth.signOut();
  }
  async function getIdToken(){
    const u=current;if(!u||!await check(u)||current?.uid!==u.uid)throw Error('Owner verification required.');
    return u.getIdToken();
  }
  async function getGoogleAccessToken(){
    const u=current;if(!u||!hasGoogleAccess()||!await check(u)||current?.uid!==u.uid||!hasGoogleAccess())throw Error('Analytics consent required. Reconnect Google.');
    return googleToken;
  }
  window.ToolsMayaOwnerSession=Object.freeze({init,signIn,signOut,getIdToken,getGoogleAccessToken,
    getConfig:()=>config&&({projectId:config.projectId,apiKey:config.apiKey}),
    clearGoogleAccess:()=>{clearToken();emit('Analytics access expired. Reconnect Google.');},
    subscribe(cb){listeners.add(cb);cb({authorized:!!current,analyticsAvailable:hasGoogleAccess(),message:''});return ()=>listeners.delete(cb);}
  });
})();
