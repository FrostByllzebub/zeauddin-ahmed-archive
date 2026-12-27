# Bengali archive assistant

Owner: website maintainer. Reviewed: 22 December 2026. Provenance verification remains postponed.

## Reader experience

The bottom-right “লেখা সহায়ক” button opens a Bengali modal chat panel on public HTML pages; it is absent in the private editor and print. The launcher stays separate from the article's back-to-top button. Native dialog focus containment, Escape, labelled controls, returned launcher focus, touch targets, narrow layouts and theme colors are covered by browser tests.

The conversation stays in React memory, limited to the latest six turns. Refresh/navigation clears it; “আলাপ মুছুন” clears the current conversation. Each question is retrieved independently, so include its subject rather than an ambiguous “more.” No conversation, raw question, provider response or raw network address is stored in database rows or application logs. There is no persistent answer cache. Hosting/Cloudflare processing is subject to provider policies; do not enter private information.

The assistant searches only the current permitted full-text, published catalog. It excludes unpublished drafts and metadata-only works, and cannot access private memories/photos, contacts, backups, provider keys or arbitrary websites. Bengali normalization, simple English topic equivalents, a year filter, subject coverage and ranked complete-sentence excerpts support natural topic questions. Retrieval is lexical, not a promise of complete semantic understanding. Article wording/dates/provenance are not altered.

Sources are built server-side from public catalog titles, dates, publications, slugs and bounded complete-sentence passages. The model selects at most two supplied passage IDs; it cannot add reader-visible assertions. The server checks the IDs, duplicates, subject overlap and exact source text, then formats original quotes with dates and catalog citations. Empty/invalid selections use an insufficient-evidence search fallback. The UI labels this “AI নির্বাচিত উদ্ধৃতি”. Exact quotation prevents fabricated wording but does not prove the historical claim is true or that its selection/context is appropriate. See [search quality and evaluation](SEARCH_QUALITY.md).

## Free-tier guardrails

Before reserving inference quota, the server checks whether any excerpt passes the same quotation validator used for model output. If none qualifies, it returns the matching article links with `insufficient_evidence`. Request admission limits still apply. This does not change the independent benchmark’s attempt limits.

- Fixed model: `@cf/google/gemma-4-26b-a4b-it`; no automatic model/provider upgrades, paid gateways, subscriptions or retry chain. Cloudflare's current model page and pricing were checked; older Qwen3 models have been retired.
- Maximum 50 globally reserved AI attempts per UTC day, atomically enforced in D1 before any provider dispatch. An attempt is not refunded after failure, timeout, or subsequent visitor-limit rejection. This conservative rule bounds both billing exposure and the number of visitor-counter rows.
- Maximum five successful quota reservations per network per UTC hour and 20 per UTC day. Shared networks/proxies may share limits. Network identifiers use a keyed, daily salted digest; raw addresses and questions are never stored. This limits cost rather than guaranteeing fairness against distributed attackers.
- Question: 2–240 characters; bounded 1,536-byte request body. Inference payload: at most 12,000 UTF-8 bytes; generation: at most 384 completion tokens, including provider reasoning where applicable. Timeout: 20 seconds. Reasoning is explicitly disabled with `chat_template_kwargs.enable_thinking=false` so the short completion budget produces a reader answer. One provider call per reserved attempt, no retries. Fetch uses `redirect:manual` and rejects every non-2xx response without following it; this works with the deployed Worker compatibility date without expanding permissions.
- Existing `memory_rate_limits` holds only prefixed counters and expiry. No migration or new table is needed. Assistant expiry cleanup touches only its own prefix; existing memory/backup behavior remains unchanged. At most 101 new counter rows per full day are admitted; expired counters are removed on subsequent configured assistant requests.
- Missing credentials/free-plan confirmation, invalid input, missing evidence, unavailable D1, exhausted quota, invalid output or provider failure cannot bypass the cap. Search fallback stays available; its mode label never claims AI generated the result.

