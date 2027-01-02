import {createCommunityClient,shouldUseCommunity} from './staging-client.mjs';
const out=document.querySelector('#result'),draft=document.querySelector('#draft');
const check=(v,msg)=>{if(!v)throw Error(msg);};
try{
 check(!shouldUseCommunity(),'feature default OFF');
 check(!shouldUseCommunity({enabled:true,native:true})&&!shouldUseCommunity({enabled:true,ua:'Android; wv)'}),'old/native path unchanged');
 let calls=[],step=0;
 const client=createCommunityClient({challengeProvider:async action=>'fixture:'+action,fetcher:async(path,opt)=>{
  calls.push({path,data:JSON.parse(opt.body),credentials:opt.credentials});
  if(step++===0)return Response.json({error:'session'},{status:401});
  if(path.endsWith('/session'))return Response.json({accepted:true});
  return Response.json({accepted:true,id:'fixture-id'},{status:201});
 }});
 const r=await client('view',{slug:'net-worth-calculator'});check(r.accepted===true,'view success');
 check(calls.map(x=>x.path).join(',')==='/api/community/event,/api/community/session,/api/community/event','gateway-only route');
 check(calls[0].data.event.event===calls[2].data.event.event,'same view retry id');
 check(calls.every(x=>x.credentials==='same-origin'),'same-origin credentials');
 let failures=[];
 const offline=createCommunityClient({challengeProvider:async()=> 'fixture',fetcher:async(path,opt)=>{failures.push({path,data:JSON.parse(opt.body)});throw Error('offline');}});
 try{await offline('suggestion',{toolName:'Fixture',type:'update',email:'',message:draft.value});}catch{}
 check(draft.value==='Keep my feedback','draft preserved');
 try{await offline('suggestion',{toolName:'Fixture',type:'update',email:'',message:draft.value});}catch{}
 check(failures.length===2&&failures.every(x=>x.path==='/api/community/event'),'no legacy fallback');
 check(failures[0].data.event.event===failures[1].data.event.event,'stable form retry id');
 out.textContent='PASS: browser import, default-off, native compatibility, gateway session handshake, retry idempotency, offline draft/no legacy fallback';
 document.documentElement.dataset.result='PASS';
}catch(e){out.textContent='FAIL: '+e.message;document.documentElement.dataset.result='FAIL';}
