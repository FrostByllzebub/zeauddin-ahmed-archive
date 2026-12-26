'use client';
import {Dashboard} from './dashboard15';
import {Portable} from './portable';
import {Picks} from './research';
import {useEffect,useState} from 'react';
import {archiveMetadata} from '../lib/archiveMetadata';
import {readReaderState,writeReaderState} from '../lib/reader-state';
import {parseShelf,shelf,storeShelf,importBookmarks,type Shelf} from '../lib/shelf';
import {topicNames} from '../lib/topics';
const titles=new Map<string,string>(archiveMetadata.map(a=>[a.slug,a.title]));
export default function Library(){
 const [data,set]=useState<Shelf>({history:[],favorites:[],folders:{}});
 const [saved,setSaved]=useState<string[]>([]),[message,note]=useState(''),[group,filter]=useState('');
 useEffect(()=>{const sync=()=>{const s=shelf(),r=readReaderState();if(!s.history.length&&r.last)s.history=[r.last];set(s);setSaved(r.saved);};sync();window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[]);
 function commit(next:Shelf,marks=saved){
  if(!storeShelf(next)||!writeReaderState({...readReaderState(),saved:marks,last:next.history[0]?{...next.history[0],title:titles.get(next.history[0].slug)||''}:undefined})){note('এই ব্রাউজারে সংরক্ষণ করা যাচ্ছে না।');return;}
  set(next);setSaved(marks);note('পরিবর্তন সংরক্ষিত হয়েছে।');
 }
 function download(){
  const folders=Object.fromEntries(saved.map(s=>[s,data.folders[s]]));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({saved,folders})],{type:'application/json'}));a.download='zea-bookmarks.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 }
 const groups=[...new Set(saved.map(s=>data.folders[s]).filter(Boolean))];
 return <><nav className="section-links" aria-label="পাঠাগারের বিভাগ"><a href="#bookmarks">সংরক্ষিত লেখা</a><a href="#recent">পড়ার ইতিহাস</a><a href="#favorites">প্রিয় বিষয়</a><a href="#personal">নোট ও ব্যাকআপ</a></nav>
 <Dashboard saved={saved} data={data}/>
 <Picks saved={saved} favorites={data.favorites}/>
 <section id="bookmarks"><h2>সংরক্ষিত লেখা · {saved.length.toLocaleString('bn')}</h2>
 <details><summary>তালিকা নিন বা ফিরিয়ে আনুন</summary><div className="room-controls"><button onClick={download}>তালিকা ডাউনলোড</button>
 <label>তালিকা যোগ করুন <input type="file" accept=".json" onChange={async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return;
 try{if(file.size>64000)throw Error();const v=importBookmarks(await file.text(),new Set(titles.keys()),saved);
 commit({...data,folders:{...v.folders,...data.folders}},v.saved);}
 catch{note('সঠিক তালিকা দিন। সর্বোচ্চ ১০০টি লেখা রাখা যায়।');}
 }}/></label></div></details><p role="status">{message}</p>
 {groups.length>0&&<label>সংগ্রহ <select value={groups.includes(group)?group:''} onChange={e=>filter(e.target.value)}><option value="">সব সংগ্রহ</option>{groups.map(g=><option key={g}>{g}</option>)}</select></label>}
 {!saved.length&&<a href="/archive">আর্কাইভ থেকে লেখা বেছে নিয়ে ‘সংরক্ষণ করুন’ চাপুন →</a>}
 {saved.filter(s=>!groups.includes(group)||data.folders[s]===group).map(s=><div className="shelf-row" key={s}><a href={'/articles/'+s}>{titles.get(s)}</a>
 <input aria-label={'সংগ্রহের নাম · '+titles.get(s)} placeholder="সংগ্রহের নাম" maxLength={40} defaultValue={data.folders[s]||''} onBlur={e=>commit({...data,folders:{...data.folders,[s]:e.target.value.trim()}})}/>
 <button onClick={()=>commit(data,saved.filter(x=>x!==s))}>সরান</button></div>)}</section>
 <section id="recent"><h2>সম্প্রতি পড়েছেন</h2>
 <details className="nine"><summary>পাঠের ইতিহাস অন্য যন্ত্রে নিন</summary><p>ফাইলে লেখার পরিচয় ও পাঠের অবস্থান থাকে। এটি ব্যক্তিগত রাখুন। আমদানি করলে বর্তমান ইতিহাস বদলে যাবে।</p>
 <button disabled={!data.history.length} onClick={()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,history:data.history})],{type:'application/json'}));a.download='reading-history.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}}>ইতিহাস ডাউনলোড</button>
 <label>ইতিহাস আমদানি <input type="file" accept=".json" onChange={async e=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return;
 try{if(f.size>500000)throw Error();const raw=await f.text(),v=JSON.parse(raw),h=parseShelf(raw).history;
 if(v.version!==1||!h.length||h.length!==v.history.length||h.some(x=>!titles.has(x.slug))||new Set(h.map(x=>x.slug)).size!==h.length)throw Error();
 if(confirm('বর্তমান ইতিহাস বদলাবেন?'))commit({...shelf(),history:h},readReaderState().saved);
 }catch{note('ইতিহাসের ফাইলটি সঠিক নয়।');}
 }}/></label></details>
 {!data.history.length?<p>এখনও কোনো পাঠের ইতিহাস নেই।</p>:<button onClick={()=>{if(confirm('পাঠের সমস্ত ইতিহাস মুছবেন?'))commit({...data,history:[]});}}>ইতিহাস মুছুন</button>}
 {!!data.history.length&&[false,true].filter(done=>data.history.some(h=>(h.progress>=.98)===done)).map(done=><div key={String(done)}><h3>{done?'পড়া শেষ করেছেন':'যেখানে থেমেছিলেন'}</h3>
 {data.history.filter(h=>(h.progress>=.98)===done&&titles.has(h.slug)).map((h,i,all)=><div key={h.slug}>{(!i||h.readAt!==all[i-1].readAt)&&<h4>{h.readAt?new Date(h.readAt).toLocaleDateString("bn",{dateStyle:"long",timeZone:"UTC"}):"আগের পাঠ · তারিখ নেই"}</h4>}<div className="shelf-row" key={h.slug}>
 <a href={'/articles/'+h.slug+(done?'':'#continue-reading')}>{titles.get(h.slug)}</a><span>{Math.round(h.progress*100).toLocaleString('bn')}%</span>
 <button onClick={()=>commit({...data,history:data.history.filter(x=>x.slug!==h.slug)})}>ইতিহাস থেকে সরান</button></div></div>)}</div>)}</section>
 <section id="favorites"><h2>প্রিয় বিষয়</h2><div className="room-controls">{topicNames.map(t=>{
 const active=data.favorites.includes(t);return <button key={t} aria-pressed={active} onClick={()=>commit({...data,favorites:active?data.favorites.filter(v=>v!==t):[...data.favorites,t]})}>{t}</button>;
 })}</div>{data.favorites.map(t=><p key={t}><a href={'/archive?topic='+encodeURIComponent(t)}>{t} নিয়ে পড়ুন →</a></p>)}</section>
 <section id="personal"><h2>নোট ও ব্যাকআপ</h2><p>আপনার পছন্দ, নোট ও পড়ার ইতিহাস এই ব্রাউজারেই থাকে। অন্য যন্ত্রে নিতে পুরো পাঠাগারের ব্যাকআপ নিন।</p><Portable/></section>
 </>;
}
