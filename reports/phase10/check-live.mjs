// Corroboration for an independent reader. This never assigns editorial verdicts.
import fs from 'node:fs';
import path from 'node:path';
import {articles} from '../../lib/articles.ts';
import {inventory,digest,reviewed} from './answer-count.mjs';
const {unique,excluded,seed,count,attempts}=inventory();
const catalog=new Map(articles.map(a=>[a.slug,a]));
const reports=[],pending=[];
for(const row of unique){
 const {answer,sources}=row.reply;
 const quotes=[...answer.matchAll(/“(.+?)” \[(\d+)\]/gu)];
 const refs=sources.map(s=>{
  const a=catalog.get(s.slug),match=/^p-(\d+)-(\d+)$/.exec(s.anchor);
  const text=match&&a?.body[Number(match[1])-1]?.paragraphs[Number(match[2])-1];
  const cited=quotes.filter(m=>Number(m[2])===s.id);
  const exact=!!text&&!!s.excerpt&&text.includes(s.excerpt)&&cited.every(m=>s.excerpt.includes(m[1]));
  return {id:s.id,slug:s.slug,anchor:s.anchor,quoted:!!cited.length,exact,metadata:a?.title===s.title&&a?.publishedDateLabel===s.date&&a?.publication===s.publication};
 });
 const support=quotes.length>0&&quotes.every(q=>refs.some(r=>r.id===Number(q[2])&&r.exact))&&refs.every(r=>r.exact&&r.metadata);
 const file=path.resolve('../phase10-live-reviewed',row.id+'.json');
 const review=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):null;
 const hash=digest(answer);
 const done=reviewed(review,row,support);
 if(!done)pending.push(row.id);
 reports.push({id:row.id,question:row.question,digest:hash,verdict:done?review.verdict:'pending',reason:done?review.reason:'',support,references:refs});
}
console.log(JSON.stringify({attempts:attempts.length,excluded,uniqueIncludingSeed:count,reviewed:count-pending.length,pending,unsupported:reports.filter(r=>!r.support).map(r=>r.id)}));
if(process.argv.includes('--detail'))console.log(JSON.stringify(reports,null,2));
if(process.argv.includes('--export')){
 if(pending.length)throw Error('Independent review incomplete');
 fs.writeFileSync('reports/phase10/live-progress.json',JSON.stringify({target:150,reviewed:seed.length+reports.length,initialReport:'ai-review.json',excluded,reports},null,2)+'\n');
}
