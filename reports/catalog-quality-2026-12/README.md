# Catalog quality, search, proofreading and SEO audit

Owner: archive editorial maintainer. Started: 2026-12-11.

## Scope and evidence

The frozen `baseline.json` records source commit, all 501 catalog identities, 5,321 paragraph counts, text fingerprints, generated-artifact agreement, duplicate candidates and 23 search queries. `ledger.json` is the working article-by-article ledger. Baseline generation refuses to overwrite either file. A match to the old review is historical evidence, not a new paragraph-by-paragraph read.

The baseline found no generated-artifact drift, no broken redirect targets, and all catalog hero files present. One exact-body duplicate pair needs provenance review. 332 records lack an original publisher URL; absence is not itself a spelling mistake or a reason to invent a source. The historical 486-article review covers 484 current slugs directly and two through owner-approved slug maintenance. Fifteen entries were added later. The existing validator confirms the frozen historical review after explicitly reversing recorded date and slug maintenance; it does not certify all 501 current entries.

## Work order and completion rules

1. **Catalog integrity:** inspect duplicate candidates, publication values, dates and provenance, source availability and all generated identities. Record known unknown dates and unavailable sources explicitly. HTTP success alone does not prove the correct article or date. A failed replay does not prove absence: preserve its response, consult exact-URL capture listings and identify the actual alternative snapshot read. Respect throttling and never substitute a capture timestamp for the publication date.
2. **Search:** retain a reproducible query suite with expected article identities, variant equivalence, prefix and multiword behavior, publication/year/topic/saved filters, clear/reset, empty and zero-result states. Evaluate ranking separately from retrieval correctness. Broaden only documented equivalents; do not erase distinctions between unrelated Bengali words. Dictionary-supported বাঙালি/বাঙ্গালি/বাঙ্গালী/বাঙালী retrieval equivalence is measured in `search-variant-audit-151.json`; manuscript spellings remain intact, and distinct বাঙাল/বাঙ্গি are not folded. Additional চাকরি, দাবি, বিদেশি and খুশি variants are measured in `search-variant-audit-153.json`; distinct চাকু/চাকর/দাবা/বিদেশ/খুশকি remain unchanged.
3. **Proofreading:** read title, caption, headings and every paragraph. Preserve author's meaning, quotations, dialect, proper names, numbers and owner decisions. Log exact field, before/after, reason and paragraph evidence. A scanner or prior hash is not a fresh read. New changes use exact-source transforms and fail on drift. Send an update for each article corrected. Uncertain wording stays unchanged and gets a question with its paragraph and actual article link.
4. **SEO:** inspect all canonical article pages for title/description, one canonical, Open Graph/Twitter, parseable and faithful structured data, author identity, crawlable image, sitemap membership, aliases, private-route indexing and internal links. Validate final rendered output and the published site. Do not invent publication times, modification dates, or image renditions. Search Console indexing/performance requires owner access and is separate from technical conformance.
5. **Release:** review diffs; run catalog/search/editorial/SEO gates, tests, types and production build; publish through the existing Sites/Cloudflare workflow; verify production and push scoped changes to GitHub. Keep private data, source captures and unrelated local changes outside these commits.

## Protected owner decisions

Preserve: খসরুজ্জমান; মর্তুজা; ডোরিনা লাইজু শিখা; পান্না ভাত; আবু সাইদ হল; শারবুক; শুকুজ্জা; আব্দুল মতিন; মিরাজ আকন. Use the confirmed forms সামায়্যেল, খোন্দকার, জিয়াউদ্দীন আহমেদ, সমরনায়ক, কাউয়া, আহসান উল্লাহ, মহিউদ্দিন আহমেদ, বড়ু চণ্ডীদাস, আচার্য জগদীশ চন্দ্র বসু, আবদুল গণি মুহুরী, ওয়াহিদুজ্জমান, খতিব আল বাগদাদী, আনিসা আখতার and শেরেগুল in their confirmed contexts. Keep Views Bangladesh in English. Preserve the intended idiomatic sense of গড় হরিবলে. Do not infer film production facts from the spelling confirmation. Review existing recorded editorial decisions before applying any new substitution.

## SEO references

