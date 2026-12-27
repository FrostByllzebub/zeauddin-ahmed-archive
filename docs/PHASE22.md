# Phase 22 · Reader navigation and presentation

Owner — archive maintainer. Baseline — production 367, staging 53, GitHub ad749e2. Goal — reduce repeated controls across the archive while keeping all reader, research and editorial actions reachable.

## Feature inventory and acceptance checklist

- [x] Navigation — keep the brand home link, search, five mobile destinations, keyboard dismissal and theme support. Group reading, research and help links. Add a direct series entry.
- [x] Collections — preserve four primary views, fragment selection, back navigation, all topic and collection paths, timelines, research, comparison and random reading.
- [x] Library — keep all four reading lists, offline access, notes, quotation tools, preferences, backup and restore. Prioritize unfinished reading, explain browser storage and suppress zero counts.
- [x] Search — one status for loading or no matches, readable Banglish interpretation, filter controls, chips, advanced search, ranking help, pagination and position restoration.
- [x] Homepage — switch between rediscovery, topics and books. Preserve old section anchors, three recent articles, six author picks and personal shortcuts.
- [x] Articles — retain reading preferences, citations, sharing, series, dated alternate publications and comparison. Fold the source details into one keyboard-accessible disclosure.
- [x] Guides and books — show publication names, order controls only for topic guides, preserve series order and mark the current chapter. Keep full book mode and download links.
- [x] Bibliography and statistics — compact year shortcuts, distinct labels for published works and first-publication statistics. Keep exports, year fragments and drill-down.
- [x] Memories — separate identity, story and consent. Hide the jump to the empty list only when there are no approved memories. Keep status, correction and withdrawal.
- [x] Profile, policies, assistant and editorial desk — keep both biographies and policy fragments, add a direct contact link, group extra example questions and separate recovery from review work.
- [x] Shared layout — theme-aware sizing, responsive spacing and readable controls. No changes to article wording, provenance, free limits or private data. All three unavailable Facebook attachments remain flagged. The author gallery remains hidden.

## Release checks

Use the archive release contract. Require matching source and payload, browser checks with isolated data, exact-commit CI and the private staging rollback rehearsal before publication. Record final deployment and production monitoring evidence here.

## Release 370 · 27 December 2026

- [x] [Exact code validation](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/52122695977) passed for b177d540247399174da7b92186b490073b32cf70. All 501 unit tests passed. Browser results were 1,134 passed, two skipped, zero failures. The final local four-project regression run passed 96 checks. Local workerd logged telemetry export errors during testing.
- [x] Render gates covered 545 canonical routes, 508 works and 18,611 links without missing destinations or orphaned pages. Article content and the three unavailable Facebook flags are unchanged.
- [x] [Private stage](../reports/phase22/staging-checks.json) passed 13 checks on version 56. The rehearsal restored the previous production-equivalent version 53, verified its identity, schema and protected article, then restored 56 and repeated all 13 checks. Storage continuity uses prior same-schema evidence. No fresh object recovery was performed.
- [x] [Promotion](../reports/phase22/promotion.json) passed the release contract. Production identity matched. [Monitoring](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/52125160169) passed 25 checks. The live homepage, series index, library, Banglish and saved searches and society guide passed day desktop and night mobile checks.
