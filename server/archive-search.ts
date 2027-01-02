import {parseLookup,suggest} from '../lib/discovery';
import {normalizeSearchText} from '../lib/search-normalization';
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
 const url=new URL(request.url),query=url.searchParams.get('q')??'',year=(url.searchParams.get('year')??'').replace(/[০-৯]/g,c=>String('০১২৩৪৫৬৭৮৯'.indexOf(c)));
 if(!query.trim()||query.length>120||(year&&(!/^\d{4}$/.test(year)||!articles.some(a=>a.publishedAt.startsWith(year+'-')))))return new Response('Invalid search',{status:400,headers});
 const shard=publicIndex();
 const {text,phrases,exclude}=parseLookup(query);
 let ids=matchingRecordIndexes(shard,text);
 const suggestion=ids.length||phrases.length||exclude.length?undefined:suggest(text);
 // Return the same translated lookup that the index and passage links use.
 const correction=suggestion&&parseLookup(suggestion).text;
 if(correction)ids=matchingRecordIndexes(shard,correction);
 const slugs=ids.filter(i=>{
  if(!phrases.length&&!exclude.length)return true;
  const a=articles[i],all=' '+normalizeSearchText([a.title,a.author,a.publication,editionText(a.slug),...a.body.flatMap(b=>b.paragraphs)].join(' '))+' ';
  return phrases.every(p=>all.includes(' '+p+' '))&&!exclude.some(p=>all.includes(' '+p+' '));
 }).filter(i=>!year||shard.records[i].publishedAt.startsWith(year+'-'))
  .map(index=>({index,score:scoreArchiveRecord(shard.records[index],correction||text)}))
  .sort((a,b)=>b.score-a.score||a.index-b.index)
  .map(r=>shard.records[r.index].slug);
 return new Response(JSON.stringify({format:1,slugs,total:slugs.length,...(correction?{correction}:{})}),{headers});
}
