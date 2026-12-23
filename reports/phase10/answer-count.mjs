import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
export const digest=s=>createHash('sha256').update(s.normalize('NFC').replace(/\s+/gu,' ').trim()).digest('hex');
export const sampleFile=/^(?:six|seven|eight)-\d+\.json$/;
export const directory=path.resolve('../phase10-live');
export function budgetFor(times,count,now=Date.now()){
 assert(times.every(Number.isFinite));
 return Math.max(0,Math.min(4,150-count,4-times.filter(t=>now-t<3600000).length,16-times.filter(t=>now-t<86400000).length));
}
export function reviewed(review,row,support){
 return !!(review?.id===row.id&&review.digest===digest(row.reply.answer)&&review.question===row.question&&typeof review.reason==='string'&&review.reason.trim()&&['pass','needs_context','fail'].includes(review.verdict)&&(support||review.verdict==='fail'));
}
export function inventory(dir=directory){
 const seed=JSON.parse(fs.readFileSync(new URL('ai-review.json',import.meta.url)));
 const keys=JSON.parse(fs.readFileSync(new URL('baseline-digests.json',import.meta.url)));
 assert.deepEqual(seed.map(x=>x.question),keys.map(x=>x.question));
 const used=new Set(keys.map(x=>x.question)),seen=new Set(keys.map(x=>x.digest));
 assert.equal(used.size,seed.length);assert.equal(seen.size,seed.length);
 const attempts=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>sampleFile.test(f)).map(f=>({...JSON.parse(fs.readFileSync(path.join(dir,f))),id:f.slice(0,-5)})).sort((a,b)=>a.time-b.time):[];
 const prior=JSON.parse(fs.readFileSync(new URL('live-progress.json',import.meta.url)));
 const result=classify(attempts,used,seen);
 for(const r of prior.reports)assert(result.unique.some(a=>a.id===r.id&&a.question===r.question&&digest(a.reply.answer)===r.digest),'Previous local benchmark samples missing or changed');
 return {times:[...keys,...attempts].map(a=>a.time),attempts,...result,used,seen,count:seen.size,seed};
}
export function classify(attempts,used,seen){
 const unique=[],excluded=[];
 for(const row of attempts){
  const duplicate=used.has(row.question);used.add(row.question);
  if(duplicate||row.reply?.mode!=='ai'||!row.reply.answer?.trim()||!row.reply.sources?.length||seen.has(digest(row.reply.answer))){
   excluded.push(row.id);continue;
  }
  seen.add(digest(row.reply.answer));unique.push(row);
 }
 return {unique,excluded};
}
