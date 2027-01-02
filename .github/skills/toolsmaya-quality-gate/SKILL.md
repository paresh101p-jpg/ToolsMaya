---
name: toolsmaya-quality-gate
description: Mandatory release and editorial quality gate for ToolsMaya tools, guides and stories.
---

# ToolsMaya release skill — fail closed

## Goal
**Scope guard:** A request only to review or update a skill is documentation-only. Do not run tool generation, release checks, CI, or deployment for that scope. Return after saving the requested skill. For authorized releases, follow the workflow below.

Build or repair a useful US-focused tool, verify it in real browsers, publish a helpful original English guide, and deploy ONLY after all gates are proven green. A generated file, passing build, or successful commit is NOT evidence of a passing browser test.

## Workflow (strict order)
1. Research a real user problem, competing tools and sources. Do not invent search volume; use "unverified" where no reliable provider exists. Record candidate, source URLs, intended benefit and measurable acceptance criteria.
2. Before modifying code, capture existing behavior and reproduce reported bugs. Identify affected input fields, unit systems, formulas, boundaries, and accessibility requirements.
3. Implement the smallest maintainable fix. Remove duplicate definitions, stale instructions and contradictory prompts; preserve existing functionality.
4. Add deterministic unit and integration tests for every supported mode. Include known-answer fixtures, unit conversions, zero/negative/blank/huge values, switching modes, stale-result clearing, and regression tests for reported bugs.
5. Run Playwright or equivalent actual-browser tests at desktop (1280px) and mobile (390px), including taps, typing, shape switches, screenshots, no horizontal overflow, console errors and expected numeric results. Screenshots alone are NOT passing tests.
6. Write a reader-first article from verified behavior and sources, then run the mandatory Article pipeline (below). Rebuild derived HTML, schema, feeds and sitemap from the approved source, not by manually patching generated files.
7. Run the final rendered-page SEO gate in the Article pipeline and configured site checks.
8. Execute all repository build, test, lint and deployment checks actually configured for this repository. Capture command, exit code, commit SHA, test count, failures and artifact URLs in a release report.
9. Only after all required checks pass, merge and deploy. Verify production URL, mobile behavior and guide after deploy. If any check is unavailable, skipped, flaky or failed, status is BLOCKED — not PASS.
10. On failure, diagnose the exact cause, repair and rerun affected tests PLUS the complete release suite. Continue through independent actionable causes with up to three focused distinct repairs per cause rather than abandoning the whole release after three unrelated fixes. Retry confirmed transient infrastructure once. Preserve state and report BLOCKED only for unresolved or genuine external blockers; never repeat identical retries or bypass a gate.

## Article pipeline (mandatory for new and updated guides)

Use this single pipeline for every article; replace conflicting legacy writing prompts rather than layering them on top. Preserve the site's actual article format and publishing integration. If the repository contains a separate article generator or prompt, inspect it and align it with this pipeline only when the current task authorizes code changes. Do not claim the generator has been fixed by editing this skill alone.

