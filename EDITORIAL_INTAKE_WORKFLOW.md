# Editorial intake workflow

This is the repeatable weekly workflow for adding Zeauddin Ahmed archive records. The public Cloudflare Sites deployment must only receive records that pass the validation and review gates below. The workflow is intentionally review-first: it can identify duplicates and missing evidence without changing the public archive.

## Mandatory publication gate

Archive maintainers · 2026-12-27. Check future dates against the Asia/Dhaka calendar day, including publications between local midnight and 06:00 when UTC still shows the previous date. Preserve capture timestamps as instants. Never infer a separate print date from a social announcement alone.

Owner: archive maintainer. Added: 2026-10-12.

After approving catalog changes, run `npm run prepare:publication`, review all generated diffs, and run the applicable build. Sites uses `npm run build`; GitHub Pages uses `npm run build:pages`. Both commands run rejection tests and validate the titles, canonical URLs and image dimensions of every rendered canonical page before deployment.

Do not manually patch search shards, archive metadata, image dimensions, redirects or sitemap. All generation entrypoints regenerate the complete consistent set. Search manifests contain content revisions so a new release cannot silently use cached old postings. When a referenced image, source identity, date, generated output or rendered page fails validation, fix the cause and rerun the gate. Unresolved historical dates remain explicitly labelled; the gate validates stored dates without inventing new editorial facts.

For a reopened dirty checkout, preserve existing work and reconcile its catalog against the latest deployed Sites source before generating. The Sites source and GitHub histories are distinct: use a reviewed reconciliation commit for GitHub rather than resetting one history to the other.

### Original-source preservation coverage

Owner: archive maintainer. Updated: 2026-12-13.

Every nonempty primary `originalUrl` needs one matching outcome in `public/source-preservation-status.json`. `captured`, `article_not_visible`, `blocked` and `pending_capture` have distinct meanings. A pending capture needs a concrete reason and a checked-in queue entry containing that exact slug and URL; it does not count as a completed capture. Verified additional publications remain separate when their article has a different primary publication or no known primary URL.

The publication preparation step runs `scripts/validate-preservation-index.ts` before generation. The GitHub repository also owns `preservation/manifest.json` and its binary library. Its required CI environment sets `REQUIRE_SOURCE_PRESERVATION=1`, which runs `scripts/validate-source-preservation.mjs` and fails on a missing manifest, stale catalog/URL counts, mismatched public status, missing capture files or changed SHA-256 hashes. A lightweight Sites checkout validates coverage without duplicating that library. Capture files are retained in source and the Reference Library; preservation media are deliberately omitted from the runtime build.

Preserve earlier captures and manifest history when reconciling publication dates or source availability. A browser print of the original newspaper webpage is not a newspaper-issued PDF. Do not replace the publisher page with a print of this archive website, and do not treat archive snapshot timestamps as publication dates.

## 1. Create an intake record

The optional private review desk is documented in [the reader and editorial guide](docs/READER_EXPERIENCE.md). Export the local review packet before leaving the page. Record owner approval, source evidence and rights separately before the intake check. The export alone does not grant publication rights.

### Bengali spelling and punctuation review

Owner: archive editorial maintainer. Started: 2026-10-12. Scope: spelling and punctuation only, preserving factual claims, numerical text, author voice and paragraph boundaries.

`reports/bengali-spelling-review.json` records the frozen 486-column review order, individual status, exact edits, reference evidence and before/after hashes. `NOT REVIEWED` means the complete text has not yet been read; automated checks do not count as an editorial review. Dictionary-approved variants and uncertain proper names stay unchanged. Record uncertainty without guessing a replacement.

Approved, paragraph-specific replacements live in `lib/bengaliCopyEdits.json` and apply after earlier catalog corrections. They reject changed source text or invalid fields. Run `node --import ./scripts/register-typescript.mjs scripts/validate-bengali-copy-edits.ts` to check the ledger and preservation of all unedited text, metadata and numerical sequences. This validation also runs in the mandatory build tests. A deliberate later editorial revision to an already-reviewed column requires updating its review evidence; do not silently weaken or bypass the checks.

After each corrected column, report its title and exact corrections to the requester. Regenerate derived files through the publication gate before building. Report local draft status separately from successful live publication.

Later owner-approved slug, printed-date and copy corrections are recorded in `reports/article-maintenance.json`. Exact before/after checks apply the supplement and restore the historical identity for the frozen review validator; the original 486-column review remains unchanged. A separate `printedPublishedAt` records print evidence without replacing the displayed online publication date.

An owner-approved `hideOriginalSource` flag hides the article's public source row while retaining `originalUrl` unchanged for recordkeeping. Source visibility is covered by the same maintenance validation.

- Create a stable `work_id` (for example, `2026-09-19-brics-sangbad`).
- Save the original title exactly as it appears in the source.
- Record publication name, issue/edition, date, page number, and original URL when available.
- Store the source location and discovery method in the private editorial workspace.
- Record the article text location, image plan, and whether a preservation PDF is possible.

Use the template generated by:

```powershell
node scripts/weekly-article-intake.mjs template path\to\new-intake.json
```

