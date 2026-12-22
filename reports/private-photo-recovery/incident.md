# Withdrawn QA attachment: preservation and container recovery

Owner: website maintainer. Incident scope: one synthetic attachment. Provenance verification remains postponed.

## Identification and cause

The only stored attachment belongs to `[QA — WITHDRAWN] Deployment validation`, submitted on 2026-10-29 at 18:17:26 UTC and withdrawn immediately afterward. Its story explicitly identifies a private deployment test, not a real memory. There are no published memories. Private names, contacts, submission IDs, receipt values and source object keys are excluded from this record.

All retained copies of the 67-byte PNG have identical SHA-256. Its eleven-byte IDAT stream inflates to the same complete three-byte scanline (Sub filter; white grayscale, fully opaque alpha). IHDR and IEND survive. The IDAT CRC/boundary is malformed; strict Photon decoding fails. This is an invalid original QA fixture, with no evidence of a changed backup copy. A checksum mismatch was not the actual failure.

The correction retains bytes 0–51, including IHDR and all compressed pixels, writes a valid four-byte IDAT CRC, and appends the surviving full twelve-byte IEND. The recovered PNG is 68 bytes. Photon strictly decodes it as 1×1 RGBA `[255,255,255,255]`; independent zlib inflation confirms unchanged compressed/decoded scanline data. No image was generated, substituted or aesthetically edited.

## Preservation and authorization

The owner requested incident resolution while preserving damaged evidence. Before production mutation, a new encrypted off-host capture (run51171601514) was downloaded and decrypted with the retained owner identity into a new restricted local directory. All12tables/56rows restored with integrity, foreign-key and row-equality checks; its sole object matched all67originalbytes and correctly failed image decoding.

The original bytes, locally recovered container, proof inventory and encrypted pre-repair artifact were copied to the existing Private Website Backups reference library. Google Drive permission metadata confirms the incident folder has only its owner and no public/domain/group sharing. The original retained archives and damaged copies were not deleted or overwritten. The private incident directory is outside Git and restricted to the local owner.

Production recovery must preserve the original a second time as a separately checksummed private R2 binary, before conditionally updating the QA image. No historical snapshot is replayed. The recovery endpoint requires the existing editor identity and allowed-origin POST, exact QA story/title/withdrawal and known original bytes. It cannot repair genuine contributor images or publish anything.

## Validation and closure

Regression coverage checks: malformed/truncated/trailing PNG data; unchanged compressed pixels; strict decode; anonymous/cross-origin denial; dry-run without writes; unchanged consent/story/withdrawal; byte-exact evidence; ETag conflicts; corrupt evidence refusal; retry after D1 interruption; idempotent audit history; no public story/photo; MIME-independent photo-reference decoding; damaged-evidence classification and corruption.

Execution status, fresh post-repair backup and final deployment/commit evidence are recorded in `release.json` when completed. Until then the incident remains in progress; preparation and a valid local reconstruction do not constitute production recovery.
