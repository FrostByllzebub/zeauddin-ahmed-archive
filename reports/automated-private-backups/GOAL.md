# Automated private backups and recovery tests

Owner: website maintainer. Status: active. Provenance verification remains postponed. The older native goal remains paused; this separate goal is tracked here because the native tracker rejects a second unfinished goal.

1. Inspect existing hosting, storage, exports and recovery safeguards.
2. Add narrowly scoped unattended read access without changing owner sign-in or public access.
3. Capture consistent database/object inventories, restore into isolated temporary files, and verify every downloaded object.
4. Encrypt archives with the established age CLI; keep the recovery identity outside GitHub and production.
5. Schedule daily off-host backups with bounded retention, visible failure status and manual retry.
6. Test positive/negative recovery paths, publish the website, push GitHub, exercise the real unattended workflow and decrypt/restore its actual artifact locally.
7. Document schedule, ownership, retention, key recovery, monitoring limits and the pre-existing damaged image. Never claim that matching corrupt bytes are a working photo.

No production restore, source-provenance work, article wording changes, original-photo replacement or account-security setup is included.
