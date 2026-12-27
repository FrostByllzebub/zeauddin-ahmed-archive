# Phase 21 · Interface simplification

Archive maintainers own the goal. Baseline 9f07060, production 364.
Consolidate collections and the library first, then navigation, home, reading controls, books, research and support pages. Preserve fragment links, keyboard access, both themes, downloads, saved state and reading history. Do not change manuscripts or storage formats. Keep provenance verification postponed, all three unavailable Facebook attachments flagged and the gallery hidden.

Acceptance requires repository checks, build, browser journeys, private staging, rollback and restoration, production monitoring and GitHub delivery.

## Release 365 · Completed

- Collections now have a focused subsection for each destination. The library groups reading, notes, offline copies and settings. Existing hashes and individual transfer formats remain supported.
- Mobile search opens the archive search field. The bottom bar also opens collections directly. More keeps full archive access, comparison, glossary and support links.
- Home groups alerts and RSS. The article toolbar groups copying and printing, keeping the shared end-of-article controls. Books have chapter progress, collapsible contents and a format menu. The bibliography groups its exports.
- The author page groups downloads. Memory contributors have a direct link to existing submissions. Statistics, policy labels, offline navigation and archive filters share the readability improvements.

Candidate 4be932c passed 501 local tests, 62 targeted browser tests and [GitHub validation](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/52034562749) with 1,106 passed and two skipped. All 545 canonical routes passed with no broken links. Staging version 51 passed 13 checks, rolled back to 49 and passed all 13 again after restoration. The production build matched the verified release. [Release evidence](../reports/phase21/promotion.json) includes 25 successful monitor checks.

Live 390 px mobile and 1,366 px desktop checks covered all public page families, including guide, book and article examples. Mobile collection landing height decreased from 4,437 to 1,187 px, empty library from 1,493 to 816 px, book listings from 5,490 to 2,897 px. Measurements describe these test states only.

## Homepage follow-up

Keep one author introduction in the opening section. Place the year-by-year author selections alongside the two archive history links under ফিরে দেখা. The four discovery controls share one results area with visible publication details on daily recommendations. Separate it from the personal library panel at every viewport. The homepage browser test exercises all four controls and checks the gap before the library.

[Release 366](../reports/home366/promotion.json) passed 501 local checks, 63 targeted mobile tests and 1,110 GitHub browser tests with two skipped. Private staging passed 13 checks before and after rollback to version 51. Production passed 25 monitor checks. All four choices retained 32 px of vertical separation at 390 px width and about 55 px at 1,366 px width.

## Guide follow-up

Keep related collections in a labelled panel below the initial reading picks. Place topic search alongside the publication order heading, stacking it on narrow screens. Series keep their part order and omit topic search.

[Release 367](../reports/guide367/promotion.json) passed 501 local tests, 25 targeted browser checks and 1,114 GitHub browser tests with two skipped. Staging 53 passed 13 checks before and after rollback to 52. Production passed all 25 health checks. Live সমাজ searches retained both the query and topic in day and night modes. The gap below related collections measured 32 px on mobile and 48 px on desktop.
