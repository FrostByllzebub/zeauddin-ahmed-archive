import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeArticleSeriesTitle,applyArticleSeriesTitle} from '../lib/article-series';
import {articles} from '../lib/articles';

test('instalment suffixes use Bengali digits and spaced parentheses',()=>{
 for(const [before,after] of [
  ['আসাম কামরূপ কামাখ্যা (1)','আসাম কামরূপ কামাখ্যা (১)'],
  ['প্রবাহমান সংস্কৃতি, প্রথম পর্ব','প্রবাহমান সংস্কৃতি (১)'],
  ['প্রবহমান সংস্কৃতি,দ্বিতীয় পর্ব','প্রবহমান সংস্কৃতি (২)'],
  ['স্বাস্থ্যের বিদেশমুখিন মিছিল ২','স্বাস্থ্যের বিদেশমুখিন মিছিল (২)'],
  ['নমুনা(12)','নমুনা (১২)'],
 ]){assert.equal(normalizeArticleSeriesTitle(before),after);assert.equal(normalizeArticleSeriesTitle(after),after);}
});

test('years and ordinary ordinal words are preserved; formatting only changes title',()=>{
 for(const title of ['জাতীয় বাজেট ২০২৩-২০২৪','বাজেট ২০২১-২০২২','দ্বিতীয় দফায় তালেবানি শাসন','রাষ্ট্র-কাঠামো মেরামতে বিএনপি’র ২৭ দফা'])assert.equal(normalizeArticleSeriesTitle(title),title);
 const article=articles.find(a=>a.slug==='2017-10-22-shasther-bideshmukhin-michil-2')!;
 const input={...article,title:'স্বাস্থ্যের বিদেশমুখিন মিছিল ২'};
 const result=applyArticleSeriesTitle(input);
 assert.deepEqual(result,{...input,title:'স্বাস্থ্যের বিদেশমুখিন মিছিল (২)'});
 assert.equal(input.title,'স্বাস্থ্যের বিদেশমুখিন মিছিল ২');
});
