// Public benchmark only. Never use private submissions or rotate clients.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const questions=JSON.parse(fs.readFileSync('reports/phase8/questions.json')).filter(q=>q.kind==='positive');
import {directory,inventory,digest,budgetFor} from './answer-count.mjs';
const origin='https://zeauddinahmed.com';
const {times,used,seen}=inventory();
let count=seen.size;
const budget=budgetFor(times,count);
const queue=questions.filter(q=>!used.has(q.question)).sort((a,b)=>crypto.createHash('sha256').update(a.id).digest('hex').localeCompare(crypto.createHash('sha256').update(b.id).digest('hex')));
if(count<150&&!queue.length)throw Error('Benchmark exhausted');
assert.equal(queue.length,new Set(queue.map(q=>q.question)).size);
assert(queue.every(q=>/^eight-\d+$/.test(q.id)));
if(process.argv.includes('--dry-run')){console.log({count,budget,remaining:queue.length});process.exit(0);}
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
 if(['limit','provider','not_connected'].includes(reply.reason))break;
}
console.log('Live answers collected, including initial four',count);
