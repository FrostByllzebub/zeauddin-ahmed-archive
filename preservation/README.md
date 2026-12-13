# Original publisher preservation

Owner: archive maintainer. Reconciled: 2026-12-13.

The current catalog has 503 articles and 227 known primary publisher URLs. Every primary URL has an explicit outcome: 193 captured, 34 article-not-visible and 0 pending first capture. No primary URL is currently classified blocked. Another 276 articles lack a retained primary publisher URL. One additional Dainik Bangla publication is captured separately, so 194 catalog articles have a captured publication. Nested language/republication editions do not create duplicate catalog articles or inflate that article count.

`manifest.json` schema 2 is the canonical GitHub preservation inventory. `records` covers exactly the current primary URLs; `additionalPublications` retains a verified edition when it is no longer the primary source. The Dainik Bangla edition of “ছাপানো টাকায় মূল্যস্ফীতি” is dated 1 August 2023, while the owner selected সংবাদ 31 July 2023 as primary. Its earlier capture files remain unchanged. `catalogIdentity` holds current catalog metadata; older capture fields and source screenshots retain historical context. The previous 169-record manifest is frozen byte for byte in `history/manifest-before-20261213-reconciliation.json` with its SHA-256 recorded in the new manifest.

All 390 previous asset hashes remain unchanged. Fourteen more recent PDF/screenshot pairs are now reconciled into this library:13 existing recent captures and the newly captured Sangbad 19510 page. Each new pair has provenance and hashes; raw publisher HTML is included when retained. Date-suffixed filenames preserve earlier evidence rather than overwriting it. Legacy captures retain their original visible-text and publisher-image files. Source captures are not re-typeset archive articles or publisher-issued PDFs: most older PDFs embed unchanged publisher screenshot pixels, and newer captures use the original newspaper page's browser print layout. The Bangladesh Pratidin retry preserves Edge's original print-page output.

The historical54-entry queue is retained in `reports/catalog-quality-2026-12/remaining-archive-capture-queue-271.json` and is now complete. Current manifest statuses identify the completed entries. An indexed snapshot or raw HTML alone is not counted as a completed pair. Respect archive rate limits; do not bypass challenges or paywalls, or substitute this archive website for the publisher page. Capture/snapshot timestamps are not publication dates.

This GitHub repository owns the complete binary library outside `public/`. Lightweight Sites source checkouts carry the website index and recent public-path source assets without duplicating the entire backend library. Preservation media are deliberately omitted from runtime deployments. A second verified copy is retained in the owner's Reference Library under `Articles/Zeauddin Ahmed's Columns/Original Source Captures/`; new capture reports record exact paths and hashes.

To verify coverage and asset integrity:

```powershell
node --import ./scripts/register-typescript.mjs scripts/validate-source-preservation.mjs
```

Publication preparation always validates `public/source-preservation-status.json` against the catalog, including alternate-edition membership, capture counters and exact pending-queue records. GitHub CI sets `REQUIRE_SOURCE_PRESERVATION=1`, requiring the full manifest and checking every capture's byte length, SHA-256, PDF signature, screenshot signature and agreement with the website index. Missing manifests cannot silently skip that CI check. A new or changed primary URL therefore requires a deliberate preservation outcome before publishing.

For new articles, capture the actual publisher page, compare title/byline/full text, save the source-faithful pair and provenance, copy the backup, update both inventory layers and run the publication gate. Keep earlier captures when a source disappears. An unavailable or pending source must retain its actual status. See `EDITORIAL_INTAKE_WORKFLOW.md` for the owner workflow.

The Begumpara article retains its existing primary identity. Its `editions/` folders preserve Deshkal 3 February 2022 and Newsbangla 6 February 2022, including the publisher image, screenshot, PDF, visible text and hashes. The 9 December 2023 India column remains one entry with captured Bengali and English Views Bangladesh editions; language editions do not create duplicate articles.

For an infinite related-news feed, preserve the publisher header and complete first article column; exclude unrelated subsequent articles and record that capture region. Preservation records existing sources and does not grant broader reuse rights.

A captured source establishes saved evidence; it does not automatically settle pending first-online-date or primary-edition questions in the catalog-quality ledger.

Checkpoint294 adds ten verified pairs and raw evidence with Reference Library backups.44of the54historical queue entries remain pending; current manifest statuses record completion. All catalog text and dates remain unchanged.

Checkpoint295 adds ten more source-faithful pairs across three older publisher layouts.34historical queue entries remain pending. All catalog wording and dates remain unchanged.

Checkpoint296 adds ten more source-faithful pairs across three older publisher layouts.24historical queue entries remain pending. All catalog wording and dates remain unchanged.

Checkpoint297 completes all24remaining archived-reader captures. The finite54-entry historical queue is complete; this does not mean every catalog article has a known or captured source.34primary URLs are article-not-visible;276articles have no primary URL. All wording/date questions remain open.