The intake file is a staging record; it is not automatically published.

## 2. Run the intake check and deduplicate

- Run `node scripts/weekly-article-intake.mjs check path\to\new-intake.json`.
- Treat an exact title match, exact title/date match, or normalized original-URL match as a duplicate candidate. Resolve the candidate before importing anything.
- The check compares the intake against both the 24 curated records and the folder-imported archive records. It never invents a URL or silently overwrites an existing record.
- Run `node scripts/weekly-article-intake.mjs catalog` periodically to report duplicate title/date groups already present in the catalog.
- The production build automatically runs `npm run validate:catalog` and blocks deployment when duplicate slugs, title/date pairs, or source URLs are present.
- Compare the title, byline, publication, and date against the source.
- Mark date confidence (`exact`, `approximate`, or `unknown`).
- Keep a short evidence note explaining what was checked.
- Do not infer missing facts from search snippets or secondary mentions.

### Same column in multiple newspapers

Owner: archive editorial maintainer. Owner instruction recorded: 2026-12-23.

- Keep one canonical archive entry for the same column. Use the earliest confirmed publication as its primary newspaper and publication date, even when a later edition has stronger surviving publisher-page evidence.
- Retain each other newspaper, its publication date and available original URL as an additional publication. Show a simple dated disclaimer on the article; do not import a duplicate column.
- Keep online and printed publication dates separate. Compare confirmed online dates when available; do not silently substitute a print date for an unknown online date. Preserve the evidence basis and any unresolved edition distinction internally.
- Preserve existing article URLs unless a separate reviewed redirect change is needed. Changing the primary newspaper/date does not require changing a stable slug.
- Continue saving original publisher-page PDFs and screenshots whenever available, with reference-library backups. A missing publisher URL does not invalidate an explicitly owner-confirmed publication; retain the author announcement and confirmation as evidence without inventing a URL.

Owner-confirmed example: “আইএমএফ-এর ঋণ ও শর্ত” has সংবাদ online publication on ২৫ ফেব্রুয়ারি ২০২৩ (Saturday), printed publication on ২৬ ফেব্রুয়ারি ২০২৩ (Sunday), and সাম্প্রতিক দেশকাল publication on ৯ মার্চ ২০২৩ at ১১:৫৭. The owner confirmed both editions using the author announcement and the preserved Deshkal publisher page. Under this rule, সংবাদ is the primary publication and the Deshkal edition belongs in the dated additional-publication disclaimer. Preserve the original author wording that the printed column would appear Sunday, alongside the owner's confirmation; do not describe that announcement as an independently recovered printed copy.

## 3. Review rights and source evidence

Choose one explicit status before publication:

- `full_text_permitted` — permission or a clear public-domain basis is recorded.
- `excerpt_only` — title, metadata, approved excerpt, and source link may be shown.
- `metadata_only` — only bibliographic metadata and the original source link may be shown.
- `hold` — do not publish until the rights question is resolved.

The full article may be added to the public archive only when `rightsStatus` is `full_text_permitted` and the evidence note records the permission basis. If the original URL is missing, leave `originalUrl` empty and add the item to the URL-review queue; do not manufacture a link.

## 4. Prepare the standard image

- Create one mature, topic-specific archival ink-and-collage illustration from the article’s main theme.
- Keep it elegant and uncluttered; do not add irrelevant objects, invented newspaper branding, or source-page advertisements.
- Save the approved local asset under `public/articles/` and record `heroImage`, `heroCaption`, `imageCredit`, and `imageSourceUrl`/provenance in the intake record.
- A generated archive illustration is acceptable when it is explicitly credited as archive-created; a real external image must have a verifiable license/source.

## 5. Editorial review

- Check Bengali spelling, punctuation, names, dates, and links.
- Confirm that OCR corrections are documented and that scans remain distinguishable from transcriptions.
- Check that no private personal data has entered the public record.
- Add the reviewer and review date to the audit trail.

## 6. Decide whether a preservation PDF can be made

The validator prints `PDF: READY` only when the record has a non-empty original URL, publication identity, publication date, complete source text, a source reference/snapshot path, and `full_text_permitted` rights. Otherwise it prints `PDF: SKIP` with the missing evidence. A skipped PDF is recorded for later investigation; it is not replaced with a speculative reconstruction.

When ready, generate the source-faithful PDF in the designated folder:

`G:\My Drive\05 Reference Library\Articles\Zeauddin Ahmed's Columns`

Use a descriptive filename such as `2026-09-19 - BRICS Summit and Bangladesh Diplomatic Calculus - Sangbad.pdf`. Do not include a retrieval date unless explicitly requested.

## 7. Import, build, and publish

Only records marked `verified` and with a rights status other than `hold` may be exported into the public archive. The export should include a source link and a visible rights note where the full text is not available.

