import assert from 'node:assert/strict';

// A different inventory for each selected tool, tied to its actual cases.
export function validateFeatureCoverage(plan,cases){
  assert.equal(plan?.version,1,'Missing version 1 tool-specific featureCoverage');
  const names=new Set(cases.map(c=>c.name));
  for(const [key,id] of [['features','name'],['controls','selector']]){
    assert.ok(Array.isArray(plan[key])&&plan[key].length,'Missing '+key+' feature inventory');
    assert.equal(new Set(plan[key].map(x=>x[id])).size,plan[key].length,'Duplicate '+key);
    for(const item of plan[key]){
      assert.ok(typeof item[id]==='string'&&item[id].trim()&&Array.isArray(item.cases)&&item.cases.length,'Invalid '+key+' mapping');
      for(const name of item.cases)assert.ok(names.has(name),'Unknown case '+name);
    }
  }
  for(const name of names)assert.ok(plan.features.some(f=>f.cases.includes(name)),'Unmapped feature case '+name);
}

// Collect real control activity, including controls appearing after an interaction.
export async function installFeatureObserver(page,plan){
  await page.addInitScript(({controls})=>{
    const observed=new Set(),exercised=new Set(),unmapped=new Set();
    const selector='input:not([type=hidden]),select,textarea,button,[role=button],[role=slider],[role=checkbox],[role=switch],[contenteditable=true]';
    const root=()=>document.querySelector('#tool-workspace');
    const shared='.maya-share-bar,.tm-overview-box,.tm-reviews-box';
    const visible=e=>e.matches('input[type=file]')||Boolean(e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
    const mapped=e=>controls.filter(c=>e.matches(c.selector));
    function scan(){
      for(const e of root()?.querySelectorAll(selector)??[]){
        if(!visible(e)||e.closest(shared))continue;
        const found=mapped(e);
        if(!found.length)unmapped.add(e.id?'#'+e.id:(e.tagName+' '+(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,60)));
        for(const c of found)observed.add(c.selector);
      }
    }
    for(const event of ['input','change','click'])document.addEventListener(event,e=>{
      const control=e.target instanceof Element?e.target.closest(selector):null;
      if(!control||!root()?.contains(control)||control.closest(shared))return;
      if(event==='click'&&control.matches('input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]),select,textarea,[contenteditable=true]'))return;
      for(const c of mapped(control)){observed.add(c.selector);exercised.add(c.selector);}
    },true);
    const start=()=>{scan();new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','style','class']});};
    if(document.documentElement)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
    window.__tmFeatureEvidence=()=>{scan();return {observed:[...observed],exercised:[...exercised],unmapped:[...unmapped]};};
  },{controls:plan.controls});
}
export function checkFeatureEvidence(plan,rows){
  const missing=[];
  for(const row of rows)for(const name of row.unmapped)missing.push('unmapped '+name);
  for(const c of plan.controls){
    if(!rows.some(row=>row.observed.includes(c.selector)))missing.push('not observed '+c.selector);
    for(const name of c.cases)if(!rows.some(row=>row.name===name&&row.exercised.includes(c.selector)))missing.push('not exercised '+c.selector+' in '+name);
  }
  assert.deepEqual([...new Set(missing)],[],'Feature coverage incomplete: '+missing.join('; '));
}
