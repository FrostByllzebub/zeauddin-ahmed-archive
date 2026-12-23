# Maintaining জিয়ার দৃষ্টিতে · edition 1

The family appoints the archive maintainer. The owner retains publication decisions, account recovery and domain renewal. Keep credentials in the owner's password manager. Never send them with a site export.

## Weekly review

1. Read the 9 AM local column watch. On Mondays it also reports leads and editorial gaps. If the computer was off, rerun the watch from the normal publication checkout using the instructions in ../EDITORIAL_INTAKE_WORKFLOW.md.
2. Open the private /admin page. Under সম্পাদনার তালিকা first load the most recent editorial-board.json and then the current queue.json. Enter the reason for each decision. Save the updated file privately before closing the tab. The board records decisions only. It does not change the public website.
3. For each candidate check alternate headlines and prior matches. Preserve the original URL, publication date, manuscript and publisher captures. Review differences paragraph by paragraph and export the review file. Keep the earliest confirmed publication as primary. Add later confirmed versions as dated notices. Never publish a draft without approval.
4. Read report.json under আর্কাইভের স্বাস্থ্য. A missing public capture is a prompt to check the private inventory. Do not assume a missing original. Keep historical verification and the three attachment flags on hold.
5. Check the most recent GitHub validation and backup reports. Follow RELEASE_SAFETY.md for website changes and AUTOMATED_BACKUPS.md for private recovery.

## Monthly continuity check

The device watch runs scripts/snapshot.mjs on day one. If missed, run the following in the current production checkout with Node, installed dependencies and Python available.

    node --import ./scripts/register-typescript.mjs scripts/snapshot.mjs

The sibling reading-snapshots folder contains dated directories. Keep reading.zip and its printed SHA-256 on separate family-controlled storage. Open the extracted index.html in a clean browser without internet. Test an older article, a cover and a book. Keep several generations. Use private backups separately for submissions and photographs.

## Moving or restoring the website

The public code repository is FrostByllzebub/zeauddin-ahmed-archive on GitHub. Production zeauddinahmed.com uses Sites hosting. Cloudflare supplies optional assistant services. Domain registrar, recovery contacts and renewal arrangements must be checked in the owner's account records. Record their locations privately. Account MFA review remains deferred.

For an emergency reading copy, unpack a verified ZIP into an empty directory and serve its contents from any static host after checking publication permissions. Preserve relative file paths. The portable pages work without logins, external fonts, a database or a model. Their filenames differ from the main site. Map /articles/<slug> to /<slug>.html before moving a domain. The static copy has no submissions, assistant, user history or editorial dashboard.

For the complete application start from the last known good GitHub commit and lockfile. Use the documented isolated staging configuration, provision new secret bindings privately, and test private restoration in isolation. Check release identity, article URLs, redirects, TLS, backup recovery and rollback before changing DNS. Preserve the old hosting service and DNS configuration until the replacement passes checks. Never point tests at live private records.
