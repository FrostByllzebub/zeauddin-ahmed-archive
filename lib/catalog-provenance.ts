import type {ArchiveArticle} from './articles';

// Keep the frozen source note intact. Apply only the owner's later explicit
// online-date confirmation, without changing the date or article text.
export function applyCatalogProvenance(article:ArchiveArticle):ArchiveArticle{
 if(article.slug!=='2026-02-21-bnp-pass-jamat-o-pass')return article;
 const before='User-provided complete column text identifies the দৈনিক সংবাদ publication. The attachment heading says ২১ ফেব্রুয়ারি ২০২৫, while the supplied Sangbad URL and the article context indicate ২১ ফেব্রুয়ারি ২০২৬; the catalog records ২০২৬ pending owner confirmation.';
 if(article.authorNote!==before||article.publishedAt!=='2026-02-21')throw Error('Owner-confirmed provenance source drift: '+article.slug);
 return {...article,authorNote:'User-provided complete column text identifies the দৈনিক সংবাদ publication. The attachment heading says ২১ ফেব্রুয়ারি ২০২৫; the owner explicitly confirmed ২১ ফেব্রুয়ারি ২০২৬ as the online publication date on 2026-12-11. The supplied heading discrepancy remains in source history. The current publisher URL serves a generic opinion page and cannot independently verify the historical date.'};
}
