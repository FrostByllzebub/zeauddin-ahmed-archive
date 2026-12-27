import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DatabaseSync, type SQLInputValue} from 'node:sqlite';
import {articles} from '../lib/articles';
import {retrieveSources,handleArchiveAssistant,inferencePayload,type AssistantEnv} from '../server/archive-assistant';
import {evidenceOptions,validatedAnswer,containsContact,type AssistantSource} from '../lib/assistant-policy';
import {relevantPassage} from '../lib/search-excerpt';
import {matchingRecordIndexes,scoreArchiveRecord,type SearchShard} from '../lib/archive-search';
import {handleArchiveSearch} from '../server/archive-search';
import {publicationArtifacts} from '../scripts/publication-artifacts';
const fixture=JSON.parse(fs.readFileSync('reports/search-answer-quality/evaluation-set.json','utf8'));

test('frozen 64-case relevance set preserves positive targets and rejects judged incidental/unsupported matches',()=>{
 assert.equal(fixture.cases.length,64);
 for(const c of fixture.cases){const sources=retrieveSources(c.question).sources,ids=sources.map(s=>s.slug);
  if(c.kind==='unsupported'){assert.deepEqual(ids,[],c.id);continue;}
  assert(c.relevant.some((id:string)=>ids.includes(id)),c.id);assert(!(c.excluded??[]).some((id:string)=>ids.includes(id)),c.id);
  for(const s of sources){const article=articles.find(a=>a.slug===s.slug)!;assert.equal(article.rightsStatus,'full_text_permitted');assert.notEqual(article.publicationStatus,'unpublished');
   const text=article.body.flatMap(p=>p.paragraphs).join(' ').replace(/\s+/g,' ');assert(text.includes(s.excerpt.replace(/\s+/g,' ')),c.id+' excerpt must be contiguous original prose');assert(evidenceOptions(s).length>0);}
 }
});
test('scope and missing evidence use ingress admission but never reserve AI quota or call the provider',async t=>{
 const sql=new DatabaseSync(':memory:');sql.exec('CREATE TABLE memory_rate_limits(key TEXT PRIMARY KEY,count INTEGER,expires_at INTEGER)');t.after(()=>sql.close());
 const env={MEMORY_PRIVACY_KEY:'synthetic',CLOUDFLARE_AI_ACCOUNT_ID:'a'.repeat(32),CLOUDFLARE_AI_TOKEN:'synthetic',ASSISTANT_AI_ENABLED:'1',ASSISTANT_AI_FREE_CONFIRMED:'1',DB:{prepare(query:string){return {bind(...values:SQLInputValue[]){assert(!values.some(v=>typeof v==='string'&&v.startsWith('assistant:')),'Unsupported requests must not reserve inference quota');return {async first(){return sql.prepare(query).get(...values)||null;},async run(){return sql.prepare(query).run(...values);}};}};}}} as unknown as AssistantEnv;
 for(const c of fixture.cases.filter((c:{kind?: string; archiveQuery?: string})=>c.kind==='unsupported')){const request=new Request('https://zeauddinahmed.com/api/archive-assistant',{method:'POST',headers:{Origin:'https://zeauddinahmed.com','Content-Type':'application/json'},body:JSON.stringify({question:c.question})});const reply=await (await handleArchiveAssistant(request,env,async()=>{assert.fail('No inference');})).json() as {mode?: string; reason?: string; slugs: string[]};assert.equal(reply.mode,'search');assert.equal(reply.reason,'no_match');}
 const question='“বার্ধক্যের নতুন বাস্তবতা” লেখাটি খুঁজুন';
 const request=new Request('https://zeauddinahmed.com/api/archive-assistant',{method:'POST',headers:{Origin:'https://zeauddinahmed.com','Content-Type':'application/json'},body:JSON.stringify({question})});
 const result=await (await handleArchiveAssistant(request,env,async()=>assert.fail('No eligible quote'))).json() as {mode:string;reason:string;sources:AssistantSource[]};
 assert.equal(result.mode,'search');
 assert.equal(result.reason,'insufficient_evidence');
 assert.deepEqual(result.sources,retrieveSources(question).sources);
 assert.ok(result.sources.some(s=>s.title==='বার্ধক্যের নতুন বাস্তবতা'&&s.anchor));
});
test('sentence selection favors local topic coverage and preserves complete negation and numbers',()=>{
 const text='ব্যাংকের খেলাপি ঋণ কমেনি। ব্যাংকের নজরদারি বাড়াতে হবে।';
 const selected=relevantPassage(['ব্যাংক সম্পর্কে এই অংশ। '+('অন্য প্রসঙ্গ। '.repeat(80))+'ঋণ সম্পর্কে শেষ কথা।',text],'ব্যাংক খেলাপি ঋণ');
 assert(selected.includes('খেলাপি ঋণ কমেনি।'));assert(text.includes(selected));
});
test('AI can only select exact server-owned passages, never add an assertion or forge a citation',()=>{
 const source:AssistantSource={id:1,slug:'synthetic',title:'ঋণ',publication:'সংবাদ',date:'১ জুন ২০২৩',excerpt:'খেলাপি ঋণ কমেনি। ব্যাংকের ঋণ বেড়েছে।'};
 const selection={selections:[{source:1,passage:1}]};const answer=validatedAnswer(selection,[source],'খেলাপি ঋণ');assert(answer?.includes('খেলাপি ঋণ কমেনি।'));assert(!answer?.includes('ঋণ কমেছে'));
 for(const value of [{answer:'খেলাপি ঋণ কমেছে। [1]'}, {...selection,answer:'ভুয়া দাবি'}, {selections:[{source:99,passage:1}]},{selections:[{source:1,passage:0}]},{selections:[{source:1,passage:1},{source:1,passage:1}]},{selections:[]},{selections:[{source:'1',passage:1}]}])assert.equal(validatedAnswer(value,[source],'ঋণ'),null);
 assert.equal(validatedAnswer(selection,[source],'চিকিৎসা'),null);
 const payload=inferencePayload('ঋণ',[source]);assert(payload.messages[1].content.includes('খেলাপি ঋণ কমেনি।'));assert(!('tools' in payload));assert.equal(payload.max_completion_tokens,384);
 assert(!containsContact('বাজেট ২০২৩-২০২৪'));assert(!containsContact('budget 2023-2024'));assert(containsContact('ফোন +৮৮০১৭১২৩৪৫৬৭৮'));
 assert.deepEqual(evidenceOptions({excerpt:'উল্লিখিত যে দুটি কারণে মূল্যস্ফীতি হয়েছে তা বন্ধ হবে কী করে! মূল্যস্ফীতির চাপ কমাতে সরকার পণ্য বিক্রি করছে।'}),['মূল্যস্ফীতির চাপ কমাতে সরকার পণ্য বিক্রি করছে।']);
 assert.deepEqual(evidenceOptions({excerpt:'মূল্যস্ফীতি কমবে কীভাবে?'}),[]);
});
test('API and downloaded shard ranking agree for all judged archive queries, not just result membership',async()=>{
 const shards=[...publicationArtifacts()].filter(([p])=>p.startsWith('public/search-shards/')).map(([,s])=>JSON.parse(s) as SearchShard),order=new Map(articles.map((a,i)=>[a.slug,i]));
 for(const c of fixture.cases.filter((c:{kind?: string; archiveQuery?: string})=>c.archiveQuery)){
  const params=new URLSearchParams({q:c.archiveQuery});if(c.year)params.set('year',c.year);
  const result=await handleArchiveSearch(new Request('https://zeauddinahmed.com/api/archive-search?'+params)).json() as {mode?: string; reason?: string; slugs: string[]};
  const expected=shards.flatMap(s=>matchingRecordIndexes(s,c.archiveQuery).map(i=>s.records[i])).filter(r=>!c.year||r.publishedAt.startsWith(c.year+'-')).sort((a,b)=>scoreArchiveRecord(b,c.archiveQuery)-scoreArchiveRecord(a,c.archiveQuery)||order.get(a.slug)!-order.get(b.slug)!).map(r=>r.slug);
  assert.deepEqual(result.slugs,expected,c.id);assert(c.relevant.some((slug:string)=>expected.slice(0,3).includes(slug)),c.id);
 }
});
