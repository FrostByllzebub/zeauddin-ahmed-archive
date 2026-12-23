import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {getArticle} from '../lib/articles';
import {topicNames} from '../lib/topics';
import collections from '../lib/collections.json' with {type:'json'};
import {parseShelf,importBookmarks} from '../lib/shelf';
import {retrieveSources} from '../server/archive-assistant';
import {scopedEvidence} from '../server/reading-evidence';
import {seriesResponse} from '../server/series';
import {engagementRow} from '../lib/engage';

test('collections contain published canonical articles and every pilot exists',()=>{
 assert.equal(collections.length,10);assert.equal(new Set(collections.map(c=>c.id)).size,10);
 for(const c of collections){
  assert(topicNames.includes(c.topic)&&c.intro.length>30&&c.slugs.length>=5);
  assert.equal(new Set(c.slugs).size,c.slugs.length);
  for(const slug of c.slugs){const a=getArticle(slug);assert(a&&a.publicationStatus!=='unpublished');}
 }
 topicNames.forEach((_,i)=>assert(existsSync('public/subjects/'+String(i+1).padStart(2,'0')+'.webp')));
});
test('bookmark import merges known articles and excludes histories and unknown ids',()=>{
 const known=new Set(['one','two']);
 assert.deepEqual(importBookmarks('{"saved":["one","two"],"folders":{"one":"test"},"history":[]}',known,['one']),{saved:['one','two'],folders:{one:'test'}});
 assert.throws(()=>importBookmarks('{"saved":["/other"]}',known,[]));
 assert.equal(parseShelf('{"history":[{"slug":"../../","progress":0}]}').history.length,0);
});
test('comparison retains a chronological sample with article paragraph anchors',()=>{
 for(const q of ['২০১৯ থেকে ২০২৬ মূল্যস্ফীতি তুলনা করুন','২০১৯ থেকে ২০২৬ সালের মধ্যে খেলাপি ঋণ নিয়ে লেখকের বক্তব্য কীভাবে পরিবর্তিত হয়েছে?']){
  const hits=retrieveSources(q).sources;
  assert(hits.length>=2,q);let year=0;
  for(const s of hits){const a=getArticle(s.slug)!;const y=Number(a.publishedAt.slice(0,4));assert(y>year&&y>=2019&&y<=2026);year=y;assert.match(s.anchor||'',/^p-\d+-\d+$/);}
 }
 assert.equal(scopedEvidence('unknown').length,0);
 assert(scopedEvidence('2022-01-04-bijoyer-50-bochor').every(s=>s.anchor));
});
test('only registered series can return multiple reading copies',async()=>{
 const get=(s:string)=>seriesResponse(new Request('https://example.org/api/series?slug='+s));
 assert.equal(get('unknown').status,404);
 const parts=await get('2019-09-08-asam-kamrup-kamakhya-1').json() as unknown[];
 assert.equal(parts.length,2);assert(!JSON.stringify(parts).includes('authorNote'));
});
test('measurement accepts only fixed events and known article ids',()=>{
 const known=(s:string)=>s==='one';
 const event={event:'open',slug:'one',device:'mobile'};
 assert.equal(engagementRow(event,known)?.page,'read/one');
 for(const x of [{...event,question:'test'},{...event,slug:'email'},{...event,event:'empty'},{...event,event:'other'}])assert.equal(engagementRow(x,known),null);
});
