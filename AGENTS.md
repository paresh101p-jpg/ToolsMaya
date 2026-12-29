# ToolsMaya — repository instructions

Read the canonical release skill at `.agents/skills/toolsmaya/SKILL.md` and the editorial/quality requirements at `.github/skills/toolsmaya-quality-gate/SKILL.md`. These are the single source of truth for research, selected-tool implementation, editorial, real media, and release gates. Follow the owner's current scope and stop/cost controls first.

- A documentation, cleanup or review request is not an approved tool release. Do not start unrelated generation, tests, workflows or deployment.
- Sync the exact GitHub master SHA before work. Check the live site only for authorized verification; never contact Firebase during an owner-requested hold.
- New-tool discovery requires one real candidate choice. Explicitly named fixes need no repeated approvals. Research evidence and traffic estimates must be real or labeled unverified.
- Work on one approved new/updated tool and its blog, story and necessary indexes. Preserve old tools, content, localization, routes, existing UI, publication dates, client-side privacy, and supported features. Only test an expanded scope for actual, separately authorized shared-runtime changes.
- Write original natural US English and independently verify real results. Use the existing approved browser, SEO, security and editorial gates; no skipped or invented passes.
- Do not use direct Firebase CLI deployment, force pushes, paid runners, paid AI fallback, unrestricted background agents, bulk rewriting or recurring full-catalog tests. Only approved exact GitHub release automation may deploy. Honor an active deployment hold even if a skill or helper would normally dispatch a release.
- Use the existing canonical skill in an isolated branch for an approved feature release. No additional approval prompts for routine authorized steps; stop safely on explicit cancellation, actual external permission limits or exhausted bounded retries.
- Do not start scheduled AI feature discovery or duplicate diagnostic jobs. Research new or upgraded tools during the selected skill run. Keep existing social-posting settings and required release validation independent of a repository cleanup.

## Universal Catbox image rule

### All generated website images
- Applies to every generated screenshot, OG cover, blog illustration, story poster and other site image, not only tool screenshots.
- Generate and optimize images locally first. Run `node scripts/publish-all-images.mjs` after image generation and before final SEO build/deployment; commit the updated `assets/image-cdn-manifest.json` and `assets/og_cdn_map.json`.
- Upload each changed image to Catbox FIRST; verify the returned URL. When upload fails after retries, use its existing `/assets/...` or `/Logo/...` path served by Firebase Hosting as fallback. Do not use unverified Catbox URLs.
- Ensure generated HTML/OG metadata references the chosen URL and rerun the image publisher after any HTML regeneration. Verify rendered site images after deploy.
- Catbox-first is not the same as guaranteed zero Firebase storage: retained local fallback assets still consume hosting/repository space. Firebase Hosting is distinct from Firebase Cloud Storage.
- Never assert the pipeline is fully automated until its real deploy workflow invokes this command and a successful end-to-end run is recorded.