### A. Build a verified fact sheet before writing
- Identify the tool, article source path, US reader's actual question, and the most useful real-world tasks. Inspect implemented controls, modes, labels, units, defaults, formulas, output precision, input limits and error states. Use code and successful tool tests as evidence of behavior; do not assume competitor features exist here.
- Research authoritative primary sources for external facts, standards or changing figures; open and check the relevant passage. Keep an internal claim ledger: claim, actual source URL or code/test reference, relevant assumption, verification result. Verify links and cite external claims near the text. Do not copy competitor prose, invent references, statistics or first-hand experience. Remove unverifiable optional claims; block essential unverified claims.
- For every published numerical or worked example, independently calculate expected results (not using the tool's own implementation), then compare against the actual input and output. Record inputs, expected, actual, units, rounding and test evidence. For dates, verify calendar boundaries, leap-year/century rules and inclusive versus elapsed counts as applicable. For financial or construction tools, verify applicable assumptions, current authoritative sources and limits; explain local-code requirements and price variability where relevant. Illustrative defaults are not engineering recommendations.
- If examples expose a defect, fix and retest the tool only within authorized scope; otherwise block the claim/release. Never alter a fixture merely to make a faulty result pass.

### B. Write for the reader, not an AI detector
- Answer the main question early and connect it to a specific use of this tool. Use familiar American English and the exact labels users see. Write as a knowledgeable, straightforward editor. Use active voice, contractions when natural, ordinary words and paragraphs of a length suited to the explanation.
- Prefer precise everyday terms: "date of birth," "30 days," "working days," "calendar date." Do not replace them with awkward synonyms such as "birth marker," "30 nights," "office sessions" or "pure wall value." Do not use deliberate mistakes, fabricated anecdotes, invented personal testing, fake author identities, random sentence changes or synonym-spinning to imitate a human.
- Choose the structure and depth after learning the tool, not from a fixed article template or word quota. Include only useful sections: a direct answer, how to use the actual tool, verified examples, how results are calculated or interpreted, important exceptions or limits, and genuinely useful related questions. Omit irrelevant sections; make each paragraph add information. Use a table or list only when it improves comprehension.
- Replace generic openings ("In today's fast-paced world"), boilerplate conclusions, promotional hype, empty transition sentences, repetitive FAQs, restated headings and keyword stuffing with concrete detail or delete them. Do not publish internal field IDs, QA logs, release notes or claims of experience without evidence. Use the primary search topic naturally; vary article structure based on real intent. Avoid near-duplicate content across ToolsMaya guides and do not create a second article for the same intent without a genuine reason.
- Aim for a genuinely useful, polished editor's guide, approximately 9/10 on editorial judgment, not a detector score. Start with the specific answer, a practical reader dilemma or an important gotcha. Choose the outline after understanding this slug, not by cycling stock headings. Read several recent approved guides for comparison: do not reuse their opening, section sequence, paragraphs, example, FAQ wording or conclusion. Shared factual terms, field labels, legal notices and the site shell may naturally recur. Do not invent anecdotes, change correct terminology or add filler just to look different.
- Write in warm, direct US English. Use contractions, first-person editorial voice and short or longer sentences only when they sound natural; no fixed sentence/paragraph length, mandatory catchphrases or forced pronouns. Each paragraph must earn its place. Delete repeated definitions, claims and advice rather than paraphrasing them. The renderer appends the tested input/output and screenshots: do not retell that worked example in the main body or FAQ. Interpret the output, explain a genuinely different verified scenario, or answer a remaining question. Include only FAQs that add useful information; zero is fine if the article already answers the questions.
- Read the draft aloud or sentence-by-sentence, revise stiff or generic wording, remove empty transitions and avoid promotional boilerplate. Prefer compact concrete examples, exact UI labels and realistic reader decisions. Check the rendered guide with Vale and offline LanguageTool alongside factual review. Use `node scripts/humanize_editorial.mjs --slug=<slug> --sync-only` solely for rendering approved text; never rewrite it to chase a detector score.

### C. Independent editorial review and bounded rewrite
Send the exact draft, fact sheet, evidence and article requirements to a separate reviewer in a fresh context when the host permits it. Do not give the reviewer the writer's self-assessment, target score or suggested verdict. Ask the reviewer to inspect the full article and return each criterion as PASS/FAIL, quoting the offending passage and giving a concrete correction for every failure. If a separate reviewer is unavailable, run a distinct evidence-based editorial pass after drafting, label it SELF-REVIEW (not independent), and mark independent review BLOCKED; do not publish while the required independent review is missing.

Require PASS for every criterion below; no average or cosmetic score can compensate for a failure:
1. **Natural English:** idiomatic US English; precise ordinary vocabulary; no awkward paraphrases, unnatural collocations, filler or templated repetition. Review the actual opening, sentence cadence and transitions; identify any phrase a knowledgeable editor would rewrite.
2. **Reader usefulness:** direct answer; tool-specific instructions and appropriate examples; no unsupported use cases, irrelevant sections or duplicated explanations. Read the rendered example and FAQs together with the body, so the same information appears once unless repetition is essential to understanding.
3. **Factual accuracy:** all material claims trace to the verified fact sheet; independently checked numerical examples match tested behavior; assumptions, units, precision and limitations are correct.
4. **Originality and trust:** original prose with a genuinely different angle, outline and lead from recent guides; no copied competitor language, fabricated experience, credentials, quotes, testimonials, citations or unsupported claims. Compare against recent approved outlines, including the latest guide in the same category.
5. **Clarity and presentation:** coherent headings and readable paragraphs; meaningful lists/tables; consistent tool labels and appropriate spelling, grammar and punctuation.
6. **Search intent:** relevant, accurate title/headings and natural terms; no stuffing, misleading title or duplicate intent.

The reviewer must provide evidence for PASS, not just a label. Use an honest editorial 1–10 assessment for natural style and usefulness: 9 means ready for a careful publication editor with no substantive rewrite needed; 10 is exceptional, not required. Below 9, or any failed criterion, triggers a targeted rewrite and fresh review. A self-assigned score, grammatical PASS or deterministic repetition check is not independent evidence. Reject any missing criterion or unsupported verdict. Automatically repair failed passages (or rebuild the draft if broadly weak), recheck changed claims and run a fresh full editorial review. Allow up to three rewrite rounds after the initial draft. Missing essential evidence or unavailable independent review is a resource blocker, not a writing defect; do not waste rewrite rounds on it. Do not dilute criteria, bypass independent review or silently publish after exhausting attempts. If still failing or blocked, save the draft and failed criteria, mark BLOCKED, and stop that release. Do not automatically change unrelated blog articles.

### D. Final SEO and rendered-page gate
Run the repository's actual configured checks and inspect the generated article page, not only its source. Verify:
- Unique, descriptive title and meta description that accurately represent the article; one meaningful main heading, logical subheadings and visible tool link. No arbitrary character count, keyword density target or minimum word count.
- Correct canonical URL, intended indexability, sitemap/feed entries where applicable, consistent URL/slug, and relevant working internal and external links. Check rendered status, mobile readability, accessible image alt text, no broken assets and no visible draft placeholders.
- Valid and truthful structured data consistent with visible content; dates and attribution accurate; no invented ratings or misleading FAQ/schema. Use only schema supported by the site and appropriate for this content.
- The final rendered prose matches the approved draft. Check any transformations, placeholders, text encoding and sample numerical results again after the build. If SEO fixes change visible claims or prose, rerun affected fact checks and the full editorial review before passing. Rebuild and recheck SEO after any repair.

Record a compact article QA result for the exact final article revision: article path and tool slug, source/claim references, independent example checks, reviewer identity or method, individual editorial verdicts and evidence, rewrite count, rendered SEO checks and build commands/results. Store evidence outside public article content, in the repository's existing QA/checkpoint location or a local report. An article may pass only when all required evidence is available, all editorial and SEO criteria pass, and the approved draft matches the built output. Never claim PASS from instructions alone; a skill is a workflow, not an implemented CI enforcement mechanism.

### E. Repository integration and release safety
- Use the existing editorial JSON, source digest, evidence mapping, landing and story formats. Preserve original publication date, valid URLs, screenshots and article/story/FAQ consistency. The companion `.agents/skills/toolsmaya/SKILL.md` describes the exact site-specific format and build sequence.
- Treat any automated writing/humanizer pass as a draft transformation, not proof of quality. Never run a detector-driven rewrite after editorial approval or merge. Verify the final generated output against the approved draft; if changed, recheck facts and obtain fresh independent review before release. Existing scripts and scheduled workflows may still implement score-based rewriting. Do not bypass configured checks or claim this skill edit changes those scripts; if their behavior conflicts with this standard, report BLOCKED and resolve it only in an authorized code/workflow change.
- **Uniform Web Story Card:** Every tool blog (`blog/<slug>.html`) MUST end `<article>` with the standard `📱 View Interactive Web Story` gradient promo card and `Open Web Story →` button (`href="/stories/<slug>"`), matching `image-compressor` and `paycheck-calculator`. Never emit a plain `<p><a href="/stories/...">View ... Web Story</a></p>` or `btn-ghost` link.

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
- article QA: exact approved revision, verified claims and examples, independent reviewer evidence, each criterion, rewrite count and final rendered SEO result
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
- For an approved single-tool release, test only that selected new or existing tool and its matching guide, landing, story, SEO and deployment. Do not run the entire catalog or all previously managed tools; keep explicitly requested sitewide maintenance separate.
- Make one consolidated fix and run tests before pushing when possible; avoid repeated commits solely for status checking. Do not start Firebase deployment for a failed Quality Gate; configure CI dependency explicitly, rather than relying on this skill text. After fixes, check the latest commit's Quality Gate AND Firebase deployment runs. Report `PASS` only when completed successfully; queued/in-progress are not proof. Include live verification, and don't leave failed checks unresolved.

## Catbox-first deployment verification
- The Firebase deploy workflow invokes `node scripts/publish-all-images.mjs` after hosting preparation. Reuse already verified cached Catbox URLs; after the first new upload failure, skip all remaining Catbox requests and use Firebase local fallback. Enforce the script's total Catbox time budget. Check logs for uploaded, cached and local-fallback counts, and verify that remote images are actually reachable.
- Never exclude a local image from Firebase Hosting while any public HTML, CSS, JS, JSON or XML can still reference it. A successful uploader exit alone does not prove all images are on Catbox.
- Preserve local image fallback for failed uploads and verify deployed page assets after Firebase live deployment. Report exact image counts only when the workflow logs or release manifest substantiate them.

### Feature-specific browser coverage (selected tool only)
For each new or upgraded tool, inventory its real features, inputs, modes, buttons, file types and outputs. Write independent expected-result checks for each feature, including normal, invalid, boundary, reset/repeat and applicable real clipboard/download/file/print/privacy cases. Never copy a generic checklist or cap case count: choose the cases for that particular tool. Export `featureCoverage = {version:1,features:[{name,cases:[exactCaseName]}],controls:[{selector,cases:[exactCaseName]}]}` from its release-test module alongside `cases`. Every case must map to a feature; every actual interactive control must map to a case that genuinely exercises it at both desktop and mobile widths. For dynamically revealed controls, exercise their actual reveal path and action. Check actual file bytes and values, not just success messages. A missing mapping or unexercised/unmapped rendered control blocks release. Keep other live tools unchanged; use the existing non-deploying GitHub preparation and selected-tool gate, never blanket regression or paid services.
