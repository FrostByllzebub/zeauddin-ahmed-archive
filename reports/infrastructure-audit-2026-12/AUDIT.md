# Infrastructure audit and improvements

Owner: archive maintainer. Scope: dependencies, current Cloudflare/Sites publishing path, GitHub validation, backup/recovery verification, private-file hygiene and operations documentation. Provenance verification remains postponed; its ledger, questions, article text and dates are unchanged.

## Baseline and remediation

- Registry advisory baseline:36 total, including4critical and13high. [Full baseline](dependencies-before.json) and [outdated direct-package inventory](outdated-before.json) are retained.
- Updated the compatible React/ReactDOM/RSC, Next/Vinext/Vite/Cloudflare stack and affected runtime/build dependencies. Patched transitive overrides replace vulnerable Sharp, Open Graph rendering and legacy loader dependencies. Kept TypeScript5; retained ESLint9.39.5 because the current Next lint plugins do not support ESLint10 peers. The lockfile was regenerated with npm10 and its clean-install check passed; the first GitHub CI failure is retained in release history. The final lockfile audit reports0advisories at the recorded check time. See [upgrade evidence](dependency-plan.json) and [final advisory response](dependencies-after.json). This is not a permanent vulnerability-free guarantee.
- Verified the Drizzle schema export command after its loader override. No migrations were generated, applied or rewritten. No production schema/data restore occurred.
- Replaced floating legacy action tags with verified full commit SHAs for checkout7.0.1/setup-node7.2.0. Kept repository permissions read-only, disabled persisted checkout credentials, added a20-minute timeout and explicit lockfile/repository checks. Weekly CI and Dependabot propose maintenance; neither merges nor publishes automatically.
- Added a repository preflight that rejects tracked generated/private files, oversized unreviewed files, unpinned workflow actions and mismatched dependency manifests. Private exports and SQLite databases are now explicitly ignored. This preflight is not advertised as a comprehensive secret scanner.
- Backup responses now include the expected12-table inventory and row counts. The verifier rejects omitted/partial snapshots, recreates only reviewed migrations, compares all rows, checks integrity/foreign keys and atomically refuses existing output files. It does not execute snapshot SQL or print private row contents on comparison failure. Legacy11-table snapshots are identified separately.
- Added private-object verification: complete inventories, safe relative paths, file size, retained SHA-256 and image decoding. Incomplete listings, changed bytes and unreadable images fail. A complete empty-object manifest can now be downloaded from the owner UI.
- Updated README/backend ownership information and added the [release/recovery runbook](../../docs/OPERATIONS.md). Historical reports remain immutable rather than being rewritten as current facts.
- During framework preview, an immediate pre-hydration load-more click was not handled. The load-more button now follows the existing search/filter readiness guard; all controls enable after initialization. Hydrated load-more, focus and search behavior were verified.

## Backup observations and limits

The private reference library's December11 database snapshot was restored into a new private local SQLite file:12tables,6rows, every snapshot row matched, schema matched reviewed migrations, integrity/foreign keys passed. This is a historical snapshot verification, not a fresh production export.

The snapshot's one67-byte PNG has two byte-exact local copies, both matching the retained checksum. Both still fail image decoding. That pre-existing data problem cannot be fixed by declaring its backup successful; a usable original is required. No original object was altered. The [sanitized backup report](backup-verification.json) omits private object keys, contacts and table values. Retained private verification output is outside Git in the owner's private reference-library backup area.

Account MFA, genuine contributor memories and provenance questions remain deferred. Unattended private backups, provider account recovery settings and guaranteed RPO/RTO are not claimed. The goal covers the engineering audit, implemented safeguards, tested recovery mechanisms and accurate disposition of data-dependent limits.

## Publication evidence

Published version312 successfully. The corrected GitHub commit passed its exact [CI run](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/50646156421):114tests, TypeScript and production build. All508canonical routes passed rendered checks. All664original-preservation assets passed verification in the mirror. Expanded release186.6MiB and estimated compressed Worker8.81MiB remain within their budgets; the expanded release is larger than the prior version, so this dependency upgrade is not claimed as an across-the-board size reduction.

Live checks matched all503article bodies, verified metadata/sitemap and92permanent redirects, catalog revision/search/feed, document security headers, article images and anonymous denial of private endpoints. At319px, pagination expanded16to32rows with focus on the first new article; filtering2024by “বাংলাদেশ ব্যাংক” returned15results, with no console errors or horizontal overflow. See [release evidence](release.json), [body comparison](live-bodies.json), [technical crawl](live-seo-and-redirects.json), [payload measurements](payload-published.json) and [UI observations](browser-verification.json). Source-URL availability probes in the existing technical crawl did not establish identity/publication dates or change the postponed provenance ledger.

The initial GitHub clean-install run failed on npm resolver/lock placement. The lock was regenerated with npm10, and ESLint9.39.5 retained for Next plugin peer compatibility. The subsequent exact-commit CI passed. Prior known-good version311 is recorded for rollback; no production rollback was performed. The completion ledger records the engineering work as complete while retaining the damaged-image and owner-controlled backup limitations.
