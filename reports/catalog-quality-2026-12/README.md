# Catalog quality, search, proofreading and SEO audit

Owner: archive editorial maintainer. Started: 2026-12-11.

## Scope and evidence

The frozen `baseline.json` records source commit, all 501 catalog identities, 5,321 paragraph counts, text fingerprints, generated-artifact agreement, duplicate candidates and 23 search queries. `ledger.json` is the working article-by-article ledger. Baseline generation refuses to overwrite either file. A match to the old review is historical evidence, not a new paragraph-by-paragraph read.

The baseline found no generated-artifact drift, no broken redirect targets, and all catalog hero files present. One exact-body duplicate pair needs provenance review. 332 records lack an original publisher URL; absence is not itself a spelling mistake or a reason to invent a source. The historical 486-article review covers 484 current slugs directly and two through owner-approved slug maintenance. Fifteen entries were added later. The existing validator confirms the frozen historical review after explicitly reversing recorded date and slug maintenance; it does not certify all 501 current entries.

## Work order and completion rules

1. **Catalog integrity:** inspect duplicate candidates, publication values, dates and provenance, source availability and all generated identities. Record known unknown dates and unavailable sources explicitly. HTTP success alone does not prove the correct article or date.
2. **Search:** retain a reproducible query suite with expected article identities, variant equivalence, prefix and multiword behavior, publication/year/topic/saved filters, clear/reset, empty and zero-result states. Evaluate ranking separately from retrieval correctness. Broaden only documented equivalents; do not erase distinctions between unrelated Bengali words.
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

The owner separately requested removing the canonical article's first three and last three paragraphs: repeated publication caption, title/byline, trailing author bio and email. Exact-source guards verify the six removals; all seven substantive paragraphs remain byte-identical. This is an authorized structural cleanup, not a claim that the article's fresh proofreading is complete.

Seventeen entries explicitly label the publication day unknown. Their internal sorting dates must not appear as exact `datePublished`, `article:published_time`, RSS publication dates or HTML datetime values. Those values are now omitted without changing the displayed labels or internal catalog dates. Unpublished manuscript receipt dates remain visibly identified as receipt dates.
