#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { discoverTools } from './discover_tools.mjs';
import { loadState, saveStateAtomic, selectEligibleTools, getGitHeadSha } from './state_manager.mjs';
import { runDirectToolTest } from '../adapters/tool_adapters.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config/qa-config.json'), 'utf8'));

function parseArgs(argv) {
  const args = { mode: 'incremental', tool: null, reportOnly: false, noDeploy: false, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--all') args.mode = 'all';
    else if (a === '--changed') args.mode = 'changed';
    else if (a === '--new') args.mode = 'new';
    else if (a === '--retry-failed') args.mode = 'retry-failed';
    else if (a === '--report') args.reportOnly = true;
    else if (a === '--no-deploy') args.noDeploy = true;
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--tool' && argv[i + 1]) args.tool = argv[++i];
  }
  return args;
}

function showLatestReport(rootDir) {
  const reportsDir = path.join(rootDir, config.reportsDir);
  if (!fs.existsSync(reportsDir)) {
    console.log('No reports found yet in .qa/reports/');
    return;
  }
  const files = fs.readdirSync(reportsDir).filter(f => f.endsWith('.md')).sort().reverse();
  if (files.length === 0) {
    console.log('No markdown reports found in .qa/reports/');
    return;
  }
  console.log(fs.readFileSync(path.join(reportsDir, files[0]), 'utf8'));
}

async function main() {
  const rootDir = process.cwd();
  const args = parseArgs(process.argv.slice(2));

  if (args.reportOnly) {
    showLatestReport(rootDir);
    return;
  }

  const allTools = discoverTools(rootDir);
  const state = loadState(rootDir);
  const eligible = selectEligibleTools(allTools, state, args.mode, args.tool);
  const commitSha = getGitHeadSha(rootDir);
  const runId = new Date().toISOString().replace(/[:.]/g, '-');

  let pass = 0, smokePass = 0, fail = 0, blocked = 0, manual = 0;
  const failures = [];

  for (const tool of eligible) {
    const res = await runDirectToolTest(tool, rootDir);
    if (res.status === 'PASS') pass++;
    else if (res.status === 'SMOKE PASS') smokePass++;
    else if (res.status === 'FAIL') { fail++; failures.push({ slug: tool.slug, error: res.error }); }
    else if (res.status === 'BLOCKED') blocked++;
    else manual++;

    if (!args.dryRun) {
      state.tools[tool.slug] = {
        id: tool.id,
        name: tool.name,
        sourceFingerprint: tool.sourceFingerprint,
        dependencyFingerprint: tool.dependencyFingerprint,
        lastTestedCommit: commitSha,
        lastPassFingerprint: res.status === 'PASS' ? tool.sourceFingerprint : (state.tools[tool.slug]?.lastPassFingerprint || null),
        testMethod: res.method,
        casesExecuted: res.casesExecuted,
        status: res.status,
        lastTestedAt: new Date().toISOString(),
        error: res.error
      };
    }
  }

  if (!args.dryRun) {
    state.lastRunAt = new Date().toISOString();
    state.lastCommitSha = commitSha;
    saveStateAtomic(state, rootDir);
  }

  const skipped = allTools.length - eligible.length;
  const summary = {
    runId,
    mode: args.mode,
    commitSha,
    totalDiscovered: allTools.length,
    eligibleTested: eligible.length,
    unchangedSkipped: skipped,
    pass,
    smokePass,
    fail,
    blocked,
    needsManualReview: manual,
    dryRun: args.dryRun,
    noDeploy: args.noDeploy,
    failures: failures.slice(0, 20)
  };

  if (!args.dryRun) {
    const reportsDir = path.join(rootDir, config.reportsDir);
    fs.mkdirSync(reportsDir, { recursive: true });
    const md = [
      `# Tools Maya QA Report — ${runId}`,
      `- **Commit**: \`${commitSha}\``,
      `- **Mode**: \`${args.mode}\``,
      `- **Total Discovered**: ${allTools.length}`,
      `- **Tested**: ${eligible.length} (Skipped unchanged PASS: ${skipped})`,
      `- **Results**: FUNCTIONAL PASS=${pass}, SMOKE PASS=${smokePass}, FAIL=${fail}, BLOCKED=${blocked}, MANUAL=${manual}`,
      failures.length ? `\n## Failures\n${failures.map(f => `- \`${f.slug}\`: ${f.error}`).join('\n')}` : '\nSmoke checks only; functional release gate still required.'
    ].join('\n');
    fs.writeFileSync(path.join(reportsDir, `report-${runId}.md`), md + '\n', 'utf8');
    fs.writeFileSync(path.join(reportsDir, `report-${runId}.json`), JSON.stringify(summary, null, 2) + '\n', 'utf8');
  }

  console.log(JSON.stringify(summary, null, 2));
  process.exit(fail > 0 ? 1 : 2); // smoke-only cannot authorize release
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
