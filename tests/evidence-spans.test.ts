import {paragraphId} from '../lib/paragraph-links';
import {articles} from '../lib/articles';
import test from 'node:test';
import assert from 'node:assert/strict';
import {evidenceSpans} from '../server/evidence-spans';
import {scopedEvidence} from '../server/reading-evidence';
import {retrieveSources} from '../server/archive-assistant';

test('preserve separate passages around a disclaimed statement',()=>{
 const before='সভা শুরু হয়েছিল সকাল দশটায়।', after='পরে নতুন সভাপতি নির্বাচিত হন।';
 for(const denial of ['কথাটি আমার নয়, তাঁর।','কথাটি আমার নয়, তাঁর।','কথাটি অবাস্তব বলে মনে হলো।']){
  assert.deepEqual(evidenceSpans([before,'তাঁর দল জয়ী হয়েছে।',denial,after].join(' ')),[before,after]);
 }
 assert.deepEqual(evidenceSpans('এই কথা আমি বলেছি।'),['এই কথা আমি বলেছি।']);
 assert.deepEqual(evidenceSpans('দাবিটি সত্য। কিন্তু প্রমাণ কই?'),[]);
});

test('avoid disputed lines in archive and single-column answers',()=>{
 for (const [question,slug,unsafe] of [
  ['“দুর্নীতির অবিশ্বাস্য খতিয়ান” লেখাটি খুঁজুন','2025-04-20-durnitir-obishshashyo-khotiyan','৪০০ কোটি টাকা বিদেশে পাঠানো হয়েছে'],
  ['২০২৫ সালের মেগা প্রকল্প corruption নিয়ে কলাম চাই','2025-07-10-mega-prokolpe-durnitir-shorup','মেগা প্রকল্পে মেগা মেগা দুর্নীতি হয়েছে'],
  ['২০২৪ সালের লেখা খুঁজে দিন: ওয়েলফেয়ার কাউন্সিলের','2024-11-27-bangladesh-bank-officers-welfare-council-nirbachon','নিরঙ্কুশ জয় পেয়েছে']
 ]){
  for(const sources of [retrieveSources(question).sources,scopedEvidence(slug)]){
   assert.ok(sources.some(s=>s.slug===slug&&s.anchor),question);
   assert.ok(sources.every(s=>!s.excerpt.includes(unsafe)),question);
  }
 }
});


test('every public full-text column offers verbatim evidence with paragraph links',()=>{
 for(const a of articles){
  if(a.publicationStatus==='unpublished'||a.rightsStatus!=='full_text_permitted')continue;
  const sources=scopedEvidence(a.slug);
  assert.ok(sources.length,a.slug);
  for(const s of sources){
   assert.ok(s.anchor,a.slug);
   assert.ok(a.body.some((section,i)=>section.paragraphs.some((p,j)=>paragraphId(a.slug,i,j)===s.anchor&&p.includes(s.excerpt))),a.slug);
  }
 }
});
