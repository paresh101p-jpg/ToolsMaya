'use strict';
(() => {
  const session=window.ToolsMayaOwnerSession,gate=document.getElementById('gate'),portal=document.getElementById('portal'),status=document.getElementById('status'),login=document.getElementById('login'),host=document.getElementById('panels');
  if(!session)return status.textContent='Secure owner portal is available only on the canonical URL.';
  const communityInboxEnabled=false; // Activate only with verified gateway and snapshot integration.
  const panelNames=communityInboxEnabled?['festival','analytics','suggestions']:['festival','analytics'];
  const inboxButton=document.querySelector('[data-panel=suggestions]');if(inboxButton)inboxButton.hidden=!communityInboxEnabled;
  const requested=new URLSearchParams(location.search).get('panel');
  let initialPanel=panelNames.includes(requested)?requested:null,authorized=false;
  if(location.search||location.hash)history.replaceState(null,'','/Paresh101p');
  const frames=new Map();
  function openPanel(name){
    if(!authorized||!panelNames.includes(name))return;
    document.getElementById('empty').hidden=true;
    for(const b of document.querySelectorAll('[data-panel]'))b.setAttribute('aria-selected',String(b.dataset.panel===name));
    if(!frames.has(name)){
      const f=document.createElement('iframe');f.title=name==='festival'?'Festival Studio':name==='analytics'?'Analytics':'Suggestions';f.referrerPolicy='no-referrer';
      f.src='/admin-panels/'+name;frames.set(name,f);host.appendChild(f);
    }
    for(const [key,f] of frames){f.hidden=key!==name;try{f.contentWindow?.postMessage({type:'toolsmaya-panel-visibility',active:key===name},location.origin);}catch{}}
  }
  session.subscribe(state=>{
    authorized=state.authorized;gate.hidden=authorized;portal.hidden=!authorized;
    status.textContent=state.message||'Sign in with the verified owner Google account.';
    document.getElementById('sessionStatus').textContent=state.analyticsAvailable?'Owner verified · Analytics connected':'Owner verified · Analytics consent may be needed';
    if(!authorized){for(const f of frames.values())f.remove();frames.clear();document.getElementById('empty').hidden=false;for(const b of document.querySelectorAll('[data-panel]'))b.setAttribute('aria-selected','false');}
    else if(initialPanel){openPanel(initialPanel);initialPanel=null;}
  });
  for(const b of document.querySelectorAll('[data-panel]'))b.onclick=()=>openPanel(b.dataset.panel);
  login.onclick=async()=>{login.disabled=true;try{await session.signIn();}catch{status.textContent='Sign-in unsuccessful. Choose the verified owner account or retry in a normal browser.';}finally{login.disabled=false;}};
  document.getElementById('logout').onclick=()=>session.signOut();
  session.init().then(ok=>{login.disabled=!ok;});
})();
