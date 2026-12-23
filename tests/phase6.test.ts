import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {getArticle} from '../lib/articles';
import {researchQuery} from '../lib/research-query';
import {scopedEvidence} from '../server/reading-evidence';
import {engagementRow} from '../lib/engage';
test('Bengali years, publications and protected literal phrases',()=>{
 assert.deepEqual(researchQuery('২০১৮ থেকে ২০২৪ সালের মধ্যে ব্যাংক নিয়ে প্রকাশিত লেখাগুলো দেখান',[]),{q:'ব্যাংক',from:'2018-01-01',to:'2024-12-31',paper:undefined});
 assert.equal(researchQuery('মুক্তিযুদ্ধ নিয়ে সংবাদ পত্রিকায় প্রকাশিত কলামগুলো খুঁজুন।',['সংবাদ'])?.paper,'সংবাদ');
 assert.equal(researchQuery('“প্রকাশিত লেখা”',[]),null);
});
test('author excerpts are exact published passages',()=>{
 for(const q of JSON.parse(fs.readFileSync('lib/legacy-quotes.json','utf8'))){
  const a=getArticle(q.slug);assert(a&&a.rightsStatus==='full_text_permitted'&&a.publicationStatus!=='unpublished');
  assert(a.body.some(s=>s.paragraphs.some(p=>p.includes(q.quote))));
 }
});
test('question scoped to one article must have grounded evidence',()=>{
 const slug='2019-01-01-amader-tankshal';
 const hits=scopedEvidence(slug,'এই লেখায় টাকা নিয়ে কী বলেছেন?');
 assert(hits.length&&hits.every(h=>h.slug===slug&&h.anchor&&h.excerpt.includes('টাকা')));
 assert.deepEqual(scopedEvidence(slug,'এই লেখায় প্লুটো নিয়ে কী বলেছেন?'),[]);
});
test('unanswered question categories reject text and identifiers',()=>{
 for(const event of ['noComparison','noPassage']){
  assert(engagementRow({event,slug:'',device:'mobile'},()=>false));
  assert(!engagementRow({event,slug:'id',device:'mobile'},()=>true));
 }
});
