# Archive assistant release: owner connection pending

Owner: website maintainer. Reviewed: 20 December 2026. Provenance verification remains postponed.

The public bottom-right Bengali chat panel and cited article search are live in version 317. [Exact code validation](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/50667146218) passed 128 unit tests and 96 browser checks on Linux before publication. The same final scope passed locally on Windows, including 52 axe scans. These automated checks do not certify physical-device/screen-reader experience or semantic accuracy of generated answers.

The remaining owner step is a scoped Workers AI credential for the owner's confirmed Free-plan Cloudflare account. Live AI mode remains disabled and honestly labelled search fallback until that connection is configured. No real provider call, token validation or live Bengali model-quality test has been claimed or performed. The goal remains open for that step.

## Implemented safeguards and behavior

- Public permitted published articles only; unpublished manuscripts, metadata-only works, private memories/photos, contact records and backups are excluded.
- Natural Bengali topic retrieval, spelling equivalents, simple English topic aliases, year filtering and three catalog-generated article citations. The archive search link uses the actual year filter.
- Atomic 50-attempt daily global reservation, five/hour and 20/day per-network reservations, bounded prompts/output/body sizes, timeout, one fixed provider/model and no paid gateway or retries. Failed/disallowed attempts can consume a reserved slot; conservative counting protects cost/storage limits.
- Questions and conversation history stay out of database rows/application logs. Pseudonymous daily network counters use the existing rate-limit table, with no migration. No production configuration or unrelated memory/backup secret changed; environment revision remains 2.
- Model text is plain text, not executable HTML/Markdown. Citation IDs/URLs are checked against selected catalog sources; invalid outputs fall back to search. This structural check cannot prove every claim is supported, so the interface asks readers to inspect original article context.
- Keyboard focus/close/Escape/clear behavior, 320px reflow, print hiding, night theme, failure messages and contact rejection are tested. The launcher waits for hydration; the panel mounts only when opened. Floating controls leave footer links usable. New responses begin at the answer rather than the end of long citations, without scrolling the page behind the modal.

## Verification and scope

Concurrent synthetic requests admitted at most 50 provider attempts; disabled/missing configuration or failed quota storage could not call the provider. Tests also exercised hourly/day limits, UTC reset, malformed citations, contacts, oversized requests, provider failure and safe mocked AI display. CI never received a production AI credential; local D1/R2 fixtures were isolated and discarded.

Live read-only search returned three working citations and a correct 2023 archive filter. Manual browser review confirmed the bottom-right panel, readable night-mode layout, first-click readiness and answer-first positioning. The live smoke check confirmed the unchanged catalog revision, all 503 article routes/images, security headers, search/feed and private-endpoint denial. An initial probe immediately after version 316 publication briefly received 404 during rollout; subsequent identical probes succeeded without code or security workarounds. Version 317's final search check passed.

No article wording, dates, provenance decisions, rights flags, original publisher captures, production schema, bindings, backups, MFA or genuine memory content changed. The pre-existing damaged-photo backup incident remains outside this goal.

## Finish activation

The owner must create/enter the account-scoped AI token through the private setup route, not chat. Preserve all existing secrets; use the names and activation procedure in [the assistant runbook](../../docs/ARCHIVE_ASSISTANT.md). Publish the reviewed source with the new environment revision and verify a real Bengali answer with appropriate citations. Keep the account on Free, do not enable paid credits, and leave the goal pending if provider access/quality is not verified.
