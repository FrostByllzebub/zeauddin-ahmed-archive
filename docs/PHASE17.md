# Phase 17 · Archive Experience and Editorial Excellence

Owner: archive maintainers.

Phase 17 — Intelligent discovery and editorial quality. Benchmark 100 recommendations, improve ranking, owner QA, reading, search, cited assistance, timeline, styling and performance. Preserve features, defer provenance, retain three unavailable Facebook flags. Validate build, 1,250 capacity, 150 answer cases, 950+ browser passes, staging, rollback, public release and GitHub.

The three inaccessible Facebook attachments remain flagged. No manuscript corrections, provenance verification, new gallery or paid services.

## Release checklist and maintenance

1. Discovery. The fixed examples in scripts/discovery17.json cover 106 starting columns. A hit means at least one of three recommendations belongs to the same editorial group. The old ranking scored 100/106. The revised ranking scored 105/106 against the same examples. These examples informed tuning. This does not estimate precision on unseen reader queries. Run scripts/benchmark17.mjs with the repository TypeScript loader. The build enforces 95% or better.
2. Editorial review. After updating the catalog and refreshing the publication metadata, run npm run editorial:refresh. Review changes to server/quality17.json with the editor before committing. The authenticated desk shows potential duplicate texts, overlap, boilerplate, punctuation, series, cover, metadata and recommendation issues. A flag is a prompt for review. It never authorizes a text change. Initial review found 90 image flags and 266 pairs with limited lexical overlap.
3. Reading. Check progress against the article body, restored position, tools, focus mode, print layout and existing reading preferences. Expanded recommendations retain date order and comparison. Filtering the full archive is deferred until expansion.
4. Search. Exercise Bengali and Roman spellings, suggestions, recent searches and passage links. Filter the topic timeline and compare the earliest and latest dated matches, or choose a pair manually.
5. Evidence. tests/phase17.test.ts exercises 150 article prompts including honest no-match answers, exact quotations and valid and invalid model selections. This is deterministic coverage with no live provider usage. Simple reading uses approved definitions and short excerpts. Prior writing requires an earlier dated match. No inferred change of opinion is attributed to the author.
6. Release. Check lint, build, capacity, desktop and mobile journeys, staging checks and rollback before promotion. Record successful promotion evidence under reports/phase17. Keep all older review and attachment holds in place.

## Completed · production version 361

GitHub validated e411534 with 479 unit passes and 954 browser passes (2 skipped). Both staging passes succeeded around a verified rollback. All 25 production monitor checks passed. The live timeline and related reading checks passed. The first live navigation sweep timed out on the policies page. The full repeat succeeded at 390 and 1366 pixels. See [release record](../reports/phase17/promotion.json).
