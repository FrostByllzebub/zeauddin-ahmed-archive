# Phase 23 · Reader experience and reliability

Archive maintainers own this release. The baseline is production 372 at 92be29f.
Preserve all reader and editor actions, both themes, old fragment URLs, topic preferences,
the hidden gallery and the three unresolved Facebook attachments. Publication
verification stays on hold. The separate live answer review uses its existing limits.

## Reader journeys

| Reader | Starting point | Check |
| --- | --- | --- |
| New visitor | Home | Reach the newest column, author selections, topics and full archive. |
| Returning reader | Library | Resume at a paragraph, mark a favourite and find it after a reload. |
| Larger text | Any column | Change font size, switch to easy reading and reopen the article. |
| Researcher | Archive | Search a Bengali passage, check year and publication, follow a match, return to the result and compare. |
| Phone user | About and bibliography | Open a year, filter quotations and clear the filter by keyboard or touch. |
| Occasional reader | Collections | Follow a series or rediscover a previous selection, save and download for offline use. |

## Design and storage

Use app/phase23.css after the established theme rules. Use the existing paper, surface,
ink, accent and line variables. Reader controls use a 44px minimum target, wrapping
labels, responsive spacing and visible keyboard focus. Keep article typography under
reader control. Do not force tracking on Bengali combining marks. Compare visible
heading widths and document bounds after fonts settle. Test narrow, landscape,
large-text and desktop layouts. Preserve print rules.

The optional starred array in zea-shelf-v2 contains article slugs. Older exports are
valid without it. The favorites field still contains subjects. A full backup includes
both. A bookmark-only export remains a bookmark list. Undo is local to the last
removal in the active view and must decline after a conflicting change. A full
restore or removal of private data always requires confirmation.

Search expansions apply to ordinary queries. Keep explicit phrase and exclusion
operators literal. Reuse completed passage batches within one active lookup.
Do not persist excerpt caches or send personal library data to an external service.

## Verification

Run npm run check:repository, npm run lint, npm run build and npm run test:browser.
The build runs tests/phase23.test.ts against the application search handler.
Require 3,000 distinct phrases plus wrong-year controls, 550 unit tests, 1,250 browser
journeys, a clean rendered-route audit and no critical accessibility violations.
Use the protected staging checks and rehearse rollback before promotion. Record
GitHub run, release fingerprints, storage verification scope and production monitoring.
Browser coverage is emulated. It does not establish testing on physical phones.
