// A release uses only the diff-derived tool scope. Full managed inventory
// is available for separate explicit maintenance, not every Maya release.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

export function managedLiveSlugs(root=process.cwd()){
  const catalog=JSON.parse(fs.readFileSync(path.join(root,'tools_catalog.json'),'utf8'));
  assert.ok(Array.isArray(catalog.tools)&&catalog.tools.length>0,'Empty tool catalog');
  const live=new Set(catalog.tools.filter(t=>t.status==='live').map(t=>t.slug));
  const slugs=fs.readdirSync(path.join(root,'scripts/editorial'))
    .filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)).filter(s=>live.has(s)).sort();
  assert.ok(slugs.length>0,'No managed live tool contracts found');
  return slugs;
}

export function assertCompleteScope(scope,required){
  assert.ok(Array.isArray(scope)&&scope.every(s=>typeof s==='string'&&/^[a-z0-9-]+$/.test(s)),'Invalid release scope');
  assert.equal(new Set(scope).size,scope.length,'Duplicate release scope');
  if(required!==undefined){
    assert.deepEqual([...scope].sort(),[...required].sort(),'Release scope must equal exact affected tool(s)');
  }else if(scope.length){
    const managed=new Set(managedLiveSlugs());
    assert.ok(scope.every(s=>managed.has(s)),'Unknown tool or missing managed contract in release scope');
  }
  return scope;
}
