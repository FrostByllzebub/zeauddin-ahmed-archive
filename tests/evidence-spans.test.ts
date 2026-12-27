import {evidenceOptions,validatedAnswer,linkedExplanation} from '../lib/assistant-policy';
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

test('reject standalone unnamed references and incomplete comparisons',()=>{
 for(const excerpt of ['তিনি পাথর উত্তোলনের প্রশ্নে সিলেটে সর্বদলীয় ঐক্য দেখেছেন।','এছাড়া তাঁরা পদক্ষেপের প্রশংসা করেছেন।','জাতীয় রাজনীতিতে তাদের অবস্থানও একই।']){
  assert.deepEqual(evidenceOptions({excerpt}),[]);
 }
 assert.ok(retrieveSources('2024 সালের অগ্নিকন্যা সম্পর্কে কী লিখেছেন?').sources.some(s=>s.title==='বিদায় অগ্নিকন্যা'));
});

test('quoted column lookup requires the phrase and respects the year',()=>{
 for(const query of ['কোন কলাম আছে? “বাংলাদেশে বিদেশি”','কোন কলাম আছে? "বাংলাদেশে বিদেশি"']){
  const hits=retrieveSources(query).sources;
  assert.ok(hits.some(s=>s.slug==='2022-08-04-bangladeshe-bideshi-biniyog'));
  assert.ok(hits.every(s=>s.title.includes('বাংলাদেশে বিদেশি')||articles.find(a=>a.slug===s.slug)?.body.some(b=>b.paragraphs.some(p=>p.includes('বাংলাদেশে বিদেশি')))));
 }
 assert.ok(retrieveSources('২০২১ সালের কোন কলাম আছে? “বিদেশি চ্যানেল”').sources.some(s=>s.slug.startsWith('2021-')));
});

test('explanatory requests prefer a definition or a complete linked explanation',()=>{
 for(const [question,expected,anchor] of [
  ['স্নাইপার সম্পর্কে বলুন','এমন একটি','p-1-1'],
  ['ডারউইনের তত্ত্ব সম্পর্কে বলুন','প্রাকৃতিক নির্বাচন','p-1-2']
 ]){
  const {sources}=retrieveSources(question);
  const source=sources[0];
  assert.equal(source.anchor,anchor);
  assert.deepEqual(evidenceOptions(source),[source.excerpt]);
  const answer=validatedAnswer({selections:[{source:1,passage:1}]},sources,question);
  assert.ok(answer?.includes(expected));
  assert.ok(articles.find(a=>a.slug===source.slug)?.body[0].paragraphs[Number(anchor.split('-')[2])-1].includes(source.excerpt));
 }
});

test('keep unrelated sentences separate and reject contact information in linked passages',()=>{
 const text='লেখক নতুন একটি নীতি প্রস্তাব করেন। এই নীতিকে সঞ্চয়নীতি বলা হয়। তার নীতি অনুযায়ী সবাই সঞ্চয় করেন।';
 assert.ok(linkedExplanation(text));
 assert.equal(linkedExplanation(text.replace('তার নীতি','তার মত')),false);
 assert.equal(linkedExplanation(text.replace('বলা হয়।','বলা হয়?')),false);
 assert.deepEqual(evidenceOptions({excerpt:text.replace('সবাই','reader@example.org ঠিকানায় সবাই')}),[]);
});
