# Firebase read-budget maintenance

Public clients consume CDN snapshots, not Firestore collection queries. Real
view/rating/review/suggestion writes remain enabled. Native Android tool views
are recorded by the app only; the web timer excludes the existing Android
bridge or the ToolsMayaNativeApp/1 user-agent marker.

The deployment snapshot job reads only changed view/rating documents after a
one-document server-time probe. Both queries use the same pinned read time,
overlap the prior watermark by 60 seconds, and retain last known values. A
full reconciliation runs at initial migration and at most weekly thereafter.
A failed query never advances freshness or replaces valid values with empty
maps. The deploy runner persists *public snapshot data only* and attempted
timestamps in its cache; attempts are limited to six hours (stats) or twelve
hours (community). No direct Firestore reads are added to the clients.

## Authentication rollout (separate from this code update)

1. Create a dedicated service account in the website Firebase project with
   least-privilege Firestore read access (Cloud Datastore Viewer); do not expose
   keys in source files, public snapshots, logs, or client code.
2. Configure its service-account JSON as repository secret
   `FIRESTORE_SNAPSHOT_SERVICE_ACCOUNT_JSON`. Configure repository variable
   `FIRESTORE_SNAPSHOT_AUTH_REQUIRED=true` after verifying the authenticated
   path. With a credential present, the script never falls back to anonymous
   access on token/query failure.
3. Verify successful authenticated snapshot refresh and admin access, and
   migrate existing app versions and the anonymous suggestion approval flow.
4. Only then restrict public reads in Firestore Rules while retaining intended
   writes. The Firebase Hosting workflow does not deploy Firestore Rules.
   Never restrict reads before the snapshot publisher and admin paths work.

Local tests: `node scripts/stats-snapshot-selftest.mjs` and
`node scripts/stats-snapshot-integration-selftest.mjs`. The integration fixture
mocks all public and Firestore requests; it does not consume production quota.

Cloudflare's CDN caches public JSON and static assets, but misses still
consume Firebase Hosting transfer. A future Cloudflare Pages/static-assets
migration should be tested on a staging domain before changing DNS, routes,
security headers, admin authentication, service worker or deploy verification.
