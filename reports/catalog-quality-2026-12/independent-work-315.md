# Independent audit work while provenance answers are deferred

The owner asked to hold the provenance questions and continue other goal work. All 20 questions remain pending; no publication, date, identity status or article text was inferred from that instruction.

## Technical SEO and redirect audit

The existing live audit checked canonical article metadata and listed legacy redirects, but did not request every redirect. It also wrote failures without setting a failing process exit status. The audit now checks all legacy article aliases and all three retired publications paths, with and without archive query filters. Each must return HTTP 301 or 308 directly to the exact expected canonical destination. Temporary redirects, loops, dropped query filters, missing Location headers, request failures and unrelated destinations fail.

The live census in [live-full-seo-and-redirects-315.json](live-full-seo-and-redirects-315.json) covers all 503 canonical article pages and 92 redirect requests: 86 legacy article aliases and six retired-route/query combinations. It found zero page SEO failures, zero sitemap omissions and zero redirect failures. These are observations of the existing public release; no runtime website changes were needed.

Run the audit with a new, unused checkpoint name:

```powershell
node --import ./scripts/register-typescript.mjs scripts/audit-catalog-live.ts --checkpoint live-full-seo-and-redirects-NEW --skip-sources
```

The process now exits unsuccessfully if any article technical check, sitemap inclusion check or redirect check fails. Source HTTP availability is separately reported; HTTP success alone never proves article identity or publication date. Unit tests exercise both successful and failing audit outcomes with deterministic responses, including temporary redirects, loops, wrong origins, lost filters and network errors.

## Source discovery

Twelve fresh web searches used title/byline combinations for ভারত বিরোধিতার রাজনীতি; স্বার্থ বিকিয়ে দেওয়া বাণিজ্য চুক্তি; নতুন গভর্নর অপরিহার্য ছিল; জুলাই সনদ নিয়ে বিএনপির অস্বস্তি; ব্যাংকিং খাতের খেলাপি ঋণ; বিদ্যানন্দের যাকাত ফান্ড; প্রকল্প বাস্তবায়নে ধীরগতি; আনস্মার্ট চিকিৎসা; স্যার সম্বোধন নিয়ে তুলকালাম; and ভিসানীতি কোন নিষেধাজ্ঞা নয়. Two additional variants repeated the governor and Bidyananda subjects. Results were unrelated reporting or other author articles; no result established a new full-text primary publication match for these pending entries. This bounded search does not prove a source is absent from the web.

No additional catalog records were marked verified. Identity remains 228 verified / 275 pending; dates/provenance 213 verified / 290 pending. These counts overlap. Proofreading remains complete for all 503 articles. The full goal remains active and incomplete; the deferred provenance questions are not treated as resolved.
