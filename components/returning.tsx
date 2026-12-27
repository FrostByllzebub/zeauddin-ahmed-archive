'use client';
import {useEffect,useState} from 'react';
import {archiveMetadata} from '../lib/archiveMetadata';
import {exactPublicationDate} from '../lib/publication-dates';
import {subjects,topicNames} from '../lib/topics';
import {additions,digest,type Entry} from '../lib/returning';
import {readReaderState} from '../lib/reader-state';
import {shelf} from '../lib/shelf';

const all=archiveMetadata.filter(a=>a.publication!=='অপ্রকাশিত পাণ্ডুলিপি');
const dated=all.filter(a=>exactPublicationDate(a));
const key='zea-return-13',alerts='zea-alert-13';
function matches(a:Entry,topic:string){return !topic||subjects[a.slug]?.topics.includes(topic);}
function links(rows:Entry[]){
 return <ul>{rows.map(a=><li key={a.slug}><a href={'/articles/'+a.slug}>{a.title}</a> · {a.publishedDateLabel}</li>)}</ul>;
}
export function Returning(){
 const [fresh,show]=useState<Entry[]>([]),[favorites,fav]=useState<Entry[]>([]),[saved,save]=useState<Entry[]>([]);
 const [topic,choose]=useState(''),[period,setPeriod]=useState(7),[now,clock]=useState(0);
 const [on,enable]=useState(false),[message,say]=useState('');
 useEffect(()=>{
  const id=setTimeout(()=>{
   clock(Date.now());
   const {history,favorites}=shelf(),seen=new Set(history.map(x=>x.slug));
   const bookmarks=readReaderState().saved;
   save(bookmarks.map(s=>all.find(a=>a.slug===s)).filter(a=>!!a).slice(0,3));
   fav(all.filter(a=>!seen.has(a.slug)&&!bookmarks.includes(a.slug)&&favorites.some(t=>matches(a,t))).slice(0,3));
   try{
    const previous=localStorage.getItem(key);
    const added=additions(all,previous).filter(a=>!seen.has(a.slug));
    show(added);
    const pref=localStorage.getItem(alerts);
    const active=pref!==null&&'Notification' in window&&Notification.permission==='granted';
    enable(active);
    choose(localStorage.getItem(key+'-topic')||'');
    setPeriod(localStorage.getItem(key+'-days')==='30'?30:7);
    if(active&&added.some(a=>matches(a,pref||''))){
     const body=added.find(a=>matches(a,pref||''))!.title;
     navigator.serviceWorker.register('/offline/sw.js').then(reg=>reg.showNotification('জিয়ার দৃষ্টিতে · নতুন লেখা',{body,tag:'zea-new'})).catch(()=>say('এই যন্ত্রে বিজ্ঞপ্তি দেখানো যায়নি।'));
    }
    localStorage.setItem(key,JSON.stringify(all.map(a=>a.slug)));
   }catch{say('এই ব্রাউজারে পছন্দ সংরক্ষণ করা যাচ্ছে না।');}
  },0);
  return()=>clearTimeout(id);
 },[]);
 async function toggle(){
  try{
   if(on){localStorage.removeItem(alerts);enable(false);say('বিজ্ঞপ্তি বন্ধ হয়েছে।');return;}
   if(!('Notification' in window)||!('serviceWorker' in navigator)||await Notification.requestPermission()!=='granted'){say('বিজ্ঞপ্তির অনুমতি নেই। নিচের তালিকা বা RSS ব্যবহার করুন।');return;}
   await navigator.serviceWorker.register('/offline/sw.js');
   localStorage.setItem(alerts,topic);enable(true);say('বিজ্ঞপ্তি চালু হয়েছে।');
  }catch{say('বিজ্ঞপ্তির সেটিং বদলানো যায়নি।');}
 }
 function change(t:string,d:number){
  choose(t);setPeriod(d);clock(Date.now());
  try{localStorage.setItem(key+'-topic',t);localStorage.setItem(key+'-days',String(d));if(on)localStorage.setItem(alerts,t);}catch{say('পছন্দ শুধু এই পাতায় থাকবে।');}
 }
 const rows=now?digest(dated,period,now).filter(a=>matches(a,topic)):[];
 return <div className="return13">
 {fresh.length>0&&<details open><summary>আপনি শেষবার আসার পর যোগ হয়েছে · {fresh.length.toLocaleString('bn')}টি</summary>{links(fresh)}</details>}
 {(saved.length>0||favorites.length>0)&&<details><summary>আপনার জন্য বাছাই করা</summary><div className="pair13">
 {favorites.length>0&&<div><h3>পছন্দের বিষয়ে এখনও পড়েননি</h3>{links(favorites)}</div>}
 {saved.length>0&&<div><h3>পরে পড়ার জন্য রেখেছেন</h3>{links(saved)}<a href="/library">পাঠাগারে যান →</a></div>}</div></details>}
 <details onToggle={e=>{if(e.currentTarget.open)clock(Date.now());}}><summary>নতুন লেখার খবর নিন</summary><a href="/feed.xml">নতুন লেখা অনুসরণ করুন (RSS)</a>
 <div className="room-controls"><label>সময় <select value={period} onChange={e=>change(topic,Number(e.target.value))}><option value="7">গত ৭ দিন</option><option value="30">গত ৩০ দিন</option></select></label>
 <label>পছন্দের বিষয় <select value={topic} onChange={e=>change(e.target.value,period)}><option value="">সব বিষয়</option>{topicNames.map(t=><option key={t}>{t}</option>)}</select></label></div>
 {rows.length?links(rows):<p>এই সময়ে নতুন লেখা নেই।</p>}
 <p>প্রথম পাতায় ফিরলে আপনার পছন্দের বিষয়ের নতুন লেখা সম্পর্কে বিজ্ঞপ্তি পাবেন। এই পছন্দ ও আগের লেখার তালিকা এই ব্রাউজারেই থাকে। সাইট বন্ধ থাকলে বিজ্ঞপ্তি যাবে না।</p>
 <div className="room-controls"><button aria-pressed={on} onClick={toggle}>{on?'বিজ্ঞপ্তি বন্ধ করুন':'বিজ্ঞপ্তি চালু করুন'}</button>
 <button onClick={()=>navigator.clipboard?.writeText(location.origin+'/feed.xml').then(()=>say('RSS লিংক কপি হয়েছে।'),()=>say('RSS ফিড লিংকটি কপি করুন।'))}>RSS লিংক কপি করুন</button></div>
 <p>সব নতুন লেখা পেতে RSS পাঠকে এই লিংক যোগ করুন। বন্ধ করতে সেখান থেকে ফিডটি সরিয়ে দিন।</p><p aria-live="polite">{message}</p>
 </details></div>;
}
