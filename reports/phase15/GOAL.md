# Phase 15 · Discovery and personal reading
Archive maintainer · Baseline 22f1c6b, production 354. Preserve existing features and free-tier limits. Provenance postponed. All three unavailable Facebook attachments remain flagged. Gallery stays hidden.

- [x] Search suggestions, explanations and paragraph navigation
- [x] Related reading across time
- [x] Personal library dashboard
- [x] Contextual assistant
- [x] Topic timeline and comparison
- [x] Bengali terminology index with review gate
- [x] Sharing, printing and citations
- [x] Editorial safeguards
- [x] Scalability, browser checks, rollback and release

## Release 355 · 2026-12-26

- Candidate d620789. [GitHub validation](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51956026448) passed. 476 unit tests and 874 browser tests passed. The existing download test runs on desktop and mobile Chromium, skipping Firefox and WebKit.
- Restored the search help region, separated history and tested delayed thumbnails across four browser configurations. Verified all three QR image sizes locally. Search history covers opened results within the tab. Definitions are limited to six archive notes approved by the owner. No paid subscriptions or increases in model limits.
- The 1,000 and 1,250 article simulations stayed within budget. Candidate passed 13 private checks before and after a hosted rollback to staging version 37. [Release evidence](promotion.json).
- Live checks at 1280 and 390 pixels passed after waiting for interactive search before switching to illustrations. [Production monitor](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51957877539) passed 25 checks.
- The archive maintainer can review the two automatically flagged overlaps below. They are not confirmed duplicates. No changes to article text, dates, provenance or Facebook flags. The cover check found 507 readable images, 90 outside the preferred aspect or size range. Use the local reports described in [Reader experience](../../docs/READER_EXPERIENCE.md) for visual review. No cover replacements.
  - [2018](https://zeauddinahmed.com/articles/2018-12-02-kutniti-sima-prisima) and [2022](https://zeauddinahmed.com/articles/2022-12-29-kutniti-sima-porisima)
  - [April 2026](https://zeauddinahmed.com/articles/2026-04-21-bharot-birodhitar-rajniti) and [May 2026](https://zeauddinahmed.com/articles/2026-05-10-juktorashtrer-shonge-shulko-chukti-tara-nirob-keno)
