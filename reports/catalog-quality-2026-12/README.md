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

Release 285 preserves the newly retrieved institutional copy of row 98 (সংবিধান সংস্কার কমিশনের সুপারিশ): its unchanged Microsoft Word-prepared PDF and exact page image have matching reference-library backups. All four source columns were visually compared with the 11 catalog paragraphs. The owner separately confirmed 9 February 2025 as the online day; no print day is inferred. A guarded institutional-source overlay adds only the explicitly labelled library link while leaving the unknown original publisher URL blank and honoring hidden-source choices. The frozen source remains unchanged. Three new tests protect identity/presentation guards, preserved asset hashes and the owner date record.

The same release applies owner confirmations in rows 135, 141 and 160 (remove দিয়ে; add লীগ; use সামর্থ্যবান), plus two উল্লিখিত occurrences and a corroborated same-person দাশ spelling in row 160. All 24 paragraphs, titles and captions were freshly reread. Dictionary-attested গরীব and religious transliterations/quotations remain intact. Progress is 439/503 fully reviewed, 388 corrected columns and 4,565 reviewed paragraphs; 64 remain. All 93 tests, GitHub CI, 503 live technical SEO checks and site smoke checks passed. Exact live source label/date/schema/PDF/backups, the three full corrected bodies and three search cases passed; the other 499 final article objects stayed unchanged. Six more annual institutional indexes (39,095 rows; 4,002 Article rows) were screened without treating index-only matches or missing results as proof.

## Verified release 286

Published owner-confirmed wording in107,112and137, including dictionary-supported কূটনীতিক for a person. All27paragraphs, titles and captions freshly read. Recovered archived primary Sangbad pages79and91; preserved manuscript text and recorded79publisher-version differences, including32versus36deaths. Matching primary dates are confirmed; capture timestamps are not publication dates and printed dates remain unknown. Saved original archived publisher page browser-print PDFs and screenshots, with raw HTML and hash-verified reference backups. These are not native newspaper-issued PDFs. Preservation inventory now129captured and42not-visible records; onlytwo rechecked this batch.

Source `8874b6d62549edcdd0536d7702d612af5509c986`; GitHub `70a2d3cb05d853737462b9790196cb48f4b24b62`. Build93tests and503live SEO checks passed, plus all503routes/images/security/feed/private endpoint denial. All60archived readerlinks, threeexactownerbodies, two unchanged sourcearticlebodies,498otherunchangedrecords and corrected-wording search/year cases passed. Details: release-286.json and live-owner-sources-286.json. Freshproofreading442/503,4592paragraphs;61editorialrowsawaitownerconfirmation. Identity218/503, dates203/503;20provenanceissuesremain. Overallgoal remains incomplete.

## Verified release 287

Recovered and fully compared four archived Sangbad publisher pages: 62, 65, 66 and 72. Malformed HTML placed much of 62/66 outside `.fullnews`; extraction was corrected to include all `.news-content` paragraphs. Both are full articles, not excerpts. Repeated pull quotes and biography were distinguished from main text. Preserved manuscript wording, paragraph boundaries, numerical claims and titles, including the publisher’s edited closing in 62 and different headline in 66.

The owner confirmed Mamdani online 15 November/print 16 November 2025 and Gaza ceasefire online 8 November/print 9 November 2025. Updated online dates and labels; retained print dates in backend metadata and existing stable slugs. Two new regression checks guard identities, frozen intake and unrelated fields. Four unmodified original publisher page PDF captures and screenshots, plus raw HTML, have 12 matching repository/Git/reference hash pairs. All 40 PDF pages were visually inspected through rendered contact sheets. Historical missing resources and publisher print-layout problems remain; these are browser prints of the newspaper page, not native newspaper-issued PDFs.

Source `21dd86ed69dcd2d7c8a6acabe96706d82c0962a4`; GitHub `868e42227ba9da6e02520708991f6331054a2a55`. Build 95 tests, types, rendered gates and deployment budget passed. All 503 live SEO checks had zero technical failures. All 503 article routes/images, document headers, feed and private endpoint denial passed. All 64 archived-source reader links, four complete live article bodies, online date/schema/search-shard agreement, and backend-only print dates passed. All 503 titles/bodies/captions and other 499 final article objects are unchanged. Evidence: release-287.json and live-owner-sources-287.json.

