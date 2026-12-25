# Hosting presentation and free workflow (V6)

The homepage is the sole shared header/footer source. Standard English static
pages receive the same shell at Hosting build time, preserving body content,
tool code and canonical article routes. Individual AMP stories are not changed.
The full authored blog index stays in Git; Hosting renders 20-card paginated
HTML archives with crawlable links and self-canonicals. Never commit the
temporary generated pages produced by prepare-hosting.

Local verification in a disposable Git worktree:
1. Run source release gate and required SEO tests.
2. Install Pillow (free) in a Python environment.
3. `python scripts/make_og_images.py --repair-missing --local-only`
4. `node scripts/prepare-hosting.mjs`
5. `node scripts/site-shell-browser-test.mjs`

Actual media: use `node scripts/capture-tool-media.mjs --slug=SLUG --case="CASE" --label=result`
with the real tested tool. Optional capture callback in a release case can
record exact input and output states. Use only synthetic non-personal data.
Compose the OG image locally with
`python scripts/make_og_images.py --slug=SLUG --screenshot=PATH --force`.
Catbox is attempted by default and local files are retained. For CI repairs
use --local-only; do not bulk-upload generated covers.

Search Console/Chrome UX: `node scripts/google-seo-signals.mjs --slug=SLUG`.
Uses existing GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS
and optional CRUX_API_KEY; no paid provider, no billing activation. Search
Console metrics must remain private; use --summary-only in CI. Sitemap
submission is supported after verified deployment. Restricted Google
Indexing API is not for ordinary tools or blog pages.

`node scripts/legacy-migration.mjs` inventories coverage and provides
legacy candidates for research. Every meaningful selected upgrade gets
independent real functional checks, current editorial and screenshots, then
the standard release gate. Existing 632+ tools are not automatically
declared validated or all rewritten at once.
