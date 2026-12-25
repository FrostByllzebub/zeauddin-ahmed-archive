// Public benchmark only. Never use private submissions or rotate clients.
import fs from 'node:fs';
import path from 'node:path';
import {category,questionQueue} from './question-mix.mjs';
import assert from 'node:assert/strict';
import {sampleFile,directory,inventory,digest,budgetFor} from './answer-count.mjs';
const origin='https://zeauddinahmed.com';
const {times,used,seen}=inventory();
let count=seen.size;
const budget=budgetFor(times,count);
const queue=questionQueue(used);
if(count<150&&!queue.length)throw Error('Benchmark exhausted');
assert.equal(queue.length,new Set(queue.map(q=>q.question)).size);
assert(queue.every(q=>sampleFile.test(q.id+'.json')));
assert.equal(queue.length,new Set(queue.map(q=>q.id)).size);
if(process.argv.includes('--dry-run')){console.log({count,budget,remaining:queue.length,next:queue.slice(0,4).map(q=>category(q.question))});process.exit(0);}
fs.mkdirSync(directory,{recursive:true});
for(let i=0;i<Math.min(budget,queue.length);i++){
 const {question,relevant}=queue[i];
 const file=path.join(directory,queue[i].id+'.json');
 const row={time:Date.now(),question,relevant};
 fs.writeFileSync(file,JSON.stringify(row),{flag:'wx'});
 const r=await fetch(origin+'/api/archive-assistant',{method:'POST',redirect:'error',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({question}),signal:AbortSignal.timeout(26000)});
 if(!r.ok){console.log('Stop',r.status);break;}
 const reply=await r.json();
 assert(['ai','search'].includes(reply.mode));
 fs.writeFileSync(file,JSON.stringify({...row,reply},null,2));
 console.log(queue[i].id,reply.mode,reply.reason||'');
 if(reply.mode==='ai'&&reply.answer?.trim()&&reply.sources?.length){seen.add(digest(reply.answer));count=seen.size;}
 // Public responses deliberately share one unavailable label for provider and service errors.
 const safeFallback=reply.mode==='search'&&['no_match','insufficient_evidence'].includes(reply.reason);
 const complete=reply.mode==='ai'&&!reply.reason&&reply.answer?.trim()&&reply.sources?.length;
 if(!complete&&!safeFallback){console.log('Stop',reply.reason||'unexpected_response');break;}
}
console.log('Live answers collected, including initial four',count);
