# Archive operations and release runbook

Owner: website maintainer/editor. Reviewed: 2026-12-22. Scope: the current Cloudflare Worker, GitHub source mirror, build tooling and backups. Provenance verification, MFA setup and collection of real memories remain postponed.

## System of record

- Production: `https://zeauddinahmed.com`. Sites publishes the configured Cloudflare Worker and public assets. Existing D1/R2 bindings and runtime secrets are preserved during publication.
- GitHub `main`: source mirror and CI. `.github/workflows/deploy-pages.yml` is the retained historical filename; it validates source and does **not** deploy GitHub Pages or production.
- `lib/articles.ts` plus reviewed imports/overlays: rendering catalog. Generated indexes, sitemap, image metadata and redirects must agree with it. Do not edit derived files independently.
- Original publisher preservation assets and their manifest live in the GitHub mirror/reference library. Private database/photo backups are separate, owner-only files outside Git. See [backend operations](../backend/README.md#private-backup-and-restoration).

## Development and dependencies

Use Node >=22.13; CI verifies the supported Node22 line, while this audit also builds locally on Node24. Keep `package.json` and `package-lock.json` together. Use `npm ci` for a clean lockfile install; the Sites installer handles the local execution profile and preserves host lifecycle-script policy. Do not overlap installations or commit `node_modules`, runtime state or environment files.

```text
npm run check:repository
npm run audit:dependencies
npm run build
npm run test:browser
```

The build validates source preservation/rights/date format, generated artifact agreement, search, tests, types, canonical rendered pages, CSP and artifact budgets. It currently caps the expanded release at220MiB and estimated compressed Worker modules at9.5MiB. These limits must not be raised to conceal accidental bundle growth.

Install the pinned Playwright browser engines before the browser command. [Browser testing](BROWSER_TESTING.md) owns the isolated loopback-only storage/identity setup, journey matrix, accessibility checks and report handling. Public and private submission journeys must pass against temporary data before publication; never point this suite at production.

The advisory check reads the lockfile and fails on high/critical findings. Review all findings, including lower severities; a zero result only describes the registry response at the time of the check. Weekly CI reruns catch newly disclosed advisories without a source push. Network/advisory-service failures must remain visible as failed checks.

Dependabot proposes npm and GitHub Actions updates weekly. Compatible npm minor/patch updates are grouped; majors remain separately reviewable. There is no automatic merge or production publication. The workflow has read-only repository permissions, pinned action commits, no persisted checkout credential and a30-minute job timeout, including a20-minute bounded browser installation step. Public browser engines are cached against the lockfile; private data and credentials never enter that cache.

Upgrade coupled framework packages together: React, ReactDOM and RSC must match Vinext's peers, with Vite/RSC/Cloudflare tooling verified by the production build. Check override reasons before removing/changing them:

Regenerate and validate lockfiles with CI's npm10 resolver before pushing; a local build against existing modules is not a clean-install check. ESLint9.39.5 remains pinned because Next's current lint plugins do not support ESLint10's peer range. Review that compatibility constraint with dependency updates rather than bypassing peer resolution.

- `miniflare > sharp`: patched0.35.6.
- `@vercel/og`: maintained1.4.0 replaces the older vulnerable transitive pin; this site uses static social images.
- `@esbuild-kit/core-utils > esbuild`: patched0.25.12 replaces a vulnerable loader dependency. The Drizzle schema export command is verified after the override. Do not accept an audit-proposed downgrade to an older, incompatible Drizzle generation.

## Release checklist

1. Inspect branch/status and preserve unrelated edits. Record the starting source/mirror commits.
2. Run the checks above. In the mirror, require the full original-preservation manifest with `REQUIRE_SOURCE_PRESERVATION=1`; the hosted checkout's public coverage ledger does not replace that asset verification.
3. Preview the built Worker on loopback with `npm start -- --port 5173`. Inspect representative public pages, search/filtering, themes and form validation. Never submit invented memories or production test contacts.
4. Push the scoped GitHub code commit and wait for its exact CI run to pass. A green older commit does not certify a newer one.
5. Follow [release safety](RELEASE_SAFETY.md): copy the frozen build to the owner-only staging project, changing only its hosting project identity. Verify matching payloads/bindings, hosted checks and the data-preserving saved-version rollback/roll-forward rehearsal. Never copy production private rows, photos or credentials into staging.
6. Run `node scripts/check-release.mjs <promotion-evidence.json> dist`. Require the exact successful GitHub CI artifact, matching cross-platform source identity and the verified staged payload. Resolve failures; do not bypass the gate by relabelling evidence.
7. Package the tested source through Sites. Save the returned full source SHA and archive, publish that exact saved version to the existing audience, and wait for terminal success. Preserve bindings and secrets. Credentials belong only in session memory/stdin, never shell arguments, files or Git. Record version/source/GitHub/archive/deployment identities separately.
8. Run `node scripts/smoke-live.mjs` and production monitoring. Verify `/api/release` and protected-document headers match the staged fingerprint, public robots/indexing remain correct, and private access remains denied. Scope article checks to the change; routing/header changes warrant the complete catalog check. Preserve prior evidence.
9. Commit/push final documentation and evidence, synchronize hosted source and stop owned previews. Documentation-only closure changes do not require another runtime deployment.

## Rollback and incident recovery

Retain the prior known-good saved version and release evidence. Before rollback, check whether a migration or data-format change prevents older code from reading current data. Redeploy the retained saved version through the same publisher; preserve audience, bindings and secrets. Do not force-push, reset Git history, replay migrations or restore over production as a smoke test.

This audit introduces no database migration. Its backup-envelope additions are additive to format1, and production authorization is unchanged. No production rollback or production data restore was performed as an audit exercise. A code rollback does not undo database writes or photo withdrawals.

For data recovery, follow the private-backup section in the backend runbook: restore into a **new local database**, verify every snapshot table/row and image before considering an owner-reviewed production recovery. Keep the privacy key separately under owner control; changing it can invalidate contributor receipts. Failed verification files are untrusted restore attempts and must not be reused as known-good backups.

## Owner routine and limits

[Production monitoring](PRODUCTION_MONITORING.md) owns quarter-hour read-only checks, hourly incident email review, fixed-category Worker errors and incident response. Check the monitor's own freshness and cloud-task delivery history; a green build alone does not certify production availability.

The [automated backup runbook](AUTOMATED_BACKUPS.md) now owns daily encrypted off-host captures, isolated database/photo recovery tests, 30-day retention, key ownership, monitoring and manual retries. Take an additional owner-only backup before data/schema-affecting releases. No RPO/RTO is guaranteed. Repository history, original newspaper captures and a database export each protect different assets; none alone backs up private R2 objects and secrets.

The December11 database snapshot was reverified in the infrastructure audit. The formerly failing 67-byte PNG was traced to a withdrawn synthetic deployment test. Its container was repaired with unchanged pixels on 22 December 2026; the exact damaged bytes remain separately preserved. A fresh encrypted off-host capture and owner-key recovery passed for all 12 tables, the valid image and original evidence. See `reports/private-photo-recovery` and the automated-backup runbook; historical failed reports remain unchanged. Account MFA and provider-level recovery controls remain owner-controlled; do not infer them from green CI.

Public memory/assistant resource budgets, private rate identifiers, failure behavior and abuse response are owned by [PUBLIC_ABUSE_PROTECTION.md](PUBLIC_ABUSE_PROTECTION.md). Review its shared-network, storage high-water and staging-only test rules before changing limits.
