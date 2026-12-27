'use client';
import {useHydrated} from '../hooks/use-hydrated';
import {useState} from 'react';
import {archiveMetadata} from '../lib/archiveMetadata';
import stats from '../lib/reading-stats.json' with {type:'json'};
const bySlug=new Map<string,typeof archiveMetadata[number]>(archiveMetadata.map(a=>[a.slug,a]));
const all=stats.map(s=>({...s,...bySlug.get(s.slug)!})).sort((a,b)=>b.words-a.words);
const verified=all.filter(s=>s.verified);
const bn=(n:number)=>n.toLocaleString('bn');
const months=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
const names=['প্রকাশের বছর','পত্রিকা','মাস','বিষয়','উল্লেখ','শব্দসংখ্যা'];
export default function Statistics(){
 const ready=useHydrated();
 const [mode,show]=useState(0),[year,choose]=useState(''),[group,select]=useState('');
 const base=mode<3||year?verified:all;
 const groups=new Map<string,typeof all>();
 for(const a of base){
  if(year&&!a.publishedAt.startsWith(year))continue;
  const keys=[[Number(a.publishedAt.slice(0,4)).toLocaleString('bn',{useGrouping:false})],[a.publication],[months[Number(a.publishedAt.slice(5,7))-1]],a.topics,a.mentions,[a.words<750?'৭৫০-এর কম':a.words<1200?'৭৫০–১১৯৯':'১২০০ বা বেশি']][mode];
  for(const key of keys){if(!groups.has(key))groups.set(key,[]);groups.get(key)!.push(a);}
 }
 const rows=[...groups].sort(([a,x],[b,y])=>mode===0?a.localeCompare(b,'bn'):mode===2?months.indexOf(a)-months.indexOf(b):y.length-x.length);
 const max=Math.max(1,...rows.map(([,a])=>a.length));
 const results=groups.get(group)||[];
 return <section className="stats-view">
 <div className="scope22" role="status"><strong>মোট প্রকাশিত লেখা {bn(all.length)}টি</strong>
 <span>{mode<3||year?'প্রথম প্রকাশের তথ্য নিশ্চিত হওয়া '+bn(verified.length)+'টি লেখার ভিত্তিতে এই হিসাব।':'এই হিসাবে সব প্রকাশিত লেখা অন্তর্ভুক্ত।'}</span></div>
 <nav aria-label="পরিসংখ্যানের ধরন" className="room-controls switch16">{names.map((name,i)=><button disabled={!ready} key={name} aria-pressed={mode===i} onClick={()=>{show(i);select('');choose('');}}>{name}</button>)}</nav>
 {mode>0&&<label>বছর অনুযায়ী দেখুন <select disabled={!ready} value={year} onChange={e=>{choose(e.target.value);select('');}}><option value="">সব বছর</option>{[...new Set(verified.map(a=>a.publishedAt.slice(0,4)))].sort().map(y=><option value={y} key={y}>{Number(y).toLocaleString('bn',{useGrouping:false})}</option>)}</select></label>}
 <p>{mode===4?'নির্বাচিত দেশ ও প্রতিষ্ঠানের নাম কয়টি লেখায় পাওয়া যায়। ':mode===3?'একটি লেখা একাধিক বিষয়ে থাকতে পারে। ':''}তালিকার যেকোনো সারিতে চাপলে সেই লেখাগুলো দেখতে পাবেন।</p>
 <div className="stat-grid"><div>{rows.map(([key,list])=><button disabled={!ready} key={key} aria-pressed={group===key} onClick={()=>select(key)}><span>{key}</span><meter aria-hidden="true" min="0" max={max} value={list.length}/><b>{bn(list.length)}</b></button>)}</div>
 <div><h2 aria-live="polite">{group?group+' · '+bn(results.length):'দীর্ঘতম ও সংক্ষিপ্ততম লেখা'}</h2>
 <ol>{(group?results:[all[0],all[all.length-1]]).map(a=><li key={a.slug}><a href={'/articles/'+a.slug}>{a.title}</a><small>{bn(a.words)} শব্দ</small></li>)}</ol></div></div></section>;
}
