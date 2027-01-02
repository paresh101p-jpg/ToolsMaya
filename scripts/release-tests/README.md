# Tool-specific browser release tests

For each new or updated live tool create scripts/release-tests/<slug>.mjs. Export an array named cases with at least these four distinct kinds: normal, invalid, boundary, repeat. Every case runs twice, at desktop and mobile viewport, against the real local application route. Add more cases for all primary features, downloads, files, formats and privacy. Tests must derive expected results independently, not read the implementation output and compare it with itself.

Example contract (illustrative selectors, not a real test):

```js
export const cases = [
  {kind:'normal', name:'2 + 3 produces 5', async run({page,check}) {
    await page.locator('#first').fill('2');
    await page.locator('#second').fill('3');
    await page.locator('#calculate').click();
    check((await page.locator('#result').innerText()).trim(), '5', 'correct result');
  }},
  // Add actual invalid, boundary and repeat/reset cases with expected outputs.
];
```

The harness passes page, context, check(actual,expected,message), Node assert, baseURL, slug and viewport. Use check for independent output assertions. Do not catch failures, skip unsupported cases, intercept the feature under test, or use trivial assertions to bypass the gate. Use Playwright download.path() to inspect actual file contents/metadata. Include explicit file fixtures and verify output validity. The server implements clean URLs, not all Firebase headers/rewrites; verify live hosting separately.

From repository root:
- npm ci
- npm install --no-save --package-lock=false playwright@1.62.1 amphtml-validator@1.0.38
- npx playwright install chromium
- node scripts/build_lite_catalog.mjs
- node scripts/release-gate.mjs --base origin/master
- node scripts/verify_seo.mjs
- node scripts/site-quality.mjs

The base comparison includes working-tree and untracked changes. Shared runtime changes require coverage for all live tools (legacy tools are not silently counted as passed). Missing coverage blocks release; migrate their tests instead of disabling checks. Run --managed to check all already migrated tools. --self-test checks the gate itself, not production tools. Automated checks cannot judge every editorial or testing claim; inspect real evidence as the master skill requires.

V4 requires editorial story content and PNG assets according to scripts/story-content.mjs; run the story generator for the selected slug before the blog/SEO generator. CI checks real AMP validation, exact rendered story, local image dimensions/decoding, blog/story links and mobile/desktop blog layout. Inspect story navigation with AMP loaded as well (structural browser checks alone do not prove this).

V5: record the independently researched candidate comparison and actual approval via scripts/opportunity-score.mjs (research.selection), an editorial qualityReview, and separate landing copy using scripts/release-quality.mjs. One new tool per release; unrelated blog/story and automated localization changes fail closed. Public aggregate counters are weak signals, not verified visitors.

### Feature-specific browser coverage (selected tool only)
For each new or upgraded tool, inventory its real features, inputs, modes, buttons, file types and outputs. Write independent expected-result checks for each feature, including normal, invalid, boundary, reset/repeat and applicable real clipboard/download/file/print/privacy cases. Never copy a generic checklist or cap case count: choose the cases for that particular tool. Export `featureCoverage = {version:1,features:[{name,cases:[exactCaseName]}],controls:[{selector,cases:[exactCaseName]}]}` from its release-test module alongside `cases`. Every case must map to a feature; every actual interactive control must map to a case that genuinely exercises it at both desktop and mobile widths. For dynamically revealed controls, exercise their actual reveal path and action. Check actual file bytes and values, not just success messages. A missing mapping or unexercised/unmapped rendered control blocks release. Keep other live tools unchanged; use the existing non-deploying GitHub preparation and selected-tool gate, never blanket regression or paid services.