Identity verification 222/503; dates 207/503. Fresh completed proofreading remains 442/503 with 61 owner-wording decisions pending. Twenty provenance issues remain. Goal remains incomplete. Preservation inventory is 133 captured and 38 article-not-visible records; only four records rechecked this release. New discovery lists 53 candidate URLs for the 2026 `.net.bd` path and 298 for the 2025 `.net` path; three exact-path matches are recorded for future full comparison, without verification claims.

## Verified release 288

Fully compared three archived primary Sangbad pages (56–58) with all 32 corresponding catalog paragraphs. Primary dates match 17, 10 and 3 January 2026. Preserve manuscript wording, split boundaries, owner-confirmed বেড়েছে and canonical author spelling; source58 transposes the surname as আহমদে, retained only in evidence. Repeated publisher pull quotes and biography were excluded from main-text comparisons. No dates changed and no printed dates inferred.

Fixed থাইল্যাণ্ড → থাইল্যান্ড in56 and হণ্ডুরাসের → হন্ডুরাসের in57, with official Gazette/foreign-ministry spelling evidence. Narrowed56 correction to a unique phrase after reversibility validation caught an existing correct occurrence in the same paragraph. Existing guard tests passed without being weakened. Added only these two lexical search equivalents; preserved unrelated ণ words and personal names. Independent full-catalog word-prefix comparison passed40 query/year and120 publication/fallback cases locally and against live API/shards. Eight real-browser cases passed with normal API and intentionally forced 503 fallback, publication/year filters preserved; no page JavaScript errors.

Three original newspaper page PDF captures and screenshots plus raw HTML have nine identical repository/Git/reference hash pairs. Every one of 29 PDF pages was visually inspected through rendered contact sheets. Browser captures retain original page layout, historic missing resources and source biography clipping; they are not newspaper-issued PDFs. Preservation inventory 136 captured/35 article-not-visible; only these three records rechecked.

Source `24d346c888247c382b927df07f975c7a8251a2c0`; GitHub `2eff2567a95c5c0be808013127c4674236ff1504`. Production build 95 tests, types, rendered gates and deployment budget passed. All 503 live SEO checks had zero technical failures. All 503 routes/images, document security headers, feed and private endpoint denial passed. All 67 archived reader hrefs/labels matched; this is not a new HTTP availability test of every external archive destination. Live bodies, dates and schema matched all three source articles. All 503 titles/captions/dates/originalURLs,501 other bodies and500 other article objects unchanged. Details: release-288.json and live-owner-sources-288.json.

Identity 225/503; dates 210/503. Fresh completed proofreading remains 442/503 (4,592 paragraphs), with 61 owner-wording decisions pending and 20 provenance issues unresolved. Overall goal remains incomplete.

## Verified release 289

Recovered the archived original Sangbad page for 279, তালেবানদের সরকার গঠন. All seven main publisher paragraphs correspond to catalog 3–9; source pull quote, biography and email were distinguished from the main text, and manuscript framing retained. Title, byline and online day 18 September 2021 match the catalog. No date or article text changed. The pending verb phrase আইএসও আত্মঘাতী বোমা ফাটতে পারে is repeated by the publisher and remains owner-dependent; source recovery does not settle its intended agency. Original URL/query preserved and clean archived reader link added. Earlier failed-current-source and unrelated Facebook notes retained in provenance history.

Original newspaper page browser-print PDF, full-page screenshot and raw HTML have three matching repository/Git/reference hash pairs. All six PDF pages visually inspected; browser checked all seven main paragraphs. Publisher layout quirks and missing resources preserved. This is not a native newspaper-issued PDF. Preservation registry 137 captured/34 article-not-visible; only one record freshly retested. Twelve exact URL index lookups yielded one capture and eleven empty results, which do not establish exhaustive absence. A 2023 year-path query returned 20 candidate URLs without the targeted IDs; 2022 prefix query timed out and is not evidence of absence.

Created [owner decision packet](owner-decision-packet-239.md) and structured JSON: all 61 pending columns and 70 questions, with current article links, unique issue IDs, exact surrounding paragraphs and source hashes. Every packet article body and excerpt was matched to its live page. Reply by issue ID with intended Bengali wording or KEEP; no pending choices were inferred or applied.

