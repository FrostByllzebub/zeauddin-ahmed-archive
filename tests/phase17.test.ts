import test from 'node:test';
import assert from 'node:assert/strict';
import {articles,getArticle} from '../lib/articles';
import {paragraphId} from '../lib/paragraph-links';
import {readingGuide} from '../server/guide17';
import {assistantQuery} from '../lib/assistant-query';
import {validatedAnswer,evidenceOptions,containsContact,isAssistantReply} from '../lib/assistant-policy';
import {translate} from '../lib/discovery';
import {relatedChoices} from '../lib/related-articles';
import {readingPicks} from '../lib/reading-picks';

test('150 scoped answer scenarios use verbatim, public, addressable evidence and reject bad model references',()=>{
 const works=articles.filter(a=>a.publicationStatus!=='unpublished'&&a.rightsStatus==='full_text_permitted');
 let citations=0,prior=0;
 for(let i=0;i<150;i++){
  const work=works[Math.floor(i*works.length/150)];
  const prompt=i%3===0?'এই লেখাটি সহজ করে বুঝিয়ে বলুন':i%3===1?'এই লেখার গুরুত্বপূর্ণ উদ্ধৃতি দেখান':'এই বিষয়ে লেখক আগে কী লিখেছেন?';
  assert.equal(assistantQuery(prompt).unsupported,false);
  const reply=readingGuide(work.slug,prompt)!;
  assert.ok(isAssistantReply(reply),work.slug);
  if(i%3!==2)assert.ok(reply.sources.length,work.slug);
  else if(reply.sources.length)prior++;
  else assert.match(reply.answer,/পাওয়া যায়নি/);
  for(const s of reply.sources){
   const source=getArticle(s.slug)!;
   assert.equal(s.title,source.title);assert.equal(s.date,source.publishedDateLabel);
   assert.equal(s.publication,source.publication);assert.equal(source.rightsStatus,'full_text_permitted');
   assert.notEqual(source.publicationStatus,'unpublished');
   if(i%3===2)assert.ok(source.publishedAt<work.publishedAt);
   else assert.equal(source.slug,work.slug);
   assert.ok(source.body.some((section,j)=>section.paragraphs.some((p,k)=>paragraphId(s.slug,j,k)===s.anchor&&p.replace(/\s/g,'').includes(s.excerpt.replace(/\s/g,'')))),work.slug);
   assert.ok(!containsContact(s.excerpt));
   citations++;
  }
  const ref=readingGuide(work.slug,"এই লেখার গুরুত্বপূর্ণ উদ্ধৃতি দেখান")!.sources.find(s=>evidenceOptions(s).length)!;
  const quote=evidenceOptions(ref)[0];
  assert.ok(validatedAnswer({selections:[{source:ref.id,passage:1}]},[ref])?.includes(quote),work.slug);
  assert.equal(validatedAnswer({selections:[{source:99,passage:1}]},reply.sources,prompt),null);
 }
 console.log({citations,prior});
 assert.ok(prior>0&&citations>=150);
});
test('mixed script queries and named aliases',()=>{
 for(const [q,expected] of [['Bangladesh Bank er reserve','বাংলাদেশ ব্যাংক রিজার্ভ'],['ব্যংক','ব্যাংক'],['foreign exchange reserves','বৈদেশিক মুদ্রার রিজার্ভ'],['Sheikh Hasina','শেখ হাসিনা']])assert.equal(translate(q).normalize(),expected.normalize());
});
test('unread preference, no duplicates, full ranking remains available',()=>{
 for(const work of articles){
  const choices=relatedChoices(work),first=readingPicks(choices,[]),again=readingPicks(choices,first.map(p=>p.slug));
  assert.equal(new Set(first.map(p=>p.slug)).size,3);
  if(choices.length>=6)assert.ok(again.every(p=>!first.some(f=>p.slug===f.slug)));
  assert.equal(readingPicks(choices,choices.map(p=>p.slug)).length,3);
 }
});
