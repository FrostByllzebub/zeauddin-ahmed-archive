import test from 'node:test';
import assert from 'node:assert/strict';
import {handleArchiveSearch} from '../server/archive-search';
import {publicationArtifacts} from '../scripts/publication-artifacts';
import {matchingRecordIndexes,type SearchShard} from '../lib/archive-search';
import {articles} from '../lib/articles';
import {normalizeSearchText} from '../lib/search-normalization';

test('every full catalog headline is retrieved ahead of incidental matches',async()=>{
 for(const article of articles){
  const response=handleArchiveSearch(new Request('https://zeauddinahmed.com/api/archive-search?'+new URLSearchParams({q:article.title})));
  assert.equal(response.status,200,article.slug);
  const result=await response.json() as {slugs:string[]};
  const exact=articles.filter(candidate=>normalizeSearchText(candidate.title)===normalizeSearchText(article.title));
  const leading=result.slugs.slice(0,exact.length);
  assert(exact.every(candidate=>leading.includes(candidate.slug)),article.slug+' exact headlines must lead');
 }
});

test('lightweight public search agrees with every generated year shard for real Bengali queries',async()=>{
 const shards=[...publicationArtifacts()].filter(([p])=>p.startsWith('public/search-shards/')).map(([,s])=>JSON.parse(s) as SearchShard);
 const queries=['বাংলাদেশ ব্যাংক','ব্যাংক দুর্বল','ভিসা নীতি','টাঁকশাল','টাকশাল','কাওয়্যা','কাউয়া','বাঙালি','বাঙ্গালী','বাঙ্গালি','বাঙালী','চাকরি','চাকুরি','চাকুরী','চাকরী','দাবি','দাবী','বিদেশি','বিদেশী','খুশি','খুশী','থাইল্যান্ড','থাইল্যাণ্ড','হন্ডুরাস','হণ্ডুরাস','ইসলামী ব্যাংক','ইসরাইল','ইসরায়েল','জিয়াউদ্দীন','২০২৬','অস্তিত্বহীনশব্দপরীক্ষা'];
 for(const q of queries)for(const year of ['', '2026','2023']){
  const params=new URLSearchParams({q});if(year)params.set('year',year);
  const response=handleArchiveSearch(new Request('https://zeauddinahmed.com/api/archive-search?'+params));
  assert.equal(response.status,200);assert.equal(response.headers.get('Cache-Control'),'no-store');
  const result=await response.json() as {format:number;slugs:string[];total:number};
  const expected=shards.flatMap(shard=>matchingRecordIndexes(shard,q).map(i=>shard.records[i])).filter(a=>!year||a.publishedAt.startsWith(year+'-')).map(a=>a.slug).sort();
  assert.deepEqual([...result.slugs].sort(),expected,q+'/'+year);assert.equal(result.total,expected.length);
  assert(result.slugs.every(slug=>articles.some(a=>a.slug===slug)));
 }
 const result=await handleArchiveSearch(new Request('https://zeauddinahmed.com/api/archive-search?q='+encodeURIComponent('ব্যাংক দুর্বল'))).json() as {slugs:string[]};
 assert.equal(result.slugs[0],'2024-06-01-durbal-banker-sadgoti-dorkar');
});

test('Bengali ethnonym variants find the independent union of unchanged manuscript spellings',async()=>{
 const variants=['বাঙালি','বাঙ্গালি','বাঙ্গালী','বাঙালী'];
 for(const year of ['', '2021','2022']){
  const expected=articles.filter(article=>(!year||article.publishedAt.startsWith(year+'-'))&&[article.title,article.author,article.publication,...article.body.flatMap(section=>[section.heading??'',...section.paragraphs])].some(text=>/(?:^|[^\u0980-\u09ff])(?:বাঙালি|বাঙ্গালি|বাঙ্গালী|বাঙালী)/u.test(text.normalize('NFKC')))).map(article=>article.slug).sort();
  assert(expected.length>0);
  for(const q of variants){
   const params=new URLSearchParams({q});if(year)params.set('year',year);
   const result=await handleArchiveSearch(new Request('https://zeauddinahmed.com/api/archive-search?'+params)).json() as {slugs:string[]};
   assert.deepEqual([...result.slugs].sort(),expected,q+'/'+year);
  }
 }
});

