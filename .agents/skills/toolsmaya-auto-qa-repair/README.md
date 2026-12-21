# `toolsmaya-auto-qa-repair`

Autonomous QA, incremental fingerprinting, safe bug repair, GitHub `master` sync, and Firebase auto-deploy verification skill for **Tools Maya** (500+ tools).

Compatible with **Google Antigravity** and **OpenCode** via `.agents/skills/toolsmaya-auto-qa-repair/SKILL.md`.

## Quick Commands
- Full baseline audit: `node .agents/skills/toolsmaya-auto-qa-repair/scripts/qa_runner.mjs --all`
- Incremental run (new/changed/failed only): `node .agents/skills/toolsmaya-auto-qa-repair/scripts/qa_runner.mjs`
- Single tool: `node .agents/skills/toolsmaya-auto-qa-repair/scripts/qa_runner.mjs --tool qr-code-generator`
- Latest report: `node .agents/skills/toolsmaya-auto-qa-repair/scripts/qa_runner.mjs --report`
- Live smoke test: `node .agents/skills/toolsmaya-auto-qa-repair/scripts/smoke_test.mjs`
- Validate skill: `node .agents/skills/toolsmaya-auto-qa-repair/tests/validate_skill.mjs`
