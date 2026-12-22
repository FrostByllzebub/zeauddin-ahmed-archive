# Search relevance and evidence selection

Owner: website maintainer. Reviewed: 22 December 2026. Provenance verification remains postponed.

## Scope and benchmark

[The goal ledger](../reports/search-answer-quality/GOAL.md) owns this work. The frozen version-2 set has 64 cases: 48 paired title/natural-language cases over 24 topics, seven challenging/English/spelling questions and nine unsupported requests. Expected articles and explicit distractors were selected before the implementation. These are curated title/topic judgments, not an independent user study or an exhaustive relevance assessment. Paired cases are correlated. A top-three hit does not mean all returned documents are relevant, so separate exclusion checks cover known incidental matches.

Run `npm run evaluate:search` for the benchmark and its checks. `tests/search-answer-quality.test.ts` also enforces the frozen cases, exact passage identity, selector validation, pre-inference abstention and ordered API/shard parity in the normal build/CI suite. Preserve the original baseline. New cases should be versioned and judged before changing ranking; report corrections to judgments rather than silently changing expectations to obtain a pass.

## Retrieval

Literal archive search retains prefix-token intersection and publication/year/topic filters. Repeated significant body terms provide 24 compact ranking signals per article, shared by the server and generated year shards. Exact/full headlines still take priority. Sorted immutable vocabularies use prefix-range lookup instead of scanning every posting key on every request. Caches contain only public catalog data, never reader questions or private records.

The assistant removes limited question filler, recognizes explicit year filters and documented English topic aliases, and requires all remaining subject terms to match. It ranks title/topic prominence and body frequency instead of returning the union of unrelated single-word hits. Weak body-only incidental mentions are excluded; fewer than three results is legitimate. Unknown years and absent combined subjects return no evidence. Private-data/instruction requests and explicit live-price/prediction requests abstain before quota storage or inference. These scope heuristics are not a universal intent classifier; private data is excluded structurally regardless of wording.

Public document frequency caches are bounded to 32 documents. No vector service, embeddings, new dependency, schema migration, provider/model change or secret rotation is involved. Generated search shards and manifest revisions must be committed together.

## Answers and passages

Sentence windows favor nearby subject coverage and preserve original punctuation/negation. The assistant only offers complete sentences within bounded public excerpts. Very long sentences without a usable bounded passage can therefore be omitted. Selected passages are checked against the unchanged archive text in the frozen regression set; this is not external publisher verification. Sentence segmentation and context detection are heuristic.

Clearly referential openings and question-like sentences are not offered as standalone answer evidence. Window ranking considers usable evidence before discarding an article, so an unusable first match does not hide a relevant later passage.

The model returns at most two integer `{source, passage}` selections, or an empty list. It cannot submit reader-visible prose. The server verifies known IDs, bounds, no duplicates, Bengali content, subject overlap and safe plain text, then constructs the answer using exact source sentences, title, date and catalog-owned citations. Added assertions, changed numbers/negations, fabricated quotes, unknown references and invalid selections are refused. Empty/invalid selections produce an honestly labelled insufficient-evidence search fallback, without retrying or increasing the free-tier cap.

The UI calls these results “AI নির্বাচিত উদ্ধৃতি”. Verbatim evidence prevents newly generated unsupported assertions; it does not establish the truth of an author's historical claim, guarantee that a passage answers every nuance, or eliminate selective/misleading context. Readers can open the full article. All existing private-data isolation, 50/day global, five/hour and 20/day network limits, 384-token completion budget, 20-second timeout and no-redirect/no-retry policy remain in force.

## Verification and operation

Keep provider tests small and record actual AI mode separately from search fallback. Review selected quotes for relevance and open citations. Do not place production AI credentials in CI or reset production counters for testing. Tests for quota exhaustion and malformed provider output use synthetic local fixtures.

Benchmark latency is local Node timing, not a production SLA. Report cold initialization separately from warmed queries: extra public ranking signals add initialization work, while prefix-range lookup speeds repeated queries. Physical-device/screen-reader testing and independent Bengali relevance review remain separate from automated checks. See the goal's release report for measured results and deployment evidence.

The completed release and measured tradeoffs are recorded in [the release report](../reports/search-answer-quality/RELEASE.md).