Source `b411686d0ad1f33249155f05912f08da31032fa0`; GitHub `66a0b3ecbb02d9c4855f7d0e90cd088e79c8e7de`. Build 95 tests, types, rendered routes and budget passed. All 503 live SEO checks had zero technical failures; all 503 routes/images, document headers, feed and anonymous private-endpoint denial passed. New reader href/label, full source-article live body/date/canonical, original URL query, three stored asset hashes and all 61 owner-packet live bodies/excerpts passed. Details: release-289.json and live-source-owner-packet-289.json.

Identity 226/503; dates 211/503. Completed fresh proofreading remains 442/503 (4,592 paragraphs); 61 columns await 70 wording decisions. Twenty provenance issues remain. Overall goal remains incomplete.

## Source availability follow-up 290

Fresh exact-URL requests checked 30 current publisher links without a verified display override. Twenty-eight returned Sangbad's generic opinion index (HTTP 200, opinion-index canonical and Open Graph website metadata, no article headline). One was already owner-hidden; omit the other 27 primary links from public article metadata while retaining every catalog URL. Two network failures remain uncertain, with public links unchanged. Verified archived/library alternatives and bilingual source editions retain precedence. Remove stale broken-link warnings, including the owner-recovered Bangladesh Pratidin source. Checkpoints 248/249 retain dated evidence and 20 byte-identical, deduplicated generic-response HTML files; these are not original-article captures.

Cached publisher anchors yielded 12 candidate source URLs (checkpoint 242), which remain pending full-text verification. A replay request for article 272 returned HTTP 429 (246); archive requests stopped, without retries or alternate-access workarounds. Header-only matches (241) may occur in sidebars and do not establish identity. No article title, body, date, original URL or capture status changes in this release. Overall audit remains incomplete.

Published source `ba2c1392e9a874b1322f7aa408fdd70b844c6921`; GitHub `791d4987e15c436c309f8a0977d26acf25336160`, CI49109874915 succeeded (98 tests). All503 live SEO checks passed, all503 full bodies and source rows matched, all69 archived reader links remained, and all503 routes/images, security headers, search, feed and private endpoint denial passed. Browser verified wrong-page suppression, archived fallback, recovered Bangladesh Pratidin link and owner-hidden source. Full article objects and immutable baseline are unchanged. Details: release-290.json, live-source-links-290.json and live-source-browser-290.json.

## Native publisher research and completion gaps (250–255)

Inspected Sangbad's own public search form/result container and first-page searches for three unresolved titles (54,104,124), plus the two Unicode forms of the author's name. No first-page result established those missing identities or dates. Two Lalan-related results were rejected after checking their different bylines and publication dates. Bangladesh Pratidin returned HTTP403 to the direct automated request; the prior owner-browser capture remains valid and its captured status is unchanged. No Wayback requests were made. Exact queries, response hashes, result labels and dispositions are in native-publisher-research-250-254.json.

completion-gaps-255.json is a generated view of the current authoritative ledger, with every remaining article, its URL, pending track and the evidence needed next. It does not replace the ledger or lower completion requirements. Identity277 and date292 remain pending;61articles have70 outstanding owner wording decisions. Technical SEO503 passes and release290 remain current; the complete goal is not achieved. This follow-up changes research records only and requires no website deployment.

## Remaining provenance decision packet (256–258)

Offline body-prefix discovery examined321cachedHTMLpaths (272unique responses) against277pending identities, with no candidate matches. A narrow targeted punctuation/spelling scan found no hits; this is not a new whole-catalog proofreading certification. Checkpoints256/257 retain exact scope.

owner-provenance-decision-packet-258.md and.json collect all20existing unresolved date/publication issues in Bengali, with actual article links, current metadata, source references and stable P-number IDs. Packet239 remains the separate70wording-decision list. Twenty ledger references and exact metadata/issue fingerprints prevent treating these questions as approvals. No article wording, date, primary publication or runtime behavior changes; overall goal remains incomplete.

## Recovered source272 and owner-confirmed editions (259–262)

One identical archived replay retry after2030seconds of backoff succeeded. The complete Sangbad page identifies “ভোঁতা অনুভূতি চাই”, canonical author জিয়াউদ্দীন আহমেদ, with23October2021 header. Compared all eight publisher main paragraphs to all seven manuscript main paragraphs; joins, repeated pull quote, byline/biography/email and source copyediting distinguished. No manuscript wording or paragraph boundaries changed. Owner explicitly confirmed online23October2021 and printed24October2021. Online metadata changes to23October; print day remains backend-only. Stable existing slug retained. Original source URL recovered, pinned archive link added, original HTML/PDF/PNG preserved with matching reference-library backups and six-page PDF visual QA. Checkpoints259–262 retain retry, full comparison, owner answer and preservation evidence. Identity227/503 and dates212/503 verified; proofreading442/503 and20other provenance issues remain unchanged.

