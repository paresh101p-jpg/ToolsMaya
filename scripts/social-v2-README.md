# ToolsMaya social v2 — offline/staging only

This PR contains **no live cutover**. The existing `.github/workflows/daily-insta-fb.yml`,
`scripts/auto_post_ig_fb.mjs` and `social_queue.json` are unchanged. The
new staging workflow contains no schedule or live publisher job, and opening/merging
this PR cannot publish new photos, videos or Stories.

## Checks
`node --test scripts/social-slot-engine.test.mjs scripts/social-pages-manifest.test.mjs scripts/maya-meta-permission-check.test.mjs`
runs only mock transports and synthetic fixtures, no credentials.

One optional owner-authorized workflow dispatch uses `READ_ONLY_META_TRANSPORT_V2`
and the exact reviewed master commit SHA. Its first-run-only guards
require the owner, exact repository, master ref and SHA, before
passing the existing encrypted Meta token to a fixed GET-only script. Output is
an allowlisted set of pass/unverified checks and generic HTTP error codes — no
tokens, page/account IDs, raw API data, personal information or media. No new
scope, token exchange, media/container creation or publication. The credential
job requires the named GitHub environment `maya-social-permission-check`. Before
any dispatch the owner must verify its deployment branch policy allows **exactly
master**, no tags or wildcard branches; no new environment secrets or tokens are
needed. GitHub may auto-create a missing environment with no protection, so
its existence and branch policy must be independently confirmed before use. This
does not restrict the existing repository secret in other authorized workflows.
The new diagnostic begins with existing credential /me?fields=id. If it
identifies the exact Facebook Page, we skip User-only permission and task
edges. If it identifies another numeric subject, the User route must prove
existing permissions and exact target Page Content task; a different ID alone
does not identify a User. Page can_post, linked account, Story read and quota
are checked without requesting token fields or any raw logging. Conditional
Business Manager ads grants are reported but not requested. User routes need
a separately verified Page credential for Facebook Story read at publisher
runtime. Diagnostic completion is not activation: Page token exact scopes are
not available on User edges and the v27 IG User reference does not expose
account_type. Instagram Stories require a Business, not Creator, account.
Only direct account settings or equivalent authoritative evidence can confirm
that. Both the Business and scope-evidence flags remain off; no actual
publication is proven by GET. Runtime uses an original exact Page credential
directly; only a verified User route can read its existing derivative Page
credential in memory, after the separate approved rollout, and must prove its
/me identity before Facebook requests. No new credentials or scopes are
requested by this preflight.

## Separate later activation approval
1. User approves the samples first, then the full approved original image
   generation. Build exact current-tool catalogue manifest with approved
   generation, one unique image per slug, source hashes and the exact verified
   public JPEG delivery URLs from the dedicated Cloudflare Pages host
   `https://toolsmaya-social-media.pages.dev/manifest.json`. Original 3:4
   retained; 4:5 feed and 9:16 Story use independently hashed immutable
   paths. The original approved 18 are pinned; the cumulative manifest must
   preserve their hashes and every previously accepted entry recorded in the
   ledger. Newly approved images append to the same generation; neither batch
   names nor retries reset used slugs. Schema, duplicate paths/hashes, known
   live tool, exact dimensions/MIME/bytes and downloaded feed/Story hashes
   are checked. Reject malformed/rollback data; an outage is never exhaustion.
   An adequate reel can proceed without fetching the image manifest. Legacy
   reel URLs remain unchanged; image posting does not depend on Catbox,
   ChatGPT, paid APIs, or Firebase. No upload or deletion from this PR.
2. Existing reel inventory needs verified catalog mapping and media metadata.
   Unknown or unsupported reels remain reviewable, not silently discarded.
   Permanent exclusion requires explicit owner approval and evidence;
   transient Catbox/network/API errors never mean reel exhaustion.
3. Create a dedicated reviewed journal branch `social-publish-ledger-v2` with
   `state.json` beginning `{"version":2,"slots":{},"quarantine":{}}`. The
   candidate journal uses normal fast-forward commits of that file only,
   durable reservation and operation checkpoints. No branch is created now.
4. After verified read-only capability and approved catalogue, separately
   review actual deployment workflow replacing old schedule (not adding a
   concurrent publisher). Proposed IST primary/recovery times 08:17/10:17
   and 18:17/20:17. One morning image and one evening reel; an evening
   image only once all reels consumed/permanently classified. One independent
   feed and 24-hour Story per platform each slot. Slot limits and exact queued
   item receipts prevent duplicates; ambiguous publish stops for reconciliation.
