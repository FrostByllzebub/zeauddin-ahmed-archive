# Phase 2 · Reader and editorial experience
Archive maintainer · 2026-12-23

Baseline v337, GitHub 8d2de89, 507 catalog entries, 12 subjects, eight series, one saved position, 100 bookmarks, two themes, aggregate performance measurements. Existing assistant selects quotations. Existing admin covers submissions, moderation, requests and backups.

Track delivery through library and reading tools, discovery and twelve artwork pilots, assistant and aggregate measurement, editorial intake, regression tests, private staging and production confirmation. Keep provenance postponed and all three unavailable attachments flagged. No automatic publication, reader accounts or paid AI.

## Candidate validation

- The library stores bookmarks, folder labels, preferences, per-article reading positions and recent or finished reading on the device. Export includes only bookmark slugs and folder names. The collection routes cover 56 distinct published works with ten introductions and ordered lists.
- The timeline and charts separate 506 published works from the unpublished manuscript. The dates in calendar recommendations exclude unspecified dates. All 12 archive-created subject illustrations have their own pilot gallery and style guide.
- The assistant keeps quota-limited AI selection and adds article passages, paragraph links, subject follow-ups, usefulness feedback and chronological comparisons. These compare cited material without fabricating a change of position.
- The desk adds private draft comparison, review decisions, an export and an editorial checklist. The existing release process controls publication. The new reading metrics use an existing aggregate table, no schema change.
- Local checks passed for all 167 unit tests, 82 Chromium journeys across desktop and mobile, 514 canonical pages, admin noindex, 693 preserved files and repository hygiene. Verified desktop collection grid and phone-sized reading, library and collection previews. Browser tests use synthetic data, including a simulated authorized metrics response for the desk. No real submission was published.
- Initial hosted private staging v16 passed the standard isolation suite plus checks for the library, collection count, twelve images, series response, reading controls, exact paragraph links, dated comparisons and editor-only analytics. Staging and production build files matched before promotion.
- Estimated compressed Worker 9.31 MiB against 9.5 MiB project limit. Recheck before expanding bundled content. Total deployment 181.9 MiB under 220 MiB. See docs/READER_EXPERIENCE.md for operating limits.
- Scope remains unchanged for broader provenance and all three unavailable Facebook attachments.

## Final release checks

- GitHub [run 51356082013](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51356082013) passed on df0a60c8eef3985cd33d449ee451656469b98512. All 164 browser checks passed after correcting the early click on reader controls. The separate local Chromium rerun passed all 82 checks.
- Private staging v17 passed the isolation checks and the Phase 2 feature checks after propagation. The promotion gate matched source, payload and GitHub evidence. The unchanged database schema permits reuse of the prior rollback rehearsal recorded in promotion.json. Production v337 remains the rollback target.
- Production v338 (appgprj_6ab148e0303c8191966aafadb6448463~appgver_9f0d39b27bd88191b9350ae9581e2833, deployment appgdep_6b2bdc5c6f1c819187cd996c22831dff) succeeded. An initial homepage request still returned the prior navigation during rollout. Repeat checks on the public domain confirmed the new homepage, library, reading controls, series, ten collections, twelve illustrations, Bengali comparison and article citations with working paragraph anchors, and access restrictions.
- Production monitor passed all 13 checks. The full live scan verified 507 routes and images, security headers, search manifest, feed and private endpoint denial. Phase 2 complete. Provenance remains postponed and the three Facebook attachments remain flagged.
