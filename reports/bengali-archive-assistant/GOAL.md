# Bengali archive assistant

Owner: website maintainer. Status: complete — all seven steps verified on 20 December 2026. Provenance verification remains postponed.

1. Confirm deployment capabilities, active free-access model and account prerequisites.
2. Build the Bengali bottom-right chat panel with accessible keyboard/mobile behavior.
3. Retrieve only permitted published articles and create citations from the catalog.
4. Enforce atomic daily AI reservations, per-network limits, bounded prompts/output, timeouts and fail-closed search fallback.
5. Test retrieval, privacy, citations, concurrency, quota exhaustion, provider failures, dialog navigation and reflow.
6. Push GitHub, pass the exact release CI, publish and verify the live search assistant.
7. Connect the owner's Free-plan Cloudflare Workers AI account securely, verify live Bengali generation and keep paid billing disabled.

The native tracker still holds the paused provenance goal; this separate ledger owns the assistant work. No article text/date, private memory content, backup configuration or production schema change is authorized by this goal. The final AI connection requires an owner-provided scoped Cloudflare credential; never request it in chat or commit it. Search fallback must be labelled honestly while AI is inactive.

The connected assistant is published as version 319 against secret environment revision 3. The exact GitHub code CI and local build passed 128 unit tests and 96 browser checks. Three genuine live Bengali answers were checked against their public excerpts, six retrieved article links were HTTP-checked, and a citation was opened through the chat panel. All 503 article routes/images and private endpoint denial passed live smoke checks. See [release evidence](RELEASE.md), [activation metadata](activation.json), [local matrix](local-matrix-activation.json) and [live answers](live-ai.json). No paid billing change was made; the owner confirmed Free-plan use. These sampled answers do not guarantee all future model answers are correct.