Published source `b76d0ef3835d0adca99be5f662f1fca3d23d7417`; GitHub `612aed3a59c4d1c306f8c5415d1e992edb86f1f1`, CI49112597167 succeeded (99 tests). All503live SEO/body/source-row checks passed,70total archived links preserved, all503routes/images/security/feed/private-endpoint checks passed. Four API variant/year cases and four browser API/forced-fallback publication/year cases verified the new date and both ভোঁতা/ভোঁতা forms. All503titles/bodies/captions and502other complete article objects unchanged. Three raw/PDF/PNG hashes agree across source, Git and reference backups. Owner packet258matches all20ledger issues and actual live metadata. Full goal remains incomplete; details in release-291.json.

## Indexed source follow-up (263–266)

Checked prior CDX query history before new requests. Prefix enumeration includes archived tracking-query variants for eleven previously discovered publisher paths. Ten returned no matching indexed captures within those paths. Article63has one indexed20260117215246publisher snapshot, but its full replay returnedHTTP429. No article body was retrieved; no identity/date/source URL/capture status is promoted. Stop archive requests and retain a conservative30minute minimum backoff in source63-retrieval-266.json (next retry not before13:37:57UTC13December2026). Do not substitute another endpoint to evade the limit. The next attempt must re-check actual network state; this timestamp does not establish recovery.

The authoritative ledger now links that candidate and its deferred retrieval. No runtime files, article wording or metadata changed; the website remains verified release291. Owner-provenance-decision-packet-258.md contains the20previously open date/publication questions; packet239contains70wording questions. Both remain separate from pending independent source research.

## Preservation coverage reconciliation and gate (267–275)

The broader offline library-index scan inspected62,436cached rows and found148title-substring candidates, zero exact-title rows and zero attributable author matches. No identity/date promotion follows from these weak index matches. Original Sangbad19510was the sole live primary publisher URL missing from preservation coverage; its full eight source paragraphs, title, author and4October2026online date were checked. The three-page original newspaper browser-print PDF, full-page screenshot and unchanged rawHTML were visually/hash verified with Reference Library backups. No article text or metadata changed.

The GitHub preservation manifest was stale (501articles/169records/125captured), despite a current503-article catalog with226primary URLs. All390legacy asset hashes passed both working-file and Git-blob checks. Reconciliation preserves the old manifest byte for byte and imports13prior recent pairs plus the new19510pair into the canonical library. All444asset files now pass hashes and capture signatures. The new manifest covers226primary outcomes:138captured,34article-not-visible,54pending. One captured Dainik Bangla additional publication remains separate after owner-selected Sangbad primary attribution;139catalog articles have a captured publication. Existing capture files are not overwritten.

Publication preparation now rejects an unrecorded or changed primary URL, duplicate outcome, stale counters or an unsupported pending claim. Every pending capture needs a concrete reason and an exact checked-in queue entry. Required GitHubCI also validates the full manifest, catalog identity, alternate-edition dates, capture signatures and SHA-256; deleting the manifest cannot silently skip this gate. Sites validates the lightweight index without copying the complete binary library. Inventory coverage is not capture completion. The54archived sources still need PDF/screenshot captures; source63retrieval remains subject to its documented backoff. Checkpoints267–275 and preservation/README.md explain scope and history.

Published source `332fb8c5c140af96922b6f494261338bba013eb2`; GitHub `0fffcad573696e870b5fd6b9f0303b34e7cc5554`, CI49118369394 succeeded (105tests). CI logs confirm the mandatory444asset full-manifest check actually ran. All503live SEO/body/source-row and route/image/security/feed/private-endpoint checks passed. The live schema2index exactly matches all226primary outcomes and one additional publication;54captures remain pending. All503complete article objects unchanged. Original Sangbad19510capture has three visually inspected PDF pages and matching raw/PDF/PNG Reference Library hashes. Details: release-292.json.

Checkpoint293 recovers the complete archived publisher page for article63, “তত্ত্বাবধায়ক সরকার ব্যবস্থার পুনর্জন্ম”. Its exact byline, full corresponding text and29November2025header verify identity and the existing online date; printed date remains unknown. The catalog manuscript is unchanged. Source HTML, original-page PDF and screenshot are preserved with matching Reference Library backups (reports277–279). Verification and deployment are recorded separately once complete.

