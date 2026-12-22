# Automated private backups and recovery

Owner: website maintainer. Reviewed: 2026-12-22. Provenance verification remains postponed.

## What runs

`.github/workflows/private-backup.yml` runs daily at **06:43 UTC**, independently of an open browser or this computer. `workflow_dispatch` provides a manual retry. Jobs do not overlap or cancel an in-progress backup. The configured retention is **30 days** for each encrypted GitHub Actions artifact. GitHub schedules are best effort, can be delayed, and public-repository schedules can be disabled after inactivity; this is not a guaranteed 24-hour RPO or an RTO commitment.

The job installs locked verification dependencies without lifecycle scripts and a checksum-pinned official age1.3.1 binary. Only the capture step receives the dedicated export credential. It downloads the current 12-table snapshot and every private R2 object, then repeats both inventories. Changed tables/object metadata, missing referenced photos, repeated/incomplete pagination, unsafe paths or size limits prevent a capture being labelled complete. This detects concurrent changes; D1 and R2 do not provide a shared atomic snapshot.

Recovery runs against **new temporary local SQLite files**, using reviewed repository migrations, not exported SQL. It compares every row and verifies schema, integrity, foreign keys, file lengths, SHA-256 and image decoding. Copies of already corrupt images remain corrupt; preserve their bytes and report failure rather than silently excluding them.

The job encrypts the capture, manifest, checksums and reports using age. It adds a temporary verification recipient to the actual archive, decrypts that same archive into another new directory, and repeats recovery verification. The temporary private identity is created after the tar is assembled, never enters the archive, and is removed with runner-only plaintext in the final cleanup step. The retained owner recovery identity stays outside GitHub and production. Only the exact `private-backup.tar.age` file is uploaded; no wildcard plaintext artifacts are allowed.

A recovery failure **does not discard the captured bytes**: the encrypted artifact is uploaded even if image decoding fails. The workflow then fails visibly and reports only aggregate counts/indexed failure types. Logs/summaries must never print private rows, object keys, HTTP bodies, credentials or raw subprocess errors. A failed capture may preserve an encrypted partial attempt, but its health report must remain failed/incomplete.

## Credentials and recovery identity

- Site runtime secret: `BACKUP_AUTOMATION_TOKEN`.
- Matching GitHub Actions secret: `BACKUP_AUTOMATION_TOKEN`.
- GitHub repository variable: `BACKUP_AGE_RECIPIENT` (public encryption recipient).
- The recovery identity is **not** a repository secret, source file or production variable. Its primary copy is in the owner's access-restricted local `ZeauddinArchiveBackups/keys` directory. A separate off-device copy is in the existing owner-only Google Drive **Private Website Backups** reference-library folder. Its permission metadata must remain owner-only. Do not put this key beside public code or add broad sharing to that folder.

The export credential authorizes only `GET /api/maintenance/automated-backup`, including its database/list/object variants. It supplies no editor identity, cannot invoke admin mutations, and cannot restore production. Missing/wrong credentials are rejected; existing owner sign-in/export remains unchanged. Never put the token in a URL or schedule prompt. Requests cannot follow redirects or send the credential to another host.

Archives contain application rows and R2 objects, not provider-account credentials or production secret values. Retain `MEMORY_PRIVACY_KEY` separately in owner-controlled secret storage; restoring rows alone does not recover that key or the ability to validate existing contributor receipts after total credential loss.

Rotate the export credential by setting a new random 32-byte value in the Site secret and matching GitHub secret, then publishing and manually verifying a new capture. Coordinate the change so a daily run is not left using the old value. Do not rotate `MEMORY_PRIVACY_KEY` as part of backup maintenance; it controls contributor receipts. Preserve old age identities until all archives encrypted to them have expired or been re-encrypted and verified.

## Monitor and retry

Open [the backup workflow](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/workflows/private-backup.yml). Check its **enabled state**, last completed run, recovery outcome, and retained artifact expiration. A successful unrelated CI run is not a backup. A retained artifact is not proof that recovery passed.

The workflow's failed status and sanitized job summary expose failures through GitHub. Email/push delivery depends on the owner's GitHub notification preferences; this work does not send emails, install a webhook, or certify delivery. An independent linked monitoring task, if recorded in the release evidence, checks for a disabled schedule, no recent completed capture, missing/expired artifacts or failed recovery. It does not download private backups or decrypt anything. Review its own enabled state as well.

