# Original publisher preservation

Owner: archive maintainer. Audit completed: 2026-11-01. Latest source added: 2026-12-10.

The 501-article catalog contains 169 recorded original URLs. The browser audit preserved 125 visible published articles as screenshot/PDF pairs. Another 44 original URLs did not display the matching article after a second browser check. The previously blocked Bangladesh Pratidin article was successfully captured on retry in Edge; no sources remain blocked. The remaining 332 catalog articles have no original URL recorded. No homepage, error page or access challenge is represented as a preserved article.

`manifest.json` records all 169 outcomes. Each captured article has `originals/<slug>/source.jpg`, `source.pdf`, `visible-text.txt` and `provenance.json`. Most PDFs embed unchanged publisher screenshot pixels; the Bangladesh Pratidin retry uses Edge’s native Save as PDF output from its original print page. In either case, they are visual preservation captures, not re-typeset archive articles or publisher-issued native PDFs. For Daily Bangla's infinite related-news feed, captures include the publisher header and full first article column, excluding unrelated subsequent articles. The English-language Views Bangladesh source is retained in English and identified in its record.

These backend preservation assets are tracked in the source repository, outside `public/`, so readers do not download the entire preservation library with the website. `public/source-preservation-status.json` provides a lightweight coverage index. Existing original scans and earlier public captures remain intact.

A second verified copy is stored in the owner's Reference Library under `Articles/Zeauddin Ahmed's Columns/Original Source Captures/`. Preservation does not grant broader reuse rights.

To verify coverage and asset integrity:

```powershell
node --import ./scripts/register-typescript.mjs scripts/validate-source-preservation.mjs
```

For subsequent catalog additions, capture the actual publisher page in the browser, verify its article identity and complete text, save an unchanged screenshot and image-based PDF, and append provenance and hashes. Record blocked/unavailable sources honestly. Recheck original URLs rather than silently substituting an archive transcription. Preserve previously saved captures when a source disappears. Do not bypass security challenges or paywalls.

The Begumpara article retains its existing primary catalog identity. Its `editions/` folders hold the Deshkal source (3 February 2022) and Newsbangla alternate headline (6 February 2022), each with publisher image, screenshot, PDF, visible text and hashes. The Deshkal capture reuses the unobstructed 1 November preservation image; the source and its image were checked again on 6 December. Additional edition captures do not increase the catalog-article or original-URL counts.

The 9 December 2023 India column is one catalog entry with verified Bengali and English Views Bangladesh source links. Both language editions are captured; the English pair is stored under its `editions/` folder. Language editions do not create duplicate catalog articles.
