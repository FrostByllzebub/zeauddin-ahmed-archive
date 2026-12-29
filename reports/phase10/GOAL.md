# Phase 10 · editorial and reader quality

Archive maintainer · baseline v345. Postpone historical provenance work. Keep all three unavailable Facebook attachments flagged. Existing gallery and publication restrictions remain.

- Serve full HTML via regular links. Store generated article, guide and book Flight duplicates with local build maps. Retain sources and all public routes. Limit the 1,250-entry forecast to 175 MiB using the same reserve as v345.
- Contextual review samples for 507 works plus automated screening of 4,467 paragraphs are in context.json. This is not line-by-line certification. The only two edits are reversible in lib/phase-ten.ts. Regenerated 2018 and 2019 EPUBs. Earlier hash ledgers verify against reversed changes. Preserve uncertain names, dates, quotations and style for author decisions. See questions.md.
- Cover inventory has 507 unique paths. 132 title-based descriptions require individual visual review before any replacements. The pilot remains separate. No mass change approved.
- Easy reading persists locally. Bookshelf byte counts are covered by tests. Cover review, intake, calendar, moderation, reports and recovery have direct links in the existing editorial area. SEO and internal link checks run on prerendered output. No external search console claim.
- 1,024 retrieval queries plus 1,518 paragraph checks. The independent live model audit has a separate 150-answer target. See ai-review.json for the first four. Standalone context filtering tightened following review. Continue via sample-live.mjs from the repository root with the same client, maximum four attempts per batch and sixteen per rolling day. Stop on limits, unavailable services, unexpected responses and HTTP errors. Only no_match and insufficient_evidence may continue a search fallback batch. Never retry a stopped batch in the same run. No quota changes.

## Production v346 · 23 December 2026

Released dc6502e after GitHub run 51427462851 passed lint, locked dependency checks, 410 unit and 656 browser tests. A scoped mobile Axe run caught a missing size in accessible download names. The corrected reader and shelf passed the 320-pixel checks. Browser emulation only. Rehearsed protected staging v27 to v25 and back, verifying both identities, schema and restored routes. All 22 production checks passed. Verified 507 article routes and images, annual and book downloads, both spelling changes, reader controls and SEO. 19,585 rendered links had zero broken paths and no orphan articles. Current size 85.2 MiB. Forecast at 1,250 entries 171.83 MiB.

Private backup and recovery 51426854142 succeeded. The independent public ZIP extraction verified 1,584 files. ZIP SHA-256 E64C5BEE422A423DF5693D4808ABD9D19E2964D49144E9DD2294A60A68A292BB. This public copy excludes the unpublished manuscript.

Editorial queue open. The first ten questions are in questions.md. No changes to existing publication history, the three unavailable attachment flags or gallery status. Four live AI responses reviewed before release. All eight quotations matched. Three passed and one needed clearer context. Remaining 146 reviews scheduled on the owner device under the existing limits. Record future results separately. No conclusion about 150 answers until the live sample is complete.

## Live review follow-up

The [review ledger](live-progress.json) tracks independent verdicts and citation support separately. The maintainer owns the remaining reviews. At ten responses all citations matched, six answers passed and four needed context. Two search fallbacks were excluded. The review found two unclear references, a claim without the author's immediately following expression of doubt (eight-340), and an incident selected in place of a definition (seven-238). Check the surrounding sentences for these risks even when the quotation and attribution match exactly.

From the original checkout, run `node reports/phase10/sample-live.mjs --dry-run` for the remaining budget. The scheduled sampler counts all attempts toward rolling limits of four per hour and sixteen per day. Local samples (including the first four in `../phase10-live/baseline.json`) and individual working assessments stay outside Git. The checker compares each full answer line, including displayed title, date, quotation and citation number, against its source. A missing or changed baseline stops verification. Run `node --import ./scripts/register-typescript.mjs reports/phase10/check-live.mjs --detail` to check citations and identify pending decisions. Review against the paragraph and its surrounding text before recording a verdict. Use --export to refresh the public report after review.

After six reviews, the maintainer expanded the sampling pool from Phase 8 to the public positive fixtures from Phases 6–8. Rotate topic, year, quotation, lookup and mixed-script prompts. Retain earlier results. Each follow-up assessment records whether a quoted article matched a fixture target. Treat this as a relevance signal for the reviewer. Another article can answer an open question correctly. Counts by intent describe test coverage only. Reader search histories are never sampled.

## Context safeguard follow-up · 27 December 2026

The assistant checks the source paragraph before ranking excerpts. It excludes a claim immediately before an explicit disavowal or expression of doubt, and up to three sentences before a short challenge asking where the evidence is. It keeps the surviving spans separate. The shared excerpt selector accepts sentence pairs only when the pair occurs verbatim in the paragraph. Run tests/evidence-spans.test.ts to verify the three attribution cases and the paragraph destinations across public full-text columns.

Offline replay on 715 positive fixtures from Phases 6–8 changed seven responses and preserved every ordered list of source slugs. This measures retrieval only. Retain earlier live review verdicts and continue checking attribution, comparison, definitions and quoted searches independently. The pattern list covers specific Bengali constructions and cannot establish general semantic correctness.

The follow-up also rejects standalone unnamed openings and incomplete comparisons. For “কোন কলাম আছে?” with a quoted phrase, the assistant requires a normalized phrase match in the title or a single paragraph. Three ordered result lists changed from the initial safeguard, with a relevant result retained for all 715 positive fixtures. In a separate replay of 54 reviewed answers, seven of the 17 previously flagged responses could still be reproduced. These measurements do not replace live review.

For explanatory questions, prefer direct definitions and keep a named subject, its label and the dependent explanation together when the three sentences are contiguous and pass the quotation limits. This changed two excerpts across the same 715 positive fixtures, preserving relevant matches in all 715. Five of the 17 previously flagged answers remained reproducible in offline replay. No new model responses were counted.

Run `node --import ./scripts/register-typescript.mjs reports/phase10/check-selections.mjs` from the repository root to check all allowed single and paired selections across positive fixtures. This offline check verifies citation support and exact paragraph targets. It does not evaluate meaning or count toward the live sample. The release 371 audit found 4,989 supported combinations and 28 questions without an eligible selection, where search remains available. Preserve embedded newlines in quotations when comparing them with the original paragraph.

## Reader and editorial regression checks

The archive maintainer checks the computed size, line height and paragraph gap in
both reading modes, including after reload. Easy reading uses larger type at each
size. The print layout keeps its own spacing. In the authenticated editorial desk,
the publication calendar shortcut opens the calendar and exposes its year filter.
Run the Phase 10 browser tests against the isolated fixture with synthetic reports.
