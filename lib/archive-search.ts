import {matchesEdition} from './editions';
import { searchTokens,normalizeSearchText } from './search-normalization';

export type SearchRecord = { slug: string; title: string; publication: string; publishedAt: string; publishedDateLabel: string; excerpt: string; signals?:string; serverRank?:number };
export type SearchShard = { records: SearchRecord[]; postings: Record<string, number[]> };

export async function fetchArchiveJson<T>(url:string,options:RequestInit={},timeoutMs=20000):Promise<T>{
 const controller=new AbortController(),abort=()=>controller.abort();
 if(options.signal?.aborted)abort();else options.signal?.addEventListener('abort',abort,{once:true});
 const timer=setTimeout(abort,timeoutMs);
 try{
  const response=await fetch(url,{...options,signal:controller.signal});
  if(!response.ok)throw new Error(`Archive request HTTP ${response.status}`);
  return await response.json() as T;
 }finally{clearTimeout(timer);options.signal?.removeEventListener('abort',abort);}
}

const publicRecordSignals=new WeakMap<SearchRecord,{title:string;titleTokens:string[];signals:string[];excerpt:string}>();
export function scoreArchiveRecord(record:SearchRecord,query:string){
 const normalized=normalizeSearchText(query),tokens=[...new Set(searchTokens(query))];
 if(!tokens.length)return 0;
 let cached=publicRecordSignals.get(record);if(!cached){cached={title:normalizeSearchText(record.title),titleTokens:searchTokens(record.title),signals:searchTokens(record.signals??''),excerpt:normalizeSearchText(record.excerpt)};publicRecordSignals.set(record,cached);}
 const {title,titleTokens,signals,excerpt}=cached;
 const matched=tokens.filter(q=>titleTokens.some(t=>t.startsWith(q))).length;
 return (title===normalized?1000:0)+(title.includes(normalized)?400:0)
  +(matched===tokens.length?100:0)+matched*40
  +(excerpt.includes(normalized)?8:0)
  +tokens.filter(q=>signals.some(t=>t.startsWith(q))).length*12;
}

export function readArchiveQuery(params: URLSearchParams, records: ReadonlyArray<{ publication: string; publishedAt: string }>) {
  const publication = params.get('publication') ?? '', year = params.get('year') ?? '';
  return { query: params.get('q') ?? '',
    publication: records.some(record => record.publication === publication) ? publication : '',
    year: records.some(record => record.publishedAt.startsWith(year + '-')) ? year : '' };
}

export function archiveUrl(query: string, publication = '', year = '') {
  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query.trim());
  if (publication) params.set('publication', publication);
  if (year) params.set('year', year);
  return params.size ? '/archive?' + params.toString() : '/archive';
}

const publicVocabulary=new WeakMap<SearchShard,string[]>();
export function matchingRecordIndexes(shard: SearchShard, query: string) {
  const tokens = [...new Set(searchTokens(query))];
  if (!tokens.length) return [];
  let vocabulary=publicVocabulary.get(shard);if(!vocabulary){vocabulary=Object.keys(shard.postings).sort();publicVocabulary.set(shard,vocabulary);}
  // One counter per record. Only advance once per distinct query term.
  const matched=new Uint32Array(shard.records.length);
  for(const [step,token] of tokens.entries()){
    let low=0,high=vocabulary.length;
    while(low<high){const mid=(low+high)>>>1;if(vocabulary[mid]<token)low=mid+1;else high=mid;}
    let hits=0;
    for(let i=low;i<vocabulary.length&&vocabulary[i].startsWith(token);i++){
      for(const id of shard.postings[vocabulary[i]])if(matched[id]===step){matched[id]++;hits++;}
    }
    if(!hits)return [];
  }
  const result:number[]=[];
  matched.forEach((n,i)=>{if(n===tokens.length)result.push(i);});
  return result;
}

export function filterSearchRecords(records: SearchRecord[], publication = '', year = '') {
  return records.filter(record => matchesEdition(record,publication,year));
}

// Immutable shard revisions keep CDN caches useful without serving old postings.
const shardRequests = new Map<string, Promise<SearchShard>>();
export function loadSearchShard(year: string, revision: string) {
  const url = `/search-shards/${year}.json?v=${revision}`;
  if (!shardRequests.has(url)) {
    shardRequests.set(url,fetchArchiveJson<SearchShard>(url,{cache:'force-cache'}).catch(error=>{shardRequests.delete(url);throw error;}));
  }
  return shardRequests.get(url)!;
}
