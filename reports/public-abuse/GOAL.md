# Public submission and assistant abuse protection

Owner: website maintainer. Started 23 December 2026. Status: in progress.
Provenance verification remains postponed.

- [x] Inspect existing form, image, receipt, quota and origin protections; record baseline gaps.
- [x] Add bounded pre-work admission, atomic shared budgets and privacy-preserving identifiers without schema changes.
- [x] Harden multipart/body validation, content deduplication, photo decoding and storage reservations.
- [ ] Verify malformed requests, concurrency, retry safety, access denial, monitoring and accessible Bengali failures.
- [ ] Run full tests/build and browser journeys; verify exact frozen payload in private staging and code rollback compatibility.
- [ ] Pass exact-code CI/promotion gate, deploy production, verify live behavior, push GitHub and record completion.

Baseline: production version326; private staging version4. Runtime source fingerprint `6ca7267e01f9dc7111fcd969c8fb8f458bc162c4f3f5fc4c11c307d0c2d50aaa`.

Existing protections retained: origin enforcement, hidden honeypot, 6 MiB streamed multipart cap, 5 MiB photo cap, 4 MP decoded-image limit, metadata removal, private editorial review, consent/receipt withdrawal, server-only AI credentials, bounded/cited evidence selection and 50 provider attempts/day.

Gaps: form rate checks followed parsing; public search fallback and invalid requests bypassed assistant client admission; denied AI clients consumed global slots; global form/photo/storage budgets were not atomic; only identical retry keys deduplicated submissions. Changes and deployment evidence are recorded here; no private submissions or credentials belong in this directory.
