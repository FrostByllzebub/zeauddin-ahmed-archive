# Public endpoint abuse protection

Owner: website maintainer. Reviewed 23 December 2026. Provenance verification remains postponed.

`server/abuse-policy.ts` owns the public endpoint limits. It uses the existing D1 `memory_rate_limits` ledger and adds no migration. The memory and assistant handlers admit requests before reading their body, decoding pictures, searching article text or dispatching AI. Method/origin rejection happens first. Origin checks prevent browser cross-origin writes; they do not prove a request is human.

| Resource | Limit |
| --- | --- |
| Memory ingress | 30/hour and 60/UTC day per network; 1,000/day site-wide |
| New memory attempts after validation/deduplication | 10/hour per network; 5/day per contact; 100/day site-wide |
| Photo attempts | 25/day site-wide; 5 MiB input, 4 million pixels, 6 MiB multipart total |
| Stored photo high-water reservation | 9 GiB; reserve 5 MiB atomically before decoding/uploading each photo |
| Assistant ingress, including no-match and disabled AI | 30/hour and 100/day per network; 3,000/day site-wide |
| Provider attempts | 5/hour and 20/day per network; 50/day site-wide |
| Receipt management | Separate 30/hour and 100/day per network; 2,000/day site-wide |
| Body read | 10 seconds; actual streamed bytes checked even without a truthful Content-Length |

These are UTC fixed windows, not a claim of rolling-window or DDoS protection. Shared networks share allowances; a missing trusted `CF-Connecting-IP` uses one conservative shared bucket. Only the hosting edge supplies that header in production. Do not trust forwarded headers or add a user-controlled identity override. Global ingress is reserved first to bound new ledger keys under rotating-IP traffic. A distributed attacker can exhaust a site-wide allowance: safe denial protects resources; ordinary article reading/archive search remains available. Higher-volume edge protection is an owner/provider incident response, not a guarantee of this application limiter. No third-party CAPTCHA, inaccessible puzzle or new browser tracking is introduced; the existing hidden honeypot remains a supplementary signal.

Limits are atomic SQLite/D1 conditional increments. Denied counters saturate. Missing keys/storage fail closed with a Bengali 503, not unmetered processing. A client first passes its AI-specific allowance, then reserves the global provider slot. A provider attempt is never retried/refunded after dispatch, including timeout, invalid evidence or provider failure. Existing bounded citation-only output validation is unchanged.

Network/contact/content identifiers are scoped, HMAC-derived and change daily. Raw IPs, stories, questions, receipt codes and contacts never enter the rate ledger or abuse logs. Expired temporary counters are removed in batches of at most 1,000 on admitted traffic; this is lazy expiry, not a promise of exact scheduled deletion. Stored-byte high-water accounting intentionally remains. Existing editorial/vitals buckets stay separate.

Multipart requests require unique recognized fields, scalar text values, one supported photo, valid consent and bounded field lengths. Size/content-encoding/parse failures receive 400/408/413/415; limits use 429 with Retry-After. Both forms retain typed input on errors; the assistant provides a direct archive-search alternative. A closed browser page is not draft storage.

The existing unique submission key remains the receipt retry authority. After a successful submission, a retry returns the same receipt before new-submission/photo budgets. A different key with the same normalized email and trimmed story is blocked for the UTC day without disclosing the first receipt. The content lock, submission and event commit in one D1 transaction, so simultaneous copies create one record. Failed validation or a failed transaction does not leave a content lock. No story-wide cross-person duplicate claim is made.

Photo reservations conservatively include failures and maximum encoded output; they are not exact used-byte billing. Every reservation compares the persisted high-water mark and actual recorded usage, including writes from older versions after rollback. Never reset/refund this key automatically, delete photos to regain quota or delete preserved damaged evidence. If the reserve is exhausted, accept text-only stories; owner review of current inventory and orphan/accounting evidence is required before any deliberate reconciliation. Decoded images are recreated as WebP without source metadata; public photography and private review permissions are unchanged.

## Monitoring and incident response

`public_abuse_limited` emits only `{event,route,count}` at aggregate milestones 1, 10, 100, 1,000, 10,000 and 100,000 per route/UTC day. It never logs a request/error payload. Limiter-store failures emit fixed `public_abuse_unavailable`; existing provider failures retain fixed categories. Automated tests capture emitted fields and exercise saturation. These Worker events are diagnostic; the existing production monitor continues testing availability, private access denial and backups and uses the previously configured incident delivery. This change does not claim a new email alert for each blocked bot request.

For sustained denial, inspect sanitized Worker events and existing monitoring, confirm D1 health and the affected route/window, then check provider-side edge controls. Avoid increasing the global AI cap or enabling paid inference. Keep direct archive reading available. For deployment regression use the recorded known-good version and the release runbook; code rollback preserves records, consent, withdrawal and ledger rows. No database restore is part of abuse response. Do not load-test production or generate private submissions as a live probe; use isolated browser storage and private staging.
