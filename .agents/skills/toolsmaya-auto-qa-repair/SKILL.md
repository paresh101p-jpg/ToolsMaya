---
name: toolsmaya-auto-qa-repair
description: Compatibility entry point for the ToolsMaya master skill. Use for QA and repairs; never treat legacy jsdom smoke tests as functional release evidence.
---

For tool discovery, QA, safe repair, blog synchronization and deployment, follow ../toolsmaya/SKILL.md. The main skill owns the single release workflow. The existing adapter and qa_runner are smoke-only. Use scripts/release-gate.mjs with real per-tool browser cases for functional release checks. Missing or skipped cases block publication. Do not push or deploy directly from the legacy QA runner.
