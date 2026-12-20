# Bengali archive assistant

Owner: website maintainer. Status: steps 1–6 complete; awaiting owner connection for step 7. Provenance verification remains postponed.

1. Confirm deployment capabilities, active free-access model and account prerequisites.
2. Build the Bengali bottom-right chat panel with accessible keyboard/mobile behavior.
3. Retrieve only permitted published articles and create citations from the catalog.
4. Enforce atomic daily AI reservations, per-network limits, bounded prompts/output, timeouts and fail-closed search fallback.
5. Test retrieval, privacy, citations, concurrency, quota exhaustion, provider failures, dialog navigation and reflow.
6. Push GitHub, pass the exact release CI, publish and verify the live search assistant.
7. Connect the owner's Free-plan Cloudflare Workers AI account securely, verify live Bengali generation and keep paid billing disabled.

The native tracker still holds the paused provenance goal; this separate ledger owns the assistant work. No article text/date, private memory content, backup configuration or production schema change is authorized by this goal. The final AI connection requires an owner-provided scoped Cloudflare credential; never request it in chat or commit it. Search fallback must be labelled honestly while AI is inactive.

The chat panel and cited search fallback are published as version 317. The exact GitHub code CI passed 128 unit tests and 96 browser checks before publication. See [release evidence](RELEASE.md), [metadata](release.json), [final local matrix](local-matrix-reading.json) and [live search checks](live-search-final.json). No real provider inference has been tested yet; the complete goal must not be marked finished until the owner's Free-plan connection and live Bengali generation are verified.
