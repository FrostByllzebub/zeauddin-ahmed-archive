import type {ArchiveArticle} from './articles';
import reconciliations from '../reports/catalog-quality-2026-12/provenance-reconciliations.json' with {type:'json'};

type Reconciliation={
 before:Pick<ArchiveArticle,'authorNote'|'publishedAt'|'publication'|'section'|'originalUrl'>&Partial<Pick<ArchiveArticle,'printedPublishedAt'|'hideOriginalSource'>>;
 after:{authorNote:string;section?:string};
};
const entries=reconciliations.entries as Record<string,Reconciliation>;
const protectedFields=['authorNote','publishedAt','publication','section','originalUrl'] as const;

// Current provenance is separate from frozen intake. Exact guards preserve
// identity, primary dates and source URLs while correcting recorded notes.
export function applyCatalogProvenance(article:ArchiveArticle):ArchiveArticle{
 const reconciliation=entries[article.slug];
 if(reconciliation){
  for(const field of protectedFields){
   if(article[field]!==reconciliation.before[field])throw Error('Catalog provenance source drift: '+article.slug+'/'+field);
  }
  for(const field of ['printedPublishedAt','hideOriginalSource'] as const){
   if(Object.hasOwn(reconciliation.before,field)&&article[field]!==reconciliation.before[field])throw Error('Catalog provenance source drift: '+article.slug+'/'+field);
  }
  if(Object.keys(reconciliation.after).some(field=>field!=='authorNote'&&field!=='section'))throw Error('Protected provenance output field: '+article.slug);
  return {...article,...reconciliation.after};
 }
 if(article.slug!=='2026-02-21-bnp-pass-jamat-o-pass')return article;
 const before='User-provided complete column text identifies the দৈনিক সংবাদ publication. The attachment heading says ২১ ফেব্রুয়ারি ২০২৫, while the supplied Sangbad URL and the article context indicate ২১ ফেব্রুয়ারি ২০২৬; the catalog records ২০২৬ pending owner confirmation.';
 if(article.authorNote!==before||article.publishedAt!=='2026-02-21')throw Error('Owner-confirmed provenance source drift: '+article.slug);
 return {...article,authorNote:'User-provided complete column text identifies the দৈনিক সংবাদ publication. The attachment heading says ২১ ফেব্রুয়ারি ২০২৫; the owner explicitly confirmed ২১ ফেব্রুয়ারি ২০২৬ as the online publication date on 2026-12-11. The supplied heading discrepancy remains in source history. The current publisher URL serves a generic opinion page and cannot independently verify the historical date.'};
}
