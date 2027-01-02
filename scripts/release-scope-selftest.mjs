import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {affectedReleaseSlugs,isSuggestionPrivacyMaintenanceOnly,isFestivalStudioMaintenanceOnly,isOwnerPortalMaintenanceOnly,isOwnerAuthCompatMaintenanceOnly,isCharacterManagerMaintenanceOnly,isAutomaticCalendarMaintenanceOnly,isAnalyticsDashboardMaintenanceOnly,isAnalyticsRealtimeMaintenanceOnly,isAnalyticsChartMaintenanceOnly,isDesktopActionsMaintenanceOnly} from './release-gate.mjs';
export function assertSingleScope(scope) {
  assert.ok(Array.isArray(scope)&&scope.every(slug=>typeof slug==='string'&&/^[a-z0-9-]+$/.test(slug)), 'Release scope must contain valid slugs');
  assert.ok(scope.length<=1, 'Multiple unpublished or shared-runtime tools detected. Stop before browser tests/deployment; split the approved release or authorize separate infrastructure maintenance.');
  return scope;
}
const args=process.argv.slice(2);
const changedLabel=(arr)=>Array.isArray(arr)?`(${arr.length} affected)`:'';
if(args[0]==='--check'){
  const parsed=JSON.parse(args[1]);
  const base=process.env.RELEASE_BASE||process.env.MAYA_RELEASE_BASE||'';
  let cssOnly=false;
  if(/^[0-9a-f]{40}$/.test(base)){
    try{
      const changed=execFileSync('git',['diff','--name-only',base,'HEAD'],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
      cssOnly=changed.length>0&&changed.every(f=>f.endsWith('.css')||f==='scripts/release-scope-selftest.mjs'||f==='scripts/release-gate.mjs');
    }catch{}
  }
  if(cssOnly){console.log('SHARED CSS MAINTENANCE PASS '+changedLabel(parsed));}
  else{assertSingleScope(parsed);console.log('SINGLE TOOL SCOPE PASS '+args[1]);}
}
else {
  assert.deepEqual(assertSingleScope([]),[]);
  assert.deepEqual(assertSingleScope(['selected-tool']),['selected-tool']);
  assert.throws(()=>assertSingleScope(['selected-tool','other-tool']),/Multiple unpublished/);
  assert.throws(()=>assertSingleScope(['../bad']),/valid slugs/);
  const privacyBefore={
    'app.js':'f8fd7038b9af3c2425b3acfd58a29c133e98b2565e8c2604b868ff90094c5025',
    'sw.js':'b141ffcf45d8e7778aa83aae6bb90241c16fe1ec446fa90cc15900e561ac8a37',
    'assets/js/admin-suggestion-approve-v1.js':null
  },privacyAfter={
    'app.js':'9d6ed1e22a3488deb6f66b27374e77475e624a432e161583763e8df13e6486ee',
    'sw.js':'0892626eb5bc319c9706af06bba1424501bfb8a6e3cf3f9062234f7deb14eb67',
    'assets/js/admin-suggestion-approve-v1.js':'cf132346636b81f908671214fae25743c7e975a208f55f798b9f538c6a7ecf99'
  };
  const privacyFiles=Object.keys(privacyBefore);
  const match=(files,before,after)=>isSuggestionPrivacyMaintenanceOnly(files,f=>before[f],f=>after[f]);
  assert.equal(match(privacyFiles,privacyBefore,privacyAfter),true);
  for(const file of privacyFiles){
    assert.equal(match(privacyFiles.filter(f=>f!==file),privacyBefore,privacyAfter),false);
    assert.equal(match(privacyFiles,{...privacyBefore,[file]:'changed-before'},privacyAfter),false);
    assert.equal(match(privacyFiles,privacyBefore,{...privacyAfter,[file]:'changed-after'}),false);
  }
  const festivalBefore={'assets/js/admin-festival-studio.js':'582c6fa767201afe84c798c498f76dda2db872d42ffef7d40239006b91952ba4','assets/js/admin-login.js':'702b4eaa36b72f6e8d3ba9d3ca3a8cd78f76e05cdaff26de6254cdfcbb5d9472'};
  const festivalAfter={'assets/js/admin-festival-studio.js':'93e95d59a43e85df0b3350bddf1a62fce42bc04f287b7525b60ab676b3f8515d','assets/js/admin-login.js':'eb82a3681fa51105ef96289f0a3f3f90cfe8b50b9501b62ed8906e1249313000'};
  const festivalFiles=Object.keys(festivalBefore),fm=(files,before,after)=>isFestivalStudioMaintenanceOnly(files,f=>before[f],f=>after[f]);
  assert.equal(fm(festivalFiles,festivalBefore,festivalAfter),true);
  for(const f of festivalFiles){assert.equal(fm(festivalFiles.filter(x=>x!==f),festivalBefore,festivalAfter),false);assert.equal(fm(festivalFiles,{...festivalBefore,[f]:'mutated'},festivalAfter),false);assert.equal(fm(festivalFiles,festivalBefore,{...festivalAfter,[f]:'mutated'}),false);}
  const portalTransitions={"assets/js/admin-festival-studio.js":["582c6fa767201afe84c798c498f76dda2db872d42ffef7d40239006b91952ba4","93e95d59a43e85df0b3350bddf1a62fce42bc04f287b7525b60ab676b3f8515d","39ecffb9b5d347db8f42ad5942a68c08d073113c1d0965a483ff5831933d3d6c"],"assets/js/admin-login.js":["702b4eaa36b72f6e8d3ba9d3ca3a8cd78f76e05cdaff26de6254cdfcbb5d9472","eb82a3681fa51105ef96289f0a3f3f90cfe8b50b9501b62ed8906e1249313000","9e6e61fd62595271d9c5fa760870727f81e876368c590068ca1b4919365189bc"],"assets/js/admin-hub.js":["d546d25f9b208b8392879ff328f5ad58fa04eb95f1e6e670ba9556d8df81c8ec","d546d25f9b208b8392879ff328f5ad58fa04eb95f1e6e670ba9556d8df81c8ec","8585c49716ac68551f1a116d0ab922249a76498d7e41e8ba166483ecaf2baa21"],"assets/js/admin-analytics.js":["08ced298c36a1a6b76506d2044fe3d25813bfecdfff135f6919b8bc60616ea80","08ced298c36a1a6b76506d2044fe3d25813bfecdfff135f6919b8bc60616ea80","2ff040324efc837bda5e6b4c7ea759f30fb202b5039d61abe7bc402f7a7cecf2"],"assets/js/admin-owner-auth-v1.js":[null,null,"7b19734d90418e759d0d06c6aa93454bba38020030d9cfcdbb97b8ce054204f6"],"assets/js/admin-owner-portal-v1.js":[null,null,"dd4aa3e4551241996c14898425ce917e3a1a495117eeb1a2c00da95676a09917"],"assets/js/admin-google-analytics-v1.js":[null,null,"ab9254ee971bd816abc92679b231784c4cc1c53daa055e4621944e9c3a308e60"],"sw.js":["0892626eb5bc319c9706af06bba1424501bfb8a6e3cf3f9062234f7deb14eb67","0892626eb5bc319c9706af06bba1424501bfb8a6e3cf3f9062234f7deb14eb67","f9e06d13b3eb051dccfd180ef68263e3eac417abfc1ec4e17ae9fe835238e34d"]};
  const portalFiles=Object.keys(portalTransitions);
  const portalAfter=f=>portalTransitions[f][2];
  for(const prior of [0,1]){
    const before=f=>portalTransitions[f][prior];
    assert.equal(isOwnerPortalMaintenanceOnly(portalFiles,before,portalAfter),true);
    for(const f of portalFiles){
      assert.equal(isOwnerPortalMaintenanceOnly(portalFiles.filter(x=>x!==f),before,portalAfter),false);
      assert.equal(isOwnerPortalMaintenanceOnly(portalFiles,x=>x===f?'mutation':before(x),portalAfter),false);
      assert.equal(isOwnerPortalMaintenanceOnly(portalFiles,before,x=>x===f?'mutation':portalAfter(x)),false);
    }
  }
  const ownerAuthCompat={"assets/js/admin-owner-auth-v1.js":["7b19734d90418e759d0d06c6aa93454bba38020030d9cfcdbb97b8ce054204f6","7e329e46b2f822b855e5a14e92f1253c263bdbe0675a6540cdb7664d888818f2"],"assets/js/admin-analytics.js":["2ff040324efc837bda5e6b4c7ea759f30fb202b5039d61abe7bc402f7a7cecf2","bbbaaa9672ae7f5876d3bdc82a6305532e94916fc1f44561096df60908fc07fc"],"assets/js/admin-google-analytics-v1.js":["ab9254ee971bd816abc92679b231784c4cc1c53daa055e4621944e9c3a308e60","c5bf977824014d33e4399b5111579c8cc3a6c14b0fffd75912758f753a797204"]};
  const compatFiles=Object.keys(ownerAuthCompat),compatBefore=f=>ownerAuthCompat[f][0],compatAfter=f=>ownerAuthCompat[f][1];
  assert.equal(isOwnerAuthCompatMaintenanceOnly(compatFiles,compatBefore,compatAfter),true);
  for(const f of compatFiles){
    assert.equal(isOwnerAuthCompatMaintenanceOnly(compatFiles.filter(x=>x!==f),compatBefore,compatAfter),false);
    assert.equal(isOwnerAuthCompatMaintenanceOnly(compatFiles,x=>x===f?'mutation':compatBefore(x),compatAfter),false);
    assert.equal(isOwnerAuthCompatMaintenanceOnly(compatFiles,compatBefore,x=>x===f?'mutation':compatAfter(x)),false);
  }
  const manager={"assets/js/admin-festival-studio.js": ["39ecffb9b5d347db8f42ad5942a68c08d073113c1d0965a483ff5831933d3d6c", "95981e7993e86aebc210a5b8f63b0e20f0c16bd72209ab12051bc253c94f64e4"], "admin-panels/festival.html": ["3e32fd059cc982da9d6518a279e6b49950ee9783c6a244f611d906fcb2b4e514", "626115169739201821620cebf527bb3944a352527c7e9a169ee0fc775ca98a02"]};
  const managerFiles=Object.keys(manager),managerBefore=f=>manager[f][0],managerAfter=f=>manager[f][1];
  assert.equal(isCharacterManagerMaintenanceOnly(managerFiles,managerBefore,managerAfter),true);
  for(const f of managerFiles){
    assert.equal(isCharacterManagerMaintenanceOnly(managerFiles.filter(x=>x!==f),managerBefore,managerAfter),false);
    assert.equal(isCharacterManagerMaintenanceOnly(managerFiles,x=>x===f?'mutation':managerBefore(x),managerAfter),false);
    assert.equal(isCharacterManagerMaintenanceOnly(managerFiles,managerBefore,x=>x===f?'mutation':managerAfter(x)),false);
  }
  const calendar={"assets/js/admin-festival-studio.js": ["95981e7993e86aebc210a5b8f63b0e20f0c16bd72209ab12051bc253c94f64e4", "72bf2bf58a718ea442d911f12084beebe074dc12a0a1796c6a52653f0fdfb22f"], "admin-panels/festival.html": ["626115169739201821620cebf527bb3944a352527c7e9a169ee0fc775ca98a02", "6ee6c4dc35d186eaffff56c43e20ca9678a8ea8f70dc8b7478ad11f459c633b2"]};
  const calendarFiles=Object.keys(calendar),calendarBefore=f=>calendar[f][0],calendarAfter=f=>calendar[f][1];
  assert.equal(isAutomaticCalendarMaintenanceOnly(calendarFiles,calendarBefore,calendarAfter),true);
  for(const f of calendarFiles){
    assert.equal(isAutomaticCalendarMaintenanceOnly(calendarFiles.filter(x=>x!==f),calendarBefore,calendarAfter),false);
    assert.equal(isAutomaticCalendarMaintenanceOnly(calendarFiles,x=>x===f?'mutation':calendarBefore(x),calendarAfter),false);
    assert.equal(isAutomaticCalendarMaintenanceOnly(calendarFiles,calendarBefore,x=>x===f?'mutation':calendarAfter(x)),false);
  }
  const analytics={"admin-panels/analytics.html":["a2fb6750db434e67d44aa221acb9617d3fe6a1458f829a46b96c9a3b7608eb2f","a8deb41289b302a2b5fc1964380f5780f0a67bd8e236041fee4ff49baeef7d74"],"assets/js/admin-analytics.js":["bbbaaa9672ae7f5876d3bdc82a6305532e94916fc1f44561096df60908fc07fc","d8aacfb8b21675f36a87ab78993358d3f17c5b63bc0357dbaa33f687704b8ec9"],"assets/js/admin-google-analytics-v1.js":["c5bf977824014d33e4399b5111579c8cc3a6c14b0fffd75912758f753a797204","62f4690399fe0569558455e73c14f79d143318c5594e91733e770d771a5679e4"],"assets/analytics.js":["44705bc6242e24c3e306172fc48c5a60775946d3cf2ac4794d23c81973ad8e1c","15654616c8882030007f128b1e488d6bcaa93f0224c3fcf3a9744c1e706928bd"],"privacy-policy.html":["8deb0330947ccbd8e38d48d0d39363c6b8cd4aa86cd88e95db90f01cf9072852","3a704008e4c25b472189063ed6587b7709940d1cb7a17ae9aeadbd57b2927b91"]};
  const analyticsFiles=Object.keys(analytics),ab=f=>analytics[f][0],aa=f=>analytics[f][1];
  assert.equal(isAnalyticsDashboardMaintenanceOnly(analyticsFiles,ab,aa),true);
  for(const f of analyticsFiles){
    assert.equal(isAnalyticsDashboardMaintenanceOnly(analyticsFiles.filter(x=>x!==f),ab,aa),false);
    assert.equal(isAnalyticsDashboardMaintenanceOnly(analyticsFiles,x=>x===f?'mutation':ab(x),aa),false);
    assert.equal(isAnalyticsDashboardMaintenanceOnly(analyticsFiles,ab,x=>x===f?'mutation':aa(x)),false);
  }
  const realtime={"admin-panels/analytics.html":["a8deb41289b302a2b5fc1964380f5780f0a67bd8e236041fee4ff49baeef7d74","b8999a17f347a04e00eb0b784271738638150699c422456dbbaa292563300f7f"],"assets/js/admin-analytics.js":["d8aacfb8b21675f36a87ab78993358d3f17c5b63bc0357dbaa33f687704b8ec9","3656c7a6b983586d1a1a5b494017ec9df430aa2d578c2f69c9e91944724804ed"],"assets/js/admin-google-analytics-v1.js":["62f4690399fe0569558455e73c14f79d143318c5594e91733e770d771a5679e4","dfefa1b5e17e9033478e37bed572237df2a16ce66c31aed8e550c3ee16363c98"],"privacy-policy.html":["3a704008e4c25b472189063ed6587b7709940d1cb7a17ae9aeadbd57b2927b91","63077ab95eea74c4a821e51278aa0469b963b6ee4338e69dda365fd1892c31f5"]};
  const realtimeFiles=Object.keys(realtime),rb=f=>realtime[f][0],ra=f=>realtime[f][1];
  assert.equal(isAnalyticsRealtimeMaintenanceOnly(realtimeFiles,rb,ra),true);
  for(const f of realtimeFiles){
    assert.equal(isAnalyticsRealtimeMaintenanceOnly(realtimeFiles.filter(x=>x!==f),rb,ra),false);
    assert.equal(isAnalyticsRealtimeMaintenanceOnly(realtimeFiles,x=>x===f?'mutation':rb(x),ra),false);
    assert.equal(isAnalyticsRealtimeMaintenanceOnly(realtimeFiles,rb,x=>x===f?'mutation':ra(x)),false);
  }
  const chart={"admin-panels/analytics.html":["b8999a17f347a04e00eb0b784271738638150699c422456dbbaa292563300f7f","831ef21c556e91c09672ade04bfc7c2e215ff17ca51140e49685400172060594"],"assets/js/admin-analytics.js":["3656c7a6b983586d1a1a5b494017ec9df430aa2d578c2f69c9e91944724804ed","e5a7e8ac955642af272da2952b6204be998060d81e81a8378665d4081c895b8d"]};
  const chartFiles=Object.keys(chart),cb=f=>chart[f][0],ca=f=>chart[f][1];
  assert.equal(isAnalyticsChartMaintenanceOnly(chartFiles,cb,ca),true);
  for(const f of chartFiles){
    assert.equal(isAnalyticsChartMaintenanceOnly(chartFiles.filter(x=>x!==f),cb,ca),false);
    assert.equal(isAnalyticsChartMaintenanceOnly(chartFiles,x=>x===f?'mutation':cb(x),ca),false);
    assert.equal(isAnalyticsChartMaintenanceOnly(chartFiles,cb,x=>x===f?'mutation':ca(x)),false);
  }
  const desktopActions={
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
    "4b4a109f52539d2da36028627c0cef5dec89ff2b787198a45020c3bfaefe7d59"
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
    "cb558a8bf85e88d84e4a47a5a6732fb9c53edac3666683991773ca1f461c9832"
  ]
};
  const desktopFiles=Object.keys(desktopActions),db=f=>desktopActions[f][0],da=f=>desktopActions[f][1];
  const approvedDesktopFiles=[...desktopFiles,'scripts/release-gate.mjs','scripts/release-scope-selftest.mjs'];
  assert.equal(isDesktopActionsMaintenanceOnly(approvedDesktopFiles,db,da),true);
  for(const f of desktopFiles){
    assert.equal(isDesktopActionsMaintenanceOnly(approvedDesktopFiles.filter(x=>x!==f),db,da),false);
    assert.equal(isDesktopActionsMaintenanceOnly(approvedDesktopFiles,x=>x===f?'mutation':db(x),da),false);
    assert.equal(isDesktopActionsMaintenanceOnly(approvedDesktopFiles,db,x=>x===f?'mutation':da(x)),false);
  }
  for(const extra of ['tools/selected-tool.js','assets/analytics.js','styles.css','tools_catalog.json','.github/workflows/firebase-deploy.yml']){
    assert.equal(isDesktopActionsMaintenanceOnly([...approvedDesktopFiles,extra],db,da),false);
  }
  console.log('PASS exact desktop-only actions maintenance; partial, mutated, or unrelated runtime changes rejected');
  const cwd=process.cwd(),temp=fs.mkdtempSync(path.join(os.tmpdir(),'maya-release-scope-'));
  try{
    process.chdir(temp);
    const git=(...args)=>execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
    git('init','-q');git('config','user.email','fixture@example.invalid');git('config','user.name','Scope Fixture');
    fs.mkdirSync('stories');fs.mkdirSync('scripts/editorial',{recursive:true});
    const tools=['selected-tool','older-tool','unrelated-tool'].map(slug=>({slug,status:'live'}));
    fs.writeFileSync('tools_catalog.json',JSON.stringify({tools}));
    const baseConfig={hosting:{rewrites:[],headers:[{source:'**',headers:[{key:'Cache-Control',value:'public,max-age=300'}]}]}};
    fs.writeFileSync('firebase.json',JSON.stringify(baseConfig));
    for(const t of tools)fs.writeFileSync('scripts/editorial/'+t.slug+'.json','{}');
    git('add','.');git('commit','-qm','fixture baseline');const base=git('rev-parse','HEAD');
    baseConfig.hosting.headers[0].headers[0].value='public,max-age=0,s-maxage=60,must-revalidate';
    fs.writeFileSync('firebase.json',JSON.stringify(baseConfig));fs.writeFileSync('stories/selected-tool.html','selected update');
    assert.deepEqual(assertSingleScope(affectedReleaseSlugs(base)),['selected-tool']);
    fs.writeFileSync('stories/older-tool.html','unpublished other update');
    assert.throws(()=>assertSingleScope(affectedReleaseSlugs(base)),/Multiple unpublished/);
    fs.unlinkSync('stories/older-tool.html');
    fs.writeFileSync('hyperspace.js','unrelated popup runtime update');
    assert.throws(()=>assertSingleScope(affectedReleaseSlugs(base)),/Multiple unpublished/);
    fs.unlinkSync('hyperspace.js');
    baseConfig.hosting.rewrites.push({source:'/other',destination:'/index.html'});fs.writeFileSync('firebase.json',JSON.stringify(baseConfig));
    assert.throws(()=>assertSingleScope(affectedReleaseSlugs(base)),/Multiple unpublished/);
  }finally{process.chdir(cwd);fs.rmSync(temp,{recursive:true,force:true});}
  console.log('PASS selected scope, header-only maintenance, multi-tool and shared-runtime guards');
}
