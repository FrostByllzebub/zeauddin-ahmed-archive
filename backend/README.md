# Memories: production ownership and operations

The active service is the Site Worker at `server/worker.ts`, which routes `/api/memories*` to `server/memories.ts` and delegates ordinary pages to Vinext. The production frontend and any separately built compatibility static frontend use the canonical website API. Existing legacy Worker source in `backend/src/` is retained for history; it is not the active service and should not be deployed for the current memory book.

Owner: the website owner/editor. Last reviewed: 2026-12-20. Release/dependency operations are maintained in [the operations runbook](../docs/OPERATIONS.md).

## Data and permission boundaries

- Sites provisions `DB` (D1) and `BUCKET` (private R2) through `.openai/hosting.json`.
- The `memory_submissions`, `memory_requests`, `memory_events` and `memory_rate_limits` tables own the current workflow. Drizzle migrations are schema-only and ship with publication. No demonstration stories are seeded in production.
- Private real name, email and optional phone remain server-side and are returned only by the authorized editor API. The public projection is an explicit allowlist. Contributors select a public name or anonymity.
- Story, photo and optional future-contact permissions are separate. No submission publishes automatically. `pending → reviewed → published` requires two explicit editorial actions. Editing a published story returns it to reviewed. Withdrawal cannot be undone by an editor.
- Original photos remain in private R2. Only an authorized editor, or a published and photo-consented public memory, can read the image. Responses use `no-store`, including photos, so withdrawal takes effect on subsequent reads.
- Contributors get an unguessable management receipt. Only its hash is stored. The receipt supports status, correction requests and immediate withdrawal from publication. The source record and audit history remain private after withdrawal. Lost-code requests must be verified manually by the owner using the original email; no unauthenticated reset is implemented.
- Abuse controls include request-size and file-type limits, file signatures, a honeypot, an hourly limit using a keyed IP digest (raw IPs are not stored), and a unique idempotency key to make network retries safe.

## Production configuration

Set `MEMORY_EDITOR_EMAIL` to the verified site owner's ChatGPT identity email and `MEMORY_PRIVACY_KEY` to a random secret through Sites runtime settings. Both are secrets; never commit values or put them in frontend environment variables. Preserve the privacy key across deployments: it also allows retry receipts to be recovered. An authorized identity needs both platform-supplied user ID and the exact owner email. Missing configuration fails closed. Public contribution requires no account; editorial actions require Sites sign-in at `/signin-with-chatgpt?return_to=%2Fadmin`.

The `/admin` HTML is only a public shell. All private reads and writes are authorized server-side. Neither frontend assets nor GitHub contain an editor credential. Do not add a client-side owner bypass.

## Local validation

Run `npm run db:generate` after schema edits, review generated SQL, and apply each pending migration once using Wrangler's local D1 command with `--config dist/server/wrangler.json --local --persist-to .wrangler/state --file <migration>`. Sites applies hosted migrations during publication. Never replay or rewrite an applied production migration.

For a built local preview, put dummy-only local configuration in `dist/server/.dev.vars` after building. It is a disposable build artifact, never an input for publication. Rebuild before packaging; confirm no `.dev.vars*` is included in the artifact. Runtime production secrets live only in Sites settings.

`tests/memory-workflow.test.ts` runs against real in-memory SQLite with a D1 adapter and private-object fixture. It covers private contact exclusion, anonymous attribution, consent, editor authorization, state transitions, idempotency, uploads, correction history, withdrawal and abuse limits. Browser checks cover desktop/mobile layout, form errors, preview, uploads, submission receipt, approved cards and contributor management. Local QA stories must never be copied into production.

## Editor workflow

1. Open `/admin` and sign in using the existing owner's ChatGPT account.
2. Review the story, chosen public identity, permissions and any photo. Use the internal note for context.
3. Mark review complete. Then explicitly approve and publish from the reviewed list, or reject.
4. Resolve correction requests after reviewing the referenced submission. Use the record ID to find it in the appropriate status list. Story edits retain before/after text in the private event history.
5. Unpublish when needed. Contributors can independently withdraw with their management code; their withdrawn stories remain private.

## Retention and monitoring

Review the queue and correction requests regularly. No response-time promise is made. Check private file storage usage; uploads stop at a conservative 9 GB application limit. Review rate-limit and rejection behavior if abuse increases. The present public list is bounded to 100 published memories; add server pagination before the collection approaches that size. Do not add filters or search until real content makes them useful.

