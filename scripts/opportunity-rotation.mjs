// On-demand, deterministic rotation across live catalog metadata.
// No network, paid model, browsing, write or background job.
import assert from 'node:assert/strict';
const DAY=86_400_000;
export const COOLDOWN_DAYS=90;
const BOOTSTRAP_MIN_DAYS=14;
const PER_LANE=4;
const validSlug=s=>typeof s==='string'&&/^[a-z0-9-]+$/.test(s);
const isoDay=s=>{
  if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;
  const time=Date.parse(s+'T00:00:00Z');
  return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===s?time:null;
};
const metric=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
const newest=(...dates)=>{const known=dates.map(isoDay).filter(d=>d!==null);return known.length?Math.max(...known):null;};
const rotate=(rows,offset)=>rows.length?rows.slice(offset%rows.length).concat(rows.slice(0,offset%rows.length)):[];
const byAge=(a,b)=>(b.ageDays??-1)-(a.ageDays??-1)||a.slug.localeCompare(b.slug);
const byTraffic=(a,b)=>(b.traffic?.clicks??-1)-(a.traffic?.clicks??-1)||(b.traffic?.impressions??-1)-(a.traffic?.impressions??-1)||byAge(a,b);
const byOpportunity=(a,b)=>Number(b.needsFix)-Number(a.needsFix)||
  Number(b.hasUpgradeHint)-Number(a.hasUpgradeHint)||
  ((b.traffic?.impressions??0)-(b.traffic?.clicks??0))-((a.traffic?.impressions??0)-(a.traffic?.clicks??0))||byAge(a,b);

export function readApproval(slug,article){
  const selection=article?.research?.selection;
  if(selection?.approval!=='approved'||selection.chosenSlug!==slug||isoDay(selection.approvedAt)===null)return null;
  const selected=selection.candidates?.find(c=>c.slug===slug&&['new','upgrade','repair'].includes(c.mode));
  if(!selected)return null;
  // A finished editorial update can be later than its approval. Use the
  // latest recorded date; the catalog date is also considered in buildRotation.
  const recorded=newest(selection.approvedAt,article.updated,article.published);
  return {slug,date:new Date(recorded).toISOString().slice(0,10),mode:selected.mode};
}

