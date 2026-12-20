# Archive assistant release: activated and verified

Owner: website maintainer. Reviewed: 20 December 2026. Provenance verification remains postponed.

The public bottom-right Bengali chat panel, AI answers and cited article search are live in version 319. [Exact code validation](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/50672435438) passed 128 unit tests and 96 browser checks on Linux. The same final scope passed locally on Windows, including 52 axe scans. These automated checks do not certify physical-device/screen-reader experience or semantic accuracy of generated answers.

The owner submitted the scoped Workers AI credential through the repaired one-use private form. Four server secrets were added at environment revision 3, preserving the three existing memory/backup secrets. Three genuine live Bengali answers (banking, the mint and inflation) were reviewed against their selected excerpts. Six retrieved article targets returned matching pages, and a citation was opened from the live chat panel. The goal is complete; provenance remains postponed. See [activation metadata](activation.json), [API answers](live-ai.json) and [final local matrix](local-matrix-activation.json).

## Implemented safeguards and behavior

- Public permitted published articles only; unpublished manuscripts, metadata-only works, private memories/photos, contact records and backups are excluded.
- Natural Bengali topic retrieval, spelling equivalents, simple English topic aliases, year filtering and three catalog-generated article citations. The archive search link uses the actual year filter.
- Atomic 50-attempt daily global reservation, five/hour and 20/day per-network reservations, bounded prompts/output/body sizes, timeout, one fixed provider/model and no paid gateway or retries. Failed/disallowed attempts can consume a reserved slot; conservative counting protects cost/storage limits.
- Questions and conversation history stay out of database rows/application logs. Pseudonymous daily network counters use the existing rate-limit table, with no migration. Only assistant configuration was added; unrelated memory/backup secrets remain unchanged. The owner confirmed Free-plan use; no paid billing setting was changed.
- Model text is plain text, not executable HTML/Markdown. Citation IDs/URLs are checked against selected catalog sources; invalid outputs fall back to search. This structural check cannot prove every claim is supported, so the interface asks readers to inspect original article context.
- Keyboard focus/close/Escape/clear behavior, 320px reflow, print hiding, night theme, failure messages and contact rejection are tested. The launcher waits for hydration; the panel mounts only when opened. Floating controls leave footer links usable. New responses begin at the answer rather than the end of long citations, without scrolling the page behind the modal.

## Verification and scope

Concurrent synthetic requests admitted at most 50 provider attempts; disabled/missing configuration or failed quota storage could not call the provider. Tests also exercised hourly/day limits, UTC reset, malformed citations, contacts, oversized requests, provider failure and safe mocked AI display. CI never received a production AI credential; local D1/R2 fixtures were isolated and discarded.

Live read-only search returned three working citations and a correct 2023 archive filter. Manual browser review confirmed the bottom-right panel, readable night-mode layout, first-click readiness and answer-first positioning. The live smoke check confirmed the unchanged catalog revision, all 503 article routes/images, security headers, search/feed and private-endpoint denial. An initial probe immediately after version 316 publication briefly received 404 during rollout; subsequent identical probes succeeded without code or security workarounds. Version 317's final search check passed.

No article wording, dates, provenance decisions, rights flags, original publisher captures, production schema, bindings, backups, MFA or genuine memory content changed. The pre-existing damaged-photo backup incident remains outside this goal.

## Activation fixes and live review

The local form's `no-referrer` policy caused `Origin:null` and correctly triggered its strict Origin denial before storing the first submission. Changing only that local form policy to `same-origin` fixed normal browser submission; synthetic values were tested and discarded before the owner resubmitted. Real values were held in memory, transferred to server secrets, cleared from local buffers and excluded from Git. The completed form was closed.

Version 318 confirmed configuration but returned honest search fallback. A direct provider probe confirmed the credential worked and exposed empty content when the model used the 384-token budget for reasoning. Reasoning is now disabled. The deployed Worker's 2026-12-10 compatibility date also did not support `redirect:error`; the request now uses `manual` and rejects all non-2xx responses without a second dispatch. Regression checks cover both settings and refusal of redirects. These fixes follow [Cloudflare's reasoning example](https://developers.cloudflare.com/workers-ai/get-started/workers-wrangler/) and [redirect compatibility guidance](https://developers.cloudflare.com/workers/configuration/compatibility-flags/).

Version 319 produced actual AI-mode Bengali responses with valid numbered references. Banking's answer matched source 1's statement about reducing default loans and corporate governance. The mint answer matched sources 1 and 3 about the printing institution and monitoring pressure. The inflation answer matched sources 1 and 3 about historical priorities and money supply; clicking source 1 opened the expected article. These are sampled excerpt summaries, not a claim of exhaustive factual verification. Lexical retrieval can include incidental matches among the three suggestions.

Live no-evidence search fallback, contact rejection (400), cross-origin rejection (403), all 503 article routes/images, document headers, feed/search and unauthenticated private-endpoint denial passed. Production tests did not exhaust real quotas, reset counters, alter private memories/photos or enable paid credits. Quota exhaustion/concurrency and provider failures were tested with isolated synthetic fixtures. Follow the [runbook](../../docs/ARCHIVE_ASSISTANT.md) to rotate/disable the connection in future.
