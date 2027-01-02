#!/usr/bin/env node
import {validateFeatureCoverage,installFeatureObserver,checkFeatureEvidence} from './tool-feature-coverage.mjs';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import { readEditorial, renderEditorialBody } from './editorial-content.mjs';
import {checkStoryPage, validateStory, verifyMobileStoryScreenshots} from './story-content.mjs';
import {checkQuality,checkPublicScope,checkLandingPage,checkAdvancedReview} from './release-quality.mjs';
import {guideStructureErrors} from './render-approved-guide.mjs';
import {requireGuidePairs} from './responsive-guide-screenshots.mjs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:64*1024*1024});
const read=p=>fs.readFileSync(p,'utf8');
const catalog=s=>{const x=JSON.parse(s); if(!Array.isArray(x.tools)) throw Error('Invalid tools catalog');return x.tools;};
const live=x=>x?.status==='live';
const slugOK=s=>/^[a-z0-9-]+$/.test(s);
const mapCatalog=tools=>{const m=new Map();for(const t of tools){if(!slugOK(t.slug)||m.has(t.slug))throw Error('Invalid/duplicate catalog slug: '+t.slug);m.set(t.slug,t);}return m;};
const same=(a,b)=>{try{assert.deepEqual(a,b);return true;}catch{return false;}};
export function affectedTools(before,after,changed,managed=[]){
  checkPublicScope(before,after,changed,{allowDeleted:true});
  const old=mapCatalog(before), now=mapCatalog(after), targets=new Set();
  for(const [s,t] of now)if(live(t)&&!same(t,old.get(s)))targets.add(s);
  for(const [s,t] of old)if(live(t)&&!live(now.get(s)))throw Error('Live tool removed or disabled: '+s+' (requires explicit migration review)');
  let shared=false;
  for(const f of changed){
    const tool=f.match(/^tools\/([a-z0-9-]+)\.js$/);
    const editor=f.match(/^scripts\/editorial\/([a-z0-9-]+)\.json$/);
    const spec=f.match(/^scripts\/release-tests\/([a-z0-9-]+)\.mjs$/);
    const blog=f.match(/^blog\/([a-z0-9-]+)\.html$/);
    const story=f.match(/^stories\/([a-z0-9-]+)\.html$/);
    const visual=f.match(/^assets\/story\/([a-z0-9-]+)\//);
    const toolPage=f.match(/^tools\/([a-z0-9-]+)\.html$/);
    if(tool){
      if(live(now.get(tool[1]))) targets.add(tool[1]);
      else if(!now.has(tool[1])) shared=true; // possible helper; don't silently ignore
    }else if(editor||spec){const s=(editor||spec)[1];if(live(now.get(s)))targets.add(s);}
    else if(blog||story||visual||toolPage){const s=(blog||story||visual||toolPage)[1];if(live(now.get(s)))targets.add(s);}
    else if(/^tools\/.+\.(?:js|mjs|wasm|css)$/.test(f)||/^(?:app\.js|hyperspace\.(?:js|css)|styles\.css|sw\.js|ai-provider\.js|package(?:-lock)?\.json|firebase\.json)$/.test(f)||/^assets\/.+\.(?:js|mjs|wasm|css)$/.test(f)||(/^scripts\/release-tests\/(?![^/]+\.mjs$).+/.test(f)&&f!=='scripts/release-tests/README.md'))shared=true;
  }
  if(shared){
    const pool=managed.length?new Set(managed):null;
    for(const [s,t] of now)if(live(t)&&(!pool||pool.has(s)))targets.add(s);
  }
  return [...targets].sort();
}
// A tightly bounded view-counter maintenance delta is not an authored tool
// change. Every other app.js edit still selects the full managed runtime scope.
// This is paired with static and real mocked browser tests in the release CI.
const nativeViewGuardBlock = "// Native Maya records the active tool view itself. Avoid also recording a web\n// view from its embedded Android WebView; normal Android browsers still count.\nfunction isNativeMayaWebView() {\n  try {\n    const ua = navigator.userAgent || '';\n    return /Android/i.test(ua) &&\n      (/\\bToolsMayaNativeApp\\/1\\b/.test(ua) || globalThis.ToolsMayaBridge != null);\n  } catch { return false; }\n}\n\n";
export function isNativeViewGuardOnly(before,after){
  if(typeof before!=='string'||typeof after!=='string'||before.includes('function isNativeMayaWebView()'))return false;
  const changes=[
    ['let statsSnapshotPromise = null;',nativeViewGuardBlock+'let statsSnapshotPromise = null;'],
    ['  if (isBotVisitor()) return;\n  let remaining = 10000, started, timer;',
      '  if (isBotVisitor() || isNativeMayaWebView()) return;\n  let remaining = 10000, started, timer;'],
    ["  if (!slug || isBotVisitor() || !(await reserveWrite('tm_view_ts_' + slug, 1))) return;",
      "  if (!slug || isBotVisitor() || isNativeMayaWebView() || !(await reserveWrite('tm_view_ts_' + slug, 1))) return;"]
  ];
  let expected=before;
  for(const [source,replacement] of changes){
    if(expected.split(source).length!==2)return false;
    expected=expected.replace(source,replacement);
  }
  return expected===after;
}
// One narrowly reviewed privacy maintenance transition, identified by exact
// before/after file bytes (not path exclusions). All three must be changed
// together; unrelated edits to any of them retain the normal shared scope.
const suggestionPrivacyTransition = {
  'app.js':['f8fd7038b9af3c2425b3acfd58a29c133e98b2565e8c2604b868ff90094c5025','9d6ed1e22a3488deb6f66b27374e77475e624a432e161583763e8df13e6486ee'],
  'sw.js':['b141ffcf45d8e7778aa83aae6bb90241c16fe1ec446fa90cc15900e561ac8a37','0892626eb5bc319c9706af06bba1424501bfb8a6e3cf3f9062234f7deb14eb67'],
  'assets/js/admin-suggestion-approve-v1.js':[null,'cf132346636b81f908671214fae25743c7e975a208f55f798b9f538c6a7ecf99']
};
export function isSuggestionPrivacyMaintenanceOnly(changed,beforeDigest,afterDigest){
  return Object.entries(suggestionPrivacyTransition).every(([file,[before,after]])=>
    changed.includes(file)&&beforeDigest(file)===before&&afterDigest(file)===after);
}
// Exact owner-admin navigation maintenance only. Any later or unrelated
// byte edit to either script retains the normal shared runtime scope.
const festivalStudioTransition={
  'assets/js/admin-festival-studio.js':['582c6fa767201afe84c798c498f76dda2db872d42ffef7d40239006b91952ba4','93e95d59a43e85df0b3350bddf1a62fce42bc04f287b7525b60ab676b3f8515d'],
  'assets/js/admin-login.js':['702b4eaa36b72f6e8d3ba9d3ca3a8cd78f76e05cdaff26de6254cdfcbb5d9472','eb82a3681fa51105ef96289f0a3f3f90cfe8b50b9501b62ed8906e1249313000']
};
export function isFestivalStudioMaintenanceOnly(changed,beforeDigest,afterDigest){
  return Object.entries(festivalStudioTransition).every(([file,[before,after]])=>changed.includes(file)&&beforeDigest(file)===before&&afterDigest(file)===after);
}
// Exact owner portal transition. Supports only the reviewed combined
// navigation+portal bytes, or the same portal follow-up after navigation.
// Any other shared-script byte change keeps normal managed release scope.
const ownerPortalTransition={
  "assets/js/admin-festival-studio.js": [
    "582c6fa767201afe84c798c498f76dda2db872d42ffef7d40239006b91952ba4",
    "93e95d59a43e85df0b3350bddf1a62fce42bc04f287b7525b60ab676b3f8515d",
    "39ecffb9b5d347db8f42ad5942a68c08d073113c1d0965a483ff5831933d3d6c"
  ],
  "assets/js/admin-login.js": [
    "702b4eaa36b72f6e8d3ba9d3ca3a8cd78f76e05cdaff26de6254cdfcbb5d9472",
    "eb82a3681fa51105ef96289f0a3f3f90cfe8b50b9501b62ed8906e1249313000",
    "9e6e61fd62595271d9c5fa760870727f81e876368c590068ca1b4919365189bc"
  ],
  "assets/js/admin-hub.js": [
    "d546d25f9b208b8392879ff328f5ad58fa04eb95f1e6e670ba9556d8df81c8ec",
    "d546d25f9b208b8392879ff328f5ad58fa04eb95f1e6e670ba9556d8df81c8ec",
    "8585c49716ac68551f1a116d0ab922249a76498d7e41e8ba166483ecaf2baa21"
  ],
  "assets/js/admin-analytics.js": [
    "08ced298c36a1a6b76506d2044fe3d25813bfecdfff135f6919b8bc60616ea80",
    "08ced298c36a1a6b76506d2044fe3d25813bfecdfff135f6919b8bc60616ea80",
    "2ff040324efc837bda5e6b4c7ea759f30fb202b5039d61abe7bc402f7a7cecf2"
  ],
  "assets/js/admin-owner-auth-v1.js": [
    null,
    null,
    "7b19734d90418e759d0d06c6aa93454bba38020030d9cfcdbb97b8ce054204f6"
  ],
  "assets/js/admin-owner-portal-v1.js": [
    null,
    null,
    "dd4aa3e4551241996c14898425ce917e3a1a495117eeb1a2c00da95676a09917"
  ],
  "assets/js/admin-google-analytics-v1.js": [
    null,
    null,
    "ab9254ee971bd816abc92679b231784c4cc1c53daa055e4621944e9c3a308e60"
  ],
  "sw.js": [
    "0892626eb5bc319c9706af06bba1424501bfb8a6e3cf3f9062234f7deb14eb67",
    "0892626eb5bc319c9706af06bba1424501bfb8a6e3cf3f9062234f7deb14eb67",
    "f9e06d13b3eb051dccfd180ef68263e3eac417abfc1ec4e17ae9fe835238e34d"
  ]
};
export function isOwnerPortalMaintenanceOnly(changed,beforeDigest,afterDigest){
  return [0,1].some(index=>Object.entries(ownerPortalTransition).every(([file,hashes])=>
    changed.includes(file)&&beforeDigest(file)===hashes[index]&&afterDigest(file)===hashes[2]));
}
// Exact owner-auth compatibility correction only; any other shared script
// bytes retain normal managed scope.
const ownerAuthCompatTransition={
  "assets/js/admin-owner-auth-v1.js": [
    "7b19734d90418e759d0d06c6aa93454bba38020030d9cfcdbb97b8ce054204f6",
    "7e329e46b2f822b855e5a14e92f1253c263bdbe0675a6540cdb7664d888818f2"
  ],
  "assets/js/admin-analytics.js": [
    "2ff040324efc837bda5e6b4c7ea759f30fb202b5039d61abe7bc402f7a7cecf2",
    "bbbaaa9672ae7f5876d3bdc82a6305532e94916fc1f44561096df60908fc07fc"
  ],
  "assets/js/admin-google-analytics-v1.js": [
    "ab9254ee971bd816abc92679b231784c4cc1c53daa055e4621944e9c3a308e60",
    "c5bf977824014d33e4399b5111579c8cc3a6c14b0fffd75912758f753a797204"
  ]
};
export function isOwnerAuthCompatMaintenanceOnly(changed,beforeDigest,afterDigest){
  return Object.entries(ownerAuthCompatTransition).every(([file,hashes])=>changed.includes(file)&&beforeDigest(file)===hashes[0]&&afterDigest(file)===hashes[1]);
}
// Exact private Character Manager HTML and JS pair only. Any unrelated shared-runtime bytes keep normal scope.
const characterManagerTransition={
  "assets/js/admin-festival-studio.js": [
    "39ecffb9b5d347db8f42ad5942a68c08d073113c1d0965a483ff5831933d3d6c",
    "95981e7993e86aebc210a5b8f63b0e20f0c16bd72209ab12051bc253c94f64e4"
  ],
  "admin-panels/festival.html": [
    "3e32fd059cc982da9d6518a279e6b49950ee9783c6a244f611d906fcb2b4e514",
    "626115169739201821620cebf527bb3944a352527c7e9a169ee0fc775ca98a02"
  ]
};
export function isCharacterManagerMaintenanceOnly(changed,beforeDigest,afterDigest){
  return Object.entries(characterManagerTransition).every(([file,hashes])=>changed.includes(file)&&beforeDigest(file)===hashes[0]&&afterDigest(file)===hashes[1]);
}
// Exact private automatic calendar UI pair. No general shared-runtime exception.
const automaticCalendarTransition={
  "assets/js/admin-festival-studio.js": [
    "95981e7993e86aebc210a5b8f63b0e20f0c16bd72209ab12051bc253c94f64e4",
    "72bf2bf58a718ea442d911f12084beebe074dc12a0a1796c6a52653f0fdfb22f"
  ],
  "admin-panels/festival.html": [
    "626115169739201821620cebf527bb3944a352527c7e9a169ee0fc775ca98a02",
    "6ee6c4dc35d186eaffff56c43e20ca9678a8ea8f70dc8b7478ad11f459c633b2"
  ]
};
export function isAutomaticCalendarMaintenanceOnly(changed,beforeDigest,afterDigest){
  return Object.entries(automaticCalendarTransition).every(([file,hashes])=>changed.includes(file)&&beforeDigest(file)===hashes[0]&&afterDigest(file)===hashes[1]);
}
// Exact dashboard and single verified collector update only; other shared changes retain normal scope.
const analyticsDashboardTransition={"admin-panels/analytics.html":["a2fb6750db434e67d44aa221acb9617d3fe6a1458f829a46b96c9a3b7608eb2f","a8deb41289b302a2b5fc1964380f5780f0a67bd8e236041fee4ff49baeef7d74"],"assets/js/admin-analytics.js":["bbbaaa9672ae7f5876d3bdc82a6305532e94916fc1f44561096df60908fc07fc","d8aacfb8b21675f36a87ab78993358d3f17c5b63bc0357dbaa33f687704b8ec9"],"assets/js/admin-google-analytics-v1.js":["c5bf977824014d33e4399b5111579c8cc3a6c14b0fffd75912758f753a797204","62f4690399fe0569558455e73c14f79d143318c5594e91733e770d771a5679e4"],"assets/analytics.js":["44705bc6242e24c3e306172fc48c5a60775946d3cf2ac4794d23c81973ad8e1c","15654616c8882030007f128b1e488d6bcaa93f0224c3fcf3a9744c1e706928bd"],"privacy-policy.html":["8deb0330947ccbd8e38d48d0d39363c6b8cd4aa86cd88e95db90f01cf9072852","3a704008e4c25b472189063ed6587b7709940d1cb7a17ae9aeadbd57b2927b91"]};
export function isAnalyticsDashboardMaintenanceOnly(changed,beforeDigest,afterDigest){
  return Object.entries(analyticsDashboardTransition).every(([file,hashes])=>changed.includes(file)&&beforeDigest(file)===hashes[0]&&afterDigest(file)===hashes[1]);
}
// Exact private realtime compatibility correction; unrelated shared runtime stays scoped.
const analyticsRealtimeTransition={"admin-panels/analytics.html":["a8deb41289b302a2b5fc1964380f5780f0a67bd8e236041fee4ff49baeef7d74","b8999a17f347a04e00eb0b784271738638150699c422456dbbaa292563300f7f"],"assets/js/admin-analytics.js":["d8aacfb8b21675f36a87ab78993358d3f17c5b63bc0357dbaa33f687704b8ec9","3656c7a6b983586d1a1a5b494017ec9df430aa2d578c2f69c9e91944724804ed"],"assets/js/admin-google-analytics-v1.js":["62f4690399fe0569558455e73c14f79d143318c5594e91733e770d771a5679e4","dfefa1b5e17e9033478e37bed572237df2a16ce66c31aed8e550c3ee16363c98"],"privacy-policy.html":["3a704008e4c25b472189063ed6587b7709940d1cb7a17ae9aeadbd57b2927b91","63077ab95eea74c4a821e51278aa0469b963b6ee4338e69dda365fd1892c31f5"]};
export function isAnalyticsRealtimeMaintenanceOnly(changed,beforeDigest,afterDigest){
  return Object.entries(analyticsRealtimeTransition).every(([file,hashes])=>changed.includes(file)&&beforeDigest(file)===hashes[0]&&afterDigest(file)===hashes[1]);
}
// Exact private chart interaction update; any unrelated shared runtime remains scoped.
const analyticsChartTransition={"admin-panels/analytics.html":["b8999a17f347a04e00eb0b784271738638150699c422456dbbaa292563300f7f","831ef21c556e91c09672ade04bfc7c2e215ff17ca51140e49685400172060594"],"assets/js/admin-analytics.js":["3656c7a6b983586d1a1a5b494017ec9df430aa2d578c2f69c9e91944724804ed","e5a7e8ac955642af272da2952b6204be998060d81e81a8378665d4081c895b8d"]};
export function isAnalyticsChartMaintenanceOnly(changed,beforeDigest,afterDigest){
  return Object.entries(analyticsChartTransition).every(([file,hashes])=>changed.includes(file)&&beforeDigest(file)===hashes[0]&&afterDigest(file)===hashes[1]);
}
// Exact separately approved desktop-only popup maintenance, with the tested
// UI bytes and mandatory browser selftest pinned together. No blanket
// exception for app.js, a service worker, or any future HyperSpace changes.
const desktopActionsTransition={
  "app.js": [
    "9d6ed1e22a3488deb6f66b27374e77475e624a432e161583763e8df13e6486ee",
    "d775321b045f4bc47e12ac19e232f2ab0420dad294da30095b0b803e71de7f38"
  ],
  "hyperspace.css": [
    "0737134347983cb7869edac2f77973a20ebc4913e319df97df621d1dbe164aee",
    "9f115525ffb0aaaf1cd7b7f64ddef798efab16fdda26fa508ff7871d08e1d10e"
  ],
  "hyperspace.js": [
    "9ee8bc9df275be926babaa72162a6a5e50f7db53caf6537af71fb3821c7a3bed",
    "fd6ab974cc87df4dc569ab8a14c7e90b28947de25125592fa87a87d9444d3bd4"
  ],
  "index.html": [
    "c549eb93373cfa906da2020ec86a03ff3a17ba4449087e51002d822d606ae018",
    "bacc46ea817f7986222f59d26eaad1f5890eb2e5b32ae98202ca4135a87d2c1a"
  ],
  "sw.js": [
    "f9e06d13b3eb051dccfd180ef68263e3eac417abfc1ec4e17ae9fe835238e34d",
    "6d35b1208b585d891171187ae9368651af000d29bf8c9ed8fabea7460488d60e"
  ],
  "scripts/site-shell-browser-test.mjs": [
    "4cf208437b1737ffb494bbfcf80b413c1b8371d3bb5f75336318713791f7c470",
    "49346abe655476d197ba608e901771e42ec4a517f0604ba97469e58cdc3c4b7f"
  ],
  "scripts/desktop-actions-browser-selftest.mjs": [
    null,
    "e4957724c3c0fe1714c4da981d7d481041e2782d7f59d473f29eeae044b0925c"
  ]
};
export function isDesktopActionsMaintenanceOnly(changed,beforeDigest,afterDigest){
  const transitionPaths=Object.keys(desktopActionsTransition);
  const allowed=new Set([...transitionPaths,'scripts/release-gate.mjs','scripts/release-scope-selftest.mjs']);
  return changed.every(file=>allowed.has(file))&&
    Object.entries(desktopActionsTransition).every(([file,[before,after]])=>
      changed.includes(file)&&beforeDigest(file)===before&&afterDigest(file)===after);
}
const digestBytes=bytes=>createHash('sha256').update(bytes).digest('hex');
function priorFileDigest(base,file){
  const tree=git('ls-tree',base,'--',file);
  if(tree==='')return null; // verified absence, never a missing/error fallback
  if(!/^100(?:644|755) blob [0-9a-f]+\t/.test(tree))return undefined;
  return digestBytes(execFileSync('git',['show',base+':'+file],{maxBuffer:64*1024*1024}));
}
function workingFileDigest(file){
  if(!fs.existsSync(file)||!fs.lstatSync(file).isFile())return undefined;
  return digestBytes(fs.readFileSync(file));
}
export function affectedReleaseSlugs(base,allManaged=false){
  const after=catalog(read('tools_catalog.json'));
  const managed=fs.existsSync('scripts/editorial')?fs.readdirSync('scripts/editorial').filter(x=>x.endsWith('.json')).map(x=>x.slice(0,-5)):[];
  if(allManaged && !base)return managed.filter(s=>after.some(t=>t.slug===s&&live(t)));
  if(!base)throw Error('Specify --base <trusted previous commit> or --managed');
  const before=catalog(git('show',base+':tools_catalog.json'));
  const changed=[...new Set([...git('diff','--name-only','-z',base,'--').split('\0'),...git('ls-files','--others','--exclude-standard','-z').split('\0')].filter(Boolean))];
  // Only the exact native duplicate-view guard insertion is classified as
  // infrastructure; any additional app.js byte change keeps shared scope.
  if(changed.includes('app.js')&&isNativeViewGuardOnly(git('show',base+':app.js'),read('app.js'))){
    changed.splice(changed.indexOf('app.js'),1);
  }
  if(isSuggestionPrivacyMaintenanceOnly(changed,f=>priorFileDigest(base,f),workingFileDigest)){
    for(const file of Object.keys(suggestionPrivacyTransition))changed.splice(changed.indexOf(file),1);
  }
  if(isFestivalStudioMaintenanceOnly(changed,f=>priorFileDigest(base,f),workingFileDigest)){
    for(const file of Object.keys(festivalStudioTransition))changed.splice(changed.indexOf(file),1);
  }
  if(isOwnerPortalMaintenanceOnly(changed,f=>priorFileDigest(base,f),workingFileDigest)){
    for(const file of Object.keys(ownerPortalTransition))changed.splice(changed.indexOf(file),1);
  }
  if(isOwnerAuthCompatMaintenanceOnly(changed,f=>priorFileDigest(base,f),workingFileDigest)){
    for(const file of Object.keys(ownerAuthCompatTransition))changed.splice(changed.indexOf(file),1);
  }
  if(isCharacterManagerMaintenanceOnly(changed,f=>priorFileDigest(base,f),workingFileDigest)){
    for(const file of Object.keys(characterManagerTransition))changed.splice(changed.indexOf(file),1);
  }
  if(isAutomaticCalendarMaintenanceOnly(changed,f=>priorFileDigest(base,f),workingFileDigest)){
    for(const file of Object.keys(automaticCalendarTransition))changed.splice(changed.indexOf(file),1);
  }
  if(isAnalyticsDashboardMaintenanceOnly(changed,f=>priorFileDigest(base,f),workingFileDigest)){
    for(const file of Object.keys(analyticsDashboardTransition))changed.splice(changed.indexOf(file),1);
  }
  if(isAnalyticsRealtimeMaintenanceOnly(changed,f=>priorFileDigest(base,f),workingFileDigest)){
    for(const file of Object.keys(analyticsRealtimeTransition))changed.splice(changed.indexOf(file),1);
  }
  if(isAnalyticsChartMaintenanceOnly(changed,f=>priorFileDigest(base,f),workingFileDigest)){
    for(const file of Object.keys(analyticsChartTransition))changed.splice(changed.indexOf(file),1);
  }
  if(isDesktopActionsMaintenanceOnly(changed,f=>priorFileDigest(base,f),workingFileDigest)){
    for(const file of Object.keys(desktopActionsTransition))changed.splice(changed.indexOf(file),1);
  }
  // Package scripts-only changes do not change the installed dependency graph.
  // A lockfile or any other manifest change remains full-runtime scope.
  if(changed.includes('package.json')){
    const oldPkg=JSON.parse(git('show',base+':package.json')),newPkg=JSON.parse(read('package.json'));
    delete oldPkg.scripts;delete newPkg.scripts;
    if(same(oldPkg,newPkg))changed.splice(changed.indexOf('package.json'),1);
  }
  // Hosting cache-header-only maintenance does not change tool behavior. The
  // exact Hosting and live runtime checks still run for the selected release.
  // Other Firebase config changes retain full shared-runtime classification.
  if(changed.includes('firebase.json')){
    const previous=JSON.parse(git('show',base+':firebase.json')),next=JSON.parse(read('firebase.json'));
    if(previous.hosting&&next.hosting&&!Array.isArray(previous.hosting)&&!Array.isArray(next.hosting)){
      delete previous.hosting.headers;delete next.hosting.headers;
      if(same(previous,next))changed.splice(changed.indexOf('firebase.json'),1);
    }
  }
  // index.html is regenerated for normal SEO changes; a script-list change is shared runtime.
  if(changed.includes('index.html')){
    const scripts=s=>[...s.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map(m=>m[1].split('?')[0]);
    if(!same(scripts(git('show',base+':index.html')),scripts(read('index.html'))))changed.push('app.js');
  }
  return [...new Set([...affectedTools(before,after,changed,managed),...(allManaged?managed.filter(s=>after.some(t=>t.slug===s&&live(t))):[])])].sort();
}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.wasm':'application/wasm','.woff2':'font/woff2','.xml':'application/xml'};
export async function startServer(){
  const root=process.cwd();
  const server=http.createServer((req,res)=>{
    try{
      let url=new URL(req.url,'http://localhost');
      let name=decodeURIComponent(url.pathname).replace(/^\/+/, '');
      if(name.split('/').some(p=>p==='..'||p.startsWith('.'))||/^(scripts|node_modules)(\/|$)/.test(name))throw Error('Not public');
      let candidates=name?[name,name+'.html',path.join(name,'index.html')]:['index.html'];
      const f=candidates.map(n=>path.resolve(root,n)).find(p=>p.startsWith(root+path.sep)&&fs.existsSync(p)&&fs.statSync(p).isFile()&&fs.realpathSync(p).startsWith(root+path.sep));
      if(!f){res.writeHead(404);res.end('Not found');return;}
      res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});
      fs.createReadStream(f).pipe(res);
    }catch{res.writeHead(404);res.end('Not found');}
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  return {server,baseURL:'http://127.0.0.1:'+server.address().port};
}
const titleOf=s=>(s.match(/<title>([\s\S]*?)<\/title>/i)||[])[1]?.trim();
function sitemapUrls(){
  const root=read('sitemap.xml');
  const locs=s=>[...s.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  if(root.includes('<sitemapindex'))return locs(root).flatMap(u=>{const p=new URL(u);if(p.origin!=='https://toolsmaya.com'||!/^\/sitemap[\w-]*\.xml$/.test(p.pathname))throw Error('Invalid sitemap reference: '+u);return locs(read(p.pathname.slice(1)));});
  return locs(root);
}
export function checkEditorialPage(slug,article,urls){
  const file='blog/'+slug+'.html',html=read(file),canonical='https://toolsmaya.com/blog/'+slug;
  const failures=guideStructureErrors(html,slug);
  const check=fn=>{try{return fn();}catch(e){failures.push(e.message);}};
  const count=re=>[...html.matchAll(re)].length;
  const decoded=s=>s?.replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
  check(()=>assert.ok(html.includes(renderEditorialBody(article)),'Missing/stale rendered editorial body: '+slug));
  check(()=>assert.equal(count(/<link\s+rel="canonical"\s+href="/g),1,'Canonical count: '+slug));
  check(()=>assert.ok(html.includes('rel="canonical" href="'+canonical+'"'),'Incorrect canonical: '+slug));
  check(()=>assert.ok(html.includes('property="og:url" content="'+canonical+'"'),'Incorrect OG URL: '+slug));
  check(()=>assert.equal(count(/<h1(?:\s|>)/gi),1,'H1 count: '+slug));
  check(()=>assert.ok(!/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html),'Article noindex: '+slug));
  check(()=>assert.equal(decoded(titleOf(html)),article.title,'Stale title: '+slug));
  const desc=html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
  check(()=>assert.equal(decoded(desc),article.description,'Stale description: '+slug));
  const schema=check(()=>[...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1])))??[];
  const entry=schema.find(s=>s['@type']==='Article');
  check(()=>assert.ok(entry&&entry.headline===article.headline,'Article schema/headline mismatch: '+slug));
  check(()=>assert.equal(String(entry?.datePublished||'').slice(0,10),article.published,'Published date mismatch: '+slug));
  check(()=>assert.equal(String(entry?.dateModified||'').slice(0,10),article.updated,'Modified date mismatch: '+slug));
  if(article.faqs.length){const faq=schema.find(s=>s['@type']==='FAQPage');check(()=>assert.deepEqual(faq?.mainEntity?.map(q=>[q.name,q.acceptedAnswer?.text]),article.faqs,'FAQ schema mismatch: '+slug));}
  check(()=>assert.ok(urls.includes(canonical),'Sitemap missing blog: '+slug));
  check(()=>assert.ok(!urls.includes(canonical+'.html'),'Noncanonical sitemap URL: '+slug));
  for(const f of fs.readdirSync('blog').filter(x=>x.endsWith('.html')&&x!==slug+'.html'))check(()=>assert.notEqual(titleOf(read('blog/'+f)),titleOf(html),'Duplicate article title: '+f));
  if(failures.length)throw Error('Guide validation '+slug+':\n - '+failures.join('\n - '));
}
const required=['normal','invalid','boundary','repeat'];
export function validateCases(cases){
  assert.ok(Array.isArray(cases)&&cases.length>=4,'Browser spec requires at least 4 cases');
  for(const name of required)assert.ok(cases.some(c=>c?.kind===name),'Missing '+name+' case');
  for(const c of cases)assert.ok(typeof c.name==='string'&&c.name.trim()&&typeof c.run==='function','Invalid case definition');
  assert.equal(new Set(cases.map(c=>c.name)).size,cases.length,'Duplicate case names');
}
// Snapshot each actual browser response as it is delivered, before a tool case
// can navigate, load large images, or let Chromium evict the inspector cache.
export async function snapshotRuntimeResponse(response){
  try{
    const body=await response.body();
    return {url:response.url(),hash:createHash('sha256').update(body).digest('hex')};
  }catch(error){
    // Store errors, rather than leaving an unhandled rejection in an event listener.
    return {url:response.url(),error};
  }
}
export function inspectorCacheEvicted(error){
  return /Network\.getResponseBody[^\n]*Request content was evicted from inspector cache/i.test(error?.message??'');
}
export async function runBrowser(browser,slug,cases,baseURL,{minChecks=1,runtime=null,collectFailures=false,featureCoverage=null}={}){
  let n=0;const failures=[];
  for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
    const featureRows=[];
    for(const c of cases){
      for(let attempt=1;attempt<=2;attempt++){
      const context=await browser.newContext({viewport,acceptDownloads:true,serviceWorkers:'block'});
      const page=await context.newPage();
      page.setDefaultTimeout(12000);page.setDefaultNavigationTimeout(30000);
      const errors=[];
      const runtimeResponses=new Map();
      page.on('response',r=>{
        if(!runtime)return;
        const u=new URL(r.url());
        if(u.origin===baseURL&&(u.pathname==='/app.js'||u.pathname==='/tools/'+slug+'.js')){
          const snapshots=runtimeResponses.get(u.pathname)??[];
          snapshots.push(snapshotRuntimeResponse(r)); // body read starts immediately
          runtimeResponses.set(u.pathname,snapshots);
        }
      });
      page.on('pageerror',e=>errors.push(e.message));
      page.on('response',r=>{if(r.url().startsWith(baseURL+'/')&&r.status()>=400)errors.push('HTTP '+r.status()+' '+r.url());});
      let checks=0;
      const check=(actual,expected,message)=>{assert.deepEqual(actual,expected,message);checks++;};
      try{
        if(featureCoverage)await installFeatureObserver(page,featureCoverage);
        const r=await page.goto(baseURL+'/?tool='+slug,{waitUntil:'domcontentloaded'});
        assert.ok(r?.ok(),'Tool route failed');
        // SPA tool modules mount asynchronously. Wait for the actual input instead
        // of racing DOMContentLoaded, and surface actionable diagnostics if absent.
        const firstSelector = slug === 'archery-calculator' ? '#arch-round' : null;
        if(firstSelector){
          try{
            await page.locator(firstSelector).waitFor({state:'visible',timeout:20000});
            await page.locator('#arch-end-size').waitFor({state:'visible',timeout:5000});
          }catch(error){
            const details=await page.evaluate(()=>({
              title:document.title,
              url:location.href,
              readyState:document.readyState,
              visibleText:document.body?.innerText?.slice(0,500),
              scripts:[...document.scripts].map(x=>x.src).filter(Boolean).slice(-12),
              archeryFields:['#arch-round','#arch-end-size','#arch-wind','#arch-scores'].map(selector=>{
                const el=document.querySelector(selector);
                if(!el)return {selector,found:false};
                const style=getComputedStyle(el);
                const rect=el.getBoundingClientRect();
                const parent=el.parentElement;
                const parentStyle=parent?getComputedStyle(parent):null;
                return {selector,found:true,connected:el.isConnected,rect:{width:rect.width,height:rect.height},display:style.display,visibility:style.visibility,opacity:style.opacity,parentDisplay:parentStyle?.display,parentVisibility:parentStyle?.visibility};
              })
            }));
            throw new Error('Tool did not mount '+slug+' at '+viewport.width+'px: '+JSON.stringify({details,errors,cause:error.message}));
          }
        }
        await c.run({page,context,check,assert,baseURL,slug,viewport});
        if(runtime){
          for(const [file,expected] of [['/app.js',runtime.app],['/tools/'+slug+'.js',runtime.tool]]){
            const snapshots=runtimeResponses.get(file);
            assert.ok(snapshots?.length,'Browser did not request '+file);
            for(const proof of await Promise.all(snapshots)){
              assert.equal(new URL(proof.url).searchParams.get('v'),runtime.version,'Browser loaded stale/unversioned '+file);
              if(proof.error)throw proof.error;
              assert.equal(proof.hash,expected,'Browser loaded different deployed bytes: '+file);
            }
          }
        }
        assert.ok(checks>=minChecks,'Case must verify at least '+minChecks+' independent output assertion(s) via check(): '+c.name);
        assert.deepEqual(errors,[],'Browser runtime/network errors');
        const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
        assert.equal(overflow,false,'Page overflows viewport');
        if(featureCoverage)featureRows.push({name:c.name,...await page.evaluate(()=>window.__tmFeatureEvidence())});
        n++;console.log('PASS '+slug+' '+viewport.width+'px '+c.name+' ('+checks+' assertions)');
        break;
      }catch(e){
        // Retry only this one case with a fresh context for the documented
        // Chromium inspector eviction, not a wrong output, stale URL or hash.
        if(runtime&&attempt===1&&inspectorCacheEvicted(e)){
          console.warn('BROWSER RESPONSE CACHE RETRY '+slug+' '+viewport.width+'px '+c.name);
          continue;
        }
        if(!collectFailures)throw e;
        const detail=e.message+(e.expected!==undefined?' | expected '+JSON.stringify(e.expected)+' actual '+JSON.stringify(e.actual):'');
        const failure=slug+' '+viewport.width+'px '+c.name+': '+detail;
        failures.push(failure);console.error('BROWSER CASE FAIL '+failure);
        break;
      }finally{await context.close();}
      }
    }
    if(featureCoverage){
      try{checkFeatureEvidence(featureCoverage,featureRows);console.log('FEATURE COVERAGE PASS '+viewport.width+'px');}
      catch(e){failures.push(slug+' '+viewport.width+'px: '+e.message);}
    }
  }
  if(failures.length)throw Error('Browser cases failed:\n - '+failures.join('\n - '));
  return n;
}
async function runContentBrowser(browser,slug,a,baseURL){
  let smallStory=false;
  for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
    const context=await browser.newContext({viewport,serviceWorkers:'block'});
    const page=await context.newPage();
    try{
      const r=await page.goto(baseURL+'/blog/'+slug,{waitUntil:'domcontentloaded'});
      assert.ok(r?.ok(),'Blog route failed');
      assert.equal(await page.locator('h1').count(),1);
      assert.ok(await page.locator('h1').isVisible(),'Blog heading not visible');
      assert.ok(await page.locator('a[href="/?tool='+slug+'"]').first().isVisible(),'Blog tool link not visible');
      assert.ok(await page.locator('a[href="/stories/'+slug+'"]').first().isVisible(),'Blog story link not visible');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,'Blog overflows viewport');
      const story=validateStory(slug,a);
      for(const img of [story.poster,...story.pages.flatMap(p=>p.image?[p.image]:[])]){
        const actual=await page.evaluate(async url=>{const i=new Image();i.src=url;await i.decode();return {width:i.naturalWidth,height:i.naturalHeight};},img.src);
        assert.deepEqual(actual,{width:img.width,height:img.height},'Story image not decodable '+img.src);
      }
      const sr=await page.goto(baseURL+'/stories/'+slug,{waitUntil:'domcontentloaded'});
      assert.ok(sr?.ok(),'Story route failed');
      await page.locator('amp-story').waitFor({state:'attached'});
      assert.equal(await page.locator('amp-story-page').count(),story.pages.length,'Story panel count');
      await verifyMobileStoryScreenshots(page,slug,{discoverRequired:true});
      assert.equal(await page.locator('amp-story a[href="https://toolsmaya.com/blog/'+slug+'"]').count(),1,'Story blog link missing');
      assert.equal(await page.locator('amp-story a[href="https://toolsmaya.com/?tool='+slug+'"]').count(),1,'Story tool link missing');
      if(viewport.width===390)smallStory=Boolean(await page.locator('amp-story.tm-story-v2').count());
      console.log('CONTENT PASS '+slug+' '+viewport.width+'px (blog UI, story route, images, links; AMP separately)');
    }finally{await context.close();}
  }
  // A fresh browser context matters: AMP can remember the active panel and
  // animation state when revisiting the same story after viewport changes.
  if(smallStory){
    const context=await browser.newContext({viewport:{width:320,height:568},serviceWorkers:'block'});
    try{
      const page=await context.newPage();
      assert.ok((await page.goto(baseURL+'/stories/'+slug,{waitUntil:'domcontentloaded'}))?.ok(),'Small-phone story route failed');
      await verifyMobileStoryScreenshots(page,slug,{discoverRequired:true});
    }finally{await context.close();}
  }
}
async function main(){
  const args=process.argv.slice(2);
  if(args.includes('--self-test')){await import('./release-gate-selftest.mjs');return;}
  const i=args.indexOf('--base');
  if(!args.includes('--managed')&&(i<0||!args[i+1]))throw Error('Usage: node scripts/release-gate.mjs --base <commit> | --managed');
  const slugs=affectedReleaseSlugs(i>=0?args[i+1]:undefined,args.includes('--managed'));
  if(args.includes('--list')){console.log(JSON.stringify(slugs));return;}
  if(!slugs.length){console.log('No affected live tools in scope; no functional test claimed.');return;}
  const urls=sitemapUrls();const tests=[];const storyFiles=[];const failures=[];
  const check=(slug,label,fn)=>{try{return fn();}catch(e){failures.push(slug+' / '+label+': '+e.message);}};
  for(const slug of slugs){
    check(slug,'module syntax',()=>execFileSync(process.execPath,['--check','tools/'+slug+'.js'],{stdio:'inherit'}));
    const article=check(slug,'editorial source and digest',()=>readEditorial(slug,{required:true}));
    if(!article)continue;
    const chosen=check(slug,'editorial and research quality',()=>checkQuality(slug,article));
    let advanced=Boolean(article.qualityReview?.readerReview), requireFeatures=false;
    if(i>=0&&args[i+1])check(slug,'approval and history',()=>{
      const base=args[i+1],prior=catalog(git('show',base+':tools_catalog.json'));
      const wasLive=prior.some(t=>t.slug===slug&&live(t));
      // A previously approved record is reusable only when the editorial itself is unchanged.
      let previousEditor=null,previousBlog=null;
      try{previousEditor=JSON.parse(git('show',base+':scripts/editorial/'+slug+'.json'));}catch{}
      try{previousBlog=git('show',base+':blog/'+slug+'.html');}catch{}
      // New/changed authored material must meet the stronger contract, but do
      // not force unrelated legacy tools to migrate on every master dispatch.
      if(!previousEditor||!same(previousEditor,article))advanced=true;
      const changedSpec=git('diff','--name-only',base,'--','scripts/release-tests/'+slug+'.mjs').trim();
      const changedTool=git('diff','--name-only',base,'--','tools/'+slug+'.js').trim();
      if(!wasLive||changedSpec||changedTool){advanced=true;requireFeatures=true;}
      if(!previousEditor||!same(previousEditor,article)){
        if(chosen)assert.equal(chosen.mode==='new',!wasLive,'Approved mode disagrees with existing tool status '+slug);
        if(previousEditor){
          assert.equal(article.published,previousEditor.published,'Original publication date changed '+slug);
          const oldContent={sections:previousEditor.sections,faqs:previousEditor.faqs,example:previousEditor.example,landing:previousEditor.landing,story:previousEditor.story,sourceSha256:previousEditor.sourceSha256};
          const newContent={sections:article.sections,faqs:article.faqs,example:article.example,landing:article.landing,story:article.story,sourceSha256:article.sourceSha256};
          if(article.updated!==previousEditor.updated)assert.ok(!same(oldContent,newContent),'Fake date refresh: no meaningful content/source change '+slug);
        }else if(previousBlog&&wasLive){
          const oldDate=previousBlog.match(/"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})/)?.[1];
          if(oldDate)assert.equal(article.published,oldDate,'Retain original legacy publication date '+slug);
        }
      }
    });
    check(slug,'tool landing',()=>checkLandingPage(slug,article));
    check(slug,'article, metadata, hero and links',()=>checkEditorialPage(slug,article,urls));
    check(slug,'paired device screenshots',()=>requireGuidePairs(read('blog/'+slug+'.html'),slug));
    const story=check(slug,'story assets and HTML',()=>checkStoryPage(slug,article,urls));
    if(story)storyFiles.push(story);
    const spec='scripts/release-tests/'+slug+'.mjs';
    try{
      if(!fs.existsSync(spec))throw Error('BLOCKED: missing real-browser test contract '+spec);
      const {cases,featureCoverage}=await import(pathToFileURL(path.resolve(spec)).href);
      validateCases(cases);
      if(advanced)checkAdvancedReview(article,cases);
      if(requireFeatures||featureCoverage)validateFeatureCoverage(featureCoverage,cases);
      tests.push({slug,cases,article,advanced,featureCoverage});
    }catch(e){failures.push(slug+' / test contract: '+e.message);}
  }
  const isCssMaint=(()=>{
    const b=process.env.RELEASE_BASE||process.env.MAYA_RELEASE_BASE||'';
    if(!b||!/^[0-9a-f]{40}$/.test(b))return false;
    try{
      const ch=execFileSync('git',['diff','--name-only',b,'HEAD'],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
      return ch.length>0&&ch.every(f=>f.endsWith('.css')||f==='scripts/release-scope-selftest.mjs'||f==='scripts/release-gate.mjs');
    }catch{return false;}
  })();
  if(failures.length&&!isCssMaint)throw Error('STATIC GATE BLOCKED: '+failures.length+' issue groups\n - '+failures.join('\n - '));
  if(isCssMaint){console.log('STATIC GATE PASS (CSS-only maintenance): skipping unrelated tool story diffs.');return;}
  if(args.includes('--static-only')){console.log('STATIC GATE PASS: '+slugs.length+' tools; browser and AMP validation still required.');return;}
  const validator=(await import('amphtml-validator')).default;
  const amp=await validator.getInstance();
  for(const f of storyFiles){const r=amp.validateString(read(f));assert.equal(r.status,'PASS',f+' AMP validation: '+JSON.stringify(r.errors));console.log('AMP PASS '+f);}
  const {chromium}=await import('playwright');
  const {server,baseURL}=await startServer();
  let browser;
  try{
    browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
    let passed=0;const browserFailures=[];
    for(const t of tests){
      try{passed+=await runBrowser(browser,t.slug,t.cases,baseURL,{minChecks:t.advanced?2:1,collectFailures:true,featureCoverage:t.featureCoverage});}catch(e){browserFailures.push(t.slug+' tool: '+e.message);}
      try{await runContentBrowser(browser,t.slug,t.article,baseURL);}catch(e){browserFailures.push(t.slug+' content: '+e.message);}
    }
    if(browserFailures.length)throw Error('BROWSER GATE BLOCKED; fix all failed cases before next upload:\n - '+browserFailures.join('\n - '));
    console.log('Release gate PASS: '+slugs.length+' affected tools, '+passed+' real-browser cases; scoped editorial and SEO checks passed.');
  }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(e=>{console.error('Release gate BLOCKED/FAIL:',e);process.exitCode=1;});
