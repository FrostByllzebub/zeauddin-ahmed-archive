# Reading and editorial guide · v5

Archive maintainer · 2026-12-26

The header shows the mode you can switch to. Choose রাত for night or দিন for day. Article reading settings also offer sepia. Pages and the offline shelf share the existing browser preference. Storage restrictions can limit a change to the current page. The mobile navigation bar includes search and additional destinations under আরও.

The homepage links to /library and /explore. Use /explore?collection=liberation for a shareable list. Collection membership and order live in lib/collections.json. Confirm that each new selection is a published canonical work. The timeline groups by primary year. Undated days remain in the unspecified group. Calendar comparisons use Dhaka time, exact dates and past years only. Counts for newspapers and years include additional publications. Reading time remains approximate.

Bookmarks, history, folders and favorite topics use browser storage. The original bookmark export includes bookmarks and folder names only. The full backup is separate. A browser reset can erase unexported data. Imports merge known slugs and enforce the existing 100-bookmark limit. Reading position uses the current paragraph plus proportional offset, with a page fraction fallback. For quotation cards select text within one paragraph. Combined series are read-only copies in part order.

The assistant can select exact passages from a public work or compare literally matching passages from distinct years. These actions use local retrieval on the server without paid inference. The assistant does not infer changes in opinion. General questions retain the existing inference quotas and fallback. A source without a reliable paragraph match still links to the article.

Daily performance_counts rows with a read/ prefix store a public article slug for opens, saves and end-of-text events. Empty search and assistant feedback counts carry no query, answer or identifier. The endpoint shares the existing bounded, rate-limited metrics path. Respect Do Not Track and Global Privacy Control. Reports require editor authorization and ten events per device, action and article over 28 calendar days. Counts can include repeat activity and are not unique reader totals. Existing performance histograms remain separate. Deletion runs on successful ingestion.

The editorial desk is shown after an authorized metrics response. Original and revised paragraphs, comparison decisions, checklist and source references stay in the tab. Separate paragraphs with a blank line. Export before leaving. Exported drafts are private, marked hold and needs_review. Duplicate suggestions check titles and slugs. Use the weekly intake gate for authoritative checks. A checkbox does not publish, capture a website or prove a backup. Follow EDITORIAL_INTAKE_WORKFLOW.md for asset preservation, review, preview and release. Never commit private drafts, receipts or contact information.

## Phase 3 · 2026-12-23 · archive maintainer

Open /explore#guides for twelve topics and eight series. Keys in lib/guide.json use a Bengali topic or the first installment slug. Keep English labels stable because they form the URL. /bibliography lists published works by first date and includes additional editions. The weekly selection rotates through curated guides using the Dhaka calendar. The passport essay also appears under travel.

Search supports a curated vocabulary of Roman spellings and equivalents, limited single-edit suggestions, double-quoted phrases, minus terms and inclusive edition dates. Exactness is after normalization. Exact phrase and exclusion searches require the server. Historical assistant results quote dated passages, with no inferred opinions. Run npm run evaluate:search for the 64-case regression set, plus the Phase 3 tests for mixed-script retrieval.

Article research controls export RIS or BibTeX. Speech uses an installed local Bengali voice. The installable offline reader at /offline/read uses its own service worker scope and caches six static assets including Noto Serif Bengali (SIL OFL in public/offline/OFL.txt). Only explicitly saved illustrations use the separate zea-art-1 cache. Refresh copies using the offline shelf update button while connected. Delete copies in the offline reader. Browser storage clearing can remove them. Shared library fragments contain up to ten published bookmark slugs. The reader can inspect the link before sharing.

Thirty symbolic illustrations in public/articles/illustrations use the Phase 2 palette. lib/pilot.json maps each image and alt text. Keep the original newspaper files in the preservation library. Never label generated art as publisher photography.

## Capacity and operations

The build checks all static article snapshots. Requests use the same application catalog and per-response nonce renderer. Only generated delivery copies of large PNG and WebP assets are optimized, with unchanged dimensions. Source maps stay local. The image cache uses content digests. Change its version if compression settings change. Production builds intentionally regenerate all pages to validate every route.

Check output/capacity/latest.json after npm run build. The 1,000 and 1,250 row fixture indexes run only in memory. Forecasts depend on the asset mix and report a warning at 90 percent. They are neither hosted load tests nor guarantees. Real builds retain hard limits. Run node --import ./scripts/register-typescript.mjs scripts/desk-report.mjs after building in the preservation checkout. Load output/desk/report.json in the authorized dashboard. GitHub status uses the most recent completed workflow available via gh. A dash means unavailable. Inspect the timestamp, short SHA, and private pairs list before acting. The heuristic flags shared passages for human review. No work is merged automatically.


