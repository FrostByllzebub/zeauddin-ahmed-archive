import type {ArchiveArticle} from './articles';
import corrections from '../reports/catalog-quality-2026-12/corrections.json' with {type:'json'};
import {applyCopyEdits} from './bengali-copy-edit';
import {catalogSourceFieldToCurrentField} from './catalog-cleanup';
type Edit={field:string;before:string;after:string;occurrences:number;reason:string};
const edits=corrections as Record<string,Edit[]>;
// Later audit corrections are separate from the frozen historical review.
// Exact source guards prevent applying an approved name to unrelated content.
export function applyCatalogCopyEdits(article:ArchiveArticle,reverse=false):ArchiveArticle{
 const changes=edits[article.slug];if(!changes)return article;
 let result={...article};
 // Undo the newest approval first when a later revision includes earlier edits.
 for(const edit of reverse?[...changes].reverse():changes){
  const before=reverse?edit.after:edit.before,after=reverse?edit.before:edit.after;
  if(edit.field==='author'){
   if(edit.occurrences!==1||result.author!==before)throw Error('Catalog correction source drift '+article.slug);
   result.author=after;
  }else result=applyCopyEdits(result,[{...edit,field:catalogSourceFieldToCurrentField(result,edit.field),before,after}]);
 }
 return result;
}
export const restoreCatalogCopyEdits=(article:ArchiveArticle)=>applyCatalogCopyEdits(article,true);
