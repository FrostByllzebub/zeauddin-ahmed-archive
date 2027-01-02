import {useMemo,useState} from 'react';
import editions from '../lib/reading-editions.json';
import {archiveMetadata} from '../lib/archiveMetadata';
import {Compare} from './editorial-board';
import {reviewByteLimit,reviewPacket,type Decision} from '../lib/review-twelve';
const titles=new Map<string,string>(archiveMetadata.map(a=>[a.slug,a.title]));
const known=new Set(titles.keys());
const labels={accept:'গ্রহণ',reject:'মূল পাঠ রাখুন',custom:'নিজস্ব সংশোধন',later:'স্থগিত',undo:'আবার খুলুন'};
const key='zea-editor-decisions-v1';
export function ReviewTwelve(){
 const [raw,store]=useState(''),[msg,say]=useState(''),[filter,choose]=useState('open');
 const [onDevice,persist]=useState(false),[reasons,explain]=useState<Record<string,string>>({});
 const {rows,entries}=useMemo(()=>raw?reviewPacket(raw,known):{rows:[],entries:[]},[raw]);
 function load(text:string){
  try{
   const data=JSON.parse(text);
   const next=Array.isArray(data)?JSON.stringify({source:data,entries:[]}):text;
   reviewPacket(next,known);
   if(raw&&raw!==next&&!confirm('আগের সিদ্ধান্তের ফাইল নামিয়েছেন? খোলা তালিকার বদলে নতুন তালিকা খুলবেন?'))return;
   if(onDevice){
    const stored=localStorage.getItem(key);
    if(stored&&stored!==next&&!confirm('এই যন্ত্রে রাখা তালিকা বদলাবেন?'))return;
    localStorage.setItem(key,next);
   }
   store(next);explain({});say('তালিকা খোলা হয়েছে।');
  }catch{say('সঠিক পর্যালোচনা ফাইল দিন বা স্থানীয় সংরক্ষণ পরীক্ষা করুন।');}
 }
 function toggle(value:boolean){
  try{
   if(value&&raw){
    const stored=localStorage.getItem(key);
    if(stored&&stored!==raw&&!confirm('এই যন্ত্রে রাখা তালিকা বদলাবেন?'))return;
    localStorage.setItem(key,raw);
   }
   persist(value);say(value?'এখন থেকে সিদ্ধান্ত এই যন্ত্রেও রাখা হবে।':'নতুন সিদ্ধান্ত এই যন্ত্রে রাখা হবে না। আগের স্থানীয় কপি থাকলে তা থেকে যাবে।');
  }catch{say('স্থানীয় সংরক্ষণ চালু করা যায়নি।');}
 }
 function record(entry:Decision){
  try{
   if(onDevice&&localStorage.getItem(key)!==raw){say('অন্য ট্যাবে পরিবর্তন হয়েছে। স্থানীয় কাজ আবার খুলুন।');return;}
   const next=JSON.stringify({...JSON.parse(raw),entries:[...entries,entry]});
   reviewPacket(next,known);
   if(onDevice)localStorage.setItem(key,next);
   store(next);explain({...reasons,[entry.id]:''});say('সিদ্ধান্ত নেওয়া হয়েছে। স্থায়ী নথির জন্য ফাইল নামান।');
  }catch(error){say(error instanceof RangeError?'এই সিদ্ধান্ত যোগ করলে ফাইল ৪ মেগাবাইট ছাড়াবে। আগের সিদ্ধান্তগুলো নামিয়ে রাখুন।':'সিদ্ধান্ত রাখা যায়নি।');}
 }
 function save(){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
  a.download='review-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
 }
 return <details className="review-twelve"><summary>বানান ও যতিচিহ্নের সিদ্ধান্ত</summary>
 <p>reports/phase10/context.json বা সংরক্ষিত সিদ্ধান্তের ফাইল খুলুন। সিদ্ধান্তে প্রকাশিত লেখা বদলাবে না। পাতা বন্ধ করার আগে ফাইল নামান।</p>
 <label><input type="checkbox" checked={onDevice} onChange={e=>toggle(e.target.checked)}/>এই ব্যক্তিগত যন্ত্রে সিদ্ধান্ত রাখুন</label>
 <input aria-label="পর্যালোচনা ফাইল" type="file" accept=".json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(f&&f.size<=reviewByteLimit)load(await f.text());else say('সর্বোচ্চ ৪ মেগাবাইট।');}}/>
 <button onClick={()=>{try{load(localStorage.getItem(key)||'');}catch{say('স্থানীয় কাজ পাওয়া যায়নি।');}}}>স্থানীয় কাজ খুলুন</button>
 <p role="status">{msg}</p>
 {raw&&<><p>মোট {rows.length.toLocaleString('bn')}টি প্রস্তাব। সিদ্ধান্ত সংরক্ষণের পরে ‘সব’ বেছে আগের সিদ্ধান্ত বদলাতে পারবেন।</p><button onClick={save}>সিদ্ধান্ত ও ইতিহাস নামান</button>
 <label>অবস্থা <select value={filter} onChange={e=>choose(e.target.value)}><option value="open">অমীমাংসিত</option><option value="later">স্থগিত</option><option value="all">সব</option></select></label>
 {rows.map(row=>{
 const log=entries.filter(x=>x.id===row.id),last=log.at(-1);
 const status=!last||last.action==='undo'?'open':last.action;
 if(filter!=='all'&&status!==filter)return null;
 const affected=editions.books.filter(b=>b.slugs.includes(row.slug)).map(b=>b.title);
 return <article key={row.id}><a href={'/articles/'+row.slug} target="_blank" rel="noopener">{titles.get(row.slug)} · অনুচ্ছেদ {row.paragraph}</a>
 <p>{row.context}</p><Compare before={row.before} after={row.proposal}/><p>{row.reason}</p>
 <label>অনুমোদনের কারণ<input maxLength={500} value={reasons[row.id]||''} onChange={e=>explain({...reasons,[row.id]:e.target.value})}/></label>
 {(['accept','reject','later','custom','undo'] as const).map(action=><button key={action} disabled={(action==='accept'||action==='custom')&&!reasons[row.id]?.trim()} onClick={()=>{
 const after=action==='custom'?prompt('সংশোধিত পাঠ',row.proposal)?.trim():action==='accept'?row.proposal:row.before;
 if(after)record({id:row.id,at:new Date().toISOString(),action,after,reason:reasons[row.id]?.trim()||undefined});
 }}>{labels[action]}</button>)}
 {last&&last.after!==row.before&&<p>পাঠ বদলালে বার্ষিক সংস্করণ ({row.slug.slice(0,4)}) ও সংশ্লিষ্ট পিডিএফ ও ইপাব পুনরায় তৈরি করুন। {affected.join(' · ')}</p>}
 <ol>{log.map((item,i)=><li key={i}>{item.at} · {labels[item.action]} · {item.after}{item.reason&&<> · কারণ — {item.reason}</>}</li>)}</ol></article>;
 })}</>}
 </details>;
}
