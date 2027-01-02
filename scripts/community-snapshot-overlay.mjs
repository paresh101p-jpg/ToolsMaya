export const COMMUNITY_HISTORY_REQUIRED=false; // Once activated, keep true even when web submissions are paused.

const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const rating=x=>plain(x)&&nat(x.count)&&x.count>0&&nat(x.sum)&&x.sum>=x.count&&x.sum<=5*x.count;
const keys=(x,slugs,pred)=>plain(x)&&Object.keys(x).length<=slugs.size&&Object.entries(x).every(([s,v])=>slugs.has(s)&&pred(v));
const publicReview=r=>plain(r)&&Object.keys(r).length===4&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5&&typeof r.name==='string'&&r.name.length<=60&&typeof r.comment==='string'&&r.comment.length<=500&&Number.isFinite(Date.parse(r.createdAt));
const liveId=/^gw_[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function validGateway(g,slugs,now=Date.now()){
 return plain(g)&&g.schema===1&&nat(g.generatedAt)&&g.generatedAt>0&&g.generatedAt<=now+5000&&Object.keys(g).length===6&&
 keys(g.stats,slugs,nat)&&keys(g.ratings,slugs,rating)&&keys(g.reviews,slugs,v=>Array.isArray(v)&&v.length<=15&&v.every(publicReview))&&
 plain(g.live)&&Object.keys(g.live).length<=20000&&Object.entries(g.live).every(([id,v])=>liveId.test(id)&&plain(v)&&Object.keys(v).length===2&&v.status==='live'&&typeof v.toolUrl==='string'&&v.toolUrl.startsWith('/?tool=')&&(!v.toolUrl.slice(7)||slugs.has(v.toolUrl.slice(7))));
}
export function monotonicGateway(previous,next,slugs,now=Date.now()){
 if(!validGateway(next,slugs,now))throw Error('Invalid community snapshot');
 if(previous){
  if(next.generatedAt<previous.generatedAt)throw Error('Regressed community timestamp');
  for(const [s,n] of Object.entries(previous.stats))if((next.stats[s]??0)<n)throw Error('Regressed community views');
  for(const [s,r] of Object.entries(previous.ratings)){const n=next.ratings[s],d=(n?.count??0)-r.count;if(d<0||!n||n.sum-r.sum<d||n.sum-r.sum>5*d)throw Error('Regressed community ratings');}
  // Append only live decisions. If the bounded export can no longer retain an
  // old public ID, retain previous status in CDN. Fail closed above 20k.
  next={...next,live:{...previous.live,...next.live}};
  if(!validGateway(next,slugs,now))throw Error('Community public status capacity reached');
 }
 return next;
}
export function sourceParts(field,snapshot){
 if(!snapshot?.sources)return {legacy:snapshot,gateway:null};
 const {firebase,community}=snapshot.sources;
 if(!plain(firebase)||firebase.sources||!plain(community)||!nat(community.generatedAt))throw Error('Invalid snapshot sources');
 const part=field==='stats'?{generatedAt:community.generatedAt,stats:community.stats,ratings:community.ratings}:{generatedAt:community.generatedAt,[field]:community[field]};
 return {legacy:firebase,gateway:part};
}
export function recoverGateway(parts,slugs,now=Date.now()){
 const a=parts.stats,b=parts.reviews,c=parts.live;if(!a||!b||!c||a.generatedAt!==b.generatedAt||a.generatedAt!==c.generatedAt)return null;
 const x={schema:1,generatedAt:a.generatedAt,stats:a.stats,ratings:a.ratings,reviews:b.reviews,live:c.live};
 return validGateway(x,slugs,now)?x:null;
}
export function mergeCommunity(field,legacy,gateway){
 if(legacy?.sources)throw Error('Expected Firebase-only base');
 if(!gateway)return legacy;
 const meta={generatedAt:gateway.generatedAt};
 let out={...legacy};
 if(field==='stats'){
  const stats={...legacy.stats},ratings={...legacy.ratings};
  for(const [s,n] of Object.entries(gateway.stats)){const total=(stats[s]??0)+n;if(!nat(total))throw Error('View overflow');stats[s]=total;}
  for(const [s,r] of Object.entries(gateway.ratings)){const a=ratings[s]||{sum:0,count:0},total={sum:a.sum+r.sum,count:a.count+r.count};if(!rating(total))throw Error('Rating overflow');ratings[s]=total;}
  Object.assign(meta,{stats:gateway.stats,ratings:gateway.ratings});Object.assign(out,{stats,ratings});
 }else if(field==='reviews'){
  const reviews={...legacy.reviews};
  for(const [s,items] of Object.entries(gateway.reviews)){const unique=new Map();for(const item of [...items,...(legacy.reviews[s]||[])])unique.set([item.createdAt,item.rating,item.name,item.comment].join('\0'),item);reviews[s]=[...unique.values()].sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)).slice(0,15);}
  meta.reviews=gateway.reviews;out.reviews=reviews;
 }else if(field==='live'){meta.live=gateway.live;out.live={...legacy.live,...gateway.live};}
 else throw Error('Unknown snapshot field');
 // Keep public legacy and gateway components separate; old clients read same top-level fields.
 // NEVER use combined counters as the next Firebase incremental baseline.
 out.sources={firebase:legacy,community:meta};return out;
}
