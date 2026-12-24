# Permanent citations · v1

Archive maintainer · 24 December 2026

The initial registry assigns existing public IDs to all 4,467 paragraphs. Original IDs survive matching text moves across sections. The build checks the ledger and runtime mapping. Never reinitialize the ledger. Keep source evidence and prior Git history intact.

For a new article or an authorized revision prepare a local JSON object keyed by slug. Within the slug, map each new one-based section-position to its prior ID for an approved copy correction, or to "new" for a new paragraph. Map removed IDs to "retire". Use an empty object for an entirely new article. Resolve ambiguous duplicate occurrences explicitly. Do not transfer an ID to a different idea.

Example for a changed first paragraph, inserted second paragraph and retired third ID

```json
{"example-slug":{"1-1":"p-1-1","1-2":"new","p-1-3":"retire"}}
```

Run `node --import ./scripts/register-typescript.mjs scripts/check-paragraphs.mjs --apply=decisions.json` from the root with the actual decision file. Inspect both registry and map diffs against the text. Repeat without --apply and run the build. Commit both outputs with the corresponding authorized article edit. Newly assigned IDs use p-0-N and are never recycled. Retired fragments display a notice. A missing or ambiguous quotation keeps the reader’s local note without a misleading link.
