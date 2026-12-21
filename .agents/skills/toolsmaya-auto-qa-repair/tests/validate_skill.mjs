#!/usr/bin/env node
import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { discoverTools } from '../scripts/discover_tools.mjs';
import { selectEligibleTools } from '../scripts/state_manager.mjs';
import { runDirectToolTest } from '../adapters/tool_adapters.mjs';

const root = process.cwd();
const skillDir = path.join(root, '.agents/skills/toolsmaya-auto-qa-repair');

// 1. Structure check
for (const rel of ['SKILL.md', 'README.md', 'config/qa-config.json', 'scripts/discover_tools.mjs', 'scripts/state_manager.mjs', 'scripts/qa_runner.mjs', 'scripts/smoke_test.mjs', 'adapters/tool_adapters.mjs']) {
  assert(fs.existsSync(path.join(skillDir, rel)), `Missing skill file: ${rel}`);
}

// 2. Discovery check
const tools = discoverTools(root);
assert(tools.length >= 500, `Expected 500+ tools, got ${tools.length}`);

// 3. Incremental skip check
const sample = tools[0];
const mockState = {
  tools: {
    [sample.slug]: {
      status: 'PASS',
      sourceFingerprint: sample.sourceFingerprint,
      dependencyFingerprint: sample.dependencyFingerprint
    }
  }
};
const eligible = selectEligibleTools([sample], mockState, 'incremental');
assert.strictEqual(eligible.length, 0, 'Unchanged PASS tool should be skipped');

const changedEligible = selectEligibleTools([sample], {
  tools: { [sample.slug]: { status: 'PASS', sourceFingerprint: 'old', dependencyFingerprint: sample.dependencyFingerprint } }
}, 'incremental');
assert.strictEqual(changedEligible.length, 1, 'Changed tool should be selected');

// 4. Direct test check on a real tool
const qr = tools.find(t => t.slug === 'qr-code-generator') || tools[0];
const res = await runDirectToolTest(qr, root);
assert(res.status === 'PASS' || res.status === 'BLOCKED', `Unexpected status for ${qr.slug}: ${res.status} (${res.error})`);

console.log(JSON.stringify({
  ok: true,
  toolsDiscovered: tools.length,
  sampleToolTested: qr.slug,
  sampleToolResult: res.status
}, null, 2));
