# Search relevance and evidence quality — completed

Owner: website maintainer. Verified: 22 December 2026. Provenance verification remains postponed.

The improved archive and Bengali assistant are live at https://zeauddinahmed.com as version 321, using the existing secret environment revision 3. [Exact code CI](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/51159717350) passed 133 unit tests and 104 browser checks. No article text/date, rights flag, publisher record, private memory/photo, schema, dependency version, secret, paid billing setting or usage cap changed.

## Measured outcomes

The frozen version-2 evaluation set contains 64 cases: 48 paired title/natural-language cases over 24 topics, seven additional challenges and nine unsupported requests. Targets were selected before implementation. This is a curated regression set, not independent human evaluation; paired cases are correlated and a target hit does not certify every result's relevance.

| Measure | Baseline | Final |
| --- | --- | --- |
| Positive questions with a judged target in top three | 55/55 | 55/55 |
| Positive questions with a judged target first | 54/55 | 55/55 |
| Judged incidental-match failures | 4 | 0 |
| Unsupported questions returning no evidence | 1/9 | 9/9 |
| Literal archive queries with a target in top three | 48/48 | 48/48 |
| Local warm retrieval p95 | 163.3 ms | 38.9 ms |
| Local first-request retrieval/index initialization | 371.4 ms | 1,220.9 ms |

The warm/cold figures are local Node samples from [baseline](baseline.json) and [final measurements](after.json), not production SLAs or controlled multi-run performance estimates. Derived public ranking signals add cold initialization work; prefix-range lookup reduces repeat query work. This tradeoff is retained and documented rather than hidden.

## Final behavior

Literal archive search preserves prefix intersection and filter membership. Shared compact body signals improve ranking, exact headlines retain priority, and sorted public vocabularies avoid repeated full dictionary scans. The browser respects the API's ordered result contract; fallback shards use the same scores and canonical tie order. Browser tests exercise both a synthetic authoritative server order and actual downloaded-shard parity.

Assistant retrieval requires all remaining subject terms, respects explicit years and rights eligibility, and rejects weak incidental mentions. It can return fewer than three sources. Complete sentence windows favor local subject coverage and usable evidence; private/instruction requests, explicit live-price predictions, unknown years and absent combined subjects abstain before inference/quota storage.

The model selects at most two source/passage IDs. The server renders only exact approved archive sentences with catalog titles, dates and citations. Invented assertions, altered quotes/numbers/negations, unknown references, duplicate selections and unsupported selections are refused. Empty selections use an honest search fallback. The UI labels actual model selections “AI নির্বাচিত উদ্ধৃতি”. Exact quoting does not establish historical truth or guarantee that context/selection is perfect; the full article remains accessible.

## Release review and evidence

The first candidate, version 320, passed real Bengali banking, mint and inflation tests with six retrieved article targets returning matching pages. The known ragging/banking and football/mint distractions were absent. Live review caught an inflation quotation dependent on missing preceding context. The final version excludes clearly referential/question-like standalone choices, ranks another usable window, and avoids doubled title quote marks. The unchanged frozen set remained fully passing after this correction.

Version 321 was tested through the real production chat panel. Its inflation answer selected self-contained passages about historical support measures and the author's budget/revenue explanation; both quotes matched unchanged archived paragraphs and both cited pages returned 200. The rejected context-dependent sentence was absent from the answer. Quoted-title formatting was additionally checked locally against the real catalog without another provider call. See [final live review](live-final.json) and [initial candidate responses](live-ai.json). These checks did not revisit external newspaper provenance.

Windows validation includes a full 100-check matrix before the archive-order correction, 24 focused search checks after that correction, and 16 focused assistant checks after the context repair. The final exact-code Linux CI ran the complete 104-check matrix, including 52 axe scans. No local or CI test submitted production memories, and CI had no production AI credential. All 508 canonical rendered routes passed the build gate; the live catalog smoke check verified all 503 article routes/images, catalog/search manifest, headers, feed and anonymous private-endpoint denial. The initial version-320 smoke evidence is valid for the unchanged catalog/static assets; final version-321 AI/UI checks are recorded separately.

Four real inference requests were used across both review phases; quotas were not reset or intentionally exhausted. Daily/network limits, fixed model, 384-token output cap, timeout, no retries/redirects and private-data isolation remain intact. Production unsupported requests also returned honest no-evidence fallback. Quota exhaustion, provider errors and adversarial output checks used isolated synthetic fixtures.

Remaining limits: lexical retrieval is not universal semantic understanding; sentence/context heuristics can omit useful material; quote selection can still be imperfect; independent Bengali relevance review, physical-device/screen-reader certification and external provenance verification are not claimed. The pre-existing private-photo backup incident remains outside this goal and was not suppressed or changed.

Deployment IDs, hashes and exact commits are in [release metadata](release.json). Operation and benchmark maintenance are documented in [the runbook](../../docs/SEARCH_QUALITY.md). The six-step [goal ledger](GOAL.md) is complete.
