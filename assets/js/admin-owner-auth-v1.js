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
  let auth=null,config=null,current=null,googleToken=null,initial=null,authEpoch=0;
  const listeners=new Set();
  function emit(message=''){for(const cb of listeners){try{cb({authorized:!!current,analyticsAvailable:!!googleToken,message});}catch{}}}
  async function check(user){
    if(!user||user.email!==owner||user.emailVerified!==true)return false;
    const {claims}=await user.getIdTokenResult();
    return claims.email===owner&&claims.email_verified===true&&claims.aud===project&&claims.firebase?.sign_in_provider==='google.com';
  }
  async function accept(user){
    const epoch=++authEpoch;
    try{
      const verified=await check(user);
      if(epoch!==authEpoch)return;
      if(!verified){current=null;googleToken=null;emit(user?'Access denied: verified owner Google account required.':'Sign in with Google.');if(user)await auth.signOut();return;}
      if(current&&current.uid!==user.uid)googleToken=null;current=user;emit();
    }catch{if(epoch===authEpoch){current=null;googleToken=null;emit('Unable to verify owner session. Sign in again.');}}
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
        auth.onAuthStateChanged(user=>accept(user),()=>{current=null;googleToken=null;emit('Authentication unavailable.');});
        return true;
      }catch{emit('Authentication unavailable. Reload this page to retry.');return false;}
    })();return initial;
  }
  async function signIn(){
    if(!await init()||!auth)throw Error('Authentication unavailable.');
    const provider=new firebase.auth.GoogleAuthProvider();
    provider.addScope('https://www.googleapis.com/auth/analytics.readonly');
    provider.addScope('https://www.googleapis.com/auth/webmasters.readonly');
    provider.setCustomParameters({prompt:'select_account',login_hint:owner});
    const result=await auth.signInWithPopup(provider);
    if(!await check(result.user)){await auth.signOut();throw Error('Verified owner Google account required.');}
    // Access token comes from the same authenticated Google sign-in result.
    const credential=firebase.auth.GoogleAuthProvider.credentialFromResult?firebase.auth.GoogleAuthProvider.credentialFromResult(result):result.credential;
    await accept(result.user);
    if(!current||current.uid!==result.user.uid)throw Error('Owner session changed.');
    googleToken=credential?.accessToken||null;emit(googleToken?'':'Owner signed in; reconnect Analytics if access was not granted.');
  }
  async function signOut(){
    ++authEpoch;current=null;googleToken=null;emit('Signed out.');
    if(auth)await auth.signOut();
  }
  async function getIdToken(){
    const u=current;if(!u||!await check(u)||current?.uid!==u.uid)throw Error('Owner verification required.');
    return u.getIdToken();
  }
  async function getGoogleAccessToken(){
    const u=current;if(!u||!googleToken||!await check(u)||current?.uid!==u.uid)throw Error('Analytics consent required. Reconnect Google.');
    return googleToken;
  }
  window.ToolsMayaOwnerSession=Object.freeze({init,signIn,signOut,getIdToken,getGoogleAccessToken,
    getConfig:()=>config&&({projectId:config.projectId,apiKey:config.apiKey}),
    clearGoogleAccess:()=>{googleToken=null;emit('Analytics access expired. Reconnect Google.');},
    subscribe(cb){listeners.add(cb);cb({authorized:!!current,analyticsAvailable:!!googleToken,message:''});return ()=>listeners.delete(cb);}
  });
})();
