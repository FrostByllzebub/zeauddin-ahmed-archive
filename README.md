# Zeauddin Ahmed Archive

Bengali-first public archive site for columnist and writer **Zeauddin Ahmed** (`জিয়াউদ্দীন আহমেদ`).

## Production and publication validation

Production is https://zeauddinahmed.com, published through Sites to the configured Cloudflare Worker. GitHub stores the source mirror and runs validation; a GitHub commit alone does not update production. The retained `deploy-pages.yml` filename does not imply a GitHub Pages deployment.

`lib/articles.ts` (including imported folder records and reviewed corrections) is the authoritative rendering catalog. Metadata, search indexes, image dimensions, redirects and sitemap are generated together from that catalog. The root `articles.ts` is only a compatibility export.

- `npm run prepare:publication`: validate source assets/dates/rights, regenerate all derived files, then verify agreement and Bengali search/filter behavior.
- `npm run validate:website`: read-only check; stale or invalid derived output fails.
- `npm run lint`: zero-error, zero-warning source lint; required by GitHub CI. Local research and generated output are excluded, while explicit CommonJS scripts retain their native module syntax.
- `npm run test:website`: normalization, search, filters and rejection tests.
- `npm run build`: Sites build with mandatory source, search, test and rendered-HTML gates.
- `npm run build:pages`: optional compatibility static export; current GitHub CI uses `npm run build`.
- `npm run check:repository`: tracked-file/private-file hygiene, pinned workflow actions and manifest/lockfile agreement.
- `npm run audit:dependencies`: registry advisory check for the locked dependency graph; high/critical findings fail.

See [the operations runbook](docs/OPERATIONS.md) for dependency maintenance, publishing, rollback, backup ownership and verification limits. The [infrastructure audit goal and evidence](reports/infrastructure-audit-2026-12/GOAL.md) track this work separately from postponed provenance verification.

Daily encrypted private backups and isolated recovery testing are maintained through the [backup runbook](docs/AUTOMATED_BACKUPS.md) and [dedicated tracking goal](reports/automated-private-backups/GOAL.md). Private exports and decryption identities never belong in this repository.

Automated desktop/mobile browser journeys and accessibility regression checks are documented in [browser testing](docs/BROWSER_TESTING.md), with a [separate goal ledger](reports/browser-journey-tests/GOAL.md). They use only loopback endpoints and synthetic temporary storage.

Read-only production checks and incident email review are documented in [production monitoring](docs/PRODUCTION_MONITORING.md), with a [separate goal ledger](reports/production-monitoring/GOAL.md). Alerts contain sanitized check categories; recipient details stay in private task configuration.

The bottom-right Bengali [archive assistant](docs/ARCHIVE_ASSISTANT.md) retrieves permitted published articles, validates citation links and enforces strict AI quotas. Its [goal ledger](reports/bengali-archive-assistant/GOAL.md) distinguishes the deployed search fallback from owner-credential activation of Cloudflare AI.

Every canonical built page must have its own correct title/canonical URL. Every article hero must exist and declare its measured dimensions. Publication stops if a gate fails. Node >=22.13 runs maintenance TypeScript through the checked-in loader, without `tsx` or an extra installation.

See EDITORIAL_INTAKE_WORKFLOW.md for editorial approval and publication ownership. Historical source/rights review queues remain in their owner documents.

The retired `/publications` route (including trailing-slash and `.html` variants) permanently redirects to `/archive` on Sites, preserving query parameters. Static exports retain an immediate HTML redirect fallback. It is excluded from navigation and the sitemap; publication filtering remains in the archive.

## Prerequisites

- Node.js `>=22.13.0`
- Portable: Windows, macOS, or Linux; no Bash required
- Managed Linux: managed Linux runtime with Bash, `flock`, `curl`, `sha256sum`, and GNU `timeout`
- Git is required only for publishing

## Sites Lifecycle

The Sites initializer copies the shared starter and selects managed-linux only when `SITES_MANAGED_LINUX_CONTAINER=1`; otherwise it selects portable. It saves the selection only in ignored `.sites-runtime/execution-profile.json`. Both profiles copy/configure first, then use the plugin's separate `install-dependencies.mjs` step to measure installation independently. Edit source under `app/` and follow the Sites skill for installation, preview, builds, and publishing.

Whenever reopening or moving a checkout, run `node <plugin-root>/scripts/configure-execution-profile.mjs` before project commands. Profile changes do not alter tracked source or require reinstalling otherwise-valid dependencies; restart an existing preview to use the new selection. Do not commit or upload `.sites-runtime/`.

