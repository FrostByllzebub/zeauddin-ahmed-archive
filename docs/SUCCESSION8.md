# Independent archive recovery · v8

The site owner appoints the next maintainer and retains registrar, GitHub, hosting and email recovery access. Keep recovery codes in a family-controlled password manager. This document contains no account secrets. The owner should record the actual registrar, expiry, billing contact, auto-renewal and backup custodian privately. Confirm them quarterly and 60 days before expiry. These details are unresolved until checked against the accounts.

## Reading without hosting

Extract reading.zip into an empty directory and open index.html. Search runs in the browser without a network connection. The subject guides, series and collections are available under explore.html. Each public reading copy includes an image, publication labels and a Markdown companion. Use catalog.json for migration, bibliography.csv for spreadsheets, annual for EPUB and citations, and preservation.json for capture status. The register is an index. Publisher binaries remain in the separately controlled preservation library. Private submissions, analytics and the online assistant do not belong in this public snapshot.

## Annual handover

At year end keep the final monthly snapshot and its independently stored SHA-256 digest on two family-controlled storage devices. Run `node --import ./scripts/register-typescript.mjs scripts/snapshot.mjs` on a clean checkout with locked dependencies and Python installed. Keep the dated directory outside Git. Validate the ZIP digest against the other device, extract to a new directory, check manifest counts and hashes, and try a full-text search with the network disabled. Keep the previous known-good release during recovery. Run the private recovery workflow separately. Never place private files or publisher evidence under the public web root.

## Migration

For a read-only emergency site, serve the extracted public reading package from a static HTTPS host. Map /articles/<slug> to /<slug>.html and retain legacy redirects from the repository. The emergency reader is a separate layout. It does not provide the full online application. For a complete migration, restore the repository at the validated commit, build with locked dependencies, recreate protected identity and database/object storage bindings on isolated staging, restore private data only into restricted storage, and test before changing DNS. Preserve MX, TXT and other unrelated records. Save the previous DNS target, lower TTL in advance, test HTTPS, feeds, mobile and redirects, then cut over and monitor. Restore the prior target and release if checks fail. Do not retire the old provider until access, billing and backups have been independently confirmed.

Search Console and Bing Webmaster Tools coverage require verified owner access. The maintainer should review coverage and submit the canonical sitemap after any migration. Automated link checks cannot establish search-engine indexing.
