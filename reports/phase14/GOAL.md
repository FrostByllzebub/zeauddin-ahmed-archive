# Phase 14 · Reading and interface refinement
Archive maintainer · baseline 774d0c3, production 353. Phase 10 independent. Provenance verification postponed, three unavailable Facebook attachments flagged. No changes to manuscripts or gallery.

- [x] Reading toolbar and access to all existing tools
- [x] Shared design rules and day, sepia and night palettes
- [x] Archive search, filters, layout preferences and return
- [x] Bengali interface terminology
- [x] Homepage hierarchy
- [x] Assistant placement and session controls
- [x] Consistent article endings
- [x] Feedback and motion preferences
- [x] Automated design checks
- [x] Staging, rollback, GitHub and production verification

## Release 354 · 2026-12-26

- Candidate 2029770. Repository checks, lint, 474 unit tests and production build passed. [Cross-browser checks](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51944796380) passed 862 tests. The download test targets Chromium desktop and mobile, skipping Firefox and WebKit.
- All 507 cover mappings resolved locally. Reviewed 15 routes at desktop, phone and narrow doubled text widths. Corrected night-mode contrast, heading sizing and toolbar movement. Repeated the WebKit reading checks after the fix.
- Private staging passed 13 checks before and after a hosted rollback to version 36. Release gate verified matching source and deployment payload. See [promotion evidence](promotion.json).
- Production checks passed at 1280 and 390 pixels. [Monitor](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51946920190) passed 25 checks. Provenance and the three attachment flags remain unchanged.