Release293 published and verified:105tests,448canonical preservation asset hashes,503live SEO/body checks and71retained archive reader links passed. Article63 now has its recovered original URL and verified reader link; all503article texts and dates remain unchanged. GitHub CI49121264662passed on1d4c1d4. See `release-293.json` for exact commits, publication IDs and limitations. Current totals are228verified identities and213date/provenance reviews; the full goal remains active.

Checkpoint294 preserves ten previously pending archived publisher pages:56PDFpages and ten full-page screenshots visually checked, complete publisher main text compared, and four separate callouts inspected.40canonical assets and40Reference Library copies are hash recorded. One slow page completed in its existing browser without a second request (report281).44capture pairs remain pending. All503article objects and unresolved wording/date decisions are unchanged. See `archived-publisher-preservation-280.json`; release evidence follows publication.

Release294 is published and verified:105tests,488canonical preservation assets,40new Reference Library hashes,503live article bodies/routes/images and the exact live coverage index passed. Ten original publisher pairs were added;44remain pending. All503complete article objects are unchanged, so prior full SEO evidence is retained. See `release-294.json` for exact commits, deployment and remaining work.

Checkpoint295 preserves ten additional original publisher pages across three historical Sangbad layouts. All101source paragraphs were checked before capture;55PDFpages and ten full-page screenshots were visually inspected.40canonical assets and40Reference Library copies are hash recorded.34capture pairs remain pending. All503complete article objects and all unresolved wording/date decisions remain unchanged. See `archived-publisher-preservation-282.json`; release evidence follows publication.

Release295 is published and verified:105tests,528canonical preservation assets,40new Reference Library hashes,503live article bodies/routes/images and the exact live coverage index passed. Ten more original pairs were added;34remain pending. All503complete article objects are unchanged; prior full SEO evidence is retained. See `release-295.json` for exact commits, deployment, capture-order evidence and remaining work.

Checkpoint296 preserves ten additional original publisher pages across three historical Sangbad layouts. Every source paragraph was checked before capture; all PDF pages and ten full-page screenshots were visually inspected.40canonical assets and40Reference Library copies are hash recorded.24capture pairs remain pending. All503complete article objects and all unresolved wording/date decisions remain unchanged. See `archived-publisher-preservation-284.json`; release evidence follows publication.

Release296 is published and verified:105tests,568canonical preservation assets,40new Reference Library hashes,503live article bodies/routes/images and the exact live coverage index passed. Ten more original pairs were added;24remain pending. All503complete article objects are unchanged; prior full SEO evidence is retained. See `release-296.json` for exact commits, deployment, capture-order evidence and remaining work.

Checkpoint297 completes the remaining24original publisher capture pairs. All source paragraphs were checked in order; every PDF page and full screenshot was visually inspected.96canonical assets and96Reference Library copies are hash recorded. The finite54-entry historical queue is complete.194catalog articles have captured publications;34primary URLs remain article-not-visible and276articles lack a primary URL. All503article objects and unresolved wording/date decisions remain unchanged. See `archived-publisher-preservation-286.json` and `publisher-capture-validation-287.json`.

Release297 is live and GitHub validated:105tests,508rendered canonical routes,664preservation asset hashes, all503live article bodies/routes/images and the exact live preservation index. The remaining24captures and96Reference Library files are verified. The full audit remains incomplete with61articles awaiting70wording decisions,275identity and290date/provenance checks, including20explicit owner questions. See `release-297.json`.

Current actionable backlog: `completion-backlog.json`, generated from the authoritative ledger and current catalog without overwriting historical completion-gap reports. Refresh it after editorial decisions with:

```powershell
node --import ./scripts/register-typescript.mjs scripts/validate-quality-ledger.ts
node --import ./scripts/register-typescript.mjs scripts/report-quality-backlog.ts
```

The reporter refuses stale owner question text/title hashes, missing wording questions, changed provenance metadata and missing issue records. It verifies71paragraph contexts for70wording decisions and20provenance questions, then lists the next evidence needed for each remaining article. Counts are derived, not manually entered. This tooling does not turn unknown sources or pending reviews into completed work. `backlog-validation-288.json` records the checks and the research-only follow-up; live website remains verified release297.

