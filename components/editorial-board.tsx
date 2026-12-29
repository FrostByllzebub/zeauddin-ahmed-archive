import {useState} from 'react';
import {archiveMetadata} from '../lib/archiveMetadata';
import {editions} from '../lib/editions';
export const stages=['আবিষ্কৃত','পর্যালোচনাধীন','অনুমোদিত','প্রকাশিত','সংরক্ষিত'];
type Change={code:string;stage:number;at:string;reason:string};
type Lead={code:string;title:string;source:string;capture:string;matches:string[]};
const calendar=archiveMetadata.filter(a=>a.publication!=='অপ্রকাশিত পাণ্ডুলিপি').flatMap(a=>editions(a).map(e=>({slug:a.slug,title:e.title,date:e.publishedAt,paper:e.publication}))).sort((a,b)=>b.date.localeCompare(a.date));
export function Compare({before,after}:{before:string;after:string}){
 const a=Array.from(before),b=Array.from(after);
 let i=0,k=0;
 while(i<a.length&&a[i]===b[i])i++;
 while(k<Math.min(a.length,b.length)-i&&a.at(-k-1)===b.at(-k-1))k++;
 const show=(s:string[])=><>{s.slice(0,i)}<mark>{s.slice(i,s.length-k).join('')||'∅'}</mark>{s.slice(s.length-k)}</>;
 return <div className="ed-diff"><p><strong>মূল পাঠ</strong>{show(a)}</p><p><strong>প্রস্তাবিত পাঠ</strong>{show(b)}</p></div>;
}
export function Board(){
 const [rows,set]=useState<Lead[]>([]),[history,record]=useState<Change[]>([]),[filter,choose]=useState(''),[msg,say]=useState(''),[year,y]=useState(''),[paper,p]=useState('');
 const number=(code:string)=>history.filter(h=>h.code===code).at(-1)?.stage??0;
 async function load(f:File){
  try{
   if(f.size>4000000)throw Error();
   const data=JSON.parse(await f.text());
   if(!Array.isArray(data.details))throw Error();
   const safe=data.details.map((d:Lead)=>{
    if(!/^[a-f0-9]{24}$/.test(d.code))throw Error();
    return {code:String(d.code),title:String(d.title||''),source:String(d.source),capture:String(d.capture),matches:Array.isArray(d.matches)?d.matches.map(String):[]};
   });
   if(data.format==='board-1'){
    if(!Array.isArray(data.history)||data.history.some((h:Change)=>!Number.isInteger(h.stage)||!stages[h.stage]||typeof h.at!=='string'||typeof h.reason!=='string'))throw Error();
    record(data.history);
   }
   set(old=>[...new Map([...old,...safe].map(r=>[r.code,r])).values()]);say('');
  }catch{say('সঠিক queue.json বা editorial-board.json বেছে নিন।');}
 }
 function save(){
  const a=document.createElement('a');a.download='editorial-board.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'board-1',details:rows,history},null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 }
 return <><details id="tasks13"><summary>সম্পাদনার তালিকা</summary><p>আগের editorial-board.json খুলে নতুন queue.json যোগ করুন। অবস্থা পরিবর্তনে লেখা প্রকাশ হয় না। বন্ধ করার আগে ফাইল রাখুন।</p>
 <input type="file" accept=".json" aria-label="সম্পাদনার তালিকা খুলুন" onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value='';}}/>
 {rows.length>0&&<div className="queue13">{['নতুন লেখা','সিদ্ধান্তের অপেক্ষায়','প্রকাশের জন্য প্রস্তুত','প্রকাশিত','সংরক্ষিত'].map((s,i)=><button key={s} aria-pressed={filter===String(i)} onClick={()=>choose(String(i))}>{s} · {rows.filter(r=>number(r.code)===i).length.toLocaleString('bn')}</button>)}<p>সম্ভাব্য মিল · {rows.filter(r=>r.matches.length>0).length.toLocaleString('bn')}টি। প্রকাশের আগে মূল লেখা মিলিয়ে দেখুন।</p></div>}
 <label>অবস্থা<select value={filter} onChange={e=>choose(e.target.value)}><option value="">সব</option>{stages.map((s,i)=><option value={i} key={s}>{s} ({rows.filter(r=>number(r.code)===i).length})</option>)}</select></label>
 {rows.filter(r=>!filter||number(r.code)===Number(filter)).map(r=><fieldset key={r.code}><legend>{r.title||r.code}</legend><p>{r.source} · {r.capture} · {stages[number(r.code)]}</p>
 {r.matches.map(slug=>archiveMetadata.find(a=>a.slug===slug)).map(a=>a&&<a key={a.slug} href={'/articles/'+a.slug} target="_blank" rel="noopener">সম্ভাব্য মিল · {a.title} ↗</a>)}
 {history.filter(h=>h.code===r.code).map((h,i)=><p key={i}>{h.at} · {stages[h.stage]} · {h.reason}</p>)}
 <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const stage=Number(f.get('stage')),reason=String(f.get('reason')).trim();if(!reason||stage>number(r.code)+1)return;record([...history,{code:r.code,stage,reason,at:new Date().toISOString()}]);e.currentTarget.reset();}}>
 <label>পরবর্তী ধাপ<select name="stage" key={number(r.code)}>{stages.map((s,i)=>i<=number(r.code)+1&&i!==number(r.code)&&<option value={i} key={s}>{s}</option>)}</select></label>
 <label>সিদ্ধান্তের কারণ ও প্রমাণ<input required name="reason"/></label><button>সিদ্ধান্ত যোগ করুন</button></form></fieldset>)}
 <button disabled={!rows.length} onClick={save}>তালিকা সংরক্ষণ</button><p role="status">{msg}</p></details>
 <details id="publication-calendar"><summary>প্রকাশের ক্যালেন্ডার</summary><label>প্রকাশের বছর<select onChange={e=>y(e.target.value)}><option value="">সব</option>{[...new Set(calendar.map(a=>a.date.slice(0,4)))].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>প্রকাশনা বাছুন<select onChange={e=>p(e.target.value)}><option value="">সব</option>{[...new Set(calendar.map(a=>a.paper))].map(v=><option key={v}>{v}</option>)}</select></label>
 <ol className="ed-calendar">{calendar.filter(a=>a.date.startsWith(year)&&(!paper||a.paper===paper)).map((a,i)=><li key={i}>{a.date} · {a.paper} · <a href={'/articles/'+a.slug}>{a.title}</a></li>)}</ol></details></>;
}
