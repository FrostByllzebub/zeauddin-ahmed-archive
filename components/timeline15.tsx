'use client';
import {useHydrated} from '../hooks/use-hydrated';
import {useState} from 'react';
import {normalizeSearchText} from '../lib/search-normalization';
import {translate} from '../lib/discovery';
import {definitions} from '../lib/terms15';
import {archiveMetadata} from '../lib/archiveMetadata';
import {topicNames,topicSlugs,subjects} from '../lib/topics';
import {exactPublicationDate} from '../lib/publication-dates';
import type {Evidence} from '../lib/passage15';
const terms=[...definitions,...topicNames.filter(t=>!definitions.some(([name])=>name===t)).map(t=>[t,'',''])].sort((a,b)=>a[0].localeCompare(b[0],'bn'));
function Passage({slug}:{slug:string}){
 const [row,set]=useState<Evidence>(),[busy,wait]=useState(false),[error,say]=useState(false);
 const q=subjects[slug].keywords[0];
 if(!q)return null;
 if(row?.ids.length)return <blockquote>{row.excerpt} <a href={'/articles/'+slug+'#'+row.ids[0]}>মূল অনুচ্ছেদ →</a></blockquote>;
 if(row)return <small>মিল পাওয়া যায়নি। পুরো লেখাটি পড়ুন।</small>;
 return <button disabled={busy} onClick={async()=>{
  wait(true);try{
   const r=await fetch('/api/search-excerpts?'+new URLSearchParams({detail:'1',slugs:slug,q}));
   if(!r.ok)throw Error();set((await r.json() as Record<string,Evidence>)[slug]);
  }catch{say(true);}finally{wait(false);}
 }}>{busy?'খোঁজা হচ্ছে…':error?'আবার চেষ্টা করুন':'লেখার অংশ দেখুন'}</button>;
}
export function Timeline({hideYears,hideTerms}:{hideYears:boolean;hideTerms:boolean}){
 const ready=useHydrated();
 const [topic,pick]=useState('অর্থনীতি'),[pair,select]=useState<string[]>([]);
 const [filter,change]=useState('');
 const term=normalizeSearchText(translate(filter));
 const members=new Set(topicSlugs(topic));
 const rows=archiveMetadata.filter(a=>members.has(a.slug)&&exactPublicationDate(a)&&(!term||normalizeSearchText([a.title,...subjects[a.slug].keywords].join(' ')).includes(term))).sort((a,b)=>a.publishedAt.localeCompare(b.publishedAt));
 const years=[...new Set(rows.map(a=>a.publishedAt.slice(0,4)))];
 return <>
 <section className="panel15" hidden={hideYears} id="perspectives"><h2>সময় ও ভাবনা</h2>
 <label>বিষয় বাছুন <select disabled={!ready} value={topic} onChange={e=>{pick(e.target.value);select([]);change('');}}>{topicNames.map(t=><option key={t}>{t}</option>)}</select></label>
 <div className="timeline17"><label>শিরোনাম বা প্রসঙ্গ <input disabled={!ready} type="search" placeholder="যেমন ব্যাংক" value={filter} onChange={e=>{change(e.target.value);select([]);}}/></label>
 {filter&&<button type="button" onClick={()=>{change('');select([]);}}>খোঁজ মুছুন</button>}
 <span role="status">{rows.length.toLocaleString('bn')}টি লেখা</span></div>
 {years.length>1&&<div className="ends17">
 {[rows[0],rows[rows.length-1]].map((a,i)=><div key={a.slug}><small>{i?'সর্বশেষ':'সবচেয়ে পুরোনো'} · {a.publishedDateLabel}</small><a href={'/articles/'+a.slug}>{a.title}</a></div>)}
 <button type="button" disabled={!ready} onClick={()=>select([rows[0].slug,rows[rows.length-1].slug])}>প্রথম ও শেষ লেখা বাছুন</button></div>}
 <p>বছর খুলে দুটি লেখা বেছে নিন। এখানে শুধু নির্দিষ্ট তারিখের লেখা আছে।</p>
 <div className="strip15">{pair.length===2?<a href={'/explore?'+new URLSearchParams([...pair.map(s=>['compare',s]),['focus',term||topic]])+'#compare'}>পাশাপাশি পড়ুন →</a>:<span aria-live="polite">{pair.length.toLocaleString('bn')} / ২</span>}{!!pair.length&&<button onClick={()=>select([])}>নির্বাচন মুছুন</button>}</div>
 {years.map(y=>{const items=rows.filter(a=>a.publishedAt.startsWith(y));return <details key={topic+y}><summary>{Number(y).toLocaleString('bn',{useGrouping:false})} · {items.length.toLocaleString('bn')}টি লেখা</summary>
 {items.map(a=><div className="strip15" key={a.slug}><input type="checkbox" aria-label={'তুলনা করুন '+a.title} checked={pair.includes(a.slug)} disabled={pair.length===2&&!pair.includes(a.slug)} onChange={e=>select(e.target.checked?[...pair,a.slug]:pair.filter(s=>s!==a.slug))}/><a href={'/articles/'+a.slug}>{a.title}</a><small>{a.publishedDateLabel}</small><Passage slug={a.slug}/></div>)}</details>;})}</section>
 <section className="panel15" hidden={hideTerms} id="terms"><h2>বিষয় ও পরিভাষা</h2><p>ব্যাখ্যাগুলো আর্কাইভের নিজস্ব টীকা।</p>
 {terms.map(([name,meaning,related])=><details key={name}><summary>{name}</summary>{meaning&&<p>{meaning}</p>}<div className="strip15"><a href={'/archive?'+(meaning?'q=':'topic=')+encodeURIComponent(name)}>এই বিষয়ে লেখা পড়ুন →</a>{related&&<a href={'/archive?q='+encodeURIComponent(related)}>সম্পর্কিত বিষয় · {related}</a>}</div></details>)}</section></>;
}