Source follow-up299 rejects the historical73589lead for article216 as a current generic category after3exact alias responses and2empty archive availability results; no global absence or publication date is inferred. `source216-followup-299.json` retains exact response hashes. `reference-library-pdf-review-299.json` inventories32older PDFs outside the canonical capture directory:24transcript headers,1explicit reconstructed text and7publisher-layout/scan/screenshot first pages. The2added-cover PDFs retain source screenshots on later pages; all6pages were inspected. No file was deleted, replaced or promoted to new identity/date proof. A byte-identical inventory copy is in the Reference Library.

Requirement audit300: `completion-audit-300.json` preserves the full original objective and explicitly finds completion unproven. Six remaining known anchor-prefix lookups returned200with0captures (`remaining-anchor-prefix-300.json`), without asserting global absence. Current live503route/search/feed/security/private-access smoke and664canonical asset validator passed. The same70owner wording decisions,20specific provenance questions and unavailable primary records remain unresolved across successive turns. The goal is ready to be marked blocked on those dependencies, not complete; new attributable records or owner answers permit continuation. No runtime deployment or content/date change in this checkpoint.

Owner decision checkpoint301 applies the current ten response annotations:7columns receive approved body-span corrections,2KEEPdecisions are recorded, and lawyer attribution153.1remains pending with contemporary sources explaining the suggested name.9prior complete paragraph reviews are finalized after owner resolution:451complete,52articles61wording decisions remain. Original packet239is immutable; `owner-decision-packet-current.json` and `.md` retain original IDs for remaining questions. Reporter now checks that current packet. See `owner-wording-decisions-301.json` and `owner-wording-validation-301.json`. No titles, dates, original URLs or other metadata changed.

Release298publishes owner decisions301: seven corrected columns live, nine questions resolved, lawyer name unchanged. Fresh all503live SEO and complete-body checks passed, along with7new-wording searches/year filters,105tests,508rendered canonical routes and664preservation asset hashes.52articles61wording decisions remain;275identity/290date checks and20provenance questions are still open. See `release-298.json`.

Series title formatting302normalizes17instalments across8series to Bengali parenthesized numerals, including English digits, bare Bengali digits and ordinal পর্ব suffixes. The shared final title layer also formats future explicit instalment suffixes. All503article objects were compared; only17titles differ. URLs/dates/body text/base wording retained. Current ledger/question title hashes and canonical preservation catalogIdentity titles are synchronized; historical publisher evidence remains intact. See `series-title-formatting-302.json`.

Release299publishes series formatting302: all17headings,34Bengali/English-digit search queries and3affected year shards verified live. All503SEO/body/route/image checks passed;107tests and508rendered canonical routes passed in CI. URLs/dates/bodies/base wording unchanged. Canonical preservation changes are restricted to2current catalogIdentity titles;664asset bytes retained. Full original audit remains incomplete. See `release-299.json`.

Owner confirmation303resolves lawyer name153.1with exact ব্যারিস্টার এম.আমীর-উল ইসলাম in2occurrences. Prior full13paragraph review finalized;51articles60wording decisions remain. Matching18July2022contemporary reports support the prize name ভারত-বাংলাদেশ সম্প্রীতি পুরস্কার ২০২২; article157wording unchanged and reported full name retained as reference evidence only. See `owner-name-prize-confirmation-303.json`.

Release300publishes owner name decision303. Exact approved name verified twice live; two name/year search queries passed. Fresh all503SEO/body/route/image checks,107tests,508rendered canonical routes and664preservation asset hashes passed. Prize article remains unchanged; matching contemporary event reports retained in backend evidence.51articles60wording decisions remain. See `release-300.json`.

## Owner wording checkpoint304

Applied ten exact body-span corrections across seven columns following owner annotations, including context-checked দায়ে and contemporary reporting confirming journalist উৎপল দাস. Original packet239 remains immutable. The Dennis Dilip Dutta attribution sentence is unchanged pending fuller-context clarification. Proofreading now459/503;44articles require51wording decisions. Identity/date provenance remains independently incomplete. See owner-wording-decisions-304.json and current packet.

## Owner wording checkpoint305

Owner approved insertion of মেলে in বীর মুক্তিযোদ্ধাদের স্মরণে. Exact sentence: এই সকল তথ্যের সাক্ষাৎ মেলে তার লেখা ‘একাত্তরে আমি’ নিবন্ধ থেকে। Proofreading460/503;43articles await50wording decisions. Identity/date tracks remain separately incomplete. See owner-wording-decisions-305.json.

