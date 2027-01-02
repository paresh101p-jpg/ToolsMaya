
'use strict';
(()=>{
 const session=window.ToolsMayaOwnerSession,root=document.getElementById('pending'),status=document.getElementById('status'),refresh=document.getElementById('refresh');
 if(!session){status.textContent='Open this panel from the private owner portal.';return;}
 let authorized=false,generation=0,controller=null;
 const clear=()=>{generation++;controller?.abort();root.replaceChildren();};
 async function call(path,data,signal){
  const token=await session.getIdToken();
  const res=await fetch('/api/community/owner/'+path,{method:data?'POST':'GET',headers:{Authorization:'Bearer '+token,...(data?{'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{}),signal,cache:'no-store',redirect:'error'});
  if(!res.ok)throw Error('Inbox temporarily unavailable');return await res.json();
 }
 function text(tag,value){const n=document.createElement(tag);n.textContent=String(value);return n;}
 async function load(){
  if(!authorized)return;clear();const g=generation;controller=new AbortController();refresh.disabled=true;status.textContent='Loading…';
  try{const result=await call('pending',null,controller.signal);if(g!==generation||!authorized)return;if(!Array.isArray(result.pending))throw Error('Invalid inbox');
   for(const item of result.pending){
    const card=document.createElement('article');card.append(text('h2',item.toolName),text('p',item.type+' · '+new Date(item.created).toLocaleString()),text('p',item.message),text('p',item.email?'Optional contact: '+item.email:'No contact supplied'));
    const actions=document.createElement('div');actions.className='actions';const slug=document.createElement('input');slug.placeholder='Live tool slug (optional)';slug.setAttribute('aria-label','Live tool slug');
    for(const decision of ['live','rejected']){
     const b=document.createElement('button');b.textContent=decision==='live'?'Mark live':'Reject';if(decision==='rejected')b.className='danger';
     b.onclick=async()=>{if(!authorized||g!==generation||!confirm(decision==='live'?'Mark this suggestion live?':'Reject this suggestion?'))return;b.disabled=true;try{await call('decide',{id:item.id,status:decision,slug:decision==='live'?slug.value.trim():''},controller.signal);if(authorized&&g===generation)await load();}catch{if(g===generation){status.textContent='Could not save. Check the tool slug and retry.';b.disabled=false;}}};actions.append(b);
    }
    actions.prepend(slug);card.append(actions);root.append(card);
   }
   status.textContent=result.pending.length?result.pending.length+' pending (up to 50 newest)':'No pending website suggestions.';
  }catch{if(g===generation)status.textContent='Inbox unavailable. Retry when the protected gateway is active.';}
  finally{if(g===generation&&authorized)refresh.disabled=false;}
 }
 session.subscribe(s=>{const was=authorized;authorized=s.authorized===true;refresh.disabled=!authorized;if(!authorized){clear();status.textContent='Owner sign-in required.';}else if(!was)void load();});
 refresh.onclick=load;session.init();
})();
