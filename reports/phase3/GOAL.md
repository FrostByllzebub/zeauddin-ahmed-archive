# Phase 3 • 2026-12-23
Owner: archive maintainer. Baseline v338 / b8a4c34. 507 entries, three unavailable Facebook attachments flagged, provenance postponed. No changes to manuscripts, private submissions or evidence. Worker 9.31/9.5 MiB, payload 181.9/220 MiB.
Capacity scope revised by owner to 1,000 and 1,250 simulated entries. Track intake, discovery, research, analytics, illustrations, offline reading and release evidence here.

## Delivery and checks
- Removed duplicate article HTML modules after validating rendered snapshots. Article requests use the nonce-protected renderer. Large image delivery copies are recompressed and build maps retained locally. Final package 113.3 MiB. Estimated compressed Worker 4.05 MiB of 9.5 MiB (42.6%).
- Both synthetic indexes were built in memory. See capacity.json for the forecast assumptions and the 1,250-entry warning. Review delivery size at each intake. These estimates are not production load tests.
- All 12 subject guides, 8 series, 506 bibliography entries and 30 original illustrations link to catalog works. Reviewed the contact sheet and a 390px economics preview. The initial contrast regression was corrected, and unknown publication days no longer satisfy precise date ranges.
- The private import tool accepted fixture TXT, DOCX and PDF manuscripts. A simulated newspaper response produced HTML, text, screenshot, PDF and a review packet. The mock contained no lead image and correctly raised a warning. No historic publisher was contacted. The desk reserves publication for human approval.
- 64 fixed retrieval cases passed, including nine abstention cases. This benchmark covers retrieval and excludes unrestricted model generation. Phase 3 also checks phrase exclusions, transliteration and mixed-language paragraph citations.
- 170 local unit checks, 535 canonical page checks, 92 local Chromium browser journeys, repository hygiene and 693 preserved assets passed. Private staging v18 passed the 13 isolation checks and dedicated feature checks. Rolled back to staging v17 and verified its identity and a protected document, then restored v18. No production rollback or live private submissions. The prior compatible storage rehearsal remains recorded separately.
- The editorial report identified overlapping passages in four candidate pairs. No automatic merging or provenance follow-up. The three unavailable Facebook attachments stay flagged.

## Production release
- [GitHub validation](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51364728557) passed on e9df87e8b8c0a8ba90aea9cc77de77bfb068073d including lint, dependency checks, build, and all 184 browser cases. Exact-payload gate allowed promotion.
- v339 deployed successfully. Version appgprj_6ab148e0303c8191966aafadb6448463~appgver_20aa0b6c760c8191a8c86479f46c578a, deployment appgdep_6b2be65db3fc8191a1245aa077267d66. v338 is the rollback target.
- After rollout propagation the full live retest passed for 507 article routes and images, security headers, feed, search and restricted endpoints. All 13 production monitor checks passed. The independent public checks covered 506 published bibliography records, 20 guides, 30 illustration credits and files, 12 topic covers, ten collections, library, offline shell, search equivalents, series and paragraph evidence.
- Phase 3 complete. Reassess capacity before the projected 90% payload threshold. No change to the postponed verification queue or the three unavailable attachment flags.