## Owner wording checkpoint306

Applied seven expressly approved spelling/wording changes and contemporary-news verification of Sanjida Akter, across seven columns. Retained রাজপুত on owner instruction. NATO terminology research completed; অ্যাম্পিয়ারিং মেম্বার remains unchanged pending replacement approval. Full prior paragraph review finalized in eight articles. Proofreading468/503;35articles await41wording decisions. Identity/date tracks remain independently incomplete. See owner-wording-decisions-306.json.

## Owner wording checkpoint307

Owner explicitly approved অ্যাসপায়ারিং মেম্বার in ইউক্রেনে রাশিয়ার মর্যাদার লড়াই following terminology research306. One body-span correction; no other text or metadata changed. Proofreading469/503;34articles await40wording decisions. See owner-wording-decisions-307.json.

## Owner wording checkpoint308

Applied ten owner-approved body-span corrections across nine columns, including দেশে and the confirmed family name গোলাপ রোজ বেগম টেমু. Eight prior complete paragraph reviews finalized; article305remains pending commentator-term choice305.2. Research recommends মুফাসসিরগণের; original unchanged pending owner selection. Proofreading477/503;26articles await31wording decisions. Identity/date tracks remain independently incomplete. See owner-wording-decisions-308.json.

## Owner wording checkpoint309

Owner explicitly approved মুফাসসিরগণের in both places in হেফাজত, সঙ্গীতাঙ্গন, গ্রন্থাগার এবং আগুন. Two occurrences in one paragraph; no other text or metadata changes. Prior complete review finalized. Proofreading478/503;25articles await30wording decisions. Next10questions retain exact contexts in owner-question-batch-309.json. See owner-wording-decisions-309.json.

## Owner wording checkpoint310

Applied eight expressly approved wording edits and one owner-approved duplicate-paragraph removal across seven columns. Duplicate cleanup guards exact source text and retained continuation; source remains intact and source-coordinate mapping is preserved. Pharmaceutical-company clarity rewrite and uncertain record-drama name are proposals only. Prior full reviews finalized where wording resolved. Proofreading485/503;18articles await21wording decisions. See owner-wording-decisions-310.json.

## Owner clarity revision311

Owner explicitly approved the three-sentence pharmaceutical-company passage and requested a retained alteration record. Exact before/after, hashes, approval annotation and prior MD insertion checkpoint are in owner-clarity-revision-311.json and its readable Markdown companion. Original source remains intact; restore overlays newest-first so successive approvals round-trip to original text. Existing all503article round-trip tests pass. Proofreading485/503;18articles await21wording decisions. Damaged record-name377remains unchanged.

## Owner KEEP decision312

Owner explicitly retains original বড়– দাসের because intended name cannot be confirmed. Editorial wording issue377.1resolved without asserting the damaged name is correct or independently identified. No public article text changed. Prior full paragraph review finalized. Next10questions are recorded in owner-question-batch-312.json. See owner-keep-decision-312.json.

## Owner-approved wording batch313

All10questions from batch312were approved and applied across eight columns. Exact before/after and approval are retained in owner-wording-decisions-313.json and its readable Markdown companion. No metadata or unapproved text changes. Proofreading494/503;9articles await10wording decisions, retained in owner-question-batch-313.json. Identity/date provenance remains independently incomplete.

## Final owner wording batch314

All10remaining wording decisions were expressly approved and applied across nine columns. Exact before/after, approval and dictionary explanation of জাগরণ are retained in owner-wording-decisions-314.json and its Markdown companion. Full spelling/punctuation review503/503,5315paragraphs,452corrected,51reviewed without new changes. No wording decisions remain. Full objective remains incomplete:275identity records,290date/provenance records and20specific provenance decisions remain open. Source inventory reviewed with documented unknowns; no factual or identity/date verification inferred from spelling approval.

## Independent audit checkpoint315

Owner provenance answers are deferred. See [independent-work-315.md](independent-work-315.md): the live SEO audit now tests every legacy redirect and returns a failing process status for page, sitemap or redirect failures. All503 canonical pages and92 redirect requests passed the expanded census. Article text, publication metadata and pending provenance questions remain unchanged. Fresh bounded source searches did not establish new primary matches; no verification counts were inflated.