This starter does not use `wrangler.jsonc`.

`install:ci` runs `npm ci` once against the shared lockfile, disables parent-workspace discovery, and includes required dev/optional dependencies despite production/omit settings. Sharp defaults to prebuilt binaries unless explicitly configured otherwise. Do not overlap installers.

- **Portable:** Preserve host HOME, npm cache, registry, proxy, temporary paths, retry/concurrency settings, and lifecycle-script policy. Use `--prefer-offline --no-audit --no-fund`.
- **Managed Linux:** Use the existing project-local HOME/cache/tmp setup and Linux install lock, tarball preflight, and timeout. Restore the image-seeded npm cache only when its lockfile hash matches; retain network fallback. Builds keep their existing timeout. These helpers are not invoked by the portable profile.

`scripts/sites-env.mjs` preserves the caller's HOME, npm cache, proxy, XDG, and temporary-directory configuration while defaulting Wrangler and Miniflare state to the checkout. If npm reports an unwritable cache, select a writable path with `npm_config_cache` for that install. The `dev` and `start` scripts also keep Wrangler logs inside the checkout. Generated `.sites-runtime/` and `.wrangler/` directories are disposable and ignored by Git.

On portable, `npm run dev` uses `vinext dev` with HMR, starting at port 5173. Vinext records the running server in ignored `.vinext/` state, rejects an ordinary duplicate launch, and recovers stale state after a stopped process; exactly simultaneous starts can race. Pass `--port <port>` or `--hostname <host>` after `npm run dev --` when needed; keep portable previews on loopback.

For browser QA on managed Linux, use `sites-preview start`. The project's dev script runs Vite and accepts the supervisor's `--host 0.0.0.0 --port 4173 --strictPort` arguments. The internal browser uses `http://terminal.local:4173/`; it is not a user-facing URL. The supervisor owns the preview lifecycle. The ignored local profile survives the supervisor's cleared process environment.

The portable profile simulates ChatGPT sign-in only for loopback development requests. Visit `/signin-with-chatgpt?return_to=/` to sign in as `local_seedy` (`seedy@sites.test`, display name `Seedy`) and `/signout-with-chatgpt?return_to=/` to sign out. The development cookie preserves that identity across server restarts. Mock auth is disabled in the managed-linux profile and is not included in production builds; hosted authentication remains dispatch-owned.

The Worker uses `vinext/server/fetch-handler`, including Vinext's config-aware image handling. After building, `npm start` runs that Worker locally through Wrangler on `127.0.0.1`, sharing `.wrangler/state` with dev preview and local D1 migrations; it does not deploy the site or simulate sign-in. Use the URL printed by the server. Pass `npm start -- --port <port>` to select a different built-preview port.

Local previews use Miniflare's placeholder `Request.cf` metadata without a network lookup. Set `CLOUDFLARE_CF_FETCH_ENABLED=true` to opt into fetching preview metadata; this setting does not change hosted request metadata.

Local tool usage metrics are disabled by default. Set `WRANGLER_SEND_METRICS=true` to opt in.

## Included Shape

- edit site code under `app/`
- `app/chatgpt-auth.ts` provides optional dispatch-owned ChatGPT sign-in helpers
- `.openai/hosting.json` declares optional Sites D1 and R2 bindings
- `vite.config.ts` simulates declared bindings for local development
- `db/index.ts` reads the D1 binding from the Cloudflare Worker environment
- `db/schema.ts` declares application tables; reviewed migrations are retained under `drizzle/`
- `@cloudflare/workers-types` provides Worker types; `cloudflare-env.d.ts` declares optional `DB`/`BUCKET` bindings—update these declarations if binding names change
- `examples/d1/` contains an optional D1 example surface
- `drizzle.config.ts` supports local migration generation when needed

## Workspace Auth Headers

Signed-in visitors receive both `oai-authenticated-user-id` and `oai-authenticated-user-email`. Private Sites require every visitor to sign in; public Sites may also have anonymous visitors, for whom neither header is present.

The user ID is stable for the same user on the same Site and different across Sites. Use it as the durable user key; use email and name for display or contact purposes.

SIWC-authenticated workspace sites may also receive `oai-authenticated-user-full-name` when the user's SIWC profile has a non-empty `name` claim. The full-name value is percent-encoded UTF-8 and is accompanied by `oai-authenticated-user-full-name-encoding: percent-encoded-utf-8`.

Treat the full name as optional and fall back to email when it is absent:

