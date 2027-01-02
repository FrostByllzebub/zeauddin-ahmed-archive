# Phase 24 · Reading precision and context

Archive maintainers own this guide. The starting point is production version 374
and GitHub main at faa56e7. The private staging baseline is version 62.
Keep article text, paragraph IDs, all existing reader actions and the hidden
gallery intact. Provenance work stays postponed and the three unresolved
Facebook attachments stay flagged. Phase 10 continues on its existing schedule
and budget.

## Find and resume

- Open an archive match and check the original Bengali wording in context.
  Move by paragraph or by occurrence. Returning to the results should restore
  the active query, filters and focus. Standalone paragraph links also work.
- Use the in-article finder with Bengali spelling variants, Banglish, numbers
  and multiple quoted phrases. Quoted groups require whole words. For example,
  a search for "বাংলাদেশ ব্যাংক" should skip বাংলাদেশ ব্যাংকে.
- Marks are temporary. A browser with no highlight registry uses plain text
  marks. Without grapheme segmentation, highlight the whole matching word.
- When available, save a character offset within the stable paragraph.
  Reopen from recent reading after changing font or viewport. Older positions
  still work. Stop aligning once the reader takes control. An older tab must
  respect a history import or removal made in another tab.
- Open both ends of a series. Check the part number, adjacent links and
  full list in both themes.

## Library and privacy

Preview a full backup before merging. Check both variants of a changed note,
choose between conflicting positions and folders, and verify the result.
A merge that exceeds storage limits must stop. Full replacement remains a
separate choice. Undo is available on the current page until the library
changes again. Export time records creation in the browser. The browser
cannot establish that a file was saved to disk or copied elsewhere.
Keep exports and review files private.

## Evidence and review

Use uninterrupted excerpts from one paragraph. Preserve attribution and
nearby qualifications. Where a safe passage is unavailable, check the search
fallback and original article links. Use local fixtures for regression tests.
Offline replay of existing answers measures changes to the available
selections. Only the separate live review can measure new answer quality.

In the editorial desk, sort by urgency, review the flagged passage and mark a
finding confirmed or dismissed. Save the private review file before ending
the session. Review states apply to the matching revision. New submissions
are screened for duplicate titles, bylines, contact details and stray links.
Check both versions and the reason for each proposed edit. The desk does
not apply changes to the public archive.

## Release checks

Run `npm run check:repository`, `npm run lint`, `npm run build` and
`npm run test:browser`. The search benchmark requires 4,000 distinct phrases
plus wrong-year controls. Check at least 600 unit tests and 1,400 browser
cases, the 1,250-article size projection under 175 MiB, internal links,
critical accessibility violations and the publication fingerprint.
Browser coverage uses emulated devices. Follow [release safety](RELEASE_SAFETY.md)
for GitHub validation, private staging, rollback and post-release checks.

## Local QA record · 30 December 2026

The final build passed 650 unit tests. The search check covered 4,055 distinct
passages and 507 wrong-year controls. All 146 bank results retained an excerpt
and paragraph link for both `bank -"খেলাপি ঋণ"` and `ব্যাংক -"খেলাপি ঋণ"`.
The rendered audit found no broken links among 18,611 internal links and no
orphaned pages in 548 documents. All 4,479 paragraph IDs were verified.
The build occupied 68.2 MiB. The estimate for 1,250 articles was 154.71 MiB.

The related-reading benchmark met its 98% minimum with 105 of 106 matches.
The archive maintainer should review the recommendations for “ভিন্নমতের ভয়,
নির্বাচনের দোলাচল ও অন্তর্বর্তী সরকারের কৌশলী অবস্থান” with the next relevance
review. None of the suggested articles belonged to its benchmark group.
The benchmark groups and article text were left intact.

The offline replay covered 76 earlier responses. The 55 accepted selections
remained available. The 21 previously flagged combinations could no longer
be selected unchanged. This does not establish the quality of replacement
answers from the live model.

The initial full browser run had 1,418 passes, 12 failures and two planned
skips. A 300-case rerun cleared all 12 original failures and found low night
contrast on the new match counter in each of the four browsers. After the
color fix all 108 checks in the final targeted run passed. Using the latest
result per browser and case gives 1,450 passes and two intentional skips.
QR downloads are exercised on both Chromium profiles only. A clean full
GitHub run for the exact commit is still required before release.

## Follow-up checks · 1 January 2027

An older tab now waits for a reading gesture and actual movement before
writing a new position after a history import or erasure. Merged positions
use the newest known reading day first. The backup reminder tracks local
changes, including removal of the last saved item.

The archive uses the same corrected Banglish lookup for results, excerpts
and paragraph jumps. Quoted searches check overlapping candidate starts.
The editorial desk checks the selected text and measures the review file in
UTF-8 bytes so a Bengali correction reason cannot make it too large to reopen.
Release source checks normalize line endings in the web manifest and the
two bibliography formats across Windows and Linux.

The build passed 665 unit tests and the search evaluation passed 1,024 cases.
The offline selection check inspected 715 questions and found no unsupported
citations among 1,556 single and 3,272 paired choices. For 28 questions
the assistant had no safe quote and could offer article links instead.

Offline replay of 97 independently reviewed responses retained all 70
accepted selections and blocked all 27 previously flagged combinations
from being reused unchanged. This test checks eligibility only. New answers
still need independent review under the existing Phase 10 schedule.

[GitHub validation on the first candidate](https://github.com/FrostByllzebub/zeauddin-ahmed-archive/actions/runs/53217337821)
stopped at the dependency advisory check. The website maintainer owns the
patch review and must obtain a passing run for the release commit before
promotion. Private staging baseline 62 passed all 13 checks.

## Browser follow-up · 2 January 2027

Two full local runs each passed 1,453 cases with two planned QR skips and
one mobile WebKit timeout. The first timeout affected the homepage section
link. The second affected the library settings tab at 320 pixels. The tests
now wait for the reader controls and fonts, verify the intended fragment or
active tab and check that the destination is usable. All 84 repeated checks
of these journeys and narrow-screen search passed across four profiles.
No retries or longer timeouts were added to the release suite.

Production 374 passed 25 read-only checks. This describes the baseline.
The dependency gate, full clean GitHub run, staged candidate, rollback
rehearsal and production promotion remain separate release requirements.
