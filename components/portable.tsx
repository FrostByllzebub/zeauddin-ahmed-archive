'use client';
import {useHydrated} from '../hooks/use-hydrated';
import {useSection16} from '../hooks/use-section16';
import {useState,useEffect} from 'react';
import {snapshot,validate,pack,unpack,notesPrefix,replaceLibrary,type Snapshot,type Memo} from '../lib/portable';
import {archiveMetadata} from '../lib/archiveMetadata';
import {parseReaderState} from '../lib/reader-state';
import {parseShelf} from '../lib/shelf';
const titles=new Map<string,string>(archiveMetadata.map(a=>[a.slug,a.title]));
const known=new Set(titles.keys());
function notes(data:Snapshot){
 return Object.keys(data).filter(k=>k.startsWith(notesPrefix)).flatMap(k=>{
  const slug=k.slice(notesPrefix.length);
  return (JSON.parse(data[k]) as Memo[]).map((m,index)=>({...m,slug,index}));
 });
}
const bn=(n:number)=>n.toLocaleString('bn');
export function Portable(){
 const section=useSection16();
 const readyToRestore=useHydrated();
 const notesOpen=section==='notes15';
 const [phrase,set]=useState(''),[pending,preview]=useState<Snapshot>(),[message,say]=useState(''),[query,search]=useState(''),[rows,show]=useState<ReturnType<typeof notes>>([]);
 useEffect(()=>{
  function sync(){try{show(notes(validate(snapshot(localStorage),known)));}catch{say('স্থানীয় তথ্য পড়া যায়নি।');}}
  const t=setTimeout(sync,0);window.addEventListener('storage',sync);
  return()=>{clearTimeout(t);window.removeEventListener('storage',sync);};
 },[]);
 async function download(){
  try{
   const data=validate(snapshot(localStorage),known);
   if(!Object.keys(data).length){say('এখনও কোনো তথ্য রাখা হয়নি।');return;}
   const raw=await pack(data,phrase);
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
   a.download=phrase?'zea-private.json':'zea-library.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
   say(phrase?'সুরক্ষিত ব্যাকআপ তৈরি হয়েছে।':'ফাইলটি ব্যক্তিগত রাখুন।');set('');
  }catch{say('ব্যাকআপ তৈরি হয়নি। পাসফ্রেজ দিলে অন্তত ১২টি অক্ষর দিন।');}
 }
 async function replace(data:Snapshot){
  if(!confirm('এই ব্রাউজারের বর্তমান পাঠতথ্য মুছে যাবে। আগে ব্যাকআপ রাখুন। এগোবেন?'))return;
  try{replaceLibrary(localStorage,data,known);}catch{say('পরিবর্তন করা যায়নি। খালি জায়গা পরীক্ষা করুন।');return;}
  try{if('caches' in window)await caches.delete('zea-art-1');}catch{/* Some browsers disable Cache Storage. */}
  location.reload();
 }
 return <div className="portable">
 <details hidden={notesOpen}><summary>পুরো পাঠাগারের ব্যাকআপ নিন বা ফিরিয়ে আনুন</summary>
 <p>সংরক্ষিত ও পছন্দের লেখা, ফোল্ডার, পড়ার ইতিহাস, নোট, পছন্দ, আগের খোঁজ ও অফলাইনের লেখা এক ফাইলে রাখুন। অন্য ফোন বা কম্পিউটারে এই পাতায় ফাইলটি খুলুন। প্রচ্ছদ আবার নামিয়ে নিন।</p>
 <label>পাসফ্রেজ (ঐচ্ছিক) <input autoComplete="new-password" type="password" value={phrase} onChange={e=>set(e.target.value)}/></label>
 <p>ফাঁকা রাখলে ফাইলটি যে কেউ পড়তে পারবেন। সুরক্ষার জন্য অন্তত ১২টি অক্ষর দিন। হারানো পাসফ্রেজ ফেরানো যাবে না।</p>
 <button onClick={download}>সম্পূর্ণ ব্যাকআপ নিন</button>
 <label>ব্যাকআপ খুলুন <input type="file" disabled={!readyToRestore} accept=".json" onChange={async e=>{
  const f=e.target.files?.[0];e.target.value='';preview(undefined);say('');if(!f)return;
  try{if(f.size>32000000)throw Error();preview(await unpack(await f.text(),phrase,known));set('');}
  catch{say('ফাইলটি খোলা যায়নি। সঠিক ফাইল ও পাসফ্রেজ দিয়েছেন কি না দেখুন। কোনো তথ্য বদলায়নি।');}
 }}/></label>
 {pending&&<div><p>সংরক্ষিত লেখা {bn(parseReaderState(pending['zea-reader-v1']).saved.length)} · পছন্দের লেখা {bn(parseShelf(pending['zea-shelf-v2']).starred?.length||0)} · ইতিহাস {bn(parseShelf(pending['zea-shelf-v2']).history.length)} · নোট {bn(notes(pending).length)}</p>
 <button onClick={()=>replace(pending)}>বর্তমান তথ্য বদলে পুনরুদ্ধার করুন</button> <button onClick={()=>preview(undefined)}>বাতিল</button></div>}
 <button onClick={()=>replace({})}>সমস্ত ব্যক্তিগত পাঠতথ্য মুছুন</button>
 </details>
 <p role="status">{message}</p>
 <details hidden={!!section&&!notesOpen} id="notes15" open={notesOpen}><summary>নোট ও উদ্ধৃতি · {bn(rows.length)}</summary>
 <label>নোটে খুঁজুন <input type="search" value={query} onChange={e=>search(e.target.value)}/></label>
 {!rows.length&&<p>লেখা পড়ার সময় কোনো অংশ নির্বাচন করে নোট রাখুন।</p>}
 {rows.filter(m=>[m.quote,m.memo,titles.get(m.slug)].join(' ').normalize().includes(query.trim().normalize())).map(m=><article key={m.slug+m.index}>
 <a href={'/articles/'+m.slug+m.anchor}>{titles.get(m.slug)}</a><blockquote>{m.quote}</blockquote><p>{m.memo}</p>
 <button onClick={()=>{
 if(!confirm('এই নোটটি সরাবেন?'))return;
 try{const key=notesPrefix+m.slug;const list:Memo[]=JSON.parse(localStorage.getItem(key)||'[]');
 if(list[m.index]?.quote!==m.quote||list[m.index]?.memo!==m.memo)throw Error();
 list.splice(m.index,1);localStorage.setItem(key,JSON.stringify(list));show(notes(snapshot(localStorage)));}
 catch{say('নোটটি সরানো যায়নি।');}
 }}>নোট সরান</button></article>)}</details>

 </div>;
}