1. Resolve all duplicate candidates and validation errors.
2. Import the reviewed record with the existing folder/import tooling or the curated `lib/articles.ts` pattern; review the diff.
3. Run `npm run validate:catalog`, then `npm run build` and `npm run lint` in an isolated dependency workspace when the shared Google Drive checkout cannot install packages.
4. Run browser smoke checks: archive count, representative article navigation, direct refresh, source-link behavior, search/filter behavior, and narrow mobile layout.
5. Publish the verified source through the Cloudflare Sites workflow only after the build and smoke checks pass.
6. Confirm the deployed version and live URL; record the commit/deployment identifier in the editorial log.

The weekly workflow is therefore: **intake → check → deduplicate → rights/source review → image → conditional PDF → import → build/lint → browser smoke test → deploy**.

## Minimum intake fields

```text
work_id
canonical_title
original_bengali_title
author
publication
publication_date
article_type
original_url
source_key
verification_status
date_confidence
rights_status
approved_excerpt
summary
evidence_notes
rights_notes
reviewer
reviewed_at
image_status
hero_image
hero_caption
image_credit
image_source_url
source_text_path
pdf_status
```

## Weekly operating rule

For each new column, keep the intake JSON, source evidence, image provenance, PDF decision, and review result together. A missing URL or missing PDF is a documented follow-up item, not a reason to block unrelated verified records. Never publish a duplicate merely because it came from a different discovery channel.
## Phase 1 reader presentation and discovery

Owner: archive maintainer. Introduced 2026-12-23.

Keep every full source intact. Review detached announcements, signatures, biographies and duplicated extracts separately from prose. Record any paragraph exclusions in lib/trim-indices.json against the first section of the editorial record and check both SHA-256 values in reports/phase1/cleanup-ledger.json whenever underlying copy changes. Hash UTF-8 paragraphs joined with two line breaks. Recheck the actual boundary text before updating hashes.

Assign one primary and up to two secondary subjects and three to six Bengali keywords in lib/classification.json for each work. Add confirmed numbered parts to lib/series.json in reading order, preserving actual titles and URLs. Keep subject membership separate from curated starter selections. Register dated editions in reports/publication-history.json so readers can find the same canonical work by alternate title, publisher and year.

Retain the original PDF print, screenshot, private source artwork and source URL records separately from editorial artwork. A recovered publisher page does not change the availability of a Facebook attachment. Broader provenance verification remains postponed.

## Phase 3 · private review packet · 2026-12-23 · owner: archive editor

Run node --import ./scripts/register-typescript.mjs scripts/intake.mjs SOURCE ABSOLUTE_NEW_PRIVATE_FOLDER [MANUSCRIPT] from the checkout. Use an access-controlled folder outside repositories and public sharing. SOURCE can be a trusted local UTF-8 TXT, text PDF (pdftotext), DOCX (Python 3), or a public HTTPS article at a supported newspaper. URL mode uses installed Chromium and can take a separate local manuscript. Review scripts/intake.mjs before adding domains. No login or paywall bypass. Keep failed captures pending. Scans may need manual transcription.

Inspect original HTML, rendered HTML, PDF, full-page JPEG and any same-host lead image against the visible publisher page. Review clipping, consent banners, byline, timestamps, proposed title, overlap and missing text. Keep the packet private. The hashes record local files. Follow existing backup and preservation gates. Confirm dates before marking editions. Include every confirmed newspaper, including the initial one, under multiple editions. Earliest confirmed publication wins, later editions become dated disclaimers. Dates tied on the same day retain input order pending editor review.

Import review.json on the authorized desk. Reconcile mismatched paragraph breaks, consider the rule-based hints and record decisions. The review export keeps both texts, timestamps, changes and decisions. File import replaces a draft after confirmation. Review files carry hold and needs_review until the existing rights, preservation, weekly intake, preview and release checks pass. No automatic manuscript publication or upload.


## Phase 4 · Public discovery
The archive maintainer owns the daily 09:00 local device task. Run from the publication checkout with Node and Playwright Chromium.
`node --import ./scripts/register-typescript.mjs scripts/discover.mjs <absolute-private-directory>`
Use the sibling discovery-private directory for monthly reporting. Keep this folder outside source control and web roots. Check queue.json after each run. A visible sample, truncated post or challenged site cannot establish absence of a column. Check the priority feeds manually on partial coverage. Never submit login data to the scanner.
Open candidate.json and optional context.json by code. Compare full texts, review the capture, rights, dates and byline. Truncated announcements are leads only. Open review.json in the private desk, check each suggested change and export the decision. Preserve original and revised versions. Save reviewed.json in that candidate folder only after disposition. Existing codes prevent duplicate intake. Retry any failed capture through the normal intake workflow. No discovery result publishes itself.
The private desk can read multiple intake-review.json files locally and filter by reason, title or wording. No draft or decision is uploaded by that viewer.

## Phase 5 · Coverage and decisions

The public-listings workflow samples publishers at 03:37 UTC, reporting counts only. It uses ephemeral storage and cannot carry forward private review history. The daily local scan owns duplicate suppression, notifications, public Facebook sampling and capture. An expanded announcement can be saved as expanded.json alongside the immutable candidate. Compare before accepting. The desk lists source, possible matches and capture state. Partial feeds require a manual check by the maintainer. A zero-candidate count never proves full coverage. No automatic publication.
