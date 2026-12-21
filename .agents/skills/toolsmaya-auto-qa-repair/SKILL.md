---
name: toolsmaya-auto-qa-repair
description: Autonomous QA, incremental testing, safe bug repair, GitHub master sync, and Firebase auto-deploy verification for Tools Maya (500+ tools). Compatible with Google Antigravity and OpenCode.
---

# Tools Maya Auto QA, Repair, GitHub Sync & Deploy

## Command
`/toolsmaya-auto-qa-repair` (or invoke this skill directly in Antigravity / OpenCode)

### Supported Flags
- *(default)*: Sync GitHub `master` → test only new, changed, failed, or dependency-affected tools → safe auto-repair → retest → commit & push → verify GitHub Actions Firebase deploy → live smoke test.
- `--all`: Full baseline audit of **all** discovered tools (500+).
- `--changed`: Test only updated and shared-dependency-affected tools.
- `--new`: Test only newly discovered tools.
- `--retry-failed`: Retry previously `FAIL` tools.
- `--tool <slug>`: Test a specific tool by slug/ID.
- `--report`: Show the latest report from `.qa/reports/` without running tests.
- `--no-deploy`: Run tests, repairs, and local verification, but skip GitHub push & deploy.
- `--dry-run`: Run tests and generate report without modifying `.qa/tool-test-state.json` or committing.

## Execution Workflow

### 1. GitHub Master Sync (Mandatory First Step)
1. Run `git fetch origin` and compare local `HEAD` with `origin/master`.
2. Preserve any uncommitted local user work. Never run `git reset --hard` or force push.
3. If `origin/master` is ahead, reconcile safely (`git pull --rebase --autostash origin master`) before proceeding.

### 2. Tool Discovery & Fingerprinting
Run:
```bash
node .agents/skills/toolsmaya-auto-qa-repair/scripts/discover_tools.mjs
```
Discovers all tools from `tools_catalog.json` and `tools/*.js`, computing SHA-256 fingerprints for each tool's source and shared dependencies.

### 3. Hybrid Incremental Testing
Run:
```bash
node .agents/skills/toolsmaya-auto-qa-repair/scripts/qa_runner.mjs [flags]
```
- **First full run (`--all`)**: Tests every discovered tool.
- **Subsequent runs**: Unchanged `PASS` tools (matching source + dependency SHA-256) are skipped indefinitely. Only new, modified, failed, or dependency-affected tools are tested.
- **Direct-first**: Uses `jsdom` + category/functional adapters (`adapters/tool_adapters.mjs`) for 70–80%+ fast deterministic testing.
- **Truthful statuses**: `PASS`, `FAIL`, `BLOCKED` (e.g., missing paid API key), or `NEEDS MANUAL REVIEW`. Never mark `BLOCKED` as `PASS`.

### 4. Safe Auto-Repair
When a tool fails:
1. Inspect the exact error and source file (`tools/<slug>.js`).
2. Apply the smallest safe fix (no speculative rewrites, no feature removal, no weakened assertions).
3. Rerun the failing test and related regression tests.
4. If the fix requires architectural changes, paid APIs, or credentials, mark `NEEDS MANUAL REVIEW` / `BLOCKED` and report it.

### 5. GitHub Commit, Push & Firebase Auto-Deploy
- **Important**: Never run `firebase deploy` from a phone/Termux environment. Pushing verified changes to `origin/master` automatically triggers `.github/workflows/firebase-deploy.yml` (`toolsmaya-web-46cb8`).
- Unless `--no-deploy` or `--dry-run` is set:
  1. Review `git status` and exclude secrets (`.env`, keys).
  2. Commit `.qa/tool-test-state.json`, `.qa/reports/`, and verified fixes.
  3. Run `git pull --rebase --autostash origin master && git push origin master`.
  4. Verify live site with:
     ```bash
     node .agents/skills/toolsmaya-auto-qa-repair/scripts/smoke_test.mjs
     ```
