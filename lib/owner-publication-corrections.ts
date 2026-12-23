import type { ArchiveArticle } from './articles';
import corrections from '../reports/owner-publication-corrections-2026-12-23/corrections.json' with {type:'json'};

// Apply explicit owner decisions after frozen source/provenance overlays. Dates,
// source URLs and manuscript records remain untouched and auditable.
export function applyOwnerPublicationCorrection(article: ArchiveArticle): ArchiveArticle {
  const correction = corrections.records.find(row => row.slug === article.slug);
  if (!correction) return article;
  if (article.publication !== correction.before || article.publishedAt !== correction.publishedAt || article.originalUrl !== correction.originalUrl) {
    throw Error('Owner publication correction source drift: '+article.slug);
  }
  return {...article, publication: correction.after,
    authorNote: 'Owner explicitly confirmed সাম্প্রতিক দেশকাল as the publication on 2026-12-23. Publication date and original URL retained. Prior intake and provenance notes remain in audit history; this decision does not independently certify current publisher-page availability.'};
}
