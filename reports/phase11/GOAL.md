# Phase 11 · Archive integrity and reader experience

Owner — archive maintainer. Starting point 39c17dd, production v346. Keep Phase 10 sampling independent. No provenance work, changes to three unavailable Facebook flags, gallery activation, or unapproved editorial substitutions.

- [x] Preserve paragraph links, quotations and reading positions across revisions. Check all articles and simulate edits, insertions, deletion and reordering.
- [x] Audit layout consistency, small screens, themes, keyboard access and Bengali typography.
- [x] Check all numbered titles and ordering. Support series navigation, progress and saving.
- [x] Review remaining cover descriptions and define illustration guidance. Require individual approval for image replacement.
- [x] Improve archive search, editorial status, reader controls and privacy checks.
- [x] Target under 160 MiB at 1,250 articles with existing reserves. Keep downloadable editions intact.
- [x] Verify 450 unit, 700 browser, 3,000 retrieval and 25 monitor cases. Rehearse rollback, test recovery and check the public deployment and GitHub.

## Release evidence · 24 December 2026

Candidate c65b536 on main. The public catalog has 506 published works plus one retained manuscript. All 4,467 paragraph IDs matched the rendered HTML in order. 547 documents contained 20,110 internal links with zero broken links, missing articles or orphans. Verified 21 previous image redirects and their WebP targets locally. The release is 67.1 MiB. The 1,250-entry projection is 153.76 MiB.

Checked eight existing series with 17 parts. Retained differing spellings in published titles. Reviewed 132 cover descriptions. No art or article text was replaced. See [illustration review](ILLUSTRATIONS.md) and [paragraph workflow](../../docs/PARAGRAPH_LINKS.md).

460 unit tests and 156 focused browser cases passed after fixing the pre-hydration save button and a month spelling mismatch in WebKit. Four additional Chromium accessibility checks passed. The 3,048 retrieval cases include 1,024 search quality cases, 506 quoted titles (505 first), 506 matching passages, 506 absent controls and 506 closing paragraphs. These checks used no live AI calls. Verified the portable public snapshot of 1,584 files.

[GitHub validation](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51607932714) passed all 712 browser journeys, lint, dependency checks and the production build. [Encrypted backup and recovery](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51608890020) passed.

## Production v347 · 25 December 2026

The earlier staging access failure was resolved with one authorized token rotation. All 13 private checks passed before and after the hosted v29 → v27 → v29 rollback rehearsal. Verified the prior release identity, database schema and protected article during rollback. The existing same-schema storage evidence remains in [promotion.json](promotion.json). No new storage restoration was performed during this rehearsal.

The [validated GitHub revision](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51847732966) b255355 has the same runtime fingerprint as c65b536. Both hosted archives matched all 905 application files and used separate environment bindings. The production identity matched the approved candidate on zeauddinahmed.com. All 507 articles passed live verification of 4,467 ordered paragraph IDs, including 17 series parts. All 21 old cover URLs redirected permanently to working WebP images. [Production monitoring](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51851785109) passed 25 checks with zero failures.