## Phase 4 · Editorial and reader tools
The archive maintainer curates the latest-column feature, selected readings, ten timeline entries and reading editions in lib/reading-editions.json. The years mark publication. After editing included works or changing permissions, recheck distribution rights and regenerate permitted downloads with Node, Playwright Chromium and Python via `node --import ./scripts/register-typescript.mjs scripts/reading-editions.mjs`. Check the contents, links, Bengali rendering and publication details before release. The build blocks unpublished or restricted selections.
The assistant supports quoted titles and session follow-ups. The evaluation adds 96 title lookups to the prior 64 cases. It measures retrieval and abstention. The desk groups eligible reading events after the ten-event privacy threshold. Monthly reports include local discovery health where available.

## Phase 5 · Reading and recovery

The maintainer owns this process. Use the normal npm build, which assembles the verified compressed reading catalog before Vinext runs. Rebuild after every source change. Content-addressed caches are disposable. The source manuscripts stay in Git. Monitor output/capacity/latest.json before release.

Open /explore#books for eight books. After editing a selected work, regenerate the editions. On article pages select a quotation to annotate its paragraph. Notes are device-local and may disappear when clearing browser storage. Readers can remove individual notes. Shared keywords generate chronological paths. The comparison opens the public text in two panes. Name links use literal mentions only. No position or relationship is inferred. Audio depends on a local Bengali voice.

For an independent public reading export run `node --import ./scripts/register-typescript.mjs scripts/portable-library.mjs <new-directory>`. Zip that directory, unpack into an empty directory, compare SHA-256 for every entry in manifest.json, and open index.html offline. Retain the ZIP privately. Only permitted published reading copies, covers, books and catalog data are included. Use Git for application restoration and the separate encrypted backup workflow for private data.

## Phase 6

The archive accepts Bengali date ranges and publication requests through Enter or the suggested action. Multiple selections are alternatives within a category and intersections across categories. Saved searches, paragraph notes and favorites are local. Clear them before sharing a device. The assistant expands published passages and reports missing answers only in aggregate categories. Its ranking evaluation tests retrieval and abstention, not generated prose.

Publication charts use exact primary dates on entries explicitly marked verified in the existing quality ledger. Counts of topics, literal mentions and words cover published text and exclude the unpublished record. Mention counts describe columns mentioning a term, not total occurrences. See FAMILY_HANDBOOK.md for continuity.

## Phase 12 · Transfer and review

Use the full backup on /library to move reader settings, bookmark folders, saved searches, history, favorites, selected text copies and paragraph notes. Save a backup before replacing another library. Close other tabs first. Preview the file and choose either a merge that keeps local reading settings or a full replacement after confirmation. During a merge, choose which conflicting folders, positions and offline copies to keep. Both versions of a changed note survive. The most recent recorded day comes first, with undated entries at the end. Undo is available on this page until the library changes again.

The optional passphrase requires 12 characters. Without it the JSON is readable. The site cannot recover lost passphrases. Keep files private. Covers can be fetched again from /offline/read. Browser and installed app storage may differ. Install through the browser menu or iOS Share → Add to Home Screen. Available storage is an origin estimate, not a localStorage guarantee.

The notebook searches saved text locally. Newly recorded history uses Dhaka days. Earlier entries have no invented date. Reading suggestions use recent topics on this device and direct keyword overlap. Chronological links do not assert changes of opinion. Use Escape or the normal reading control to exit quiet mode.

Editors open the review section of the authenticated desk and load reports/phase10/context.json. Decisions stay on that browser separately from reader data. Export the decision journal after each session. Reopen the exported journal to continue or reverse decisions. Preserve its immutable record by running `node --import ./scripts/register-typescript.mjs scripts/archive-decisions.mjs FILE` and reviewing and committing the resulting content-addressed file under reports/phase12/decisions. Check current text against the recorded context before applying any approved wording. Rebuild the affected annual and thematic PDF and EPUB files and verify paragraph links. Decisions never publish directly.

Column covers use a caption-free 3:2 frame on the homepage, article and portable copy. Keep descriptions and illustration provenance in the catalog. Book and memory captions are separate.

## Phase 13 · Returning readers and editorial review

Archive maintainer · baseline 351

On the homepage, open নতুন লেখার খবর নিন to filter the last 7 or 30 Dhaka calendar days by subject. The undated material stays out of these lists. Use the RSS link for all subjects in an independent feed reader. A device alert requires consent and runs on the next homepage visit, with no external mailing service or background push. Turn it off in the same panel. Snapshot IDs, the subject, interval and opt-in are browser-local zea-return-13 and zea-alert-13 settings outside library backups. Clearing site data resets them. A renamed slug may count as an addition.

In Explore choose a subject or publication above the year chart. Compare the earliest and latest exact dates for the selected subject across years. The chart counts primary records. To share a card select text in one article paragraph and optionally check the QR box. Codes point to public paragraph links. Notes stay private.

After a build, run node --import ./scripts/register-typescript.mjs scripts/desk-report.mjs and load output/desk/report.json in the authorized dashboard. Import the discovery queue separately. The stage filters count imported records only. Check suspected matches before approval and export the decision journal. No decision publishes automatically.

