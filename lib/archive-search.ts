import { searchTokens,normalizeSearchText } from './search-normalization';

export type SearchRecord = { slug: string; title: string; publication: string; publishedAt: string; publishedDateLabel: string; excerpt: string };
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

export function scoreArchiveRecord(record:SearchRecord,query:string){
 const normalized=normalizeSearchText(query),tokens=[...new Set(searchTokens(query))];
 if(!tokens.length)return 0;
 const title=normalizeSearchText(record.title),titleTokens=searchTokens(record.title);
 const matched=tokens.filter(q=>titleTokens.some(t=>t.startsWith(q))).length;
 return (title===normalized?1000:0)+(title.includes(normalized)?400:0)
  +(matched===tokens.length?100:0)+matched*40
  +(normalizeSearchText(record.excerpt).includes(normalized)?8:0);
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

export function matchingRecordIndexes(shard: SearchShard, query: string) {
  const tokens = [...new Set(searchTokens(query))];
  if (!tokens.length) return [];
  const sets = tokens.map(token => new Set(Object.entries(shard.postings)
    .filter(([term]) => term.startsWith(token)).flatMap(([, posting]) => posting)));
  return [...sets[0]].filter(index => sets.every(set => set.has(index)));
}

export function filterSearchRecords(records: SearchRecord[], publication = '', year = '') {
  return records.filter(record => (!publication || record.publication === publication)
    && (!year || record.publishedAt.startsWith(year + '-')));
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
