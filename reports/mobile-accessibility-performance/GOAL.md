# Mobile usability, accessibility, then performance

Owner: archive maintainer. Status: complete for this new task. Publication identity/date verification remains postponed; its ledger and unresolved questions must not change.

The native goal tracker retains the previous unfinished goal as paused and refuses a second goal in this thread. This file tracks the newly requested work without marking the old audit complete.

1. Record current public-page mobile/accessibility findings and performance baseline.
2. Fix observed contrast, mobile control, keyboard/focus and responsive reading issues across home, archive, article, memories, policies and about pages. Preserve text, privacy controls and stored preferences.
3. Verify narrow mobile reflow (320 and 390 CSS px), tablet/desktop layouts, keyboard skip/navigation, form validation without submitting private data, both reading themes and enlarged article text.
4. Improve measured payload/rendering work after accessibility fixes; preserve full-catalog search, filters and access to all articles. Record comparable before/after evidence.
5. Run meaningful regression tests, types, build, live checks and GitHub CI; publish runtime changes and retain exact evidence/limitations.

Completion requires actual observed checks, not a blanket claim of WCAG compliance or field Core Web Vitals. References: [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). Target 44px primary touch controls; WCAG 2.2 AA minimum target size is 24px with documented exceptions.

Completion evidence: [release.json](release.json), [browser checks](browser-verification.json), [live payload](payload-published.json), [live article bodies](live-bodies.json) and [SEO/redirect census](live-seo-and-redirects.json). The original provenance goal remains paused and incomplete.
