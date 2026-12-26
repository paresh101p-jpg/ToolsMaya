---
name: toolsmaya-quality-gate
description: Mandatory release and editorial quality gate for ToolsMaya tools, guides and stories.
---

# ToolsMaya release skill — fail closed

## Goal
Build or repair a useful US-focused tool, verify it in real browsers, publish a helpful original English guide, and deploy ONLY after all gates are proven green. A generated file, passing build, or successful commit is NOT evidence of a passing browser test.

## Workflow (strict order)
1. Research a real user problem, competing tools and sources. Do not invent search volume; use "unverified" where no reliable provider exists. Record candidate, source URLs, intended benefit and measurable acceptance criteria.
2. Before modifying code, capture existing behavior and reproduce reported bugs. Identify affected input fields, unit systems, formulas, boundaries, and accessibility requirements.
3. Implement the smallest maintainable fix. Remove duplicate definitions, stale instructions and contradictory prompts; preserve existing functionality.
4. Add deterministic unit and integration tests for every supported mode. Include known-answer fixtures, unit conversions, zero/negative/blank/huge values, switching modes, stale-result clearing, and regression tests for reported bugs.
5. Run Playwright or equivalent actual-browser tests at desktop (1280px) and mobile (390px), including taps, typing, shape switches, screenshots, no horizontal overflow, console errors and expected numeric results. Screenshots alone are NOT passing tests.
6. Write a reader-first article from verified behavior and sources, then run editorial QA (below). Rebuild derived HTML, schema, feeds and sitemap from the approved source, not by manually patching generated files.
7. Run SEO and site checks: unique title and description, canonical, working internal links, valid structured data, accessible images, correct published/modified dates, no unsupported claims, no broken assets, no misleading FAQ.
8. Execute all repository build, test, lint and deployment checks actually configured for this repository. Capture command, exit code, commit SHA, test count, failures and artifact URLs in a release report.
9. Only after all required checks pass, merge and deploy. Verify production URL, mobile behavior and guide after deploy. If any check is unavailable, skipped, flaky or failed, status is BLOCKED — not PASS.
10. On failure, repair and rerun the affected tests PLUS the complete release suite. Never bypass a gate to meet a schedule.

## Mandatory editorial QA
- Write for a real reader trying to solve a problem; answer intent early, use plain US English and practical worked examples.
- Explain assumptions, units, rounding, price variability and when a professional or local code is needed.
- Do not describe internal code changes, field IDs, implementation details, release notes or "in this updated version" in evergreen guide prose.
- Avoid formulaic intros, repetitive filler, generic hype, fake first-person experience, invented expertise, invented quotes and invented citations.
- Include original value: a verified example, decision guidance, pitfalls, limitations and source links relevant to specific factual claims.
- Validate every numerical example independently against the actual tool and documented assumptions. Verify linked references and attribution.
- Editorial review should judge usefulness, clarity and authenticity; AI-detector scores are not a reliable proof of human authorship.
- For EVERY new tool OR old tool update, write `scripts/editorial/<slug>.json` with ZERO `—` em-dashes, natural contractions (`don't`/`it's`/`you'll`/`won't`), and varied sentence length, then run `node scripts/humanize_editorial.mjs --slug=<slug>` (or `node scripts/generate_blogs.mjs --slug=<slug> --force` for non-editorial guides) while preserving all `<figure>` screenshots and syncing `FAQPage` JSON-LD. If API keys are absent locally, trigger `gh workflow run daily-blog-sync.yml -f slug=<slug>` after merge.
- **5-Rule Anti-AI Writing & ML Standard (ALL Old Updates, New Tools & Trending Blogs):**
  1. **Personal Editorial Voice:** Use Maya's active first-person voice (`we`, `our`, `honestly`, `we noticed`) — never cold third-person prose.
  2. **Lopsided Paragraphs:** Mix 1-sentence punchy paragraphs with 3–4 sentence blocks; NEVER write uniform `[2, 2, 2]` paragraphs.
  3. **Break Sentence Rhythms & Endings:** Include >=2 ultra-short <=6-word sentences, cap EVERY sentence at <=26 words, NEVER echo `<h2>` words in Sentence 1, never repeat `, so ` / `instead of` / prepositional comma-openers back-to-back, and end abruptly on concrete nouns.
  4. **Zero Keyword/Stem Spam & Zero Stock Blocks:** Keep top topic stem <=3–4 uses via pronouns; ban `with zero uploads`, `runs locally in your browser`, `that means you can`, `peace of mind`, `—` em-dashes, `"Question? Answer."`, and `"Yes./No./Nope."` FAQ openers.
  5. **Unified Execution:** `callHumanizerModel` & `CORE_WRITING_RULES` live cleanly in `scripts/humanize_blog.mjs`; run `node scripts/humanize_editorial.mjs --slug=<slug>` (or `generate_blogs.mjs --slug=<slug> --force`) and verify >=95% Human via `daily-blog-sync.yml` / `python3 scripts/ml_human_gate.py --slug=<slug> --fix --threshold=0.95`.
