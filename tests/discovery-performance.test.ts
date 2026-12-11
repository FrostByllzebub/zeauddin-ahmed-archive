import test from 'node:test';import assert from 'node:assert/strict';
import { matchingExcerpt } from '../lib/search-excerpt';
import { validateVital,percentile75 } from '../lib/performance-policy';
import { articles } from '../lib/articles';
import { topicNames,topicSlugs,startingSlugs } from '../lib/topics';
import { publicationArtifacts } from '../scripts/publication-artifacts';
test('deep search excerpts show matched paragraph instead of unrelated opening',()=>{
 const snippet=matchingExcerpt(['এটি ভূমিকা।','বাংলাদেশ ব্যাংকের নীতি নিয়ে বিস্তারিত আলোচনা রয়েছে।'],'বাংলাদেশ ব্যাংক');assert(snippet.includes('বাংলাদেশ ব্যাংকের'));assert(!snippet.includes('ভূমিকা'));
});
test('curated topic entries exist and starter choices span six subjects',()=>{
 assert.equal(new Set(startingSlugs).size,6);
 for(const topic of topicNames)for(const slug of topicSlugs(topic))assert(articles.some(a=>a.slug===slug),slug);
});
test('RSS excludes unpublished manuscripts and links to canonical archive entries',()=>{
 const feed=publicationArtifacts().get('public/feed.xml')!;assert.equal((feed.match(/<item>/g)||[]).length,50);assert(feed.includes('https://zeauddinahmed.com/articles/'));for(const a of articles.filter(a=>a.publicationStatus==='unpublished'))assert(!feed.includes(a.slug));
});
test('vitals accept only bounded anonymous measurements and require sufficient p75 samples',()=>{
 assert.equal(validateVital({page:'admin',device:'mobile',metric:'LCP',value:1}),null);assert.equal(validateVital({page:'home',device:'mobile',metric:'LCP',value:Infinity}),null);
 assert.deepEqual(validateVital({page:'home',device:'mobile',metric:'CLS',value:.09,email:'private@example.org'}),{page:'home',device:'mobile',metric:'CLS',bucket:2});
 assert.equal(percentile75([{bucket:1,count:19}],250).p75UpperBound,null);assert.deepEqual(percentile75([{bucket:2,count:15},{bucket:20,count:5}],250),{samples:20,p75UpperBound:500});
});
import { relatedArticles } from '../lib/related-articles';
test('every catalog entry offers three distinct existing reading suggestions',()=>{
 for(const article of articles){const related=relatedArticles(article.slug);assert.equal(related.length,3,article.slug);assert.equal(new Set(related.map(a=>a.slug)).size,3);assert(!related.some(a=>a.slug===article.slug || a.publicationStatus==='unpublished'));}
});