## Private editorial requests (policy page)

`/policies#request-form` accepts corrections, rights/removal and privacy requests at `POST /api/editorial-requests`. Requests require a private email, category, 20–4000 character message and consent; corrections/rights require an archive article URL. An opaque submission key deduplicates network retries. No email is sent automatically. The receipt ID is a reference, not a public lookup capability.

The additive `0001_famous_pet_avengers.sql` migration creates `editorial_requests`. Only the existing owner identity can list pending requests (`GET /api/editorial-requests/admin`) or resolve a request (`POST /api/editorial-requests/admin/:id`, `action: resolve`). The `/admin` queue retains the original private request and resolution identity/time. No public reads, attachments or automatic content changes are available. The same origin check, secret-keyed rate limiter and owner identity check as memories apply; bodies are bounded to 20 KB. Review the queue regularly. No response-time promise is made.

The policy owner is the site owner. Update the visible policy date and section text whenever practice changes; preserve `#memory-privacy` and existing management links.

## Website hardening and reading improvements — 2026-12-10

Production is published through Sites. GitHub runs catalog, test, type and production-build validation only; it does not deploy a second GitHub Pages copy. After publication, `node scripts/smoke-live.mjs` compares the complete catalog fingerprint and search revisions, checks all canonical article routes and images by default, validates the feed, and verifies anonymous editor API denial. `CHANGED_ARTICLE_SLUGS` can narrow article checks to an explicit comma-separated list; it never bypasses catalog/index agreement.

Public pages retain the paper/ink/terracotta palette. Reading settings, saved slugs (up to 100), and the last reading position are browser-local. Clearing site data clears them. Six explicit editorial topic selections and starter choices are owned in `lib/topics.ts`; these are selections rather than an automatic classification of every column. Related reading uses these selections and normalized TF-IDF similarities in titles and article text, with starter choices as a fallback. RSS contains the 50 latest published entries and excludes unpublished manuscripts. Search fetches a bounded contextual excerpt for visible matches, without downloading every article's body into the browser.

Security headers apply to documents, metadata/feed routes and API responses. Sites serves immutable assets before the Worker and does not apply the static `_headers` file in production. The build therefore moves prerendered documents into lazy Brotli-compressed Worker modules, preserving their exact bytes and enforcing response headers on every document request. Images, scripts, styles and search shards remain host-served with their original MIME types; do not claim Worker headers on those immutable assets. Prerendered pages carry an individual hash-based CSP before any script; dynamic HTML receives a fresh script nonce and private/no-store caching. Neither path grants unsafe-inline script execution. Inline styles remain allowed for framework styles and reading progress. `frame-ancestors` permits the site and ChatGPT embedding; X-Frame-Options is intentionally omitted to avoid contradicting that policy. HSTS is limited to this host; includeSubDomains/preload require a separate domain inventory. Test header changes with representative archive, article, form and editor flows before enforcing production policy. The Worker supports report-only response validation through `CSP_REPORT_ONLY=1`; report-only and enforced modes were checked locally before publication. Preserve the default enforced mode in production.

Uploads are decoded and reconstructed from pixel data with a pinned Photon WASM codec. New stored images are WebP with no original EXIF/GPS or container metadata. Browser preparation applies orientation and limits the longest side to 1600 pixels; the server independently caps inputs at 5 MB/4 megapixels and output at 5 MB. Existing private originals are retained; public reads reconstruct a clean image. Never publish the raw backup object route or bypass the existing consent/status checks.

Cookie-free performance measurement runs only on home/archive/article pages, respects DNT/GPC, and sends only page category, mobile/desktop class, metric name and bounded numeric value. D1 stores daily histogram counts for at most 90 days. No article slug, query, persistent visitor ID, email or raw IP is included in these aggregates. Existing keyed abuse limits also protect ingestion. Owner-only `/api/maintenance/vitals` reports 28-day p75 bucket upper bounds, requiring at least 20 samples per group. A lab/browser check or an empty report cannot establish a field Core Web Vitals pass.

## Public archive search

`GET /api/archive-search?q=<query>&year=<optional-year>` serves ranked public catalog identities and counts with no-store caching. It accepts at most 120 query code units and a catalog year; it reads no private memory or editorial-request tables, and writes no search history. A lazy in-memory index uses the same normalization and prefix-posting contract as the generated year shards. The browser applies publication/topic/saved filters locally; saved identities are never sent to this endpoint. Failed or timed-out service requests fall back to the versioned static indexes. Deadline and retry behavior is in `lib/archive-search.ts`; keep parity tests when changing either search path.

