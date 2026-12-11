import type {ArchiveArticle} from './articles';
import corrections from '../reports/catalog-quality-2026-12/corrections.json' with {type:'json'};
type Edit={field:string;before:string;after:string;occurrences:number;reason:string};
const edits=corrections as Record<string,Edit[]>;
// Later audit corrections are separate from the frozen historical review.
// Exact source guards prevent applying an approved name to unrelated content.
export function applyCatalogCopyEdits(article:ArchiveArticle,reverse=false):ArchiveArticle{
 const changes=edits[article.slug];if(!changes)return article;
 const result={...article};
 for(const edit of changes){
  if(edit.field!=='author'||edit.occurrences!==1)throw Error('Unsupported catalog correction '+article.slug);
  const before=reverse?edit.after:edit.before,after=reverse?edit.before:edit.after;
  if(result.author!==before)throw Error('Catalog correction source drift '+article.slug);
  result.author=after;
 }
 return result;
}
export const restoreCatalogCopyEdits=(article:ArchiveArticle)=>applyCatalogCopyEdits(article,true);
