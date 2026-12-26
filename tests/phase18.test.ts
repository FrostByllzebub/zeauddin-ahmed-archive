import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readingGuide} from '../server/guide17';
import {retrieveSources} from '../server/archive-assistant';
import {articles,getArticle} from '../lib/articles';
import {relatedArticles,sharedTerms} from '../lib/related-articles';
import {subjects} from '../lib/topics';
import {paragraphId} from '../lib/paragraph-links';
import exclusions from '../lib/exclusions18.json' with {type:'json'};

const bank='2026-12-10-moodys-er-ray-bank-khat-very-weak-plus-chikitsa-kothay';
test('each recommendation has evidence, remains distinct and excludes dismissed pairs',()=>{
 for(const a of articles){
  const list=relatedArticles(a.slug);
  assert.equal(new Set(list.map(b=>b.slug)).size,3);
  for(const b of list){
   assert.notEqual(b.slug,a.slug);
   assert.ok(!exclusions.some(([from,to])=>from===a.slug&&to===b.slug));
   assert.ok(sharedTerms(a.slug,b.slug).length||subjects[a.slug].keywords.some(t=>subjects[b.slug].keywords.includes(t)));
  }
 }
 assert.ok(Object.keys(JSON.parse(readFileSync('scripts/covers18.json','utf8'))).length>=90);
});
test('paragraph guidance cites only the requested part and never silently falls back',()=>{
 const a=getArticle(bank)!;
 for(const n of ['২','2']){
  const r=readingGuide(bank,'অনুচ্ছেদ '+n+' সহজ করে বলুন')!;
  assert.ok(r.sources.length);
  for(const s of r.sources){
   assert.equal(s.anchor,paragraphId(bank,0,1));
   assert.ok(a.body[0].paragraphs[1].includes(s.excerpt));
  }
 }
 assert.deepEqual(readingGuide(bank,'অনুচ্ছেদ ৯৯৯ সহজ করে বলুন')?.sources,[]);
});
test('Bangla dates limit sourced comparisons and chronological questions',()=>{
 const r=retrieveSources('২০২০ থেকে ২০২৫ সালের মধ্যে মূল্যস্ফীতি নিয়ে কী লিখেছেন?');
 assert.ok(r.sources.length>=2);
 const years=r.sources.map(s=>Number(getArticle(s.slug)!.publishedAt.slice(0,4)));
 assert.ok(years.every((y,i)=>y>=2020&&y<=2025&&(!i||years[i-1]<y)));
 const first=readingGuide(bank,'এই বিষয়ে লেখকের প্রথম লেখাটি কোনটি?')!;
 assert.equal(first.sources.length,1);
 assert.ok(first.sources[0].anchor);
 assert.equal(retrieveSources('ব্যাংক নিয়ে লেখকের প্রথম লেখাটি কোনটি?').sources.length,1);
});
