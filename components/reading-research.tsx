'use client';
import {useEffect,useState} from 'react';
import {normalizeSearchText} from '../lib/search-normalization';
import {shelf} from '../lib/shelf';
import {subjects} from '../lib/topics';
import {archiveMetadata} from '../lib/archiveMetadata';
export function InText(){
 const [q,type]=useState(''),[matches,show]=useState<{id:string;text:string}[]>([]);
 function update(value:string){
  type(value);
  const needle=normalizeSearchText(value);
  const found=needle?Array.from(document.querySelectorAll('.article-body p[id]'),p=>({id:p.id,text:p.textContent||''})).filter(p=>normalizeSearchText(p.text).includes(needle)):[];
  show(found);
 }
 useEffect(()=>{
  const marked=matches.map(m=>document.getElementById(m.id));
  marked.forEach(p=>p?.classList.add('within-match'));
  return()=>marked.forEach(p=>p?.classList.remove('within-match'));
 },[matches]);
 return <details className="within"><summary>এই লেখায় খুঁজুন</summary>
 <input type="search" aria-label="এই লেখায় শব্দ খুঁজুন" value={q} onChange={e=>update(e.target.value)}/>
 {q&&<p role="status">{matches.length.toLocaleString('bn')}টি অনুচ্ছেদ</p>}
 <ol>{matches.map(m=><li key={m.id}><a href={'#'+m.id}>{m.text.slice(0,80)}…</a></li>)}</ol></details>;
}
export function Evidence({slug,anchor}:{slug:string;anchor:string}){
 const [text,set]=useState('');
 return <details onToggle={async e=>{
  if(!e.currentTarget.open||text||!/^p-\d+-\d+$/.test(anchor)||!archiveMetadata.some(a=>a.slug===slug))return;
  try{
   const r=await fetch('/articles/'+slug);
   if(!r.ok)throw Error();
   const p=new DOMParser().parseFromString(await r.text(),'text/html').getElementById(anchor);
   if(!p?.matches('.article-body p'))throw Error();
   set(p.textContent||'');
  }catch{set('অনুচ্ছেদটি মূল লেখায় পড়ুন।');}
 }}><summary>প্রসঙ্গসহ পড়ুন</summary><p>{text||'খোলা হচ্ছে…'}</p></details>;
}
export function ReadingList(){
 const [items,set]=useState<typeof archiveMetadata[number][]>([]);
 return <div><button onClick={()=>{
  const {history,favorites}=shelf();
  const topics=favorites.length?favorites:subjects[history[0]?.slug]?.topics||[];
  const pool=archiveMetadata.filter(a=>a.publication!=='অপ্রকাশিত পাণ্ডুলিপি'&&!history.some(h=>h.slug===a.slug)&&(!topics.length||subjects[a.slug]?.topics.some(t=>topics.includes(t))));
  set(pool.slice(0,5));
 }}>আমার জন্য পাঠতালিকা</button>
 {!!items.length&&<><p>পছন্দের বিষয় বা সাম্প্রতিক পাঠ ধরে নির্বাচন। তথ্য না থাকলে সাম্প্রতিক লেখা।</p><ol>{items.map(a=><li key={a.slug}><a href={'/articles/'+a.slug}>{a.title}</a></li>)}</ol></>}</div>;
}