- **Uniform Web Story Card:** Every tool blog (`blog/<slug>.html`) MUST end `<article>` with the standard `📱 View Interactive Web Story` gradient promo card and `Open Web Story →` button (`href="/stories/<slug>"`), matching `image-compressor` and `paycheck-calculator`. Never emit a plain `<p><a href="/stories/...">View ... Web Story</a></p>` or `btn-ghost` link.
- If factual, readability or authenticity checks fail, revise and rerun the article build and tests.
- For construction examples, distinguish illustrative input defaults from safe engineering dimensions; refer to local code, frost depth and soil/site requirements where applicable.

## Concrete Calculator regression requirements
- Slab 10 x 10 ft x 4 in, 10% overage: 36.6667 ft3 = 1.358 yd3, 62 bags at 0.60 ft3 each, $372 at $6/bag.
- Footing Depth and Post Hole Hole depth must remain separate; switching shapes must not silently overwrite user input.
- 4 inches converts to 10.16 cm, and round-trip conversion stays within documented rounding tolerance.
- Invalid or empty dimensions must produce a visible validation error and clear stale output.
- Test stairs, round/square columns, post displacement, rebar and short-load fees with independent fixtures.

## Required release evidence
Write a per-release report with:
- commit SHA, tool slug, article path and target production URLs
- exact test commands, environment, browser/device sizes, pass/fail counts
- known-answer numeric fixtures and results
- editorial review: facts, references, readability, examples, safety limitations
- SEO checks, deployment result and post-deploy smoke tests
- verdict PASS or BLOCKED, with failures and reproduction steps

## Non-negotiable
NO TEST = NO PUBLISH.
NO EDITORIAL REVIEW = NO PUBLISH.
NO VERIFIED DEPLOYMENT = NO CLAIM OF LIVE SUCCESS.
Never claim a test was run unless its actual result is recorded. Never report that a skill document alone enforces GitHub branch protection; enforcement requires a separately configured required CI check and repository branch/ruleset settings.


## Mandatory interaction contract: one selection, zero repeated permission prompts