5. Explicit owner-approved activation flag, Business-verification flag and scope-evidence flag
   remain unset in this PR. Monitor first actual scheduled publications after
   activation; do not publish a disposable test post or manually duplicate a Pin.

## Cost and limitations
The candidate recurring engine uses only deterministic captions from the
existing catalogue, standard free GitHub-hosted runners on this public repo,
the existing authorised Catbox media URLs, and direct Meta APIs. No OpenAI,
ChatGPT, Dot scheduler, Gemini, additional paid AI, paid queues or paid runners
are required for recurrence. No new paid service or fallback. GitHub schedules
can be delayed/dropped; public scheduled workflows may disable after 60 days
inactivity. Late runs skip rather than publish in the wrong slot. GitHub may
change free-tier terms; do not purchase paid capacity. Direct Meta API
usage is quota- and permission-limited (planned maximum four Instagram
publications/24h and one FB Reel/24h per account; existing activity counts too).
If any capability, quota, token or CDN fails, stop slot safely rather than
switching to paid infrastructure or double publishing. Meta Stories do not
receive API link stickers/music; use the prepared visual.

Official sources:
- https://docs.github.com/en/actions/concepts/billing-and-usage
- https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows
- https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media
- https://developers.facebook.com/documentation/instagram-platform/content-publishing
- https://developers.facebook.com/documentation/video-api/guides/reels-publishing
- https://developers.facebook.com/docs/page-stories-api/
- https://developers.facebook.com/docs/graph-api/changelog/versions

- https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-facebook-login
- https://developers.facebook.com/documentation/instagram-platform/overview
- https://developers.facebook.com/docs/graph-api/reference/page


## 2027-01-02 one-time genuine approved image canary
This addition makes **one** manual-only owner-confirmed Image Compressor test
available; there is still no v2 schedule. No public test happens on merge.
The original, feed and Story image byte hashes are pinned to the approved
source, and the exact cumulative Pages manifest is validated. The canary
occupies the 2027-01-02 morning image slot, despite the separately approved
late one-time test window from 17:24 to before 23:00 IST. It cannot run outside
that date or select a different source. It must not be re-run after any
reservation, even a failed one.

Before dispatch:
- Confirm all PR CI passed and exact current master SHA; merge without a
  production website deploy.
- Verify `maya-social-canary` exists with deployment branch policy exactly
  master and no new secrets (GitHub can auto-create an absent unprotected
  environment, so independently check its policy).
- Verify existing `social-publish-ledger-v2` branch and its exact state
  (if absent, initialize state.json with version 2, empty slots/quarantine;
  never overwrite existing receipts). One dedicated GitHub credential,
  checkout limited to the ledger branch, writes only state.json via normal
  non-force git push, with concurrency shared by the future publisher.
- Manually disable the old `Daily ToolsMaya Insta & FB Auto Post` workflow and
  confirm it has no unfinished jobs. Source/schedule is preserved for rollback;
  the canary independently checks exact disabled state and active runs before
  every preparation and publication.
- The owner explicitly confirms the one genuine approved image and Stories.
  Dispatch only the reviewed master SHA with `PUBLISH_IMAGE_COMPRESSOR_ONCE`.
  The Business account and read-only permission evidence is scoped to this
  canary. Underlying Page credential scopes are not introspectable; actual
  publication is the only appropriate additional real test. Do not set any
  global recurring activation/scopes flags based on this code.

Public receipt is persisted **before** separate readback. Exact published
IG media + caption, FB Page post + caption, IG active image Story, and FB
PUBLISHED photo Story linked to its dedicated unpublished photo are verified.
Any missing receipt or readback stops later destinations and preserves all
done/uncertain records. No duplicate retries, deletion, rollback of a
published item or automatic restoration of the legacy schedule. If no
public operations were attempted, separately review a safe restoration;
after partial public operations, reconcile exact records before any further
schedule change. After successful canary, enable the new recurring workflow
only once its separately reviewed scheduling/cutover and Reel Story path
are ready, keeping legacy disabled to prevent duplicates. The canary expires
today even if it never ran.

Image metadata checks use a dependency-free Node JPEG marker/dimension reader,
with exact SHA/byte count and framing validation. Before canary credentials or
ledger writes, the owner/date/SHA guarded job reads all three real approved
image variants and verifies their bytes. The publisher rechecks the feed and
Story assets. No ffmpeg or ffprobe is required for image publishing; the
future Reel workflow must explicitly provide ffprobe for video metadata.
