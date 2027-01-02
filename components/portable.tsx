'use client';
import {useHydrated} from '../hooks/use-hydrated';
import {useSection16} from '../hooks/use-section16';
import {useState,useEffect,useMemo} from 'react';
import {snapshot,validate,pack,unpack,notesPrefix,replaceLibrary,type Snapshot,type Memo} from '../lib/portable';
import {applyLibrary,mergeLibrary,exportKey,libraryDigest} from '../lib/library-merge';
import {archiveMetadata} from '../lib/archiveMetadata';
import {parseReaderState} from '../lib/reader-state';
import {parseShelf} from '../lib/shelf';
import './portable24.css';

const titles=new Map<string,string>(archiveMetadata.map(a=>[a.slug,a.title]));
const known=new Set(titles.keys());
function notes(data:Snapshot){
 return Object.keys(data).filter(k=>k.startsWith(notesPrefix)).flatMap(k=>{
  const slug=k.slice(notesPrefix.length);
  return (JSON.parse(data[k]) as Memo[]).map((m,index)=>({...m,slug,index}));
 });
}
const bn=(n:number)=>n.toLocaleString('bn');
type Preview={before:Snapshot;file:Snapshot};
type Change=ReturnType<typeof applyLibrary>;

function ImportPreview({pending,onApply,onCancel}:{pending:Preview;onApply:(data:Change,replace:boolean)=>void;onCancel:()=>void}){
 const [useFile,choose]=useState<Set<string>>(new Set());
 const {before,file}=pending;
 const plan=useMemo(()=>{
  try{return mergeLibrary(before,file,known,useFile,titles);}catch{return null;}
 },[before,file,useFile]);
 const canReplace=useMemo(()=>{
  try{validate(before,known);return true;}catch{return false;}
 },[before]);
 const shelf=parseShelf(file['zea-shelf-v2']);
 return <section className="import24" aria-label="ব্যাকআপের তথ্য">
  <h3>আগে দেখে নিন</h3>
  <p>ব্যাকআপে আছে {bn(parseReaderState(file['zea-reader-v1']).saved.length)}টি সংরক্ষিত লেখা · {bn(shelf.starred?.length||0)}টি পছন্দের লেখা · ইতিহাসে {bn(shelf.history.length)}টি লেখা · {bn(notes(file).length)}টি নোট</p>
  {plan?<><p>নতুন তথ্য {bn(plan.additions)}টি · আগে থেকেই আছে {bn(plan.duplicates)}টি · বেছে নিতে হবে {bn(plan.conflicts.length)}টি</p>
   {plan.variants>0&&<p>একই উদ্ধৃতিতে {bn(plan.variants)}টি ভিন্ন নোট আছে। সব সংস্করণ রাখা হবে।</p>}
   <p>মেলালে এই ব্রাউজারের পড়ার সেটিংস বজায় থাকবে।</p>
   {plan.conflicts.map(item=><label key={item.id}>{item.label} · {titles.get(item.slug)}
    <select value={useFile.has(item.id)?'file':'local'} onChange={e=>{
     const next=new Set(useFile);
     if(e.target.value==='file')next.add(item.id);else next.delete(item.id);
     choose(next);
    }}>
     <option value="local">এই ব্রাউজার · {item.local}</option>
     <option value="file">ব্যাকআপ · {item.incoming}</option>
    </select>
   </label>)}
   {!!plan.limits.length&&<p>একসঙ্গে রাখার সীমা ছাড়িয়েছে। সর্বোচ্চ রাখা যায় {plan.limits.join(' ও ')}। কোনো তথ্য বদলায়নি।</p>}
   <button disabled={!!plan.limits.length} onClick={()=>onApply({before,after:plan.after},false)}>মিলিয়ে নিন</button>
  </>:<p>দুই পাঠাগারের তথ্য মেলানো যায়নি।</p>}
  {!canReplace&&<p role="alert">বর্তমান তথ্য আগের অবস্থায় ফেরানো যাবে না। তাই ব্যাকআপ থেকে নতুন তথ্য নেওয়া বন্ধ রাখা হয়েছে। আপনার নোট ও সংরক্ষিত লেখা অক্ষত আছে।</p>}
  <button disabled={!canReplace} onClick={()=>onApply({before,after:file},true)}>বর্তমান তথ্য বদলে পুনরুদ্ধার করুন</button>
  <button onClick={onCancel}>বাতিল</button>
 </section>;
}
export function Portable(){
 const section=useSection16();
 const readyToRestore=useHydrated();
 const notesOpen=section==='notes15';
 const [phrase,set]=useState(''),[pending,preview]=useState<Preview>(),[message,say]=useState(''),[query,search]=useState(''),[rows,show]=useState<ReturnType<typeof notes>>([]);
 const [undo,remember]=useState<Change>(),[busy,wait]=useState(false);
 const [date,setDate]=useState(''),[changed,remind]=useState(false);
 useEffect(()=>{
  let version=0;
  function sync(){
   const check=++version;
   try{
    const data=validate(snapshot(localStorage),known);
    show(notes(data));
    if(section!=='personal'&&section!=='favorites')return;
    const saved=JSON.parse(localStorage.getItem(exportKey)||'null');
    const stamp=new Date(saved?.at);
    setDate(Number.isFinite(stamp.getTime())?stamp.toLocaleDateString('bn',{dateStyle:'long'}):'');
    void libraryDigest(data).then(hash=>{if(check===version)remind(hash!==(saved?.digest??''));}).catch(()=>{if(check===version)remind(false);});
   }catch{say('স্থানীয় তথ্য পড়া যায়নি।');}
  }
  const t=setTimeout(sync,0);window.addEventListener('storage',sync);window.addEventListener('reader-change',sync);
  return()=>{version++;clearTimeout(t);window.removeEventListener('storage',sync);window.removeEventListener('reader-change',sync);};
 },[section]);
 async function download(){
  wait(true);
  try{
   const data=validate(snapshot(localStorage),known);
   if(!Object.keys(data).length){say('এখনও কোনো তথ্য রাখা হয়নি।');return;}
   const raw=await pack(data,phrase);
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
   a.download=phrase?'zea-private.json':'zea-library.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
   say(phrase?'সুরক্ষিত ব্যাকআপ তৈরি হয়েছে।':'ফাইলটি ব্যক্তিগত রাখুন।');set('');
   try{
    localStorage.setItem(exportKey,JSON.stringify({at:Date.now(),digest:await libraryDigest(data)}));
    window.dispatchEvent(new Event('storage'));
   }catch{say('ব্যাকআপ তৈরি হয়েছে। তৈরির তারিখ রাখা যায়নি।');}
  }catch{say('ব্যাকআপ তৈরি হয়নি। পাসফ্রেজ দিলে অন্তত ১২টি অক্ষর দিন।');}
  finally{wait(false);}
 }
 function apply(change:Change,replace:boolean,revert=false){
  if(replace&&!confirm('এই ব্রাউজারের বর্তমান পাঠতথ্য মুছে যাবে। আগে ব্যাকআপ রাখুন। এগোবেন?'))return;
  try{
   const previous=applyLibrary(localStorage,change,known);
   remember(revert?undefined:previous);preview(undefined);
   window.dispatchEvent(new Event('storage'));
   say(revert?'আগের তথ্য ফিরিয়ে আনা হয়েছে।':replace?'ব্যাকআপ ফিরিয়ে আনা হয়েছে।':'দুই পাঠাগারের তথ্য মেলানো হয়েছে।');
   if(replace)void clearCovers();
  }catch(error){
   if(error instanceof Error&&error.message==='stale'){
    remember(undefined);preview(undefined);say('পাঠাগারের তথ্য বদলেছে। কোনো তথ্য মোছা হয়নি। ব্যাকআপটি আবার খুলুন।');
   }else say('পরিবর্তন করা যায়নি। ব্রাউজারে খালি জায়গা আছে কি না দেখুন।');
  }
 }
 async function clearCovers(){
  try{if('caches' in window)await caches.delete('zea-art-1');}catch{/* Some browsers disable Cache Storage. */}
 }
 async function erase(){
  if(!confirm('এই ব্রাউজারের বর্তমান পাঠতথ্য মুছে যাবে। আগে ব্যাকআপ রাখুন। এগোবেন?'))return;
  try{replaceLibrary(localStorage,{},known);localStorage.removeItem(exportKey);}
  catch{say('তথ্য মোছা যায়নি।');return;}
  await clearCovers();
  location.reload();
 }
 return <div className="portable">
 {!notesOpen&&(date||changed)&&<p className="export24">{date&&<>সর্বশেষ ব্যাকআপ তৈরি করেছেন {date}। </>}{changed&&(date?'এর পর তথ্য বদলেছে। নতুন ব্যাকআপ নিন।':'পাঠাগারের তথ্য সুরক্ষিত রাখতে ব্যাকআপ নিন।')}</p>}
 <details hidden={notesOpen}><summary>পুরো পাঠাগারের ব্যাকআপ নিন বা ফিরিয়ে আনুন</summary>
 <p>সংরক্ষিত ও পছন্দের লেখা, ফোল্ডার, পড়ার ইতিহাস, নোট, পছন্দ, আগের খোঁজ ও অফলাইনের লেখা এক ফাইলে রাখুন। অন্য ফোন বা কম্পিউটারে এই পাতায় ফাইলটি খুলুন। প্রচ্ছদ আবার নামিয়ে নিন।</p>
 <label>পাসফ্রেজ (ঐচ্ছিক) <input autoComplete="new-password" type="password" value={phrase} onChange={e=>set(e.target.value)}/></label>
 <p>ফাঁকা রাখলে ফাইলটি যে কেউ পড়তে পারবেন। সুরক্ষার জন্য অন্তত ১২টি অক্ষর দিন। হারানো পাসফ্রেজ ফেরানো যাবে না।</p>
 <button disabled={busy} onClick={download}>সম্পূর্ণ ব্যাকআপ নিন</button>
 <label>ব্যাকআপ খুলুন <input type="file" disabled={busy||!readyToRestore} accept=".json" onChange={async e=>{
  const f=e.target.files?.[0];e.target.value='';preview(undefined);say('');if(!f)return;
  wait(true);
  try{
   if(f.size>32000000)throw Error();
   const file=await unpack(await f.text(),phrase,known);
   preview({before:snapshot(localStorage),file});set('');
  }catch{say('ফাইলটি খোলা যায়নি। সঠিক ফাইল ও পাসফ্রেজ দিয়েছেন কি না দেখুন। কোনো তথ্য বদলায়নি।');}
  finally{wait(false);}
 }}/></label>
 {pending&&<ImportPreview pending={pending} onApply={apply} onCancel={()=>preview(undefined)}/>}
 <button disabled={busy} onClick={erase}>সমস্ত ব্যক্তিগত পাঠতথ্য মুছুন</button>
 </details>
 <p role="status">{message}</p>
 {undo&&!notesOpen&&!pending&&<div>পাতা ছাড়ার আগে আর কোনো পরিবর্তন না করলে আগের অবস্থায় ফিরতে পারবেন।
 <button disabled={busy} onClick={()=>apply(undo,false,true)}>আমদানি বাতিল করুন</button></div>}
 <details hidden={!!section&&!notesOpen} id="notes15" open={notesOpen}><summary>নোট ও উদ্ধৃতি · {bn(rows.length)}</summary>
 <label>নোটে খুঁজুন <input type="search" value={query} onChange={e=>search(e.target.value)}/></label>
 {!rows.length&&<p>লেখা পড়ার সময় কোনো অংশ নির্বাচন করে নোট রাখুন।</p>}
 {rows.filter(m=>[m.quote,m.memo,titles.get(m.slug)].join(' ').normalize().includes(query.trim().normalize())).map(m=><article key={m.slug+m.index}>
 <a href={'/articles/'+m.slug+m.anchor}>{titles.get(m.slug)}</a><blockquote>{m.quote}</blockquote><p>{m.memo}</p>
 <button onClick={()=>{
 if(!confirm('এই নোটটি সরাবেন?'))return;
 try{const key=notesPrefix+m.slug;const list:Memo[]=JSON.parse(localStorage.getItem(key)||'[]');
 if(list[m.index]?.quote!==m.quote||list[m.index]?.memo!==m.memo||list[m.index]?.anchor!==m.anchor)throw Error();
 list.splice(m.index,1);localStorage.setItem(key,JSON.stringify(list));window.dispatchEvent(new Event('storage'));}
 catch{say('নোটটি সরানো যায়নি।');}
 }}>নোট সরান</button></article>)}</details>

 </div>;
}