// One optional already-authorized US Search Console report; no live requests.
// Counts are clicks/impressions, not unique visits or monthly keyword volume.
export function trafficFromReport(report){
  const out=new Map(),gsc=report?.searchConsole;
  if(gsc?.status!=='Available'||gsc.market!=='USA'||!Array.isArray(gsc.pages))return out;
  for(const r of gsc.pages){
    let u;try{u=new URL(r.url)}catch{continue;}
    if(u.origin!=='https://toolsmaya.com')continue;
    const slug=u.pathname.match(/^\/(?:tools|blog|stories)\/([a-z0-9-]+)(?:\.html)?\/?$/)?.[1]||
      (u.pathname==='/'?u.searchParams.get('tool'):null);
    const clicks=metric(r.clicks),impressions=metric(r.impressions);
    if(!validSlug(slug)||clicks===null||impressions===null||clicks>impressions)continue;
    const prev=out.get(slug)??{clicks:0,impressions:0};
    out.set(slug,{clicks:prev.clicks+clicks,impressions:prev.impressions+impressions});
  }
  return out;
}
export function buildRotation(catalog,{today,approvals=[],traffic=new Map(),hints=[],exclude=[]}={}){
  const now=isoDay(today);
  assert.ok(now!==null,'Valid rotation date required');
  assert.ok(Array.isArray(catalog)&&Array.isArray(approvals)&&Array.isArray(hints)&&Array.isArray(exclude),'Invalid rotation inputs');
  const approvalMap=new Map();
  for(const a of approvals){
    if(!validSlug(a?.slug)||isoDay(a.date)===null||!['new','upgrade','repair'].includes(a.mode))continue;
    const prior=approvalMap.get(a.slug);
    if(!prior||a.date>prior.date)approvalMap.set(a.slug,a);
  }
  const omitted=new Set(exclude.filter(validSlug));
  const hintSlugs=new Set(hints.filter(h=>validSlug(h?.slug)&&Array.isArray(h.missingFeatures)&&h.missingFeatures.length).map(h=>h.slug));
  const seen=new Set(),rows=[];
  let cooldown=0,unknown=0;
  for(const t of catalog){
    if(t.status!=='live'||!validSlug(t.slug)||seen.has(t.slug))continue;
    seen.add(t.slug);
    if(omitted.has(t.slug))continue;
    const approval=approvalMap.get(t.slug);
    const last=newest(t.createdAt,t.updatedAt,approval?.date);
    const ageDays=last===null?null:Math.floor((now-last)/DAY);
    // Count from the most recent recorded approved/article/catalog date,
    // not the original approval. The young-catalog fallback must NEVER
    // bring a previously approved tool back before the full 90 days.
    if(approval&&ageDays!==null&&ageDays<COOLDOWN_DAYS){cooldown++;continue;}
    if(ageDays===null||ageDays<0){unknown++;continue;}
    if(ageDays<BOOTSTRAP_MIN_DAYS){cooldown++;continue;}
    const raw=traffic.get(t.slug),clicks=metric(raw?.clicks),impressions=metric(raw?.impressions);
    rows.push({slug:t.slug,name:t.name,category:t.category??'',lastUpdated:new Date(last).toISOString().slice(0,10),ageDays,
      needsFix:t.needsFix===true,hasUpgradeHint:hintSlugs.has(t.slug),
      traffic:clicks!==null&&impressions!==null&&clicks<=impressions?{clicks,impressions}:null});
  }
  rows.sort(byAge);
  const mature=rows.filter(r=>r.ageDays>=COOLDOWN_DAYS);
  // A newly launched catalog may not have three 90-day-old tools. Use
  // the oldest quarter as a bootstrap pool, never a recently approved
  // release and never a tool touched within the last 14 days.
  const bootstrap=mature.length<3;
  const pool=bootstrap?rows.slice(0,Math.max(mature.length,12,Math.ceil(rows.length/4))):mature;
  // Rotates on the date and on each committed approved release, including
  // when the owner chooses a new tool instead of an upgrade.
  const seed=Math.floor(now/DAY)+seen.size+approvalMap.size;
  const window=(a,count)=>rotate(a.slice(0,Math.min(a.length,count)),seed);
  // Keep the truly oldest age first. Rotate only equal-age ties.
  const oldest=[];
  for(const age of [...new Set(pool.map(r=>r.ageDays))].sort((a,b)=>b-a)){
    oldest.push(...rotate(pool.filter(r=>r.ageDays===age).sort(byAge),seed));
  }
  const measured=pool.filter(r=>r.traffic!==null&&r.traffic.clicks>0).sort(byTraffic);
  const trafficOrder=window(measured,Math.max(12,Math.ceil(measured.length/5)));
  // No measured traffic: a distinct age-based lane, never fake traffic.
  const trafficFallback=rotate([...pool].sort(byAge),seed+Math.floor(pool.length/3));
  const opportunity=window([...pool].sort(byOpportunity),Math.max(12,Math.ceil(pool.length/4)));
  const rest=rotate(pool,seed);
  const order={
    traffic:[...trafficOrder,...trafficFallback,...rest],
    oldest:[...oldest,...rest],
    opportunity:[...opportunity,...rest]
  };
  const lanes={traffic:[],oldest:[],opportunity:[]},used=new Set(),categoryCounts=new Map();
  for(let round=0;round<PER_LANE;round++){
    for(const key of ['oldest','traffic','opportunity']){
      const options=order[key].filter(r=>!used.has(r.slug));
      // Preserve measured traffic when available; otherwise diversify the
      // first choices across categories so one popular niche cannot dominate.
      const measuredOptions=key==='traffic'?options.filter(r=>r.traffic?.clicks>0):[];
      const hintedOptions=key==='opportunity'?options.filter(r=>r.needsFix||r.hasUpgradeHint):[];
      const candidates=measuredOptions.length?measuredOptions:hintedOptions.length?hintedOptions:options;
      // First oldest lead must be the oldest eligible Tool. Other slots
      // favor underrepresented categories while keeping each lane's signal.
      let row=candidates[0];
      if(!(key==='oldest'&&round===0)&&row){
        for(const candidate of candidates){
          if((categoryCounts.get(candidate.category)??0)<(categoryCounts.get(row.category)??0))row=candidate;
        }
      }
      if(!row)continue;
      used.add(row.slug);categoryCounts.set(row.category,(categoryCounts.get(row.category)??0)+1);
      lanes[key].push({...row,lane:key,reason:key==='traffic'?(row.traffic?.clicks>0?'Verified US Search Console clicks':'Traffic not verified; age rotation fallback'):
        key==='oldest'?'Older eligible catalog update': 'Potential gap/repair or SEO opportunity; verify actual evidence'});
    }
  }
  return {version:1,today,cooldownDays:COOLDOWN_DAYS,bootstrap,bootstrapMinDays:BOOTSTRAP_MIN_DAYS,
    liveCount:seen.size,eligibleCount:pool.length,protectedCount:cooldown,unknownDates:unknown,
    lanes,ready:Object.values(lanes).every(a=>a.length>0),
    note:'Only metadata was read. Research one distinct candidate from each lane (up to four alternatives per lane). A suggestion is not proof of a bug, traffic forecast or upgrade need.'};
}
// A candidate is a brief, read-only research lead, not a functional-test pass.
// Retain the three observations in the selection evidence for review.
export function assertUpgradeReview(candidate){
  const areas={missingFeatures:['gap'],errors:['bug'],seo:['search','gap']};
  const review=candidate.upgradeReview;
  for(const [area,kinds] of Object.entries(areas)){
    const item=review?.[area],label=area+' review for '+candidate.slug;
    assert.ok(item&&['finding','no-finding','not-verified'].includes(item.status)&&
      typeof item.observation==='string'&&item.observation.trim().length>0,'Missing/invalid '+label);
    assert.ok(Array.isArray(item.evidenceUrls)&&new Set(item.evidenceUrls).size===item.evidenceUrls.length,'Missing/duplicate evidence URLs: '+label);
    if(item.status!=='not-verified')assert.ok(item.evidenceUrls.length>0,'No reviewed source: '+label);
    const evidence=candidate.evidence??[];
    for(const url of item.evidenceUrls){
      assert.ok(typeof url==='string'&&evidence.some(e=>e.url===url),'Unrecorded evidence URL: '+label);
    }
    if(item.status==='finding')assert.ok(evidence.some(e=>kinds.includes(e.kind)&&item.evidenceUrls.includes(e.url)),'Finding lacks relevant evidence: '+label);
  }
  if(candidate.eligible||candidate.critical)assert.ok(Object.keys(areas).some(k=>review[k].status==='finding'),'No meaningful observed improvement: '+candidate.slug);
}
export function assertRotationCoverage(ranked,plan){
  assert.ok(plan?.version===1&&plan.cooldownDays===COOLDOWN_DAYS&&isoDay(plan.today)!==null&&plan.ready,'Usable current upgrade rotation required');
  const keys=['traffic','oldest','opportunity'],allowed=new Map();
  for(const lane of keys){
    const rows=plan.lanes?.[lane];
    assert.ok(Array.isArray(rows)&&rows.length>=1&&rows.length<=PER_LANE,'Invalid rotation lane '+lane);
    for(const r of rows){
      assert.ok(validSlug(r.slug)&&!allowed.has(r.slug),'Invalid/duplicate rotation tool');
      allowed.set(r.slug,lane);
    }
  }
  const existing=ranked.filter(c=>c.mode==='upgrade'||c.mode==='repair');
  for(const c of existing)assert.ok(allowed.has(c.slug)||c.critical,'Tool outside rotation (only verified critical repair may override): '+c.slug);
  const covered=new Set(existing.map(c=>allowed.get(c.slug)).filter(Boolean));
  const urgent=existing.filter(c=>c.critical&&!allowed.has(c.slug)).length;
  assert.ok(covered.size+urgent>=3,'Research a distinct existing Tool from each rotation lane (or verified urgent repair)');
  for(const candidate of existing)assertUpgradeReview(candidate);
}
