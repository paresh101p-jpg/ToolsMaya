// Zero-price OpenRouter router, bounded requests, no paid fallbacks. Optional local Ollama.
const MAX=20;
let calls=0;
let blocked=false;
export function hasFreeAI(env=process.env){return Boolean(env.OPENROUTER_API_KEY||env.MAYA_OLLAMA_MODEL);}
export async function freeAI(prompt,{json=true,env=process.env,fetcher=fetch}={}){
 const budget=Math.max(0,Math.min(MAX,Number(env.MAYA_AI_MAX_REQUESTS||MAX)));
 if(!Number.isFinite(budget)||calls>=budget||blocked)throw new Error('Free AI request budget exhausted; retry next quota window');
 if(typeof prompt!=='string'||prompt.length>80000)throw new Error('Free AI prompt exceeds bounded length');
 if(env.OPENROUTER_API_KEY){
   calls++;
   const res=await fetcher('https://openrouter.ai/api/v1/chat/completions',{
     method:'POST',headers:{Authorization:'Bearer '+env.OPENROUTER_API_KEY,'Content-Type':'application/json'},
     body:JSON.stringify({model:'openrouter/free',messages:[{role:'user',content:prompt}],max_tokens:4096,temperature:0.5,...(json?{response_format:{type:'json_object'}}:{})}),
     signal:AbortSignal.timeout(90000)});
   if([402,429].includes(res.status)){blocked=true;throw new Error('OpenRouter free quota exhausted; no paid fallback');}
   if(!res.ok)throw new Error('OpenRouter free API HTTP '+res.status);
   const reply=(await res.json()).choices?.[0]?.message?.content;
   if(typeof reply!=='string'||!reply.trim())throw new Error('Free provider returned no text');
   if(json) JSON.parse(reply);
   return reply;
 }
 if(env.MAYA_OLLAMA_MODEL){
   if(!/^[a-zA-Z0-9._:-]+$/.test(env.MAYA_OLLAMA_MODEL))throw new Error('Invalid local model tag');
   calls++;
   const res=await fetcher('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:env.MAYA_OLLAMA_MODEL,prompt,stream:false,...(json?{format:'json'}:{}),options:{num_predict:4096}}),signal:AbortSignal.timeout(180000)});
   if(!res.ok)throw new Error('Local Ollama HTTP '+res.status);
   const reply=(await res.json()).response;
   if(!reply)throw new Error('Local Ollama returned no text');
   if(json)JSON.parse(reply);
   return reply;
 }
 throw new Error('No free AI provider configured');
}
