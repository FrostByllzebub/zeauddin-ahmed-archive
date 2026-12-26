'use client';
import {useState} from 'react';
import {confirmedVersions,proofHints,type EditionInput} from '../lib/editorial-review';
import {archiveMetadata} from '../lib/archiveMetadata';
const reasons:Record<string,string>={'exact-title':'একই শিরোনাম','edition-title':'অন্য সংস্করণের শিরোনাম','similar-title':'কাছাকাছি শিরোনাম','shared-text':'অনেকটা একই লেখা','partial-text':'কিছু অংশে মিল'};
export type Packet={files:{name:string;sha256:string}[];notes:string[];matches:{slug:string;score:number;reasons?:string[]}[];author:string;publishedAt:string;resolvedUrl:string};
export function IntakePanel({load,packet,rows,update,body}:{load:(p:Packet,fields:Record<string,string>)=>void;packet?:Packet;rows:EditionInput[];update:(items:EditionInput[])=>void;body:string}){
 const [error,set]=useState('');
 async function open(file:File){
  try{
   if(file.size>8000000)throw Error();
   const p=JSON.parse(await file.text());
   if(p.format!=='intake-v3'||typeof p.original!=='string'||typeof p.revised!=='string'||!Array.isArray(p.matches)||!Array.isArray(p.files)||!Array.isArray(p.notes))throw Error();
   if(body&&!window.confirm('আগের খসড়ার বদলে এই ফাইল খুলবেন?'))return;
   const fields:Record<string,string>={};
   for(const k of ['title','publication','originalUrl','original','revised','sourceTextPath','publishedAt'])if(typeof p[k]==='string')fields[k]=p[k];
   if(fields.publishedAt)fields.publishedAt=fields.publishedAt.slice(0,10);
   const str=(v:unknown)=>typeof v==='string'?v:'';
   load({author:str(p.author),publishedAt:str(p.publishedAt),resolvedUrl:str(p.resolvedUrl),files:p.files.map((f:Packet['files'][number])=>({name:str(f.name),sha256:str(f.sha256)})),notes:p.notes.map(str),matches:p.matches.filter((m:Packet['matches'][number])=>archiveMetadata.some(a=>a.slug===m.slug)&&Number.isFinite(m.score))},fields);
   set('');
  }catch{set('সঠিক review.json ফাইল বেছে নিন।');}
 }
 const hints=proofHints(body),versions=confirmedVersions(rows);
 function replace(i:number,value:Partial<EditionInput>){update(rows.map((row,j)=>j===i?{...row,...value}:row));}
 return <><label>ব্যক্তিগত পর্যালোচনা ফাইল<input type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f)void open(f);e.target.value='';}}/></label>
 <p role="status">{error}</p>{packet&&<><details open><summary>প্রকাশের আগে পরীক্ষা</summary><ol>
 <li>পাণ্ডুলিপি · {body.trim()?'আছে':'যোগ করুন'}</li>
 <li>আগের লেখার সঙ্গে মিল · {packet.matches.length? 'তালিকা দেখুন':'মিল পাওয়া যায়নি'}</li>
 <li>প্রথম প্রকাশ · {versions.primary?.publication||'নিশ্চিত করুন'}</li>
 {['publisher.pdf','publisher.jpg'].map(name=><li key={name}>{name} · {packet.files.some(f=>f.name===name&&/^[a-f0-9]{64}$/i.test(f.sha256))?'চেকসাম নথিভুক্ত':'পরীক্ষা বাকি'}</li>)}
 <li>বানান, প্রচ্ছদ ও প্রাক্‌দর্শন দেখে সম্পাদকের অনুমতি নিন।</li>
 <li>প্রকাশের পর খোঁজ, সাইটম্যাপ ও সংশ্লিষ্ট লেখা পরীক্ষা করুন।</li>
 </ol></details><p>{packet.author} · {packet.publishedAt} · {packet.files.length}টি ফাইল</p>
 {packet.notes.some(n=>n.startsWith("HOLD")||n.startsWith("Insufficient"))&&<p role="alert">প্রকাশ স্থগিত রাখুন। মূল পাতা, পিডিএফ ও ছবি আবার পরীক্ষা করুন।</p>}{packet.notes.map((n,i)=><p key={i}>{n}</p>)}{packet.matches.map(m=><p key={m.slug}>পাঠের মিল · <a href={'/articles/'+m.slug}>{archiveMetadata.find(a=>a.slug===m.slug)?.title}</a> ({Math.round(m.score*100)}%) {Array.isArray(m.reasons)&&m.reasons.filter(r=>typeof r==="string"&&Object.hasOwn(reasons,r)).map(r=>reasons[r]).join(" · ")}</p>)}</>}
 <details><summary>বানান ও বাক্য পরীক্ষা · {hints.length}</summary>{hints.map(h=><p key={h.paragraph+h.why}>অনুচ্ছেদ {h.paragraph} · {h.why}</p>)}</details>
 <details><summary>একাধিক প্রকাশনা</summary><p>মূলটিসহ প্রতিটি সংস্করণ যোগ করুন। প্রথম নিশ্চিত তারিখটি প্রাধান্য পাবে।</p>
 {rows.map((r,i)=><fieldset key={i}><legend>সংস্করণ {i+1}</legend>
 <label>সংবাদপত্র<input value={r.publication} onChange={e=>replace(i,{publication:e.target.value,confirmed:false})}/></label>
 <label>তারিখ<input type="date" value={r.date} onChange={e=>replace(i,{date:e.target.value,confirmed:false})}/></label>
 <label>লিংক<input type="url" value={r.url} onChange={e=>replace(i,{url:e.target.value,confirmed:false})}/></label>
 <label><input type="checkbox" disabled={!r.date||!r.publication.trim()} checked={r.confirmed} onChange={e=>replace(i,{confirmed:e.target.checked})}/>প্রকাশ নিশ্চিত</label>
 <button onClick={()=>update(rows.filter((_,j)=>j!==i))}>সরান</button></fieldset>)}
 <button onClick={()=>update([...rows,{date:'',url:'',publication:'',confirmed:false}])}>সংস্করণ যোগ করুন</button>
 {versions.primary&&<p>প্রথম প্রকাশ · {versions.primary.publication} · {versions.primary.date}</p>}{versions.additional.map((v,i)=><p key={i}>লেখাটি {v.date} তারিখে {v.publication} পত্রিকাতেও প্রকাশিত হয়।</p>)}</details></>;
}
