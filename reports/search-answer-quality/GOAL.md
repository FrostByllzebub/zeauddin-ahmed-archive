# Search relevance and grounded answers

Owner: website maintainer. Status: complete — verified and published as version 321 on 22 December 202- [x] Provenance verification remains postponed.

- [x] Freeze a manually judged Bengali evaluation set and record the current baseline.
- [x] Improve shared archive ranking without changing literal search membership, filters or article text.
- [x] Require assistant topic coverage and select relevant, bounded sentence passages.
- [x] Replace unchecked generated assertions with model-selected, server-verified verbatim evidence and clear insufficient-evidence fallback.
- [x] Run the frozen benchmark, adversarial/rights/privacy/quota regressions, full build and browser journeys; review real Bengali answers.
6. Publish, verify production, push GitHub and retain before/after evidence and operating documentation.

Completion means every listed deliverable and release check is finished, not 100% semantic understanding or exhaustive factual verification. The fixed model, secret configuration, free-tier caps and private-data isolation must remain intact. No article wording, publication date, rights/provenance decision, private memory/photo, billing plan or production schema change is in scope.

Acceptance: all frozen positive cases retrieve their judged target within the top three; all unsupported cases abstain before inference; the known incidental banking/ragging match is absent; every displayed AI selection must be an exact approved passage from its cited public article. Archive API and shard fallback must agree, all catalog headline regressions must pass, and supported live answers must be reviewed against their displayed evidence. Report the benchmark's limits, latency and any residual misses honestly.

## Completion

All six steps are complete. The frozen 64-case set retains all 55 positive targets in the top three, removes all four judged distractor failures, and abstains on all nine unsupported cases (baseline: one of nine). Ordered API/shard checks and the actual browser ranking contract pass. Exact release CI passed 133 unit tests and 104 browser checks; Windows local evidence includes the earlier full 100-check matrix, 24 final search checks and 16 final assistant checks.

Version 320 exposed a context-dependent quotation during real review. Version 321 removes unusable standalone evidence choices, selects the next usable window and avoids duplicated title quote marks. The final live browser answer and two citation targets were checked against unchanged archived prose. Four real provider calls were used across both phases; quotas were not reset or exhausted for testing.

See [release report](RELEASE.md), [deployment metadata](release.json), [final live evidence](live-final.json) and [runbook](../../docs/SEARCH_QUALITY.md). Article text/dates, rights/provenance decisions, secrets, private photos/memories, billing and schema remain unchanged. Completion describes this scoped release; the benchmark is not a guarantee of universal semantic accuracy or external publisher verification.
