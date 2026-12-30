'use client';
import {useState} from 'react';
export {InText} from './passage-finder';
import {shelf} from '../lib/shelf';
import {subjects} from '../lib/topics';
import {archiveMetadata} from '../lib/archiveMetadata';
export function Evidence({slug,anchor}:{slug:string;anchor:string}){
 const [context,show]=useState<string[]>([]);
 const [text,set]=useState('');
 return <details onToggle={async e=>{
  if(!e.currentTarget.open||text||!/^p-\d+-\d+$/.test(anchor)||!archiveMetadata.some(a=>a.slug===slug))return;
  try{
   const r=await fetch('/articles/'+slug);
   if(!r.ok)throw Error();
   const p=new DOMParser().parseFromString(await r.text(),'text/html').getElementById(anchor);
   if(!p?.matches('.article-body p'))throw Error();
   const paragraphs=Array.from(p.ownerDocument.querySelectorAll('.article-body p[id]'));
   const index=paragraphs.indexOf(p);
   if(index>=0)show([paragraphs[index-1]?.textContent||'',paragraphs[index+1]?.textContent||'']);
   set(p.textContent||'');
  }catch{set('অনুচ্ছেদটি মূল লেখায় পড়ুন।');}
 }}><summary>প্রসঙ্গসহ পড়ুন</summary>
 {context[0]&&<details><summary>আগের অনুচ্ছেদ</summary><p>{context[0]}</p></details>}
 <p>{text||'খোলা হচ্ছে…'}</p>
 {context[1]&&<details><summary>পরের অনুচ্ছেদ</summary><p>{context[1]}</p></details>}</details>;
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
