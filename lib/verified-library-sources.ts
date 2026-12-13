import type {ArchiveArticle} from './articles';
import verified from '../reports/catalog-quality-2026-12/verified-library-source-links.json' with {type:'json'};

const entries=new Map(verified.entries.map(entry=>[entry.slug,entry]));
if(entries.size!==verified.entries.length)throw Error('Duplicate institutional source');

// A library copy supports provenance without becoming an invented publisher URL.
export function applyVerifiedLibrarySource(article:ArchiveArticle):ArchiveArticle{
 const entry=entries.get(article.slug);if(!entry)return article;
 for(const field of ['title','author','publication','publishedAt','originalUrl'] as const){
  if(article[field]!==entry.before[field])throw Error('Institutional source identity drift: '+article.slug+'/'+field);
 }
 if((article.displayOriginalUrl??'')!==entry.beforeDisplayOriginalUrl||
    (article.hideOriginalSource??false)!==entry.beforeHideOriginalSource||article.hideOriginalSource){
  throw Error('Institutional source presentation drift: '+article.slug);
 }
 if(!/^https:\/\/library\.parliament\.gov\.bd:8081\/news_file\/[a-f0-9]{64}\.pdf$/.test(entry.displayOriginalUrl)){
  throw Error('Unverified institutional source URL: '+article.slug);
 }
 return {...article,displayOriginalUrl:entry.displayOriginalUrl};
}
