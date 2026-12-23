// Public benchmark only. Never use private submissions or rotate clients.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const questions=JSON.parse(fs.readFileSync('reports/phase8/questions.json')).filter(q=>q.kind==='positive');
const directory=path.resolve('../phase10-live');
fs.mkdirSync(directory,{recursive:true});
const attempts=fs.readdirSync(directory).filter(s=>s.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(directory,f))));
const origin='https://zeauddinahmed.com';
const used=new Set(attempts.map(a=>a.question));
let count=4+attempts.filter(a=>a.reply?.mode==='ai').length;
const now=Date.now();
const budget=Math.min(4,150-count,4-attempts.filter(a=>now-a.time<3600000).length,16-attempts.filter(a=>now-a.time<86400000).length);
const queue=questions.filter(q=>!used.has(q.question)).sort((a,b)=>crypto.createHash('sha256').update(a.id).digest('hex').localeCompare(crypto.createHash('sha256').update(b.id).digest('hex')));
if(count<150&&!queue.length)throw Error('Benchmark exhausted');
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
 if(reply.mode==='ai')count++;
 if(['limit','provider','not_connected'].includes(reply.reason))break;
}
console.log('Live answers collected, including initial four',count);