- For autonomous NEW-tool discovery, research 2-5 viable candidates BEFORE implementation. Show a visible candidate-selection popup/UI with tool name, user problem, source URL, estimated US monthly traffic ONLY if verified (otherwise "unverified"), confidence, build complexity and test plan. WAIT for exactly one choice/approval. Never silently pick a candidate and later ask "shall I start?".
- If the host has no popup/dialog API, render a clearly marked numbered selection card/list in the chat and wait for the user's one selection. Do NOT claim a popup appeared when it did not. Do not implement a fake popup in unrelated website code.
- For a user-specified tool, existing approved candidate, or explicit "continue/start/fix" instruction, approval is ALREADY GIVEN. Skip candidate selection and proceed autonomously through code, browser tests, editorial, SEO, PR, CI, merge and deployment where configured and authorized.
- After the single approval, NEVER ask "Should I start tests?", "May I create a PR?", "Shall I deploy?" or similar redundant permission questions. Continue through the whole approved release automatically. Only ask again for a materially new scope, credentials, spending, destructive action, or an external authorization the system cannot safely infer.
- If CI/browser tooling is unavailable locally (e.g. Termux without Chromium), immediately hand off to the existing GitHub Ubuntu runner workflow. Do not stop at a "next steps" message or ask the user to initiate the next stage. Verify actual workflow execution and report evidence. If automation cannot be triggered, report BLOCKED with the exact missing permission/configuration and one actionable request.
- Keep status concise: chosen candidate, current step, evidence, blockers, final release outcome. No fictional search-volume numbers, test passes, popup displays, auto-merges or deployments.
- Maintain state across context compaction and retries using a tracked release manifest: candidate, approval status, branch, step, test evidence and remaining work. Do not re-request a previously recorded approval.
- For GitHub CI, do not assume a passing check enforces branch protection; required status checks and deployment dependencies must be configured separately.


## Catbox-first screenshot publishing (user preference)
- After real Chromium screenshots, compression and page generation, run `node scripts/publish-story-media.mjs --slug=<tool-slug>` once with optional `CATBOX_USERHASH` secret.
- Verify the returned Catbox URL is an image. Make at most ONE Catbox attempt per publishing run: if it fails or times out, stop all further Catbox attempts and use the original `/assets/story/<slug>/<file>` Firebase Hosting paths for remaining images. Never block deployment on Catbox.
- Preserve original files as fallback until release; capture artifacts are temporary and the release must commit fallback files and generated URL manifest. Do not claim Catbox images persist forever.
- Run the media publisher once AFTER blog/story/landing generation and BEFORE final SEO tests and commit. Do not rerun it in the same release after a Catbox failure; keep Firebase local paths. Verify published page and image URLs after deployment.
- Existing Catbox URLs that later become unavailable require an independent uptime check and a new site deploy to switch references to local files; a build-time fallback alone cannot detect later outages.

## Currency and browser capability regression gates
- For the Paycheck Calculator, assert numeric net-pay values AND locale-specific currency display separately. Australia uses `A$` (not `$`), US uses `$`, UK uses `£`, India uses `₹`; do not change correct calculation logic to satisfy an incorrect string expectation.
- On failed numeric assertions, print expected and actual values in GitHub Actions logs so failures can be diagnosed without guesswork. Fix a wrong test fixture only after independently verifying the tool output.
- For the Metronome, test a browser with Web Audio and a headless environment without `AudioContext`/`webkitAudioContext`. Missing Web Audio must not crash input or button interactions; actual audio playback must be validated in a capable browser.
- Make one consolidated fix and run tests before pushing when possible; avoid repeated commits solely for status checking. Do not start Firebase deployment for a failed Quality Gate; configure CI dependency explicitly, rather than relying on this skill text. After fixes, check the latest commit's Quality Gate AND Firebase deployment runs. Report `PASS` only when completed successfully; queued/in-progress are not proof. Include live verification, and don't leave failed checks unresolved.

## Catbox-first deployment verification
- The Firebase deploy workflow invokes `node scripts/publish-all-images.mjs` after hosting preparation. Reuse already verified cached Catbox URLs; after the first new upload failure, skip all remaining Catbox requests and use Firebase local fallback. Enforce the script's total Catbox time budget. Check logs for uploaded, cached and local-fallback counts, and verify that remote images are actually reachable.
- Never exclude a local image from Firebase Hosting while any public HTML, CSS, JS, JSON or XML can still reference it. A successful uploader exit alone does not prove all images are on Catbox.
- Preserve local image fallback for failed uploads and verify deployed page assets after Firebase live deployment. Report exact image counts only when the workflow logs or release manifest substantiate them.
