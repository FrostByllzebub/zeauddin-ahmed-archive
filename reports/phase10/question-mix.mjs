import fs from 'node:fs';
import {digest} from './answer-count.mjs';


const pools=[6,7,8].flatMap(phase=>JSON.parse(fs.readFileSync(
 new URL('../phase'+phase+'/questions.json',import.meta.url)
))).filter(q=>q.kind==='positive');

export function category(question){
 if(/[a-z]/i.test(question))return 'mixed';
 if(/লিখেছেন|সম্পর্কে/u.test(question))return 'topic';
 if(/উদ্ধৃতি/u.test(question))return 'quote';
 if(/[০-৯0-9]{4} সালের/u.test(question))return 'year';
 return 'lookup';
}

// Rotate short batches through all reader intents. Avoid asking twice about
// the same work until all distinct targets for that intent have been used.
export function questionQueue(used){
 const prior=new Set([...used].map(digest));
 const seen=new Set(pools.filter(q=>prior.has(digest(q.question))).flatMap(q=>q.relevant));
 const groups=new Map(['topic','year','quote','lookup','mixed'].map(k=>[k,[]]));
 for(const q of pools){
  const key=digest(q.question);
  if(prior.has(key))continue;
  prior.add(key);
  groups.get(category(q.question)).push(q);
 }
 for(const group of groups.values())group.sort((a,b)=>digest(a.id).localeCompare(digest(b.id)));
 const queue=[];
 let offset=used.size%groups.size;
 const remaining=[...groups.values()];
 while(remaining.length){
  const group=remaining[offset];
  if(!group.length){
   remaining.splice(offset,1);
   if(remaining.length)offset%=remaining.length;
   continue;
  }
  const index=group.findIndex(q=>q.relevant.every(s=>!seen.has(s)));
  const [q]=group.splice(Math.max(0,index),1);
  queue.push(q);
  for(const slug of q.relevant)seen.add(slug);
  offset=(offset+1)%remaining.length;
 }
 return queue;
}
