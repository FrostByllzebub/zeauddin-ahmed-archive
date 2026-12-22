# Private-photo recovery incident

Owner: website maintainer. Status: complete — recovered, verified and published on 22 December 2026. Provenance verification remains postponed.

- [x] Trace the object: an explicitly withdrawn 1×1 QA attachment, not a contributor photograph. Matching originals contain malformed PNG structure; this is not a backup hash mismatch.
- [x] Preserve byte-exact original evidence, encrypted pre-repair capture and proof inventory in restricted local storage and the owner-only reference library; preserve the original separately in private R2 before mutation.
- [x] Recover the container with unchanged IHDR and all compressed pixel bytes; independently verify scanline equality and strict Photon/browser decoding.
- [x] Deploy owner-only QA recovery with dry-run, ETag protection, evidence verification and idempotent audit; strengthen upload checks and reference-aware backup validation. Withdrawal, consent and story remain unchanged.
- [x] Pass fresh encrypted capture, CI decryption and retained-owner-key local recovery: all 12 tables / 57 rows, one valid image, one explicitly preserved damaged evidence object. Anonymous reads/mutations are denied; no memory/photo is published.
- [x] Publish version 322, push the exact tested GitHub code, retain green CI/browser/production monitoring evidence and synchronize the documentation-only closure record.

The owner now authorizes incident resolution and preservation of damaged evidence; older runbooks' statements that no image recovery was authorized describe their previous scope. No production restore, deletion, republication of withdrawn material, unrelated key rotation or provenance verification will be performed as a diagnostic. If authentic photo content is irretrievable, do not manufacture a replacement or falsely mark recovery complete.

All six steps are complete. See [incident findings](incident.md), [release evidence](release.json), [owner-key recovery](recovery-verification.json) and [production monitoring](production-monitor.json). Historical failed archives remain unchanged. No contributor action is required for this incident.