The build also produces output/desk/covers.json. Review original files outside 3:2, below 600 by 400, over 300 KiB, duplicate bytes or low edge detail. These are hints. Never replace an original on a heuristic alone. Missing artwork blocks the build. Existing delivery compression and caption-free frames remain in use.

## Shared navigation and section layout · archive maintainer

Use the home section links to jump to the latest column, recent articles, library, subjects or the author’s picks. The desktop আরও menu includes books, bibliography, statistics and policies. On small screens use the five destinations along the bottom. আরও also contains the collection, author and memory links there. Escape closes the panel and returns focus to its trigger. Clicking outside or moving focus away dismisses it. The book shortcut opens /explore#books.

Maintain both menus in components/site-menu.tsx. Shared rules in app/navigation.css are scoped to screen layouts. Check narrow screens, enlarged text, keyboard use, night and quiet modes, and print when changing navigation. The independent offline reader uses public/offline/reader.css and cache v5.

## Phase 14 · Reading and archive controls

The archive maintainer owns the shared screen rules in app/phase14.css. Use the title, section, surface, text and accent variables in all three themes. Respect reader type settings, reduced motion and print styles.

- Keep save, reading settings, sharing, more actions and notes together. Use পড়ার ধরন for type, spacing, easy reading and quiet mode. আরও includes listening, in-article search, series, copying, printing and library tools. Escape closes open controls. The article ending provides shortcuts back to results and to sharing.
- Archive filters can be removed individually. The illustrated list is optional. Its local preference persists across visits. Only fetch archive-art.json for that view. Test cover decoding after packaging. The return link uses a matching archive URL, result count, order and article in session storage for up to an hour. Clearing storage resets this convenience.
- The assistant can be hidden for the session and reopened from আরও. Check that navigation and quote controls remain usable.
- Run e2e/phase14.spec.ts alongside the existing reader, accessibility, navigation and search journeys. Check small widths at 200% text, plus day, night and sepia settings.

## Phase 15 · Discovery and personal reading

Owner — archive maintainer. The archive offers suggestions without modifying the query. Spelling alternatives are suggestions only. Matching passage links use the existing paragraph map. The reader can move between best-matching paragraphs or close the controls. In-text search remains available under আরও. The last five searches opened in the tab are kept in session storage and can be cleared from the empty search screen. They stay outside the portable library.

Related links use the existing subject and weighted text index, including shared names. The reader's device favors unread choices within the shortlist. Earlier and later labels require known dates. No recommendation implies a change in the author's position.

In /explore#perspectives choose a subject, expand years, and select two works for comparison. Excerpts load on request. /explore#terms lists subjects and the six owner-approved notes from lib/terms15.ts. Review new explanations with the owner before adding them. The assistant handles vocabulary questions locally and labels them as archive notes. Author quotations and year comparisons still use the existing evidence rules and limits.

The library groups reading history and saved works using the existing 98% completion threshold. A saved, unfinished article is in the queue. The note and quote shortcut opens the existing searchable collection. Backups, offline controls and private storage remain unchanged. Quote cards use 1200 px width and a choice of 900, 1200 or 1500 px height. QR codes refer to public paragraphs.

### Editorial checks

The release build writes advisory JSON under output/editorial. Review intake15.json for contact details, bylines, date/edition fields, paragraph identifiers, part labels, punctuation and overlapping articles. Overlap compares exact six-word sequences with at least 20 in common covering 55% of the smaller work. Check cover-review.json for small and non-3:2 source images. Both reports stay out of deployment and Git. These heuristics can flag intentional writing and legacy artwork. The editor decides whether to change anything. Existing permanent-link checks and rendered edition checks remain in force.

The আরও menu uses a single grid column on both navigation bars. Each link occupies a full row with a trailing chevron. Keep the separate assistant action and verify the row geometry in day and night mode with e2e/navigation.spec.ts.

The লেখকের বাছাই section keeps the #editors-picks bookmark. The sixth homepage slot is selected independently of the archive and subject guides.

### Related reading · release 358

Each article has a single এই প্রসঙ্গে আরও পড়ুন section. It opens with three recommendations. Expanding replaces those rows with a chronological list of keyword matches and related recommendations, grouped by article slug. Use the topic selector to narrow the list and the inline comparison to read two texts together. Show six more at a time. Collapsing restores the initial three and clears the comparison and filters.

In release 359 both lists show the primary publication and Bengali date under each title. Shared terms still drive matching and topic filters. Completed articles retain their reading status.

### Phase 16 · release 360

See [Phase 16](PHASE16.md) for the feature checklist. Collections and library navigation follow URL fragments. Topic guides remember the number of visible entries within the browser tab. Book readers can switch between individual chapters and continuous reading. An explicit chapter link takes precedence over a remembered chapter. Saved articles, history, backups and notes use the existing storage formats. No provenance review or attachment reclassification is included.
