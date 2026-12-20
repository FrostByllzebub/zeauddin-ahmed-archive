# Automated browser journey testing

Owner: website maintainer. Status: completed for the automated scope on 20 December 2026. Provenance verification remains postponed. This goal is tracked separately because the native tracker still contains the owner's paused provenance goal.

1. Baseline the current build, browser interactions and test boundaries.
2. Add pinned browser/accessibility tooling and isolated loopback-only D1/R2 fixtures; never submit test content to production.
3. Cover Bengali search variants, filters, pagination, empty results and shareable URLs.
4. Cover mobile article layouts, reader preferences, bookmarks and keyboard navigation.
5. Exercise real local memory/photo submission, consent, moderation, privacy and withdrawal flows with synthetic data.
6. Add automated accessibility, focus, narrow/reflow and reduced-motion checks, retaining manual-assessment limits.
7. Fix observed defects, gate GitHub validation, publish the tested website, push all source/evidence and verify the live read-only site.

Test-only identity simulation must remain outside the deployed application. Production auth, storage, backups, article wording and provenance decisions stay unchanged.

All seven steps are complete. See [completion evidence](COMPLETION.md), [release metadata](release.json), [local matrix](local-matrix.json) and [live body checks](live-bodies.json). Manual physical-device, screen-reader and provider-authentication assessment remains outside this automated goal.
