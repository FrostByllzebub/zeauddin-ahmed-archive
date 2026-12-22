# Staging, release checks and verified rollback

Owner: website maintainer. Status: complete (100%). Completed 22 December 2026. Provenance verification remains postponed.

- [x] Record the existing production version, source, audience, storage and secret revision; establish a separate owner-only staging project.
- [x] Prevent staging browser/API traffic from reaching production. Use separate D1/R2 storage and synthetic-only submissions, without production credentials or private records.
- [x] Produce a fingerprinted release candidate, exact-commit CI evidence and fail-closed promotion checks.
- [x] Test the hosted candidate, Bengali search/assistant evidence, forms, privacy and isolated browser journeys.
- [x] Rehearse a real saved-version rollback and roll-forward in staging; verify synthetic withdrawal and object bytes survive code rollback.
- [x] Promote the tested payload, run post-release checks, push GitHub and retain an auditable release/rollback runbook and evidence.

Baseline: production version322, runtime source3ae603b3215546f7c7b87e2bb9893b232fa66122, documentation source1147bb5b48e3c9505f63762fb71c79a18c2cc1e5; GitHub4c7e0fa23cfd3b23a735e8a324cf880fd0aa5823. Production audience is public, DB/BUCKET bindings and environment revision3 are retained. The closed QA-photo incident and its separately preserved evidence are not staging fixtures and must not be copied into staging.

Completion evidence: [release.json](release.json), [FINDINGS.md](FINDINGS.md), [production-monitor.json](production-monitor.json) and the [release runbook](../../docs/RELEASE_SAFETY.md). All six steps are complete. Runtime CI, 13 hosted checks, real staging rollback/roll-forward, all 503 live article routes/images, production monitoring, and fresh encrypted-backup recovery passed. No production restore was performed. Provenance verification remains postponed.