## Private backup and restoration

Daily unattended encrypted captures and isolated recovery tests are configured in `.github/workflows/private-backup.yml`; the authoritative [automation/recovery runbook](../docs/AUTOMATED_BACKUPS.md) covers its dedicated export-only credential, 30-day off-host retention, owner key copies, monitoring, failure handling and manual recovery. Existing browser owner access below is preserved. No web endpoint accepts a production restore.

Owner-only `GET /api/maintenance/backup` exports application schemas and table rows in a bounded, consistent D1 batch. It refuses tables above 1000 rows or exports above 24 MB; extend pagination before reaching those limits. `?objects=1` lists 100 private R2 objects per page; continue with the returned cursor until null. `?key=<encoded exact key>` downloads the original object as an attachment. All operations are read-only, retain existing owner authorization, and return private/no-store. No restore SQL is ever accepted from a web request.

The current format1 envelope includes `expectedTables` and per-table `rowCounts`. `lib/backup-contract.mjs` owns the12-table inventory; tests compare it with every application table created by the reviewed migrations. The owner UI can also save a complete zero-object R2 manifest. A partial listing is not a complete bucket backup.

Use `npm run verify:backup -- <private-export.json> <new-local.sqlite>` to verify an export. The verifier refuses an existing output file, validates table/row inventory, recreates schema from reviewed repository migrations, checks exported schema against that revision, compares every row, then checks integrity and foreign keys. It never executes SQL from an export. Legacy11-table snapshots are labelled historical rather than silently treated as current12-table backups. Use a source revision matching the snapshot if schema comparison fails; do not edit snapshot SQL to make the check pass. Failed attempts may leave a new incomplete local database; they are not verified backups.

Use `npm run verify:objects -- <complete-manifest.json> <objects-folder> <expected-sha256-inventory.json>` for downloaded objects. Keep object keys as relative paths beneath the objects folder. The expected inventory contains an `objects` array with each `key`, `size` and independently retained `sha256`. The checker rejects missing/duplicate/unsafe paths, size/checksum differences and undecodable image objects. ETags are not treated as SHA-256. Without a captured checksum inventory, a download can establish a new baseline but cannot independently prove equality with an earlier original. JSON summaries omit private object keys.

Keep exports and object files in a private reference-library folder, outside source control and public source-capture folders. Save a SHA-256 inventory, restore schemas/tables into a new disposable SQLite database, compare every row, run integrity/foreign-key checks, and copy/hash-check each R2 object against its manifest. Do not restore over production as a test. Preserve the existing Sites runtime secrets separately through the owner's account; their redacted values are not exported, and the privacy key must not be rotated during restore.

The 2026-12-10 native D1 export was complete across all 11 existing application tables: 5 rows, restored row-for-row, integrity check OK. Private R2 verification is tracked separately in the upgrade report. MFA/passkeys and genuine permissioned memories are explicitly deferred by the owner while they check accounts and gather contributions.

Those are historical counts. The earlier infrastructure audit reverified the December11 snapshot:12tables,6rows, matching reviewed migrations and row-for-row restoration. Both local copies of its single67-byte PNG matched the recorded bytes but failed image decoding. No production object was repaired, replaced or deleted. See that historical [backup audit](../reports/infrastructure-audit-2026-12/backup-verification.json). The subsequent automated-backup rollout captured a fresh12-table/47-row snapshot and independently decrypted/restored its actual off-host artifact; the same pre-existing image failure remains visible in the [fresh recovery evidence](../reports/automated-private-backups/first-production-recovery.json). A byte-exact backup is not evidence that the original image was usable.

Publication also enforces a 220 MiB expanded build budget, below the hosting archive limit, and refuses local `.dev.vars` in a release. Unreferenced build copies of article images and preservation PDFs are omitted only after confirming the repository original matches byte-for-byte. Any catalog hero, rendered reference or legacy redirect target remains deployed. Source originals and reference-library backups remain intact. The header-protected build measured 166.9 MiB, with an estimated 8.98 MiB gzipped Worker. The build also caps estimated compressed Worker modules at 9.5 MiB. These are deployment-size figures, not page-download measurements.
