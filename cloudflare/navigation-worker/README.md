# ToolsMaya navigation publisher (optional one-time setup)

**Do not deploy this folder automatically.** The existing static Pages release
pipeline remains unchanged as a deployment provider; no Worker or KV deployment
is triggered by it. Owner approval and free-plan confirmation are required.
The new Android app reader must be shipped once for this versioned API; earlier
APK versions continue using the static /assets/festival-nav.json contract.

## Setup and rollback
1. Verify Workers Free, KV Free, and available daily quotas in the existing
   Cloudflare account/zone. Create one KV namespace for navigation, configure
   NAVIGATION_KV binding. Do not enable R2, paid plan, or a broad route.
2. Copy wrangler.toml.example locally to wrangler.toml, enter the approved
   namespace ID and exact routes ONLY for toolsmaya.com/api/navigation-config
   and toolsmaya.com/api/navigation-media/*. Keep workers.dev disabled. Use
   separately authorized Cloudflare deployment credentials in a trusted runner
   or dashboard; never add credentials to source or client.
3. Run node cloudflare/navigation-worker/selftest.mjs and local studio test
   from repo root, then stage one website Pages publish (UI only) and deploy
   isolated Worker once. An uninitialized GET returns explicit JSON 404; the
   app and admin fail closed and retain old static CDN. No Firebase Hosting
   publish, DNS changes, or Firebase credential creation is required.
4. Verify deployed routes, nonowner/invalid JWT forbidden, canonical owner
   sign-in, existing static JSON/root/tools unaffected. Do not write synthetic
   production data without specific approval. Owner may then review and publish
   actual configuration via admin. Remove only these two routes to roll back;
   old static JSON/default Maya remain available. Keep KV private; no public
   namespace listing, no destructive cleanup.

## Contract
GET /api/navigation-config -> {version:1,updatedAtMs,festival,media}. Each
festival is the established version 1 snapshot; media is null (bundled Maya) or
a version 1 custom character/preset manifest, according to app contract.
Response uses ETag and bounded cache; clients use conditional max-once-per-6h
fetch, static JSON/last-good offline fallback. PUT requires verified owner
Firebase ID token (verified RS256 Google JWK, issuer, audience, claims, expiry),
canonical Origin and matching ETag / If-None-Match for first publish. Never
send secrets or auth credentials through config. Config cannot be scripted.
Firebase Auth only on normal edit/publish; explicit legacy Firebase controls
remain optional and are not used automatically.

PUT /api/navigation-media/<character>/<sha256prefix32>/<role>.webp accepts
only owner token and bounded raw WebP up to 2 MB, dimensions 64..1024, path
digest matches content. Existing identical upload is idempotent. GET returns
immutable bytes, correct MIME, one-year cache. No SVG, HTML, JS, arbitrary hosts,
redirects or user-supplied remote URLs. App verifies bytes, digest/dimensions
and downloads only the active clip on demand. Existing Maya assets use ordinary
static Pages without Worker media requests; studio imports exact checked-in
hashes. New assets are immutable KV objects; avoid repeatedly uploading drafts,
monitor namespace storage, no blind deletion of assets referenced by clients.

Workers/KV Free limits are bounded: shared 100,000 Worker requests/day,
100,000 KV reads/day and 1,000 KV writes/day, storage 1GB, one write/key/sec.
At 10,000 active devices x at most four config checks/day = 40,000 Worker
requests/day before new clip traffic; a rollout cold-caching many new custom
clips can exceed remaining quota. Prefer existing static assets, small clips,
lazy role loading, local cache, last-good/default Maya. No guarantee unlimited
dynamic traffic on free plan. KV propagation is eventual; ETag compare is a
best-effort lost-update guard, not distributed atomic CAS. One owner, explicit
single publish; if a response is uncertain reload publication before retry.
Devices may refresh later (6h), no instant confirmation claim and no recurring
GitHub release for routine configuration.
