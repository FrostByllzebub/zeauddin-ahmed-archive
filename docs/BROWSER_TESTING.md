# Browser journey checks

Owner: website maintainer. Scope: reader/editor interactions, responsive layout and automatically detectable accessibility regressions. Provenance verification remains postponed.

The 656 browser cases run sequentially across four projects. Allow up to 18 minutes for the full suite within the 30-minute CI job. Each test still has 45 seconds and zero retries. If a suite deadline interrupts a test, inspect the trace and rerun the entire suite before treating it as passed.

## Run locally

Use the locked development dependencies, Node >=22.13 and the browser versions paired with the pinned Playwright package:

```text
npm ci
npx playwright install chromium firefox webkit
npm run build
npm run test:browser
```

On Linux, install engines with `npx playwright install --with-deps chromium firefox webkit`. For a focused debugging run, append Playwright arguments, for example `npm run test:browser -- --project=chromium-desktop`. Build again after application changes; browser tests deliberately exercise the **built production Worker**, not a separate mock implementation.

On Windows, `pwsh.exe` (PowerShell7) must be available for native cleanup. Use the npm wrapper rather than invoking Playwright directly: it independently owns and removes the generated fixture after the proxy/Worker process tree stops, including when Windows force-terminates that tree. Cleanup validates the resolved target is a named test directory directly under the OS temporary directory.

The suite covers desktop Chromium/Firefox and mobile Chromium/WebKit. Browser/device emulation is not a real physical-phone or screen-reader certification. Reports go to ignored `output/playwright/`, with screenshots and traces retained on failure. There are no automatic retries masking flaky failures; assertions wait for meaningful visible state rather than fixed UI delays.

## Isolation boundary

The base URL is fixed to `http://127.0.0.1:4173`. The test server creates a new OS-temporary directory, applies reviewed migrations to a **local** D1 database, and uses a new local R2 store. It starts Wrangler with explicit `--local` and a fresh configuration outside the repository, strips inherited secrets, and does not load production environment files. Original build files are read, not rewritten by the test server. A reused server is refused.

The loopback-only proxy supplies a synthetic editor identity only when its test cookie is present. That identity simulation exists solely under `e2e/serve.mjs`; production code has no test-login switch. Incoming identity/authorization headers are stripped before optional synthetic identity insertion. The fixture has no production credentials. Its temporary storage is discarded at shutdown; no production export, restore, seeded testimonial or real contact is used.

Provider-owned sign-in, account permissions, passkeys and MFA are not automated or altered. Editor tests begin after synthetic trusted identity delivery; they verify the application boundary and editorial workflow without claiming to test the provider's authentication service.

Browser requests to external origins are blocked and fail the test. API requests use fixed relative loopback paths. Test stories explicitly state they are fictional; names, emails, phone numbers, receipts and images are synthetic. Reports/traces may include those synthetic values and must never be collected from a real private editorial session.

## Journeys protected

- Archive: initial/paginated results, focus after load-more, Bengali retrieval spelling equivalents, year/publication/topic filters, shared query URLs, empty results/clear controls, and versioned-shard fallback after an API failure.
- Reading: font/theme persistence, bookmarks and saved-only results, skip link, progress/continue-reading, back-to-top focus, loaded article images and print CSS.
- Memories: required-field focus, invalid uploads, photo consent, named/anonymous preview privacy, actual photo upload and server sanitization, receipt focus, private editor review/publication, public projection without private contacts, contributor withdrawal and hidden photo access afterward. A simulated network error preserves the story for editing and a successful retry. Preview, populated editor and published-memory states also receive axe checks.
- Accessibility: axe WCAG2/2.1 A/AA rules on home, archive, article, memories, about, policies and locked editor pages, plus the night reader theme. Narrow reflow/doubled text size and reduced-motion behavior receive explicit interaction/layout checks.

## CI and publication

The existing validation workflow builds, installs the paired engines, and runs the full browser suite before a code commit can be treated as release-ready. All action references remain pinned and repository permissions remain read-only. Reports from that isolated run are retained for seven days as GitHub artifacts; failures are visible even when an artifact upload succeeds. The publisher still separately saves/deploys the exact reviewed source after the matching GitHub run passes. No GitHub job deploys production.

Linux CI also installs the distribution's Noto core fonts so Bengali layout checks use actual Bengali glyphs rather than missing-font placeholders. These tests assert behavior and layout bounds, not identical pixels across operating systems.

Review any browser failure before changing a test. Fix real application defects; update a selector only when the intended accessible behavior is still correct. Do not suppress axe rules, swallow browser exceptions, add production auth bypasses, raise timeouts to conceal hangs, or use production submissions to make a test pass.

Automated accessibility checks cannot prove full WCAG compliance. Retain manual keyboard/screen-reader, physical-device and inclusive-user assessment for meaningful UI changes. Screenshots and emulated text scaling are regression signals, not a legal compliance certificate. The 200% text check sets the root font size; it scales relative units and does not certify native browser zoom or doubling of every fixed-pixel label.

Chromium/Firefox verify sequential Tab reachability of the skip link. This Windows mobile-WebKit engine skips links with both Tab gestures, so that project checks the native link's tab stop, programmatic focus visibility and real Enter activation instead. It does not certify physical iOS keyboard traversal. See the [Playwright keyboard-preference discussion](https://github.com/microsoft/playwright/issues/5609); assess native Safari/assistive-device navigation manually.

References: [Playwright CI](https://playwright.dev/docs/ci), [accessibility testing](https://playwright.dev/docs/accessibility-testing).
