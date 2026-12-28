// All previously accepted tools with real browser/editorial contracts must
// participate in every release; a new or changed tool is added by release-gate.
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

export function assertCompleteScope(scope,required=managedLiveSlugs()){
  assert.ok(Array.isArray(scope)&&scope.length>0&&scope.every(s=>typeof s==='string'&&/^[a-z0-9-]+$/.test(s)),'Invalid or empty release scope');
  assert.equal(new Set(scope).size,scope.length,'Duplicate release scope');
  const missing=required.filter(s=>!scope.includes(s));
  assert.deepEqual(missing,[],'Missing required managed tool(s): '+missing.join(', '));
  return scope;
}
