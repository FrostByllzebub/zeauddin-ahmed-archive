# Phase 8 · editorial integrity and long-term access

Owner — archive maintainer. Baseline v343 and f1ab58a. No historical provenance verification, automated publication, new biography, gallery, subscriptions or changes to the three unavailable Facebook flags.

## Editorial evidence

The review covers 507 reading copies and 4,467 paragraphs. It combines automated screening with contextual inspection of flagged text. It is not a manual line-by-line certification of grammar, historical assertions, names or figures. Search focused on repeated passages, punctuation and spacing, encoding damage, copied headings, bylines, author contact details, links, number patterns, names, negation and sentence endings. Repeated rhetorical phrases in quotations and song lyrics were retained. No numerical or semantic changes were made.

- ledger.json records reading-copy hashes, paragraph counts and mechanical checks. Run `node --import ./scripts/register-typescript.mjs scripts/quality-eight.mjs` to inspect the current catalog. Use --write only after reviewing any intentional text changes. tests/eight.test.ts detects drift for the audited cohort.
- changes.json records both exact edits and the previous and current cleanup hashes. They are applied through the existing catalog corrections layer. Publisher materials are unchanged.
- review.json is the editor's decision queue. Maintain it alongside the Bengali style guide. The archived snapshot retains the original review count.
- independent.md describes the separate AI-assisted evaluation label review. These are search, retrieval and refusal tests, not factual verification or a guarantee about model completions.

## Maintenance

Run scripts/desk-report.mjs with the repository TypeScript loader after a clean build. Import output/desk/report.json into the archive health panel, inspect the language queue, then export the combined monthly JSON. Calendar-month and rolling counts are separate from the current health snapshot. Missing workflow information displays as a dash. Keep queue files local.

The build runs scripts/internal-eight.mjs after the rendered page checks and before wrapping documents. It checks internal document and asset links from prerendered HTML, article sitemap coverage, inbound links and share image paths. It skips APIs and external destinations. Check live APIs with the production monitor.

See docs/BENGALI_STYLE.md and docs/SUCCESSION8.md for the editorial and independent recovery procedures.
