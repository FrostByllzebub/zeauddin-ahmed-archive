# Phase 13 · Reader engagement and editorial tools
Archive maintainer · baseline 33682c1, public 351. Phase 10 continues independently. Leave provenance postponed, all three unavailable Facebook attachments flagged and gallery hidden.

- [x] Returning readers and local choices
- [x] Authenticated editorial overview and review workflow
- [x] Cover quality checks
- [x] Plain Bengali controls
- [x] Citation cards and sharing
- [x] Filtered timeline and comparisons
- [x] Free RSS, reader-managed digests and device alerts
- [x] Performance, browser, backup, staging, rollback and live validation

## Release 352 · 26 December 2026

Scoped by the owner to RSS, on-demand 7/30 day lists and device alerts on return. No background delivery, email collection or paid provider. The Phase 10 goal remains independent. See docs/READER_EXPERIENCE.md for operation.

[GitHub checks](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51936197382) passed on ce23625. Lint, repository, dependency, build, 474 unit checks and 834 browser checks passed. Two QR download cases were limited to Chromium. Browser tests caught an early interaction race in the timeline and an ambiguous test selector. The corrected targeted suite passed 94 checks. Tested narrow day/night geometry and reviewed mobile screenshots. Portable restore covered 506 public works and eight books.

547 documents, 507 article routes, 22,129 internal links, no broken or orphan links. Original covers numbered 507 with 507 distinct hashes. 130 advisory reviews include 90 aspect ratio, 109 file size and three low resolution flags, with overlaps. These do not indicate delivery failures. Original assets unchanged. Payload 67.4 MiB, forecasts 124.9 MiB at 1,000 and 154 MiB at 1,250.

Private rollback to 351's matching staging release and restoration succeeded. 13 private checks passed before and after. [Production monitor](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51937883929) passed 25 checks. Production identity, digest persistence, simulated alert consent and withdrawal, RSS, comparison and card download checked on the public domain. Independently decoded the generated QR to the selected #p-1-1 paragraph. No messages sent to readers.
