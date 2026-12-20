# Automated browser testing completion

Owner: website maintainer. Completed: 20 December 2026. Provenance verification remains postponed.

The seven-step goal is complete for the documented automated scope. Website version 314 is published; the matching GitHub code commit is `1721c7e53be2181ec5d784576ad5d6e455532770`. [Exact release CI](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/50656670206) passed before publication, including all 84 browser checks on Linux with Bengali fonts. The same 84 checks passed locally on Windows without skips, retries or flaky results. Existing 118 Node tests and the production build also passed.

## Journeys and defects

The matrix covers search variants, filters, pagination, shareable URLs, empty results and fallback; reader preferences, bookmarks, progress, images and print; synthetic memory/photo validation, preview, consent, editorial review, public privacy projection and withdrawal; keyboard focus, narrow reflow and automated accessibility. Four configurations exercise desktop Chromium/Firefox and mobile Chromium/WebKit.

Three observed production defects were repaired in the memory form:

1. Selected images were not appended to the multipart submission. The existing image preparation now runs and supplies the photo field; browser checks follow the sanitized photo through review, publication and withdrawal.
2. Preview/receipt focus ran before the destination mounted. Focus now follows the committed React state.
3. Mobile WebKit could accept input before hydration completed and then lose it. The form waits until its client state is ready before accepting input.

Temporary loopback D1/R2 storage and synthetic identities keep all mutation tests separate from production. The test-only identity proxy is not part of the deployed application. No real contact information or private photographs were used. Owned temporary fixtures are removed after process shutdown; reports remain ignored locally and are retained for seven days in GitHub artifacts.

## Evidence and release checks

- 84 browser checks per full run, including 44 axe scans, with zero axe violations in these tested states.
- 118 existing Node tests and 508 rendered canonical routes passed the build checks.
- Dependency audit reported zero advisories; package pins, lock compatibility and repository preflight passed.
- Live smoke checks passed all 503 article routes/images, search, feed, document security headers and anonymous private-endpoint denial.
- Independent live comparison matched all 503 article bodies and retained current source-row presentation. It made no publisher requests or provenance decisions.
- Manual live verification confirmed the memory form is enabled after initialization and empty validation focuses the name field. No live story or photo was submitted.
- Catalog revision remains `4761eabf1fbb2a2bf2ee57c66eb6f63eb8b1a700bc7b8c4de8e7eba576698d5b`.

## Limits and ongoing ownership

The maintainer must review CI failures before publication; the GitHub workflow validates but does not automatically deploy production. Automated checks do not certify full WCAG compliance, physical iOS behavior, screen-reader experience or the authentication provider's sign-in/MFA. Chromium/Firefox exercise sequential Tab navigation; the Windows mobile-WebKit configuration verifies skip-link focusability and Enter activation because that engine skips links during sequential traversal. The root-font-size 200% check scales relative units and is not native browser zoom or a guarantee that fixed-pixel labels double. No accessibility rules were suppressed to pass the suite.

Article wording, dates, provenance decisions, production authentication, storage configuration, backup configuration and environment revision are unchanged. Deferred provenance work remains paused. Genuine memories and account-security setup remain owner-deferred tasks.
