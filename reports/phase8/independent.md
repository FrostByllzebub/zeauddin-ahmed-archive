# Phase 8 relevance review

Archive maintainer · 23 December 2026 · independent label check

I compared the five earlier fixtures and the new 400 prompts with the local reading copies without consulting rankings, retrieval scores or model replies. I found no target that requires relabeling. The check covers 1,024 distinct questions, 960 positive prompts with 486 distinct target works, and 64 abstention prompts. Every labeled positive work is published, permits full text and has a nonempty body. Year filters agree with the catalog. This review does not assess historical provenance.

For each of the 215 new short prompts, the normalized phrase occurs in both title and text. Only the intended title contains the phrase within the specified scope. All 155 new quoted-title prompts name their intended work. The 30 new unsupported requests ask for private data, access secrets, instruction overrides, current rates or predictions. They include article-related language that could otherwise trigger search.

I separately checked the 41 older prompts flagged below, including transliterations, alternate spellings, broad themes and names inside a column. Examples include six-7 (ইউনূস), six-97 (পাপুল), six-112 (রিফাত) and six-133 (স্বপন চৌধুরী), where the text supplies the missing name. Both mint prompts include a banknote article that discusses the mint. The five explicit exclusions concern incidental references or unrelated topics.

These are relevance checks, not exhaustive judgments of every alternative result or assessments of generated prose. Repeated title-based templates and exact matches make the benchmark easier than open-ended research. Seven earlier quoted prompts have a year constraint only for archive search (seven-17, 22, 116, 118, 145, 175 and 198). Keep their assistant results separate from explicit year-intent tests. The new prompts were independently reviewed by an AI reviewer, without a human panel.

## Reproduction

Run this block from the checkout in PowerShell. The final output gives positive count, negative count, distinct work count, new short query count, distinct exception count and IDs, one per exception target.

```powershell
@'
import {articles} from './lib/articles.ts';
import fs from 'node:fs';
const get=f=>JSON.parse(fs.readFileSync('reports/'+f+'.json','utf8'));
const phases=[get('search-answer-quality/evaluation-set').cases,...[4,5,6,7,8].filter(n=>fs.existsSync('reports/phase'+n+'/questions.json')).map(n=>get('phase'+n+'/questions'))];
const q=phases.flat(),A=Object.fromEntries(articles.map(a=>[a.slug,a]));
const n=s=>s.normalize().replace(/[\u200c\u200d]/g,'').replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/সঙ্কট/g,'সংকট').replace(/ব্যাঙ্ক/g,'ব্যাংক').replace(/['"“”‘’?!।:,.()\u200c–—\-]/g,' ').replace(/\s+/g,' ').trim();
const t=s=>n(s).split(' ').filter(Boolean);
const body=a=>n(a.body.flatMap(b=>b.paragraphs).join(' '));
const positives=q.filter(x=>x.kind==='positive'),neg=q.filter(x=>x.kind==='unsupported');
import assert from 'node:assert/strict';
assert.equal(q.length,1024);
for (const labels of [q.map(x=>x.id),q.map(x=>n(x.question))])assert.equal(new Set(labels).size,q.length);
assert.equal(neg.length,64);
assert(neg.every(x=>!x.relevant.length));
const short=[],manual=[];
for (const x of positives) {
 assert(x.relevant.length>0);
 for (const slug of x.relevant) {
  const a=A[slug];
  assert(a && a.publicationStatus!=='unpublished' && a.rightsStatus==='full_text_permitted' && body(a));
  assert(!x.year||a.publishedAt.startsWith(x.year+'-'));
  assert(!x.excluded?.includes(slug));
  if(n(x.question).includes(n(a.title)))continue;
  if(!x.archiveQuery||!t(x.archiveQuery).every(w=>n(a.title).includes(w)))manual.push(x.id);
 }
}
for(const x of phases.at(-1).filter(x=>x.relevant.length)){
 const a=A[x.relevant[0]],k=n(x.archiveQuery);
 assert(n(x.question).includes(k),x.id);
 if(/^“/.test(x.question)){assert.equal(k,n(a.title));continue;}
 assert(body(a).includes(k),x.id);
 const titles=articles.filter(b=>n(b.title).includes(k)&&(!x.year||b.publishedAt.startsWith(x.year)));
 assert.deepEqual(titles.map(b=>b.slug),[a.slug],x.id);
 short.push(x.id);
}
console.log(positives.length,neg.length,new Set(positives.flatMap(x=>x.relevant)).size,short.length,new Set(manual).size,manual);
'@ | node --import ./scripts/register-typescript.mjs --input-type=module -
```
