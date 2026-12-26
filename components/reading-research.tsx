'use client';
import {createPortal} from 'react-dom';
import {useEffect,useState} from 'react';
import {normalizeSearchText} from '../lib/search-normalization';
import {shelf} from '../lib/shelf';
import {subjects} from '../lib/topics';
import {archiveMetadata} from '../lib/archiveMetadata';
export function InText(){
 const [q,type]=useState(''),[matches,show]=useState<{id:string;text:string}[]>([]);
 const [index,select]=useState(0);
 useEffect(()=>{
  const timer=setTimeout(()=>{
   try{
    const ids=JSON.parse(sessionStorage.getItem('zea-jump')||'[]');
    if(!Array.isArray(ids)||!ids.length||'#'+ids[0]!==location.hash)return;
    sessionStorage.removeItem('zea-jump');
    document.getElementById(ids[0])?.scrollIntoView({block:'center'});
    show(Array.from(document.querySelectorAll('.article-body p[id]')).filter(p=>ids.includes(p.id)).map(p=>({id:p.id,text:p.textContent||''})));
   }catch{}
  },0);return()=>clearTimeout(timer);
 },[]);
 function go(i:number){
  const p=document.getElementById(matches[i].id);if(!p)return;
  select(i);history.replaceState(null,'','#'+p.id);p.scrollIntoView({block:'center'});
 }

 function update(value:string){
  type(value);select(0);
  const needle=normalizeSearchText(value);
  const found=needle?Array.from(document.querySelectorAll('.article-body p[id]'),p=>({id:p.id,text:p.textContent||''})).filter(p=>normalizeSearchText(p.text).includes(needle)):[];
  show(found);
 }
 useEffect(()=>{
  const marked=matches.map(m=>document.getElementById(m.id));
  marked.forEach(p=>p?.classList.add('within-match'));
  return()=>marked.forEach(p=>p?.classList.remove('within-match'));
 },[matches]);
 return <><details className="within"><summary>এই লেখায় খুঁজুন</summary>
 <input type="search" aria-label="এই লেখায় শব্দ খুঁজুন" value={q} onChange={e=>update(e.target.value)}/>
 {q&&<p role="status">{matches.length.toLocaleString('bn')}টি অনুচ্ছেদ</p>}
 <ol>{matches.map(m=><li key={m.id}><a onClick={()=>select(matches.indexOf(m))} href={'#'+m.id}>{m.text.slice(0,80)}…</a></li>)}</ol></details>{matches.length>0&&<PassageBar index={index} count={matches.length} go={go} close={()=>update('')}/>}</>;
}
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

function PassageBar({index,count,go,close}:{index:number;count:number;go:(i:number)=>void;close:()=>void}){
 return createPortal(<nav className="jump15 strip15" aria-label="মিল পাওয়া অনুচ্ছেদ"><button disabled={!index} onClick={()=>go(index-1)}>আগের</button><span aria-live="polite">{(index+1).toLocaleString('bn')} / {count.toLocaleString('bn')}</span><button disabled={index===count-1} onClick={()=>go(index+1)}>পরের</button><button aria-label="মিল দেখানো বন্ধ করুন" onClick={close}>×</button></nav>,document.body);
}
