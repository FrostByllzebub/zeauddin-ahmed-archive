import series from '../lib/series.json' with {type:'json'};
import {archiveMetadata} from '../lib/archiveMetadata';
import {normalizeSearchText} from '../lib/search-normalization';

export default function SeriesResults({slugs,query}:{slugs:string[];query:string}){
 const term=normalizeSearchText(query);
 if(term.length<3)return null;
 const found=series.flatMap(parts=>{
  const title=archiveMetadata.find(a=>a.slug===parts[0])?.title.replace(/\s*\(১\)$/,'');
  if(!title||!normalizeSearchText(title).includes(term)||!parts.some(slug=>slugs.includes(slug)))return [];
  return <div key={parts[0]}><strong>{title}</strong>{' '}{parts.map((slug,i)=><a key={slug} href={'/articles/'+slug}>পর্ব {(i+1).toLocaleString('bn')}</a>)}</div>;
 });
 return found.length?<aside className="series-results" aria-label="ধারাবাহিকের সব পর্ব"><span>ধারাবাহিকের সব পর্ব</span>{found}</aside>:null;
}
