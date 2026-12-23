# Staging, promotion and code rollback

Owner: website maintainer. Provenance verification remains postponed.

## Two environments

`release/environments.json` owns the exact project IDs and origins. Production keeps its existing public audience, D1/R2 bindings, private records and credentials. The separate staging project is owner-only, has its own D1/R2 resources and independently generated receipt/export credentials, and contains only explicitly labelled synthetic fixtures. Never clone production storage, contacts, consent records, private photos or secrets into it. Staging AI inference is disabled; cited archive retrieval remains testable without provider usage.

Browser API requests and downloaded management receipts use their current origin. Staging rejects production-origin writes, returns `X-Robots-Tag: noindex, nofollow, noarchive`, disallows robots and visibly labels HTML as synthetic-only. App APIs and the outer protected-document wrapper both apply the environment headers; static-first hosting bypasses ordinary app middleware for prerendered pages. The React-owned banner persists after hydration. These indexing protections supplement owner-only audience controls; they are not authentication. Keep staging private and do not attach the production domain.

## Candidate identity and checks

`npm run build` generates `lib/release-build.json` from all application (including hooks), lint configuration, public asset, dependency, build, migration, test and workflow inputs. Documentation/reports and the environment-specific hosting project ID are excluded. Text line endings are normalized, including extensionless CNAME/license files; binary asset hashes remain byte-exact. The generated file excludes itself, has no timestamp and exposes no credential. `/api/release` and response headers identify the running source fingerprint and environment. The schema fingerprint covers the complete reviewed migration directory.

Build once in the production checkout, then copy the exact `dist` payload into the staging checkout. Copy the same source; change only `.openai/hosting.json` and `dist/.openai/hosting.json` to the staging project ID. `payloadFingerprint()` hashes every dist file except that identity manifest. The stage and production payload hashes must match. Do not rebuild between hosted candidate verification and promotion; packaging must use the frozen payload. A reproducible source fingerprint alone is not proof that two compiled artifacts are identical.

Push the candidate code to GitHub. Its exact commit must complete the validation workflow, including clean dependency installation/advisory checks, zero-warning repository lint, catalog/preservation gates, unit tests, type checks, production build and isolated four-browser journeys. GitHub CI validates; Sites performs supported native publication. Do not put native publishing credentials in GitHub secrets or add an unrelated Cloudflare deployment route.

The successful CI run retains a30-day `release-candidate-<run>-<attempt>` identity artifact. The promotion command downloads and verifies it, not just a green run status. Expired/missing artifacts require a fresh validation run. CI records its independently compiled payload hash for audit; promotion requires the frozen staging and production payloads to match each other, without claiming that Windows/Linux compiled outputs are reproducible byte for byte.

For hosted read-only checks, pass the private Site access token via stdin to `node scripts/check-staging.mjs`. It is audience access only and must not be presented as an editor identity. The command targets only the configured staging origin, refuses redirects/cross-environment URLs, checks release identity, HTML, no-index/robots, Bengali search and assistant citations, and verifies admin/export access denial and cross-origin write denial. Its sanitized report is written under ignored `output/release`.

`scripts/staging-fixture.mjs create|withdraw|inspect <external-private-directory>` exercises an ordinary contributor photo submission and receipt-authorized withdrawal. Connection values enter only via stdin. The separate staging export token authorizes read-only inspection of synthetic rows/object hashes. Receipts remain outside Git. Stop if any unexpected/non-synthetic record appears. Full editorial publication/withdrawal and accessibility journeys run against disposable local D1/R2 through the existing isolated browser suite.

Fixture creation is a one-time initialization. Reuse the retained withdrawn fixture for later releases; inspect deliberately refuses unexpected extra records. Keep connection values in owner-controlled secret handling. If a staging export token must be replaced, rotate only that staging token and redeploy staging; preserve its receipt privacy key, production secrets and current withdrawals. No token or receipt is a repository file.

## Promotion gate

Prepare format1 evidence containing the exact GitHub commit, source/schema/payload fingerprints, separate project identities, confirmed owner-only synthetic staging, saved staging version, passed hosted checks, prior production version and successful compatible staging rollback rehearsal. Store sanitized results under the task's reports directory.

Run `node scripts/check-release.mjs <promotion-evidence.json> dist`. It fails closed on missing/failed/stale CI, changed source/payload/schema, project mismatch, shared environment identity or absent data-preserving rehearsal. It independently queries GitHub for the exact completed successful validation run. The evidence ledger is maintainer-controlled, not a substitute for hosted observations or provider authentication. Native owner tools can publish independently; this command enforces the documented release workflow, not a provider-level prohibition against every other owner action.

After the gate succeeds, package the unchanged production payload using the Sites source helper, save its exact full source SHA/archive, and publish that saved version while retaining audience, bindings and secrets. Wait for terminal success. Run live smoke checks and production monitoring. Verify `/api/release` equals the staged fingerprint. Record both distinct source-repository and GitHub commit IDs; their histories are different.

## Verified code rollback

Rehearse in staging: deploy known baseline A, create/withdraw a synthetic photo submission, deploy candidate B, inspect its status/object hash, redeploy saved A, inspect again, then redeploy B and inspect again. Require the expected running fingerprint at every step and identical withdrawn status, object count, byte length and hash throughout. This tests real hosted saved-version switching without restoring a database or deleting evidence.

Before a production rollback, verify the prior saved version belongs to production and its schema/data contracts remain compatible. A changed schema fingerprint blocks automatic promotion/rollback assumptions until an owner-reviewed compatibility plan is recorded. Hosted migrations may already have applied even if a deployment failed; never reverse migration history or replay old SQL as part of a code rollback.

Use the native Sites deployment tool with the exact retained prior version ID. Keep audience, D1/R2 bindings and current secrets. Code rollback does not undo current data, withdrawals or consent. Run public health, search, article/image, privacy and backup checks afterward. Older versions predating `/api/release` require their recorded source/version identity plus the legacy smoke checks; a missing new endpoint alone is not a valid reason to restore old data.

Rollback is deliberate and operator-triggered, not an automatic data restore. The production monitoring workflow provides post-release checks and incident reporting; no new alert recipients or delivery guarantees are introduced. Record failed and successful attempts without rewriting historical evidence. Documentation-only closure commits need source synchronization but no second runtime deployment.
