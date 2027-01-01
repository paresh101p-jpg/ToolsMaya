import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {normalizeReadTime,mergeSnapshot,optionsFor,fullRefresh,mayAttempt,validSnapshot,REFRESH_MS,FULL_MS} from './stats-snapshot-core.mjs';

const at='2026-12-31T00:00:00.123456Z',ms=Date.parse(at),now=ms+1000;
const row=(slug,fields)=>({document:{name:'projects/example/databases/(default)/documents/test/'+slug,fields:{slug:{stringValue:slug},...fields}}});
const views=(slug,n)=>row(slug,{views:{integerValue:String(n)}});
const rating=(slug,sum,count)=>row(slug,{ratingSum:{integerValue:String(sum)},ratingCount:{integerValue:String(count)}});
const full=mergeSnapshot(null,[views('alpha',10),views('beta',20)],[rating('alpha',6,2)],at,true,now);
assert.ok(validSnapshot(full,now));
assert.deepEqual(full.stats,{alpha:10,beta:20});
assert.equal(full.lastFullAt,ms);
assert.equal(normalizeReadTime('2026-12-31T00:00:00.123456789Z'),at);
assert.throws(()=>normalizeReadTime(undefined));
assert.equal(fullRefresh(full,ms+FULL_MS-1),false);
assert.equal(fullRefresh(full,ms+FULL_MS),true);
assert.equal(fullRefresh({generatedAt:ms,stats:full.stats,ratings:full.ratings},ms+1000),true);
assert.deepEqual(optionsFor(full,true),{});
assert.equal(Date.parse(optionsFor(full,false).where.fieldFilter.value.timestampValue),ms-60000);
const nextAt=new Date(ms+REFRESH_MS).toISOString(),nextMs=Date.parse(nextAt);
const delta=mergeSnapshot(full,[views('alpha',12)],[rating('alpha',10,3)],nextAt,false,nextMs+5);
assert.deepEqual(delta.stats,{alpha:12,beta:20});
assert.deepEqual(delta.ratings,{alpha:{sum:10,count:3}});
assert.equal(delta.lastFullAt,ms);
assert.equal(delta.generatedAt,nextMs);
const empty=mergeSnapshot(delta,[],[],new Date(nextMs+1000).toISOString(),false,nextMs+1001);
assert.deepEqual(empty.stats,delta.stats);
assert.deepEqual(empty.ratings,delta.ratings);
assert.throws(()=>mergeSnapshot(delta,[],[],nextAt,true,nextMs+5),/Empty full/);
assert.throws(()=>mergeSnapshot(delta,[views('alpha',9)],[],nextAt,false,nextMs+5),/regressed/);
assert.throws(()=>mergeSnapshot(delta,[],[rating('alpha',11,3)],nextAt,false,nextMs+5),/regressed/);
assert.throws(()=>mergeSnapshot(delta,[],[rating('alpha',16,4)],nextAt,false,nextMs+5),/invalid/);
assert.throws(()=>mergeSnapshot(delta,[views('alpha',12),views('alpha',12)],[],nextAt,false,nextMs+5),/Repeated/);
assert.throws(()=>mergeSnapshot(delta,[row('bad',{views:{integerValue:'x'}})],[],nextAt,false,nextMs+5),/numeric/);
assert.throws(()=>mergeSnapshot(delta,[],[],at,false,nextMs+5),/Non-monotonic/);
assert.equal(mayAttempt(delta,null,REFRESH_MS,nextMs+1000),false);
assert.equal(mayAttempt(delta,nextMs+REFRESH_MS,REFRESH_MS,nextMs+REFRESH_MS+1000),false);
assert.equal(mayAttempt(delta,nextMs+REFRESH_MS,REFRESH_MS,nextMs+2*REFRESH_MS),true);
assert.equal(mayAttempt(null,nextMs,REFRESH_MS,nextMs+5000),false);
assert.equal(mayAttempt(null,null,REFRESH_MS,nextMs),true);

// Exercise real browser detection helper in isolation against explicit input.
// Both timer and write guard must suppress only native Android WebView views.
const app=fs.readFileSync('app.js','utf8');
const helper=app.match(/function isNativeMayaWebView\(\) \{[\s\S]*?\n\}/)?.[0];
assert.ok(helper);
const isNative=(ua,bridge)=>vm.runInNewContext(helper+'; isNativeMayaWebView()',{
  navigator:{userAgent:ua},...(bridge?{ToolsMayaBridge:{}}:{})
});
assert.equal(isNative('Android 15 ToolsMayaNativeApp/1'),true);
assert.equal(isNative('Android 15; wv',true),true);
assert.equal(isNative('Android Chrome'),false);
assert.equal(isNative('iPhone',true),false);
assert.equal(isNative('Linux Chrome ToolsMayaNativeApp/1'),false);
assert.match(app,/function startActiveView\(slug\)[\s\S]*?if \(isBotVisitor\(\) \|\| isNativeMayaWebView\(\)\) return/);
assert.match(app,/async function incrementSharedWebView\(slug\)[\s\S]*?if \(!slug \|\| isBotVisitor\(\) \|\| isNativeMayaWebView\(\) \|\|/);
// Existing website counter must retain a rolling 24-hour device/browser
// window for each tool, not a midnight reset or a global cap.
const reserve=app.match(/async function reserveWrite\(key, limit\) \{[\s\S]*?\n\}/)?.[0];
assert.ok(reserve);
let nowMs=1000000000;
const local=new Map();
const ctx=vm.createContext({Date:{now:()=>nowMs},HOUR:3600000,
  serialized:async(_key,fn)=>fn(),readLocal:(key,fallback)=>local.get(key)??fallback,
  saveLocal:(key,value)=>{local.set(key,value);return true;}});
const claim=vm.runInContext(reserve+'; reserveWrite',ctx);
assert.equal(await claim('tool-a',1),true);
nowMs+=24*3600000-1;
assert.equal(await claim('tool-a',1),false);
assert.equal(await claim('tool-b',1),true);
nowMs++;
assert.equal(await claim('tool-a',1),true);
assert.equal(await claim('tool-a',1),false);
nowMs-=1000;assert.equal(await claim('tool-a',1),false);
console.log('PASS incremental snapshot bootstrap/delta/empty/error/cadence, native view deduplication and rolling 24h per-tool view cap');
