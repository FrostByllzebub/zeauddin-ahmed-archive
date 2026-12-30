'use client';
import {useState} from 'react';
import {archiveMetadata} from '../lib/archiveMetadata';
import {
 issueId,issueLabels,priorities,priority,readResolutions,states,
 type QualityIssue,type Resolution,type ReviewState
} from '../lib/editorial24';

export type Quality17={scanned:number;rows:QualityIssue[]};
const titles=new Map<string,string>(archiveMetadata.map(a=>[a.slug,a.title]));
const bn=(n:number)=>n.toLocaleString('bn');

export function QualityQueue({report}:{report:Quality17}){
 const [kind,filter]=useState(''),[limit,more]=useState(12),[q,search]=useState('');
 const [level,setLevel]=useState(''),[state,setState]=useState('');
 const [entries,record]=useState<Resolution[]>([]),[message,say]=useState('');
 const latest=new Map(entries.map(e=>[e.id,e.status]));
 const status=(r:QualityIssue)=>latest.get(issueId(r))??'suggested';
 const rows=report.rows.filter(r=>
  (!kind||r.kind===kind)&&(!level||level===priority(r.kind))&&
  (state?status(r)===state:status(r)!=='dismissed')&&
  (titles.get(r.slug)||r.slug).normalize().includes(q.trim().normalize())
 ).sort((a,b)=>priorities.indexOf(priority(a.kind))-priorities.indexOf(priority(b.kind))||a.kind.localeCompare(b.kind));
 const shown=rows.slice(0,limit);
 function change(r:QualityIssue,value:ReviewState){
  const entry={id:issueId(r),status:value,at:new Date().toISOString()};
  const next=[...entries,entry];
  if(next.length>10000||new Blob([JSON.stringify({format:'quality-24',entries:next})]).size>4000000){
   say('ফাইলের সীমা পূর্ণ হয়েছে। আগের সিদ্ধান্তগুলো নামিয়ে রাখুন।');return;
  }
  record(next);say(states[value]+'। সিদ্ধান্তের ফাইল নামিয়ে রাখুন।');
 }
 function save(){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'quality-24',entries})],{type:'application/json'}));
  a.download='quality-decisions.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
 }
 async function open(file:File){
  try{
   if(file.size>4000000)throw Error();
   const restored=readResolutions(await file.text(),report.rows);
   if(!restored.length){say('বর্তমান তালিকার সঙ্গে কোনো সিদ্ধান্ত মেলেনি।');return;}
   if(entries.length&&!confirm('খোলা সিদ্ধান্তের তালিকার বদলে এই ফাইল ব্যবহার করবেন?'))return;
   record(restored);say(bn(restored.length)+'টি সিদ্ধান্ত ফিরেছে। পরিবর্তিত বিষয় আবার পরীক্ষা করুন।');
  }catch{say('সঠিক সিদ্ধান্তের ফাইল বেছে নিন। সর্বোচ্চ ৪ মেগাবাইট।');}
 }
 return <details className="fold16 quality24"><summary>সম্পাদনার জন্য পরীক্ষা · {bn(report.scanned)}টি লেখা</summary>
 <p>এগুলো স্বয়ংক্রিয়ভাবে চিহ্নিত সম্ভাব্য সমস্যা। সিদ্ধান্ত নিলে প্রকাশিত লেখা বদলাবে না।</p>
 <div className="room-controls"><label>পরীক্ষার ধরন <select value={kind} onChange={e=>{filter(e.target.value);more(12);}}>
 <option value="">সব</option>{Object.entries(issueLabels).map(([key,label])=><option key={key} value={key}>{label} · {bn(report.rows.filter(r=>r.kind===key).length)}</option>)}</select></label>
 <label>শিরোনাম খুঁজুন <input type="search" value={q} onChange={e=>{search(e.target.value);more(12);}}/></label>
 <label>অগ্রাধিকার<select value={level} onChange={e=>{setLevel(e.target.value);more(12);}}><option value="">সব</option>{priorities.map(p=><option key={p}>{p}</option>)}</select></label>
 <label>সিদ্ধান্ত অনুযায়ী দেখুন<select value={state} onChange={e=>{setState(e.target.value);more(12);}}><option value="">যাচাই বাকি ও নিশ্চিত</option>
 {Object.entries(states).map(([s,label])=><option key={s} value={s}>{label} · {bn(report.rows.filter(r=>status(r)===s).length)}</option>)}</select></label>
 </div>
 <p role="status">{bn(rows.length)}টি বিষয় পর্যালোচনার জন্য। {message}</p>
 {priorities.map(p=>{
  const group=shown.filter(r=>priority(r.kind)===p);
  if(!group.length)return null;
  return <section key={p}><h3>{p}</h3><ol>
   {group.map(r=><li key={issueId(r)}><strong>{issueLabels[r.kind]}</strong> · <a href={'/articles/'+r.slug}>{titles.get(r.slug)||r.slug}</a>
    {r.paragraph>0&&' · অনুচ্ছেদ '+bn(r.paragraph)}
    {r.other&&titles.has(r.other)&&<> · <a href={'/articles/'+r.other}>{titles.get(r.other)}</a> · <a href={'/explore?compare='+r.slug+'&compare='+r.other+'#compare'}>তুলনা করুন</a></>}
    <label>পর্যালোচনার সিদ্ধান্ত<select value={status(r)} onChange={e=>change(r,e.target.value as ReviewState)}>
     {Object.entries(states).map(([s,label])=><option key={s} value={s}>{label}</option>)}
    </select></label>
   </li>)}
  </ol></section>;
 })}
 {rows.length>limit&&<button type="button" onClick={()=>more(limit+12)}>আরও দেখুন</button>}
 {!!report.rows.length&&<><p>সিদ্ধান্ত শুধু খোলা পাতায় থাকে। ফাইলটি নামিয়ে পরে আবার খুললে একই বিষয়ে আগের সিদ্ধান্ত ফিরবে। ‘সমস্যা নেই’ বেছে বাদ দেওয়া বিষয়গুলোও দেখা যাবে।</p>
 <div className="room-controls"><button type="button" disabled={!entries.length} onClick={save}>পরীক্ষার সিদ্ধান্ত নামান</button>
 <label>পরীক্ষার সিদ্ধান্ত খুলুন<input type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void open(f);}}/></label></div></>}
 </details>;
}
