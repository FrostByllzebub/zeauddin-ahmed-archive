# Automated private backups and recovery tests

Owner: website maintainer. Status: implementation completed and exercised, 2026-12-20; existing image recovery remains degraded as recorded below. Provenance verification remains postponed. The older native goal remains paused; this separate goal is tracked here because the native tracker rejects a second unfinished goal.

1. Inspect existing hosting, storage, exports and recovery safeguards.
2. Add narrowly scoped unattended read access without changing owner sign-in or public access.
3. Capture consistent database/object inventories, restore into isolated temporary files, and verify every downloaded object.
4. Encrypt archives with the established age CLI; keep the recovery identity outside GitHub and production.
5. Schedule daily off-host backups with bounded retention, visible failure status and manual retry.
6. Test positive/negative recovery paths, publish the website, push GitHub, exercise the real unattended workflow and decrypt/restore its actual artifact locally.
7. Document schedule, ownership, retention, key recovery, monitoring limits and the pre-existing damaged image. Never claim that matching corrupt bytes are a working photo.

No production restore, source-provenance work, article wording changes, original-photo replacement or account-security setup is included.

## Completion ledger

| Step | Result |
| --- | --- |
| Inspect baseline | Confirmed Cloudflare D1/R2, public Site, owner exports, private reference-library backups and current workflow state |
| Unattended access | Dedicated export-only runtime/GitHub secret configured; wrong/missing credentials, owner impersonation and mutations rejected |
| Consistent capture | Actual unattended production capture: 12 tables, 47 rows, one 67-byte object; inventories stable and referenced photos checked |
| Recovery tests | 118 Node tests and 2 Python archive-safety tests passed; synthetic encrypted round-trip recovered a valid database and image |
| Encryption/key custody | Pinned official age CLI; retained owner key outside GitHub/production; owner-only local and off-device copies verified; actual artifact decrypted with owner identity |
| Scheduling/retention | Daily 06:43 UTC backup workflow active, 30-day encrypted retention; independent 08:15 America/Toronto monitor enabled, first scheduled check pending |
| Production exercise | Run50650527696 captured/encrypted/uploaded successfully; both CI round-trip and owner recovery restored all database rows; known image-decode failure correctly kept workflow red |
| Website/GitHub | Version313 published; exact code CI passed; 503 live article/image routes, security headers, search/feed and anonymous private denial passed; admin backup guidance/status link visible |
| Documentation/evidence | Runbook, sanitized fresh recovery report, release metadata and key ownership recorded; no private rows/keys/exports committed |

The open data-dependent item is a working original for the pre-existing 67-byte PNG. It is preserved in the encrypted backup; decoding is not falsely marked successful. This does not certify an RPO/RTO, email delivery or a successful scheduled monitor run before it occurs. No production data was restored or altered. The postponed provenance goal remains incomplete and paused.

See [release evidence](release.json), [first production recovery](first-production-recovery.json), [positive synthetic round-trip](synthetic-roundtrip.json) and [operations instructions](../../docs/AUTOMATED_BACKUPS.md).