```tsx
import { headers } from "next/headers";

export default async function Home() {
  const requestHeaders = await headers();
  const userId = requestHeaders.get("oai-authenticated-user-id");
  const email = requestHeaders.get("oai-authenticated-user-email");
  const encodedFullName = requestHeaders.get("oai-authenticated-user-full-name");
  const fullName =
    encodedFullName &&
    requestHeaders.get("oai-authenticated-user-full-name-encoding") ===
      "percent-encoded-utf-8"
      ? decodeURIComponent(encodedFullName)
      : null;

  const displayName = fullName ?? email;
  // ...
}
```

## Optional Dispatch-Owned ChatGPT Sign-In

Import the ready-to-use helpers from `app/chatgpt-auth.ts` when the site needs optional or required ChatGPT sign-in:

- Use `getChatGPTUser()` for optional signed-in UI.
- Use the returned `userId` as the stable user key for user-owned records; do not use email as a durable identifier.
- Use `requireChatGPTUser(returnTo)` for server-rendered pages that should send anonymous visitors through Sign in with ChatGPT.
- In a Server Component, start sign-in with `<a href={chatGPTSignInPath(returnTo)} target="_top">`. The auth helper module is server-only; do not import it into a Client Component.
- Do not use `fetch`, XHR, a client-side router, or a framework link that can prefetch the sign-in route. SIWC must start as a top-level navigation.
- Never request the AuthAPI authorization endpoint directly. The dispatch-owned `/signin-with-chatgpt` route must start the SIWC flow.
- Use `chatGPTSignOutPath(returnTo)` for browser sign-out links or actions.
- Pass a same-origin relative `returnTo` path for the destination after sign-in or sign-out. The helper validates and safely encodes it.
- Mark protected pages with `export const dynamic = "force-dynamic"` because they depend on per-request identity headers.

Dispatch owns `/signin-with-chatgpt`, `/signout-with-chatgpt`, `/callback`, the OAuth cookies, and identity header injection. Do not implement app routes for those reserved paths. Routes that do not import and call the helper remain anonymous-compatible.

SIWC establishes identity only; it does not prove workspace membership. Use the Sites hosting platform's access policy controls for workspace-wide restrictions, or enforce explicit server-side membership or allowlist checks.

Use SIWC for account pages, user-specific dashboards, saved records, and write actions tied to the current ChatGPT user. Leave public content anonymous.

## Local D1 migrations

