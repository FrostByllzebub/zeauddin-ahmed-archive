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
