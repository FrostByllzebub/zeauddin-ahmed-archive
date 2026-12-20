# Mobile usability, accessibility and performance audit

Scope: home, archive, representative article, memories, policies and about. The existing provenance verification goal is paused; article text, dates, publication identities, unresolved questions and source-preservation records are outside this change.

## Findings and fixes

| Finding | Resolution |
|---|---|
| Night navigation used fixed dark text (about 2.4:1 against the night background) | Use theme-aware ink; also correct neighbour links and policy action links |
| Muted paper text measured about 4.41:1 | Darker muted token, with the independent night token retained |
| White text on light night-mode accent buttons | Use dark ink on the light accent in night mode |
| Archive mobile selects used 14px text | Use 16px, give filters room to wrap, keep labels and 44px primary controls |
| Header/footer nested inside the main landmark | Separate banner/main/contentinfo, keep the skip link targeting the focusable main after navigation |
| Long breadcrumb and small metadata surfaces | Wrap the breadcrumb, preserve readable controls and allow narrow card content to shrink |
| Back-to-top forced smooth scrolling | Respect reduced-motion preference and move focus back to main |
| All 503 archive rows rendered initially | Render 16 initially; reveal 16 at a time without losing full-catalog search/filtering; focus first newly revealed article |
| Repeated linear lookup of metadata while filtering | Reuse a slug-to-metadata Map |
| Scroll progress recalculated/rendered for fractional updates | Coalesce scroll/resize with requestAnimationFrame and use integer percentage updates; cancel pending frames on unmount |

## Observed verification

- Production build: all 110 existing regression tests, TypeScript, generated search/metadata, security and artifact budgets. Rendered HTML validator now requires a single focusable main after the public header and before the footer on all 508 canonical routes.
- Browser checks used the built Worker preview. Six public page types were checked at actual 320px and 1280px widths in the in-app browser, and actual 390px and 768px widths in Edge. Requested viewport changes that did not actually apply in the in-app browser were not counted as additional viewport coverage; Edge supplied those checks.
- No horizontal reflow failures observed. Paper-mode text contrast sampling passed after fixes; night checks found and corrected navigation, neighbour and policy action-link exceptions. Sampling uses computed text and nearest opaque ancestor background; it is not an exhaustive contrast engine for gradients/images/transparency.
- Skip link activated and focused `main-content`. Article controls opened and selected 22px reading text and night mode. All 503 unique archive links were revealed in 31 load-more steps, including final-page button removal and focus retention.
- Year 2024 plus query `বাংলাদেশ ব্যাংক` returned 15 rows and 15 excerpts. Escape cleared the query and retained focus on the search box.
- Empty memories and editorial request forms exposed invalid fields/error descriptions and focused an invalid field. No private submissions were sent. Existing form labels, validation, photo permissions and privacy rules were retained.

## Performance measurement

Baseline: [payload-before.json](payload-before.json). Preview measurements are retained separately; published measurements and release evidence will be recorded after deployment. The original archive response had 184,692 HTML bytes and 503 initial rows. The preview has 25,576 HTML bytes and 16 initial rows: about 86% fewer HTML bytes and 97% fewer initial rows. Gzip figures are deterministic recompression estimates, not observed network-transfer sizes. Timings are single unthrottled observations, not comparative speed claims.

## Limits

This is a completed engineering audit and fixes for the documented public surfaces, not a claim of universal WCAG conformance. Automated DOM sampling and keyboard tests do not replace assistive-technology user testing. No claim is made for field Core Web Vitals, every physical phone/browser, private editorial workflows or third-party publisher pages. Load-more and search require JavaScript; all article URLs remain in the sitemap. Publication/date verification remains postponed.

## Published result

Published version 311. Archive HTML: 184,692 → 26,690 bytes (85.55% reduction). Estimated gzip HTML: 32,531 → 7,199 bytes (77.87% reduction). All503live article bodies match; all503SEO checks and92redirect requests pass; live light390px/night320px checks passed across all six page types. See [release evidence](release.json).
