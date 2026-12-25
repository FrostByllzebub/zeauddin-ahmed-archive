# Phase 12 · Reader experience and personal library

Owner — archive maintainer. Baseline v348, 176e909. Keep Phase 10 independent, provenance postponed, three unavailable Facebook attachments flagged and gallery hidden.

- [x] Portable personal library and recovery
- [x] Focused reading
- [x] Mobile navigation
- [x] Offline reader and refresh
- [x] Contextual discovery
- [x] Editorial decisions and edition checks
- [x] 800+ browser checks, rollback rehearsal and release

## Production v349 · 25 December 2026

[Candidate 3958535](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/commit/395853594f03e28a05698e1d6452dda76fab2eb2) passed [GitHub validation](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51860825725), including lint, 471 unit and 812 browser tests. Checked 547 documents, 507 article routes and 21,530 internal links. No broken paths or orphan articles. Payload 67.3 MiB, projected 153.88 MiB at 1,250 entries.

The private staging token was rotated once and cleared from session memory. All 13 checks passed before and after the hosted rollback rehearsal. The production fingerprint matched. [All 25 monitoring checks passed](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51862774292). No database migration or new paid service.

Live Chromium verification in isolated profiles covered an offline saved article with seven paragraphs, citation, Bengali font and artwork, manual refresh, and encrypted transfer to a fresh profile. Browser emulation only. Physical device installation was not tested. Offline art is refreshed separately. No automatic cross-device sync.

The local editor simulation loaded 35 proposals and exercised acceptance and reversal. A synthetic export produced an archival record and edition check in an isolated temporary directory. No decisions were applied to published columns. See [reader and editorial guide](../../docs/READER_EXPERIENCE.md). The native goal slot remains occupied by Phase 10, so this checklist tracks Phase 12.
