import {editionText} from '../lib/editions';
import {articles} from '../lib/articles';
import {searchTokens} from '../lib/search-normalization';
import {matchingRecordIndexes,scoreArchiveRecord,type SearchShard} from '../lib/archive-search';
import {signalsFromTokens} from '../lib/search-signals';

// Immutable public catalog, indexed once per Worker isolate. No queries,
// identities, reader preferences or private submissions are persisted here.
let cached:SearchShard|undefined;
export function publicIndex(){
 if(cached)return cached;
 const shard:SearchShard={records:[],postings:Object.create(null)};
 for(const a of articles){
  const index=shard.records.length,body=a.body.flatMap(s=>[s.heading??'',...s.paragraphs]).join(' '),tokens=searchTokens(body);
  shard.records.push({slug:a.slug,title:a.title,publication:a.publication,publishedAt:a.publishedAt,publishedDateLabel:a.publishedDateLabel,excerpt:body.replace(/\s+/g,' ').trim().slice(0,260),signals:signalsFromTokens(tokens)});
  for(const token of new Set([...searchTokens([a.title,a.author,a.publication,editionText(a.slug)].join(' ')),...tokens]))(shard.postings[token]??=[]).push(index);
 }
 cached=shard;return shard;
}
export function handleArchiveSearch(request:Request){
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'};
 if(request.method!=='GET')return new Response('Method not allowed',{status:405,headers:{...headers,Allow:'GET'}});
 const url=new URL(request.url),query=url.searchParams.get('q')??'',year=url.searchParams.get('year')??'';
 if(!query.trim()||query.length>120||(year&&(!/^\d{4}$/.test(year)||!articles.some(a=>a.publishedAt.startsWith(year+'-')))))return new Response('Invalid search',{status:400,headers});
 const shard=publicIndex();
 const slugs=matchingRecordIndexes(shard,query).filter(i=>!year||shard.records[i].publishedAt.startsWith(year+'-'))
  .map(index=>({record:shard.records[index],index}))
  .sort((a,b)=>scoreArchiveRecord(b.record,query)-scoreArchiveRecord(a.record,query)||a.index-b.index)
  .map(r=>r.record.slug);
 return new Response(JSON.stringify({format:1,slugs,total:slugs.length}),{headers});
}
