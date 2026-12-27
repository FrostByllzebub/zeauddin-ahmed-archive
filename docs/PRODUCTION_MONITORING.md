# Production monitoring and incident response

Owner: website maintainer. Reviewed: 27 December 2026. Provenance verification remains postponed.

## Checks and timing

`.github/workflows/production-monitor.yml` runs at minutes 07, 22, 37 and 52 each UTC hour. It also supports manual dispatch. It uses Node's built-in HTTP/TLS support; no package install, production export credential, database writes or real memory submissions are needed. GitHub Actions schedules are best effort, can be delayed, and can be disabled after public-repository inactivity. This is a monitoring interval, not a guaranteed detection SLA.

The script checks the homepage, archive, representative article and its cover, search response and shard availability, memories page/public read API, RSS, permanent publications redirect, denial of anonymous editor access and storage health. TLS verification remains enabled and certificates with fewer than 14 days left raise an incident. Requests reject unexpected redirects, have 12-second timeouts and bounded bodies, and retry once before failing. TLS probes time out after 10 seconds. HTTP probes are sequential to limit production load.

`GET /api/health` performs `SELECT 1` and a one-object R2 metadata listing, checks essential memory-service configuration and returns only a boolean, fixed service name and timestamp. It never exports rows or object names and is not a photo decode/recovery test. Its response is no-store; non-GET methods are refused. Do not add a production test submission to this endpoint.

The same job checks the enabled backup workflow, latest completed main-branch capture within 36 hours, recovery conclusion and matching unexpired encrypted artifact metadata. A retained archive does not mean recovery passed. The withdrawn QA PNG incident was resolved through unchanged-pixel container recovery and separately preserved damaged evidence; fresh backup run 51174442833 passed. See the [incident ledger](../reports/private-photo-recovery/GOAL.md). The monitor still fails for any new recovery failure; no check or alert threshold was suppressed.

Run manually with `node scripts/monitor-production.mjs`. The fixed target is `https://zeauddinahmed.com`; it cannot be changed using SITE_URL. Optional GH_TOKEN is sent only to the fixed GitHub repository API, never the website. Reports at ignored `output/monitoring/report.json` contain only fixed check IDs, booleans, timestamps and timings. Seven-day GitHub artifacts preserve those sanitized reports. HTTP bodies, private records and tokens are not retained. A failed check exits nonzero; do not mark failed backup recovery green to quiet monitoring.

## Independent Cloudflare scheduler

The separate `zea-archive-fallback` Worker has no public HTTP handler, routes or storage. It runs at :12, :27, :42 and :57 UTC each hour (96 invocations/day). It checks the public archive health endpoint and repeats a failed probe once. It uses only the fixed GitHub workflow on main. A successful watchdog gets 75 minutes before a new dispatch. A failed watchdog or two failed site probes reduce that interval to 60 minutes. The latter requests an independent monitor check through the existing workflow. Pending runs, a changed run or a disabled workflow block dispatch. GitHub still enforces backup age and cooldowns. No restore, deployment or email is performed by this Worker.

The scheduler can compensate for missed GitHub cron events. It cannot run GitHub jobs during an Actions outage. If the API, token or Worker fails, review the scheduled events and GitHub Actions history. The original schedules and owner incident review are independent. This Worker does not write to the archive or receive backup credentials.

Maintainer procedure from the repository root with Wrangler 4 on the Free plan:

