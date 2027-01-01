import assert from 'node:assert/strict';

export const REFRESH_MS=6*60*60*1000;
export const FULL_MS=7*24*60*60*1000;
export const OVERLAP_MS=60*1000;
const slugPattern=/^[a-z0-9-]+$/;
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const int=x=>Number.isSafeInteger(x)&&x>=0;
const validRating=x=>obj(x)&&int(x.sum)&&int(x.count)&&x.count>0&&x.sum>=x.count&&x.sum<=5*x.count;
export function validSnapshot(x,now=Date.now()){
  return obj(x)&&Number.isSafeInteger(x.generatedAt)&&x.generatedAt>0&&x.generatedAt<=now&&
    obj(x.stats)&&Object.keys(x.stats).length>0&&Object.entries(x.stats).every(([s,n])=>slugPattern.test(s)&&int(n))&&
    obj(x.ratings)&&Object.entries(x.ratings).every(([s,r])=>slugPattern.test(s)&&validRating(r));
}
export function normalizeReadTime(value){
  assert.equal(typeof value,'string','Missing Firestore query readTime');
  assert.match(value,/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z$/,'Invalid server readTime');
  assert.ok(Number.isFinite(Date.parse(value)),'Invalid server readTime');
  return value.replace(/(\.\d{6})\d+Z$/,'$1Z');
}
export function hasWatermark(x){
  try {
    return x?.schema===2&&Number.isSafeInteger(x.lastFullAt)&&x.lastFullAt>0&&
      Date.parse(normalizeReadTime(x.watermark))===x.generatedAt&&x.lastFullAt<=x.generatedAt;
  } catch {return false;}
}
export function fullRefresh(previous,at){
  return !hasWatermark(previous)||at-previous.lastFullAt>=FULL_MS;
}
export function optionsFor(previous,full){
  if(full)return {};
  assert.ok(hasWatermark(previous),'Unknown prior watermark');
  return {where:{fieldFilter:{
    field:{fieldPath:'updatedAt'},op:'GREATER_THAN_OR_EQUAL',
    value:{timestampValue:new Date(Date.parse(previous.watermark)-OVERLAP_MS).toISOString()}
  }},orderBy:[{field:{fieldPath:'updatedAt'},direction:'ASCENDING'}]};
}
function parseIntField(f){
  const n=f?.integerValue??f?.doubleValue;
  assert.ok(typeof n==='string'||typeof n==='number','Missing numeric field');
  const value=Number(n);assert.ok(int(value),'Invalid numeric field');return value;
}
function rowsToMap(rows,rating){
  const result=Object.create(null);
  for(const row of rows){
    const d=row?.document;
    assert.ok(d&&obj(d.fields)&&typeof d.name==='string','Invalid Firestore document');
    const f=d.fields,id=d.name.split('/').at(-1),slug=f.slug?.stringValue??id;
    assert.ok(slugPattern.test(slug)&&slug===id,'Invalid Firestore slug');
    const value=rating?{sum:parseIntField(f.ratingSum),count:parseIntField(f.ratingCount)}:parseIntField(f.views);
    assert.ok(rating?validRating(value):int(value),'Invalid Firestore counter');
    assert.ok(!(slug in result),'Repeated Firestore document');
    result[slug]=value;
  }
  return result;
}
export function mergeSnapshot(previous,statsRows,ratingRows,serverTime,full,now=Date.now()){
  const watermark=normalizeReadTime(serverTime);
  const at=Date.parse(watermark);
  assert.ok(at<=now+5000&&at>0&&(!previous||at>=previous.generatedAt),'Non-monotonic Firestore snapshot time');
  const stats=rowsToMap(statsRows,false),ratings=rowsToMap(ratingRows,true);
  if(full)assert.ok(Object.keys(stats).length>0,'Empty full stats snapshot');
  const combinedStats={...(previous?.stats||{})},combinedRatings={...(previous?.ratings||{})};
  for(const [slug,value] of Object.entries(stats)){
    assert.ok(value>=(combinedStats[slug]??0),'View count regressed: '+slug);
    combinedStats[slug]=value;
  }
  for(const [slug,value] of Object.entries(ratings)){
    const old=combinedRatings[slug];
    if(old){
      const diff=value.count-old.count;
      assert.ok(diff>=0&&value.sum-old.sum>=diff&&value.sum-old.sum<=5*diff,'Rating counter regressed or invalid: '+slug);
    }
    combinedRatings[slug]=value;
  }
  // Preserve prior keys omitted from a full query; deletion is prohibited by
  // current client rules and an anomalous response must not erase public data.
  const fresh={schema:2,generatedAt:at,lastFullAt:full?at:previous.lastFullAt,watermark,
    stats:combinedStats,ratings:combinedRatings};
  assert.ok(validSnapshot(fresh,Math.max(now,at))&&hasWatermark(fresh),'Invalid merged stats snapshot');
  return fresh;
}
export function mayAttempt(previous,attemptAt,interval,now=Date.now()){
  return (!previous||now-previous.generatedAt>=interval)&&
    (!Number.isSafeInteger(attemptAt)||attemptAt>now||now-attemptAt>=interval);
}