For a D1-backed local preview, generate SQL with `npm run db:generate`. Build once through the Sites skill's build entrypoint (or `npm run build` for standalone use) to generate `dist/server/wrangler.json`, rebuilding if bindings change. From the project root, apply each pending migration in order:

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_example.sql
```

Replace the filename with the pending migration and `DB` with your D1 binding name if different. Use `.wrangler/state`, not `.wrangler/state/v3`; Wrangler adds the versioned directories. Do not replay migrations already applied locally. This updates only the preview database; publishing applies production migrations separately.

## Diagnostic Commands

- `npm run install:ci`: perform the one locked dependency install
- `npm run dev`: start the Vite/Vinext development server
- `npm run build`: build the deployable Sites artifact
- `npm run start`: preview the built Worker locally with D1/R2 support
- `npm run db:generate`: generate Drizzle migrations after schema changes

When using the Sites plugin, follow its skill instructions for installation, builds, and publishing. These npm commands remain available for standalone use.

The portable build runs Vinext directly without a host `timeout` command. The managed-linux build uses `scripts/build-verified.sh` and its existing `SITES_BUILD_TIMEOUT` setting.

## Learn More

- [vinext Documentation](https://github.com/cloudflare/vinext)
- [Drizzle D1 Guide](https://orm.drizzle.team/docs/get-started/d1-new)

## Bengali copy review status

Run `node --import ./scripts/register-typescript.mjs scripts/validate-bengali-copy-edits.ts` to validate the recorded spelling and punctuation changes. `remaining` counts columns without a recorded review; it does not count unresolved spelling questions. `unresolvedColumns` lists those questions by column number. `readyForPublication` is false until every column is reviewed and all recorded spelling questions are resolved. A successful validation checks recorded changes and is not, by itself, approval to publish an incomplete review.

Deployment retains original PNG files under `public/` in source. Eighty unused PNG build copies with existing WebP counterparts are moved into ignored `.sites-runtime/deployment-originals-*` folders so the publication archive fits the Sites input limit. Existing PNG URLs redirect to the WebP already used by the catalog. The build refuses this step if the catalog or rendered HTML still references an original PNG, or its WebP is missing.

Publication dates use the online edition throughout the catalog, archive, search and article metadata. `lib/publication-dates.ts` removes edition annotations and selects explicitly recorded online dates. Unknown days remain marked unspecified. `reports/publication-date-review.json` records the date-only changes so the completed spelling audit remains immutable; unrelated metadata and article text still fail its hash checks. Date guidance is available in a collapsed disclosure below the archive results and on the policies page; article-information cards show only article metadata. The archive heading is a single italic phrase, and search status announcements remain available to screen readers without a visible duplicate status strip.

Archive search provides an accessible clear button and Escape shortcut. Clearing the search words keeps the selected publication and year, restores the corresponding results, and returns focus to the search input; “সব মুছুন” still resets every filter.

The homepage provides a labelled Bengali GET search into the archive and the three newest catalog articles, with publication dates and short excerpts. The collection count follows the catalog automatically; archive policies remain on `/policies`.

The shared `SiteBrand` component displays the জিয়ার দৃষ্টিতে identity and society/time/people tagline on every page; the header and favicon share the letter-free fountain-pen SVG.

The memories page uses the Site's D1/R2 service with a protected owner editorial queue, private email/optional phone, separate permissions, contributor management receipts, and a reviewed/published state machine. See `backend/README.md` for the authoritative setup, privacy boundaries and editor workflow. No production example stories are seeded.

Unpublished manuscripts use `publicationStatus: "unpublished"`. Their catalog date records manuscript receipt, is labelled accordingly on the article page, and is excluded from publication-date metadata. `archiveNote` states provenance and any verified nonpublication reason. Original publisher screenshots/PDF captures remain unchanged; copy corrections are recorded separately in `reports/intake/`.

Verified alternate editions are recorded in `reports/publication-history.json` and linked from the existing article through `lib/publication-history.ts`. They do not replace the primary title, date or source, or create duplicate catalog articles. Publisher PDF captures, screenshots and original images are preserved per edition with hashes and Reference Library backups.

A catalog article may declare `sourceEditions` for verified Bengali/English publisher editions. The article card links each language separately while keeping a single canonical archive entry, publication date and primary original URL. Intake reports retain source text, copy corrections, date evidence and unresolved wording.

Publisher sections are emitted from the catalog as Article JSON-LD `articleSection` and a single Open Graph `article:section` property in the document head. The explicit React meta tag avoids the current framework serializer omitting the section; the build and full live catalog audit reject missing, duplicate or mismatched section metadata. These checks preserve article text and publication dates.

Verified historical publisher copies are recorded in `reports/catalog-quality-2026-12/verified-archived-source-links.json`. `lib/verified-archived-sources.ts` preserves frozen intake, retains existing original publisher URLs, fills only explicitly verified missing URLs, and uses a pinned archive replay as `displayOriginalUrl`. Readers see “সংরক্ষিত মূল পাতা”; hidden sources remain hidden. Each mapping requires matching identity and presentation fields and an audited publisher capture. The tests cross-check capture evidence, and the rendered HTML gate checks source links and labels. This overlay never changes article text, publication dates or unknown date precision; external archive availability can still vary.

Recovered exact publication days are applied through `lib/recovered-publication-dates.ts` with matching identity, old precision, publisher evidence and manuscript footer guards. The 2018 community-policing, fatwa and execution entries now use 21 January, 7 January and 28 January 2018 respectively, while stable URLs and frozen manuscripts remain unchanged. Historical capture timestamps never establish publication dates.

For the Capitol Hill column, the owner confirmed 16 January 2021 online and 17 January in print. The guarded date overlay stores `printedPublishedAt` separately while showing only the online day; its January 17 URL and supplied manuscript heading remain stable. Original publisher evidence and owner confirmation are recorded in `archived-publisher-verification-084.json`.

New articles are appended to the quality ledger with `addedAfterBaseline` and an intake evidence checkpoint. The immutable December 2026 baseline is retained; progress reports distinguish its retained records from later additions and total ledger records. The intake duplicate gate reads both quoted and unquoted catalog keys, independent of record spacing.

Search relevance and AI evidence selection are documented in [the quality runbook](docs/SEARCH_QUALITY.md), with a versioned 64-case benchmark (`npm run evaluate:search`). Provenance verification remains postponed.

Public memory submissions and the archive assistant use atomic admission and resource budgets. See the [abuse protection runbook](docs/PUBLIC_ABUSE_PROTECTION.md) and [goal ledger](reports/public-abuse/GOAL.md) for limits, privacy, tests and incident response.
