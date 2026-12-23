// Corroboration for an independent reader. This never assigns editorial verdicts.
import {category} from './question-mix.mjs';
import assert from 'node:assert/strict';
import {checkAnswer} from './check-answer.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {articles} from '../../lib/articles.ts';
import {inventory,digest,reviewed} from './answer-count.mjs';
const {unique,excluded,seed,count,attempts}=inventory();
const catalog=new Map(articles.map(a=>[a.slug,a]));
const baseline=JSON.parse(fs.readFileSync('../phase10-live/baseline.json'));
const keys=JSON.parse(fs.readFileSync(new URL('baseline-digests.json',import.meta.url)));
assert.equal(baseline.length,seed.length);
for(const [i,reply] of baseline.entries()){
 const review=seed[i];
 assert(reply.mode==='ai'&&reply.question===review.question&&digest(reply.answer)===keys[i].digest);
 const {refs,support}=checkAnswer(reply,catalog);
 assert(support&&review.reason.trim()&&['pass','needs_context','fail'].includes(review.verdict));
 assert.deepEqual(refs.map(({id,slug,anchor,quoted,exact})=>({id,slug,anchor,quoted,exact})),review.references);
}
const reports=[],pending=[];
for(const row of unique){
 const {answer}=row.reply;
 const {refs,support}=checkAnswer(row.reply,catalog);
 const file=path.resolve('../phase10-live-reviewed',row.id+'.json');
 const review=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):null;
 const hash=digest(answer);
 const done=reviewed(review,row,support);
 if(!done)pending.push(row.id);
 const expectedCitation=refs.some(r=>r.quoted&&row.relevant.includes(r.slug));
 reports.push({id:row.id,question:row.question,category:category(row.question),expectedCitation,digest:hash,verdict:done?review.verdict:'pending',reason:done?review.reason:'',support,references:refs});
}
console.log(JSON.stringify({baselineVerified:baseline.length,attempts:attempts.length,excluded,uniqueIncludingSeed:count,reviewed:count-pending.length,pending,unsupported:reports.filter(r=>!r.support).map(r=>r.id)}));
if(process.argv.includes('--detail'))console.log(JSON.stringify(reports,null,2));
if(process.argv.includes('--export')){
 if(pending.length)throw Error('Independent review incomplete');
 const reviewedRows=[...seed,...reports];
 const tally=verdict=>reviewedRows.filter(r=>r.verdict===verdict).length;
 const summary={
  attempts:baseline.length+attempts.length,
  remaining:150-reviewedRows.length,
  passed:tally('pass'),
  needsContext:tally('needs_context'),
  failed:tally('fail'),
  supported:seed.length+reports.filter(r=>r.support).length,
  searchFallbacks:attempts.filter(a=>a.reply?.mode==='search').length
 };
 assert.equal(summary.attempts,reviewedRows.length+excluded.length);
 assert.equal(summary.passed+summary.needsContext+summary.failed,reviewedRows.length);
 fs.writeFileSync('reports/phase10/live-progress.json',JSON.stringify({target:150,reviewed:reviewedRows.length,summary,initialReport:'ai-review.json',excluded,reports},null,2)+'\n');
}
