import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSearchText, searchTokens } from '../lib/search-normalization';
import { fetchArchiveJson,loadSearchShard,scoreArchiveRecord,matchingRecordIndexes, filterSearchRecords, readArchiveQuery, archiveUrl } from '../lib/archive-search';
import {articles} from '../lib/articles';
import { pageMetadata } from '../lib/site-pages';

test('Bengali normalization preserves consonants and equivalent nukta forms', () => {
  assert.equal(normalizeSearchText('যুদ্ধ'), 'যুদ্ধ');
  assert.equal(normalizeSearchText('য় ড় ঢ়'), normalizeSearchText('য় ড় ঢ়'));
  assert.equal(normalizeSearchText('ইসরাইল'), normalizeSearchText('ইসরায়েল'));
  assert.equal(normalizeSearchText('২০২৬'), '2026');
  for(const variant of ['বাঙালি','বাঙ্গালি','বাঙ্গালী','বাঙালী'])assert.equal(normalizeSearchText(variant),'বাঙালি');
  assert.equal(normalizeSearchText('অবাঙ্গালীদের'),'অবাঙালিদের');
  assert.notEqual(normalizeSearchText('বাঙাল'),normalizeSearchText('বাঙালি'));
  assert.equal(normalizeSearchText('বাঙ্গি'),'বাঙ্গি');
  for(const variant of ['চাকরি','চাকুরি','চাকুরী','চাকরী'])assert.equal(normalizeSearchText(variant),'চাকরি');
  assert.equal(normalizeSearchText('দাবী বিদেশী খুশী'),'দাবি বিদেশি খুশি');
  for(const word of ['চাকু','চাকর','দাবা','বিদেশ','খুশকি'])assert.equal(normalizeSearchText(word),word);
  assert.deepEqual(searchTokens('বাংলাদেশ\u200d ব্যাংক'), ['বাংলাদেশ', 'ব্যাংক']);
});

test('multiword prefix search intersects postings and applies publication/year filters', () => {
  const record = (slug: string, publication: string, publishedAt: string) => ({ slug, publication, publishedAt, title: slug, excerpt: '', publishedDateLabel: '' });
  const shard = { records: [record('a', 'সংবাদ', '2026-01-01'), record('b', 'চরচা', '2025-01-01'), record('c', 'সংবাদ', '2026-02-01')], postings: { বাংলাদেশ: [0, 1], ব্যাংক: [0, 2] } };
  assert.deepEqual(matchingRecordIndexes(shard, 'বাংলাদেশ ব্যাং'), [0]);
  assert.deepEqual(matchingRecordIndexes(shard, 'nothing'), []);
  assert.deepEqual(matchingRecordIndexes(shard, ''), []);
  assert.deepEqual(filterSearchRecords(shard.records, 'সংবাদ', '2026').map(record => record.slug), ['a', 'c']);
  assert.deepEqual(filterSearchRecords(shard.records, 'চরচা', '2026'), []);
});

test('shared archive URLs preserve Bengali queries and selected filters', () => {
  const url = archiveUrl('বাংলাদেশ ব্যাংক', 'সংবাদ', '2026');
  const records = [{ publication: 'সংবাদ', publishedAt: '2026-01-01' }];
  const restored = readArchiveQuery(new URL(url, 'https://zeauddinahmed.com').searchParams, records);
  assert.deepEqual(restored, { query: 'বাংলাদেশ ব্যাংক', year: '2026', publication: 'সংবাদ' });
  assert.deepEqual(readArchiveQuery(new URLSearchParams('q=bank&year=2999&publication=unknown'), records),
    { query: 'bank', year: '', publication: '' });
  assert.equal(archiveUrl(''), '/archive');
});

test('distinct page metadata identifies the page and rejects unknown routes', () => {
  assert.equal(pageMetadata('/archive').alternates.canonical, '/archive');
  assert.notEqual(pageMetadata('/about').title, pageMetadata('/archive').title);
  assert.throws(() => pageMetadata('/unknown'));
});

test('headline relevance rewards reversed-order and prefix terms over incidental body matches',()=>{
 const record=(title:string,excerpt='')=>({slug:'test',title,excerpt,publication:'সংবাদ',publishedAt:'2024-06-01',publishedDateLabel:''});
 const headline=record('দুর্বল ব্যাংকের সদগতি দরকার');
 const bodyOnly=record('অর্থনীতির সংকট','ব্যাংক দুর্বল হয়ে পড়েছে');
 assert(scoreArchiveRecord(headline,'ব্যাংক দুর্বল')>scoreArchiveRecord(bodyOnly,'ব্যাংক দুর্বল'));
 assert(scoreArchiveRecord(headline,'দুর্ব ব্যাং')>scoreArchiveRecord(bodyOnly,'দুর্ব ব্যাং'));
 assert(scoreArchiveRecord(record('ব্যাংক দুর্বল'),'ব্যাংক দুর্বল')>scoreArchiveRecord(headline,'ব্যাংক দুর্বল'));
 assert.equal(scoreArchiveRecord(headline,'   '),0);
 for(const a of articles){
  const self=record(a.title);const distractor=record('অন্য লেখা',a.title);
  assert(scoreArchiveRecord(self,a.title)>scoreArchiveRecord(distractor,a.title),a.slug);
 }
});

test('stalled requests abort and failed shard requests remain retryable',async()=>{
 const original=globalThis.fetch;
 try{
  globalThis.fetch=async(_url,options)=>new Promise((_resolve,reject)=>options?.signal?.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true}));
  await assert.rejects(fetchArchiveJson('https://example.test/stalled',{},5),{name:'AbortError'});
  let calls=0;
  globalThis.fetch=async()=>++calls===1?new Response('Unavailable',{status:503}):new Response(JSON.stringify({records:[],postings:{}}),{headers:{'Content-Type':'application/json'}});
  await assert.rejects(loadSearchShard('9998','test-retry'),/503/);
  assert.deepEqual(await loadSearchShard('9998','test-retry'),{records:[],postings:{}});assert.equal(calls,2);
 }finally{globalThis.fetch=original;}
});