The linked backup monitor is expanded into the hourly production incident review described in [production monitoring](PRODUCTION_MONITORING.md). GitHub also checks backup state and freshness every quarter-hour. Use the supported repository `/actions/runs` collection and filter backup workflow461542160/path when using the connector; the script's ordinary GitHub HTTP client can use workflow-specific run listing. The monitor uses artifact metadata and job steps/logs, never private exports. Check task history for actual executions; enabled state alone is not delivery evidence.

For a manual retry:

```text
gh workflow run private-backup.yml --repo FrostByllzebub/zeauddin-ahmed-archive --ref main
```

Use the run's unique artifact. Each attempt receives a new name; never overwrite a known-good backup. GitHub retention bounds storage but is not immutable/WORM retention. Artifacts can be deleted with the repository/run or account; a separate retained reference-library copy gives additional protection. This workflow does not automatically sync every daily artifact to Google Drive.

## Recover from the encrypted off-host artifact

1. Download the desired run's encrypted artifact into a private folder. Obtain the matching reviewed source revision from that run and the owner's retained identity. Install locked dependencies and the pinned age CLI.
2. From that matching source checkout, run Python >=3.12 and Node >=22.13:

```text
python scripts/recover-private-backup.py <private-backup.tar.age> <owner-identity.txt> <new-private-output-directory> --age <age-executable>
```

3. The command refuses an existing output directory, decrypts locally, rejects unsafe archive entries, restores a new SQLite database and verifies all objects. It exits nonzero if any required verification fails. Review the sanitized `recovery-report.json`; keep raw files private. This command never writes to production.
4. Test that the owner identity can decrypt an actual retained artifact after setup/key rotation; an ephemeral CI recipient alone cannot prove long-term owner recovery. Keep a separate owner-controlled key copy and periodically rehearse downloading/decrypting an older artifact.
5. A production recovery requires a separate owner-reviewed plan covering consent/withdrawals, current schema compatibility and data changes since the snapshot. Do not replay old photos or contact records into production as a test.

Current safety limits: 1,000 rows per table, 24MiB snapshot, 1,000 objects, 32MiB per object and 256MiB total object bytes. Exceeding a limit fails visibly; add reviewed pagination/streaming before growth reaches it. Runner timeout is 15 minutes. Retention may also be constrained by GitHub account storage/plan policies.

## QA photo recovery incident

The flagged 67-byte PNG belongs to an explicitly labelled, withdrawn deployment-validation fixture, not a contributor photograph. Matching copies prove preservation, not image validity. Its eleven compressed pixel bytes remain intact; a malformed/truncated IDAT CRC boundary prevents strict decoding. The owner authorized a container-only repair with unchanged 1×1 white RGBA pixels, after private byte-exact evidence preservation. See the [incident ledger](../reports/private-photo-recovery/GOAL.md) for execution and release evidence.

The editor's QA recovery action accepts only that withdrawn fixture and its known synthetic checksum. It first preserves the original under a separate private evidence key with attachment/binary metadata, verifies those bytes, then conditionally writes the corrected 68-byte PNG against the original object ETag. D1 updates only its byte count and appends an idempotent recovery event. Story, contacts, consent, withdrawal and publication dates remain unchanged. Dry-run is read-only; retry resumes an interrupted object/database operation. Changed records, objects or evidence fail closed. Export credentials cannot invoke the action. This is not a historical database restore or a general contributor-photo repair tool.

Backup verification now decodes every referenced photo regardless of MIME, plus every image-typed object. The separately preserved damaged QA evidence must match its explicit key, length, original SHA-256 and metadata contract; it is counted as `preservedDamagedEvidence`, never as a successfully decoded image, and cannot be used as a photo reference. Production capture and encrypted round-trip verification supply the database snapshot for reference checks. The optional three-argument object verifier remains available for historical manifest-only checks and reports `photoReferencesChecked: null`.

The initial unattended run captured12tables/47rows and the malformed fixture. It retained encrypted evidence and restored the database; image decoding correctly failed. That historical failure remains recorded in [initial recovery evidence](../reports/automated-private-backups/first-production-recovery.json). Do not rewrite historical reports to make old captures appear healthy. New post-repair captures must independently pass recovery with the owner-retained key.

References: [age CLI and format](https://github.com/FiloSottile/age), [GitHub artifact retention](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts), [scheduled workflow limitations](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).