Cloudflare currently provides 10,000 neurons/day on Free, shared with other AI use on that account. Input/output pricing and tokenization mean request counts are not exact neuron accounting. The cap and payload limits are conservative; the account must remain on Free to prevent automatic paid overage. Never enable paid Workers/Gateway credits to make a failing call work. If other applications exhaust the account's free allowance, fail to search fallback. The existing site hosting/D1 service is separate; this feature does not change that hosting plan or claim to eliminate existing hosting costs.

## Owner connection and activation

The Sites publication tools expose D1/R2 but no AI binding, so inference uses Cloudflare's fixed HTTPS account API. The owner confirmed a Free-plan account and privately supplied its scoped credential. Activation was verified in live version 319, environment revision 3; see [release evidence](../reports/bengali-archive-assistant/RELEASE.md). The following procedure also applies to future credential rotations. Do not reuse broad deployment tokens or ask for credentials in a chat message.

1. In the owner's Cloudflare account, confirm Free billing and Workers AI access. The owner creates an account-scoped token with only Workers AI Read/Edit. Complete any provider credential/terms step personally; do not broaden to DNS, billing, Workers deployment or all accounts.
2. Securely configure these **server runtime** values through Sites environment management: `CLOUDFLARE_AI_ACCOUNT_ID`, secret `CLOUDFLARE_AI_TOKEN`, `ASSISTANT_AI_FREE_CONFIRMED=1`, and `ASSISTANT_AI_ENABLED=1`. Preserve all existing memory/backup secrets. The account ID must be 32 lowercase hexadecimal characters. No token belongs in browser code, `.openai/hosting.json`, GitHub secrets for this feature, Git, reports, terminal arguments or chat.
3. Publish the reviewed source against the new environment revision. Verify `GET /api/archive-assistant` says `aiAvailable:true`; it discloses no credentials and makes no model call.
4. Exercise a real Bengali article question, confirm actual AI mode, appropriate Bengali output and matching citations. Verify quota/provider errors still fall back. Mocked local provider tests do not prove live model quality or credential access.
5. If quality/provider/price changes cause concern, set `ASSISTANT_AI_ENABLED=0` and publish. Search remains available. Rotate a leaked scoped AI token separately; never rotate the unrelated memory privacy key. Do not reset quota counters to conceal usage or regain the same day's allowance.

## Monitoring and verification

`assistant_unavailable` console events contain only fixed reason `provider` or `service`; they never contain prompts, provider bodies or tokens. The existing incident log review can flag those error events generically. A quota or ordinary no-match response is not a production incident. The health endpoint does not call a paid/free model and cannot certify the AI account's quota or generation quality.

Node tests cover retrieval eligibility, spelling/year/topic handling, citation validation, contact rejection, exact provider URL, bounded prompts, global concurrency, visitor limits, UTC reset and fail-closed behavior. Browser tests exercise genuine local search fallback, mocked AI display, keyboard focus/clear/Escape, privacy validation, network failure, 320px reflow, print and axe checks. All browser storage is synthetic and loopback-only; no CI job receives the production AI token. Manual physical-phone/screen-reader assessment and live provider quality remain distinct checks. Activation included three real Bengali questions on banking, the mint and inflation; answers were compared with selected excerpts, article links were checked, and a citation was opened in the live panel. This small sample is not a guarantee of model accuracy.

References: [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/), [Gemma model and parameters](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/), [REST account token setup](https://developers.cloudflare.com/workers-ai/get-started/rest-api/).

## Private setup form troubleshooting

The one-use loopback form holds credentials in memory only and is never part of the public website or Git. Its `Referrer-Policy` must be `same-origin`: `no-referrer` made the browser submit `Origin:null`, which the strict Origin check correctly refused. Preserve the exact loopback Host/Origin checks; do not accept null origins. Test a form repair with synthetic values, consume/discard them, and start a separate empty owner session. Consume the real submission privately into server secrets, clear local buffers and close the form. Never log provider bodies, reasoning or credentials when diagnosing a connection.