- [Google Article structured data](https://developers.google.com/search/docs/appearance/structured-data/article)
- [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap): `lastmod` describes a significant page update, not automatically the historical newspaper publication date.

## Initial findings to resolve

- Exact duplicate: `2021-12-23-amerikake-tusht-rakha-kthin-samprotik-deshkal` and `2021-12-23-amerikake-tusht-rakha-kthin`; inspect provenance before choosing canonical behavior.
- Search variant split: টাঁকশাল versus টাকশাল, and কাউয়া versus কাওয়্যা. Decide retrieval equivalence independently of editing article prose.
- Metadata descriptions currently slice JavaScript code units and can cut Bengali combining clusters; inspect all rendered descriptions.
- Sitemap currently copies historical `publishedAt` into `lastmod` without a separately tracked page-modification date.
- No current audit item is complete merely because an older release passed.

## Verified first release

Version 125, GitHub commit `23a596eca3dae3b9f8dac5256b099afdd308752a`, published 2026-12-11. All 50 tests, types, 506 rendered canonical routes and the deployment budget passed. Live verification checked all 501 article routes and catalog images, document security headers, current search revisions, feed and anonymous private-endpoint denial. GitHub CI run `48733800796` succeeded. Browser testing confirmed both টাঁকশাল and টাকশাল return the same 26 results with no console errors.

Changes: grapheme/word-safe Bengali descriptions; author profile URL and language in Article structured data; PNG social renditions of the two existing SVG illustrations; documented search equivalents টাঁকশাল/টাকশাল and কাওয়্যা/কাউয়া; removal of unsupported historical-date `lastmod` values. The audit remains incomplete. `progress.json` counts only fresh paragraph-level review, not the historical 486-article review. Three subsequent metadata-only author-name corrections are recorded separately in `corrections.json`.

## Owner-approved follow-up changes

The owner approved consolidating the identical-text 2021-12-23 pair into the Deshkal identity, permanently redirecting the other URL and retaining the attribution uncertainty in private audit history. The private decision record lives in the reference-library private backup folder. The original source record remains intact for the frozen historical review. Public metadata, search, sitemap, feed, neighbors and counts use the 500 canonical entries. Saved and continue-reading slugs migrate to the canonical identity.

The owner separately requested removing the canonical article's first three and last three paragraphs: repeated publication caption, title/byline, trailing author bio and email. Exact-source guards verify the six removals. All seven substantive source paragraphs are retained; later proofreading corrections are separately recorded. Fresh review evidence and unresolved provenance are tracked independently in the ledger.

For this article, correction overlays retain the original thirteen-paragraph source coordinates, while the presentation and review hashes use the seven retained paragraphs. `catalogSourceFieldToCurrentField` explicitly maps those coordinates for cleaned articles. Regression coverage checks round trips in both forms, confirms that reversing the later copy edits restores the frozen substantive text, rejects edits to removed paragraphs, and still rejects unexpected source wording.

Seventeen entries explicitly label the publication day unknown. Their internal sorting dates must not appear as exact `datePublished`, `article:published_time`, RSS publication dates or HTML datetime values. Those values are now omitted without changing the displayed labels or internal catalog dates. Unpublished manuscript receipt dates remain visibly identified as receipt dates.

## Search and metadata follow-up

`search-evaluation.json` records public search parity against generated indexes for 13 real Bengali queries across all years, 2026 and 2023. `GET /api/archive-search` returns only ranked public slugs and counts; query and optional year are bounded. It builds an immutable in-memory public index once per Worker isolate. No queries, identities or private submissions are stored. Reader-saved identities and preferences remain browser-local. A 150 ms input debounce and abortable requests prevent stale results; the existing versioned posting indexes remain the fallback when the service fails. Requests have explicit deadlines and rejected shard promises are evicted so retries can recover. Browser QA confirmed both normal and simulated-503 fallback results and all five filters clearing through “সব মুছুন”. Local response sizes are uncompressed payload measurements, not field Core Web Vitals or compressed network-transfer claims.

Ranking now rewards headline-token coverage and prefixes even when query words appear in a different order. Exact headlines and phrase matches remain stronger. Loading labels no longer announce zero results before a query has finished.

`description-review.json` retains exact before/after metadata for 102 entries whose previews previously contained import captions, bylines or part/section labels. Descriptions use original substantive paragraphs without rewriting body text and do not split Bengali graphemes. All 500 canonical descriptions are distinct in this checkpoint. The rendering gate compares description, Open Graph/Twitter description, social image and parsed Article JSON-LD with the catalog-derived expectation on every article. JSON-LD serialization preserves text while escaping literal less-than signs.

The admin shell now has its own canonical URL and explicit noindex/nofollow; robots allows that public shell to be crawled so the noindex rule can be read. API crawling remains disallowed and private API authorization is unchanged. Generic archive illustrations remain visible and available as branded social previews but are omitted from Article schema rather than described as article-specific photographs. Creating new artwork is outside this audit.

## Verified search and SEO release

Version 128 (source `7a443f0d7447203f79b9ff188631ba6b2e4dbb8a`) published on 2026-12-11. All 61 tests, type checking and 505 rendered canonical routes passed. `live-checkpoint-128.json` checks all 500 live article pages and reports zero technical failures or missing sitemap members. The lightweight search, bounded requests and fallback, filter reset, 102 substantive description replacements, generic-image schema policy, safe structured-data serialization and admin noindex are deployed. No private records were exposed by these changes.

Owner confirmed changing “হারামও হাল হয়” to “হারামও হালাল হয়” in the 22 August 2026 article; the exact spelling correction is recorded in `corrections.json`. It is included in the following release. Fresh proofreading remains incomplete; see `progress.json`, not the historical review totals.

## Audit checkpoint after release 130

The working ledger reports identity, dates/provenance, source availability and technical SEO separately. Completion now requires every track, including source availability, as well as a fresh complete paragraph-level read of every canonical article. A preserved publisher capture can support historical identity/date evidence without proving current network availability. Temporary tool errors and timeouts are not labeled as publisher deletion or access blocking.

`reconsidered-corrections.json` preserves withdrawn editorial decisions. The apostrophe removal in the 12 July 2026 article is withdrawn: the mark can indicate an omitted letter, so restoration retains the original punctuation instead of treating an accepted older convention as an error. New copy edits remain exact-source guarded in `corrections.json`.

## Resolved lexical question: কসকর

Government classification chart page 58 lists institutional code 17052708 as Coscor / কসকর. A historical study identifies Consumer Supplies Corporation (COSCOR). Preserve কসকরের in both `2026-04-04-jalani-shongkoter-cheye-boro-shongkot-asthahinota` and `2021-10-17-hay-hay-kompanir-fand`; it is not an unrecognized word to substitute with টিসিবির. The latter entry has received its full fresh paragraph-level read; the missing word after ‘দায় এবং’ and ‘ভাগানোর’ versus ‘বাগানোর’ remain owner-dependent. Its original wording is retained and its review is not counted complete until those questions are resolved. References are retained with the relevant ledger rows; this lexical evidence does not certify factual claims about the institution.

The owner confirmed restoring the omitted পর in `2026-04-21-bharot-birodhitar-rajniti`. Its exact before/after wording is recorded in `corrections.json`.

## Publisher availability: content, not only HTTP status

Run `node --import ./scripts/register-typescript.mjs scripts/audit-publisher-availability.ts <new-checkpoint>` to gather read-only current URL evidence. It refuses to overwrite an earlier checkpoint. `publisher-availability-133.json` inspected 170 unique recorded publisher URLs across the current canonical catalog; 331 entries have no publisher URL. It found 41 generic Sangbad opinion/category responses, 34 HTTP errors, three network errors, 33 possible title/opening matches and 59 other pages requiring inspection. These are diagnostic hints, not automatic identity/date/capture certification. Publisher editing may differ from the owner manuscript.

The six reviewed February/March 2026 Sangbad URLs now return the generic category page with HTTP 200. Their ledger records document this current behavior and unknown replacement locations; historic URLs and saved captures are preserved. Publication dates and identities are not marked verified merely from these responses. The source-year conflict on the 21 February article was resolved by explicit owner confirmation: the online publication date is 21 February 2026. The frozen source note preserves the original 2025 heading; a separately guarded provenance overlay records the confirmation. Both are protected by tests, including rejection of later unapproved date changes.

## Provenance issue gate

An explicit unresolved entry in a row's provenanceIssues also prevents audit completion, even if the row's status labels are later marked verified. Resolve the issue with evidence and retain its history. A source note about another headline is not evidence for the attached article.

## Current provenance and frozen intake

`provenance-reconciliations.json` records exact before/after notes, guarded identity/date/source fields and the supporting ledger evidence. `lib/catalog-provenance.ts` applies these current notes after the frozen source records; it does not alter article prose, primary publication dates or source URLs. The one category correction replaces an unrelated অর্থনীতি label with the publisher-confirmed দেশ ও রাজনীতি. Tests reject source drift and verify that every other field and the input remain unchanged. Entries whose notes state an owner-confirmed print date or public source-link visibility also guard `printedPublishedAt` and `hideOriginalSource`; those fields cannot be changed by the provenance overlay.

Publisher UTC timestamps and Bangladesh (UTC+06) dates are recorded separately. A secondary republication never replaces a primary edition date merely because its page is available. The 26 April 2025 primary online date follows the existing `publication-date-review.json` conversion from the original label explicitly naming 26 April online; its 28 April secondary edition is separate. Earlier notes remain in both frozen source history and this reconciliation record.

Resolving a misleading source note does not certify an unknown primary source or date. In particular, the 26 June 2025 Deshkal source still returned HTTP 403 and its identity/date remain pending. These unknowns continue to count against the relevant completion tracks.

Newly recovered columns are added to the ledger with stable new numbers, `addedAfterBaseline: true` and an intake evidence path; never rewrite the baseline to absorb them. Release279 documents recovered Sangbad column “অন্তর্বর্তী সরকারের অন্তহীন কাজ” (17 August2024), ten reviewed paragraphs, exact copy edits, archived-publisher PDF/screenshot and verified reference backups. At release279, the ledger retained the 501 baseline identities plus two explicit later intakes and the documented consolidation.

Existing2024generated covers are assigned by `lib/generated2024CoverSlugs.json`, rather than every article dated2024. New recovered entries retain their supplied image unless an actual cover is added. All prior article objects were checked unchanged when this guard was introduced; the publication gate still rejects missing local images.

`ledger.intakeCandidates` tracks recovered sources that are not yet canonical entries. `validate-quality-ledger.ts` requires evidence for every candidate and keeps `complete: false` while any remain pending. An added candidate must point to a real canonical article; rejection requires a recorded reason. The 21 January 2024 election column required checked Unicode transcription because the institutional PDF has broken text extraction. That transcription and its exact edits are now recorded in `election-source-transcription-181.json` and the intake report; candidate179 resolves to canonical ledger row504. Its source link explicitly says “গ্রন্থাগারে সংরক্ষিত কপি”. The unknown primary newspaper URL is left blank rather than replaced with a library PDF URL.

Release282 applies the owner-confirmed wording in rows117,125and127: ঘোড়ার ডিম; remove only the stray বা from কারো বা সম্পর্ক; ভারতের সব. Row125also corrects five foreign-word spelling occurrences (হুন্ডি/আন্ডার). All28paragraphs, titles and captions were freshly read; the three owner questions are resolved with exact answers in owner-editorial-followup-191.json. Reversible paragraph guards protect the spelling edits where correct and incorrect spellings coexist; independent phrase guards preserve earlier edits in the same paragraph. Both historical reverse replay and all88tests pass. Live checks matched every paragraph of the three columns, confirmed all503technicalSEO entries, and checked current search, security and private-endpoint denial. The500other article objects remain unchanged. Progress is433freshly proofread of503;70editorialcolumns and independent provenance work remain. This checkpoint does not claim full goal completion.

Release 283 corrects 18 foreign-word spelling occurrences in rows 132, 134, 226, 251 and 269. The complete 50 paragraphs, titles and captions were reread; exact edits and references are in `foreign-spelling-review-194.json`. Row 132 retains its separate missing-word question and date uncertainty. The other four columns were already fully reviewed, so the fresh completion count remains 433/503, with 381 corrected columns. Live exact text, five search/query-year cases and three versioned shards passed; the other 498 final article objects stayed unchanged. All 503 technical SEO checks and security/search smoke checks passed. An exact known quota-source replay returned 404 and was not promoted to a verified source. The subsequent 19-column/26-occurrence concordance is only a candidate list, not completed proofreading.

Release 284 corrects 26 further foreign-word spelling occurrences in 19 columns and applies three explicit owner confirmations in rows 142, 146 and 155 (বছর, সময়, মধ্যস্বত্বভোগীর). The three columns received a fresh full 28-paragraph/title/caption review. Other spelling changes were checked in their 24 complete affected paragraphs, retaining prior full-review evidence; no new full review of those 19 columns is claimed. Exact live text of all 22 changed columns matched, with the other 481 final article objects and all metadata unchanged. Progress is 436/503 freshly reviewed, 385 corrected columns and 4,541 reviewed paragraphs; 67 columns remain. Nine specific foreign-word spelling equivalences now support retrieval without globally folding ণ/ন or changing personal names. All 90 tests passed. Ninety live query/year cases matched an independent manuscript union and all ten versioned fallback shards; eight real-browser cases passed with year/publication filters in normal and simulated-503 modes. All 503 technical SEO checks and the site smoke checks passed. These checks do not certify outstanding publisher dates, source identity, Search Console indexing or field performance.
