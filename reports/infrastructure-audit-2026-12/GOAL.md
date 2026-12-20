# Codebase and infrastructure audit

Owner: archive maintainer. Status: completed for this engineering audit, 2026-12-20; data-dependent limits below remain open. Provenance verification remains postponed; the existing native goal remains paused. This task is tracked here because the native tracker cannot create another goal while that one is unfinished.

1. Record dependency, workflow, source/build, backup and documentation baselines.
2. Upgrade affected dependencies as a compatible set; inspect residual advisories rather than force incompatible changes. Preserve the reproducible lockfile and validate install, tests, types, production build and live behavior.
3. Modernize and pin GitHub Actions, retain least privilege and separate source validation from production publication. Add dependency-update monitoring and explicit maintenance checks.
4. Improve backup completeness/restore verification and private-file hygiene; test recovery into disposable local files without restoring or changing production data. Distinguish public source preservation from owner-only application/photo backups.
5. Update authoritative operations documentation with release, rollback, backup, recovery, ownership and known limits. Preserve older evidence as historical snapshots.
6. Publish verified runtime fixes, push code and evidence to GitHub, verify the live website, and report any residual risks or owner-dependent work accurately.

No changes to article wording, publication dates, rights or pending provenance decisions. Existing account-security/MFA setup and new memory content remain deferred. No production secrets, private contact data or photo exports may enter GitHub.

## Completion ledger

| Task | Result | Evidence |
| --- | --- | --- |
| Baselines | Recorded dependencies, workflow and backup state | AUDIT.md, dependencies-before.json, outdated-before.json |
| Dependency remediation | 36 registry advisories reduced to 0; compatible clean install, dependency tree, schema export, 114 tests, types and build passed | dependencies-after.json, dependency-plan.json, release.json |
| Workflow and hygiene | Pinned actions, read-only credentials, weekly CI, Dependabot and repository checks; corrected commit CI passed | GitHub run 50646156421, docs/OPERATIONS.md |
| Backup safeguards | Complete snapshot/object validation, no-overwrite restore and reviewed migrations; positive and negative fixtures passed; historical database restored and compared | backup-verification.json, tests/private-backup-restore.test.ts, tests/private-object-backup.test.ts |
| Documentation | Maintainer runbook covers releases, rollback, dependencies, backup ownership and recovery limits | docs/OPERATIONS.md, backend/README.md, README.md |
| Publication | Version 312 published; all 503 bodies, 508 build routes, 92 live redirects and representative UI passed | release.json, live-bodies.json, live-seo-and-redirects.json, browser-verification.json |

Open owner-dependent item: the pre-existing 67-byte image is undecodable in both retained copies. A working original is required; this audit does not claim image recovery. No fresh production snapshot, unattended backup service, provider-account recovery certification, production restore or production rollback was performed. ESLint10 is deferred until Next lint plugins support its peer range; the compatible pinned version has no reported npm advisory at this check. The older provenance goal is still paused and incomplete.
