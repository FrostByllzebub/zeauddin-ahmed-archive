# Phase 20 — Reader intelligence and editorial maturity

Archive maintainers own this release. Baseline cbb1117. The Phase 10 review remains separate. Preserve the three unavailable Facebook attachment flags, the provenance hold, the hidden gallery and the existing approval requirement for publication.

## Search and assistant

Run `npm run evaluate:reader` on the locked runtime. The test submits 218 distinct inputs to the actual archive handler. A hit requires the expected normalized text in a top-three title or at least three times in a top-three article. The minimum is 95%. These are curated spelling and topic regression examples drawn from the supported vocabulary. They do not measure reader satisfaction. The four variants of ব্যাংক দুর্নীতি illustrate the conservative phrase test. The first result contains both words separately.

The second pass sends 100 questions across 50 subjects to the assistant retrieval layer and checks excerpt text against the corresponding eligible article. It uses no inference quota. It does not grade model-generated answers. Continue testing refusals, fabricated citations and rate limits in the website suite. Single-term retrieval now admits repeated, concentrated evidence from long columns. A follow-up like “২০২২ সালে?” uses the last cited topic. Spelling families only expand the query. Quoted queries and exclusions keep their literal behavior.

## Presentation and intake

Run `npm run audit:presentation` and use `-- --details` locally for editorial prompts. All 507 entries were checked by script, including title formatting, opening and closing lines, descriptions, publication labels, topic presence, covers and search membership. The first line “প্রথম পর্ব” in the 16 February 2025 reform column is an intentional part label. Keep it. The 133 distinct cover paths include reused artwork. Individual social previews are checked separately in the build. Continue the existing cover, series and reading-pick checks. Repeated words in Bengali often carry meaning. The 2,528 prompts include reminders to preserve figures, repetition and possible alternative spellings. They are not confirmed errors. The editor owns discretionary changes. Preserve historical prose including খেলাপী and search its modern equivalent. No changes to manuscripts or publication history.

Open the intake review packet to see manuscript, overlap, confirmed publication and capture status. A recorded digest indicates manifest presence only. Validate the underlying files in the existing intake workflow. Check the cover, preview and editorial approval before release. After publishing, run `npm run audit:presentation -- --slug=ARTICLE-SLUG` for catalog search membership, the live canonical link, sitemap and related-reading heading.

## Reading and reporting

The library filters the current view locally, including unfinished and finished history, saved items and reading folders. Readers can prioritize a saved article and reset topic choices separately. The existing restore path retains paragraph position. Saved suggestions are excluded from the favorite topic list on the homepage. No additional tracking or remote storage. Shared controls use the existing theme and focus settings.

The private dashboard and previous UTC month's download rank follow-up work by released event counts. Never reconstruct groups below ten. A multi-topic article may contribute to multiple categories. Inspect the actual issue before acting. Google and Bing traffic require verified properties. Review queries, clicks, impressions, exclusions and selected canonical URLs in the owner's account when available. Compare equivalent periods and record aggregate changes only. No paid services or tracking scripts.

## Maintenance

Rank each candidate once and keep the previous tie breaker. CI runs two browser workers against isolated loopback fixtures, retaining all test projects and assertions. Local runs default to one. Preserve numbered paths relied on by existing workflows. Prefer descriptive filenames for new modules. No dependency upgrades or schema migration.

The Phase 19 archive digest was rechecked and a new extraction verified all 2,918 files and 507 records with manifest SHA-256 61713d39a9002ce960cf19035dd46d9bcead32465a80926a2ccb94ac2c5734a6. Follow the [private recovery instructions](PHASE19.md) and keep restricted materials out of deployment and Git. This exercise covers the catalog and preservation files. Reader submissions use the separate private backup workflow.

## Production release 364

Candidate b74e8d7 includes the 27 December 2026 Sangbad column and 508 catalog records. Local tests passed 501 checks. GitHub CI passed 1,090 browser checks with two skipped. Private staging passed 13 checks twice, with rollback to version 48 and restoration between runs. Production matched the candidate and passed all 25 monitor checks. See [release evidence](../reports/phase20/promotion.json).

The exact title returned the new column alone. ব্যাংক and bank each returned 164 results with the same first match. Live checks covered the canonical link, sitemap, related reading, mobile and desktop layouts and both themes. The presentation audit flagged the opening section label প্রথম পর্ব in the 16 February 2025 voting rights article. Archive editors retain the original label pending review. Provenance verification remains postponed and all three unavailable Facebook attachments remain flagged.