test('search validates method, bounds and year without accepting arbitrary filters',async()=>{
 const url='https://zeauddinahmed.com/api/archive-search';
 assert.equal(handleArchiveSearch(new Request(url+'?q=x',{method:'POST'})).status,405);
 for(const query of ['','?q=','?q='+'a'.repeat(121),'?q=x&year=2999','?q=x&year=all'])assert.equal(handleArchiveSearch(new Request(url+query)).status,400);
 const response=handleArchiveSearch(new Request(url+'?q='+encodeURIComponent('জিয়াউদ্দীন')));
 const text=await response.text();assert(Buffer.byteLength(text)<70000,'Even all-catalog results must stay small');
 assert(!text.includes('paragraphs')&&!text.includes('authorNote')&&!text.includes('email'),'Response exposes only public identities and counts');
});

test('documented lexical variants preserve independent manuscript result unions',async()=>{
 const groups=[['চাকরি','চাকুরি','চাকুরী','চাকরী'],['দাবি','দাবী'],['বিদেশি','বিদেশী'],['খুশি','খুশী']];
 for(const variants of groups)for(const year of ['', '2021','2022']){
  const pattern=new RegExp('(?:^|[^\\u0980-\\u09ff])(?:'+variants.join('|')+')','u');
  const expected=articles.filter(article=>(!year||article.publishedAt.startsWith(year+'-'))&&[article.title,article.author,article.publication,...article.body.flatMap(section=>[section.heading??'',...section.paragraphs])].some(text=>pattern.test(text.normalize('NFKC')))).map(article=>article.slug).sort();
  assert(expected.length>0);
  for(const q of variants){
   const params=new URLSearchParams({q});if(year)params.set('year',year);
   const result=await handleArchiveSearch(new Request('https://zeauddinahmed.com/api/archive-search?'+params)).json() as {slugs:string[]};
   assert.deepEqual([...result.slugs].sort(),expected,q+'/'+year);
  }
 }
});

test('foreign-word variants match independent catalog unions and every fallback shard',async()=>{
 const groups=[['হুণ্ডি','হুন্ডি'],['আণ্ডার','আন্ডার'],['পাউণ্ড','পাউন্ড'],['গ্রাউণ্ড','গ্রাউন্ড'],['লণ্ডন','লন্ডন'],['প্রপাগাণ্ডা','প্রপাগান্ডা'],['ইণ্ডেন্টিং','ইন্ডেন্টিং'],['সুইজারল্যাণ্ড','সুইজারল্যান্ড'],['স্ট্যাণ্ড','স্ট্যান্ড']];
 const shards=[...publicationArtifacts()].filter(([p])=>p.startsWith('public/search-shards/')).map(([,s])=>JSON.parse(s) as SearchShard);
 for(const variants of groups)for(const year of ['', '2021','2022','2024','2026']){
  const pattern=new RegExp('(?:^|[^\\u0980-\\u09ff])(?:'+variants.join('|')+')','u');
  const expected=articles.filter(a=>(!year||a.publishedAt.startsWith(year+'-'))&&[a.title,a.author,a.publication,...a.body.flatMap(s=>[s.heading??'',...s.paragraphs])].some(text=>pattern.test(text.normalize('NFKC')))).map(a=>a.slug).sort();
  if(!year)assert(expected.length>0,variants.join('/'));
  for(const q of variants){
   const params=new URLSearchParams({q});if(year)params.set('year',year);
   const result=await handleArchiveSearch(new Request('https://zeauddinahmed.com/api/archive-search?'+params)).json() as {slugs:string[]};
   assert.deepEqual([...result.slugs].sort(),expected,q+'/'+year);
   const fallback=shards.flatMap(s=>matchingRecordIndexes(s,q).map(i=>s.records[i])).filter(a=>!year||a.publishedAt.startsWith(year+'-')).map(a=>a.slug).sort();
   assert.deepEqual(fallback,expected,'fallback '+q+'/'+year);
  }
 }
});