1. Run `node --test ops/archive-fallback/worker.test.mjs` and `wrangler deploy --dry-run -c ops/archive-fallback/wrangler.toml`. Check that the fixed repository, branch and workflow ID are current.
2. Use the organization-owned private GitHub App **ZEA Archive Retry**. Select only `FrostByllzebub/zeauddin-ahmed-archive`, with Actions write and required metadata read. Actions write covers other workflows in that repository too. The Worker only dispatches the watchdog. Webhooks and user authorization are unnecessary.
3. The Cloudflare secret `ARCHIVE_APP` contains a JSON object with `client` (app client ID) and `key` (base64 PKCS#8 DER signing key). Keep the key out of source, command arguments and logs. For key rotation generate a new app key, securely convert it and pipe the JSON to `wrangler secret put ARCHIVE_APP -c ops/archive-fallback/wrangler.toml`. Verify live authentication before revoking the old app key. Revoke compromised keys immediately.
4. Deploy with `wrangler deploy --keep-vars -c ops/archive-fallback/wrangler.toml`. Each invocation signs a short-lived app JWT using Web Crypto, resolves the selected installation and requests a new [one-hour installation token](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-an-installation-access-token-for-a-github-app) restricted to the archive ID and Actions write. No personal token, token cache, external scheduler or paid storage is required.
5. Use `wrangler tail zea-archive-fallback` to confirm a scheduled invocation. For a dispatch check the GitHub watchdog actor is `zea-archive-retry[bot]` and inspect the downstream result. No email is expected for routine retries. To suspend, remove the Cron Trigger and suspend the app installation. Keep GitHub schedules enabled. Roll back only to an app-compatible Worker version after retiring the personal token.

## Worker failures and email delivery

The Worker emits `production_failure` for responses >=500 and caught handler exceptions. Fields are a fixed route category, numeric status and allowlisted method. Memory POST failures have the separate `memory_submission` category. Request URLs, queries, IDs, bodies, emails, IPs, authorization headers, exception messages and stack traces are excluded. Validation/rate-limit rejections are not reported as server failures. An exception receives a generic no-store 503 response. Provider invocation logs are provider-owned and outside this custom-log guarantee.

The existing linked cloud backup monitor is expanded to hourly incident review; its private task configuration owns the owner's chosen email address. No recipient or mail credential is committed to this public repository. It reads current workflow metadata and sanitized monitor job output, checks recent Worker error events, detects an overdue/disabled monitor itself, and sends actionable incident email using the owner's connected Gmail. It does not download/decrypt private archives or forward raw logs.

Email once per confirmed incident needing owner intervention. Examples include corroborated outages, security or data loss, imminent certificate expiry, persistent backup failures or loss of monitoring coverage. Keep isolated delays, unclassified errors, reminders and recovery messages quiet. The separate cloud task owns escalation and deduplication.

## Cloud retries

The archive retry watchdog runs at minute 34 UTC every hour on a standard public GitHub runner. Its job token has Actions write permission. It checks two fixed workflows on main without a checkout, persistent credentials or artifact downloads. A failed, timed-out or cancelled run or missing encrypted backup artifact becomes eligible after 15 minutes. Otherwise a website check is due after one hour and a backup after 30 hours. Automatic requests are limited to one per hour and one per day respectively, counting recent manual dispatches. Pending and disabled workflows are skipped. A fresh backup tests recovery in isolation and leaves older snapshots intact.

Use Run workflow on main for a policy check. The optional test_monitor input requests a healthy website probe outside the cooldown and never forces a backup. Verify the resulting run separately. Disable the watchdog to pause retries without changing the original schedules. GitHub delays or outages can affect all three schedules. Independent incident review remains enabled.

Check both GitHub workflow state and cloud task enabled state. GitHub failures can trigger the owner's separate GitHub notifications, but those preferences are not the email delivery mechanism configured here. Cloud scheduling and connector availability are also best effort; an enabled task and an initial delivery test do not certify future execution or inbox placement. No monitoring service can report its own complete outage through a failed delivery channel. Retain provider-account notifications and review the task history periodically.

## Investigate and recover

1. Open [monitor runs](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/workflows/production-monitor.yml). Record the failing check IDs, time and run link. Dispatch another read-only run to distinguish a transient fault from a continuing incident. Check GitHub and hosting-provider status if access itself fails.
2. For uptime/search/image/redirect failure, compare the last successful deployment and catalog revision. Check the exact failed URL privately; do not paste submission contents or raw logs into issues or email. TLS warning requires reviewing the Cloudflare/custom-domain certificate configuration; never bypass validation.
3. For `storage_health` or `memory_submission`, inspect fixed-category Worker events and provider D1/R2 availability/configuration. Public health cannot detect every write failure. Reproduce submissions only in the isolated browser-test fixture, never using production contacts or private photos.
4. For backup failure, use [automated backup operations](AUTOMATED_BACKUPS.md): check retained encrypted artifact and sanitized recovery outcome, retry with workflow_dispatch when appropriate. Preserve corrupt bytes separately; do not treat checksum equality as proof of image validity. Never restore over production as a diagnostic.
5. For a release regression, select the prior known-good saved version in immutable release evidence. Confirm schema compatibility, then redeploy that exact version through Sites while preserving audience, storage bindings and secrets. A code rollback does not undo data writes. No automatic production rollback is configured.
6. After mitigation, dispatch the monitor, run the relevant browser tests and live smoke check, then confirm a recovery notification. Record cause, impact, mitigation, follow-up owner and timestamps in a sanitized incident document. Keep private evidence outside Git.

## Maintenance and limits

Update the representative article/asset assertion if its route is intentionally retired; follow its reviewed redirect to choose a replacement rather than allowing all redirects. Keep pinned action references and read-only permissions. Artifact retention is seven days; backup retention remains 30 days. Alert changes require a delivery test. The monitoring workflow itself does not deploy the website.

Tests simulate redirects, transient failures, unsafe error contents, expired/missing artifacts, disabled/overdue backups, certificate expiry and storage failures. Browser regression tests remain the authority for interaction journeys. Live checks cover representative public behavior, not every browser session or every asset. Worker-log visibility is bounded by provider retention/sampling and each hourly review window; it is not a complete request ledger or guaranteed real-time paging system.

References: [GitHub scheduled-workflow limits](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), [Cloudflare Worker logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/).
