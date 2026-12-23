# Independent archive recovery · v9

The site owner appoints the next maintainer and retains registrar, GitHub, hosting and email recovery access. Keep recovery codes in a family-controlled password manager. This document contains no account secrets. The owner should record the actual registrar, expiry, billing contact, auto-renewal and backup custodian privately. Confirm them quarterly and 60 days before expiry. These details are unresolved until checked against the accounts.

## Reading without hosting

Extract reading.zip into an empty directory and open index.html. Search runs in the browser without a network connection. The subject guides, series and collections are available under explore.html. Each public reading copy includes an image, publication labels and a Markdown companion. Use catalog.json for migration, bibliography.csv for spreadsheets, annual for EPUB and citations, and preservation.json for capture status. The register is an index. Publisher binaries remain in the separately controlled preservation library. Private submissions, analytics and the online assistant do not belong in this public snapshot.

## Annual handover

At year end keep the final monthly snapshot and its independently stored SHA-256 digest on two family-controlled storage devices. Run `node --import ./scripts/register-typescript.mjs scripts/snapshot.mjs` on a clean checkout with locked dependencies and Python installed. Keep the dated directory outside Git. Validate the ZIP digest against the other device, extract to a new directory, check manifest counts and hashes, and try a full-text search with the network disabled. Keep the previous known-good release during recovery. Run the private recovery workflow separately. Never place private files or publisher evidence under the public web root.

## Migration

For a read-only emergency site, serve the extracted public reading package from a static HTTPS host. Map /articles/<slug> to /<slug>.html and retain legacy redirects from the repository. The emergency reader is a separate layout. It does not provide the full online application. For a complete migration, restore the repository at the validated commit, build with locked dependencies, recreate protected identity and database/object storage bindings on isolated staging, restore private data only into restricted storage, and test before changing DNS. Preserve MX, TXT and other unrelated records. Save the previous DNS target, lower TTL in advance, test HTTPS, feeds, mobile and redirects, then cut over and monitor. Restore the prior target and release if checks fail. Do not retire the old provider until access, billing and backups have been independently confirmed.

Search Console and Bing Webmaster Tools coverage require verified owner access. The maintainer should review coverage and submit the canonical sitemap after any migration. Automated link checks cannot establish search-engine indexing.

## Phase 9 · annual public copy

The archive owner runs Annual public reading copy manually after major migrations. It also runs each January 1 UTC. Download the GitHub artifact within 30 days, extract it into an empty directory and run node scripts/verify-snapshot.mjs PATH. Keep two owner-controlled copies on separate media, including one offline. Keep the manifest digest separately. Repeat verification each quarter and open sample files offline. A checksum verifies consistency with that manifest. Preserve the trusted copy of the manifest independently.

The release workflow rebuilds and checks a disposable public copy on every release. The encrypted private backup has a separate daily recovery drill. Only the owner should authorize changing provider, spending or release access. Review domain renewal fees, storage usage, CI minutes and the AI free quota each quarter. Record actual fees privately with the billing owner.

## উত্তরাধিকারীর করণীয়

১। প্রতি জানুয়ারিতে GitHub থেকে Annual public reading copy নামিয়ে ৩০ দিনের মধ্যে দুটি আলাদা জায়গায় রাখুন। একটি কপি ইন্টারনেট থেকে বিচ্ছিন্ন রাখুন। ফাইল খুলে index.html থেকে বাংলা লেখা খুঁজুন।

২। প্রতি তিন মাসে যাচাইয়ের কমান্ড চালান। কোনো ফাইল না মিললে পুরোনো কপি অক্ষত রাখুন। আলাদা ফোল্ডারে আরেকটি কপি খুলে পরীক্ষা করুন। ব্যক্তিগত স্মৃতি ও ছবি কখনো প্রকাশ্য কপিতে রাখবেন না।

৩। নতুন কলামের মূল লেখা, প্রকাশনার তারিখ ও অনুমতি দেখুন। প্রকাশকের পাতা, পিডিএফ ও ছবি খুলে মিলিয়ে নিন। একই লেখার প্রথম নিশ্চিত প্রকাশকে মূল তারিখ রাখুন। অন্য প্রকাশনার নাম ও তারিখ উল্লেখ করুন। সন্দেহ থাকলে সম্পাদকের সিদ্ধান্তের জন্য অপেক্ষা করুন।

৪। ডোমেইন নবায়ন, হোস্টিং, GitHub ও ইমেইলের দায়িত্ব লিখে রাখুন। পাসওয়ার্ড ব্যক্তিগত ভল্টে রাখুন। হোস্টিং বদলালে আগে পরীক্ষামূলক সাইটে লেখা, ছবি ও লিংক মিলিয়ে নিন। সমস্যা হলে আগের সংস্করণ ফিরিয়ে আনুন।
