# Codebase and infrastructure audit

Owner: archive maintainer. Status: active. Provenance verification remains postponed; the existing native goal remains paused. This task is tracked here because the native tracker cannot create another goal while that one is unfinished.

1. Record dependency, workflow, source/build, backup and documentation baselines.
2. Upgrade affected dependencies as a compatible set; inspect residual advisories rather than force incompatible changes. Preserve the reproducible lockfile and validate install, tests, types, production build and live behavior.
3. Modernize and pin GitHub Actions, retain least privilege and separate source validation from production publication. Add dependency-update monitoring and explicit maintenance checks.
4. Improve backup completeness/restore verification and private-file hygiene; test recovery into disposable local files without restoring or changing production data. Distinguish public source preservation from owner-only application/photo backups.
5. Update authoritative operations documentation with release, rollback, backup, recovery, ownership and known limits. Preserve older evidence as historical snapshots.
6. Publish verified runtime fixes, push code and evidence to GitHub, verify the live website, and report any residual risks or owner-dependent work accurately.

No changes to article wording, publication dates, rights or pending provenance decisions. Existing account-security/MFA setup and new memory content remain deferred. No production secrets, private contact data or photo exports may enter GitHub.
