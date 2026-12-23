import type { ArchiveArticle } from './articles';
import corrections from '../reports/owner-publication-corrections-2026-12-23/corrections.json' with {type:'json'};

// Apply explicit owner decisions after frozen source/provenance overlays. Dates,
// source URLs and manuscript records remain untouched and auditable.
export function applyOwnerPublicationCorrection(article: ArchiveArticle): ArchiveArticle {
  if (article.slug === '2023-03-09-imf-er-rin-o-shart') {
    if (article.publication !== 'সাম্প্রতিক দেশকাল' || article.publishedAt !== '2023-03-09' ||
        article.originalUrl !== 'https://www.shampratikdeshkal.com/opinion/105683' || article.printedPublishedAt !== undefined) {
      throw Error('Earliest publication source drift: ' + article.slug);
    }
    return {...article, publication: 'সংবাদ', publishedAt: '2023-02-25', publishedDateLabel: '২৫ ফেব্রুয়ারি ২০২৩',
      printedPublishedAt: '2023-02-26', originalUrl: '',
      authorNote: 'Owner confirms Sangbad online publication on 2023-02-25 and print publication on 2023-02-26, supported by the preserved author announcement. Earliest confirmed publication is primary. Deshkal 2023-03-09 11:57 and its original URL/captures are retained as an additional edition. Sangbad publisher URL remains unrecovered. See reports/earliest-publication-2026-12-23/confirmation.json; frozen intake retained.'};
  }
  const correction = corrections.records.find(row => row.slug === article.slug);
  if (!correction) return article;
  if (article.publication !== correction.before || article.publishedAt !== correction.publishedAt || article.originalUrl !== correction.originalUrl) {
    throw Error('Owner publication correction source drift: '+article.slug);
  }
  return {...article, publication: correction.after,
    authorNote: 'Owner explicitly confirmed সাম্প্রতিক দেশকাল as the publication on 2026-12-23. Publication date and original URL retained. Prior intake and provenance notes remain in audit history; this decision does not independently certify current publisher-page availability.'};
}
