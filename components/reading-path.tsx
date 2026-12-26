'use client';
import {useEffect,useState} from 'react';
import {locateQuote} from '../lib/paragraph-links';
import {shelf} from '../lib/shelf';
import {subjects} from '../lib/topics';
import {archiveMetadata} from '../lib/archiveMetadata';
type Entry={quote:string;anchor:string;memo:string};
const published=archiveMetadata.filter(a=>a.publication!=='অপ্রকাশিত পাণ্ডুলিপি'&&/^\d{4}-\d\d-\d\d$/.test(a.publishedAt));
export function Notebook({slug,quote,anchor,close,children}:{children:React.ReactNode;slug:string;quote:string;anchor:string;close:()=>void}){
 const key='zea-notes-v1:'+slug;
 const [items,set]=useState<Entry[]>([]),[targets,resolve]=useState<(string|null)[]>([]),[memo,write]=useState(''),[status,say]=useState('');
 useEffect(()=>{
  const timer=setTimeout(()=>{try{
   const data=JSON.parse(localStorage.getItem(key)||'[]');
   if(Array.isArray(data))set(data.filter(x=>typeof x?.quote==='string'&&typeof x.memo==='string'&&/^#[a-z0-9-]+$/i.test(x.anchor)));
  }catch{say('স্থানীয় নোট পাওয়া যায়নি।');}},0);return()=>clearTimeout(timer);
 },[key]);
 useEffect(()=>{
  const marked:HTMLElement[]=[];
  const rows=Array.from(document.querySelectorAll<HTMLElement>('.article-body section p[id]'),p=>({id:p.id,text:p.textContent||''}));
  const links=items.map(item=>locateQuote(rows,item.anchor.slice(1),item.quote));
  for(const id of links){
   const p=id&&document.getElementById(id);
   if(p){p.classList.add('reader-mark');marked.push(p);}
  }
  const timer=setTimeout(()=>resolve(links),0);
  return()=>{clearTimeout(timer);marked.forEach(p=>p.classList.remove('reader-mark'));}
 },[items]);
 function store(next:Entry[]){
  try{localStorage.setItem(key,JSON.stringify(next));resolve([]);set(next);say('এই ব্রাউজারে রাখা হয়েছে।');write('');close();}
  catch{say('সংরক্ষণ করা যায়নি।');}
 }
 return <><details name="tools14" className="local-memos"><summary>আমার নোট ({items.length.toLocaleString('bn')})</summary>
 <p>লেখার অংশ নির্বাচন করে দাগ দিন। নোট শুধু এই ব্রাউজারে থাকে।</p>
 {items.map((n,i)=><div key={i}>{targets[i]?<a href={'#'+targets[i]}>{n.quote}</a>:<span>{n.quote} <small>বর্তমান পাঠে উদ্ধৃতিটির অবস্থান নিশ্চিত করা যায়নি।</small></span>}<p>{n.memo}</p><button onClick={()=>store(items.filter((_,j)=>j!==i))}>মুছুন</button></div>)}</details>
 {quote&&<aside className="quote-dock">{children}<div className="memo-editor"><label>ব্যক্তিগত নোট (ঐচ্ছিক)<input maxLength={800} value={memo} onChange={e=>write(e.target.value)}/></label>
 <button onClick={()=>store([...items,{quote,anchor,memo}])}>দাগ দিয়ে রাখুন</button></div></aside>}
 <span role="status">{status}</span></>;
}
export function ReadingPath({slug,entities}:{slug:string;entities:string[]}){
 const [seen,visited]=useState<string[]>([]);
 useEffect(()=>{const t=setTimeout(()=>visited(shelf().history.map(h=>h.slug)),0);return()=>clearTimeout(t);},[slug]);
 const tags=subjects[slug]?.keywords||[];
 const [filter,choose]=useState(''),[other,compare]=useState('');
 const [copy,display]=useState<string[][]>([]);
 useEffect(()=>{
  if(!other)return;
  const c=new AbortController();
  const paragraphs=(doc:Document)=>Array.from(doc.querySelectorAll('.article-body p[id]'),p=>p.textContent||'');
  fetch('/articles/'+other,{signal:c.signal}).then(async r=>{
   if(!r.ok)throw Error();
   const body=paragraphs(new DOMParser().parseFromString(await r.text(),'text/html'));
   if(!body.length)throw Error();
   if(!c.signal.aborted)display([paragraphs(document),body]);
  }).catch(()=>{if(!c.signal.aborted)display([[]]);});
  return()=>c.abort();
 },[other]);
 const related=published.filter(a=>a.slug!==slug&&tags.some(t=>subjects[a.slug]?.keywords.includes(t))).reverse();
 if(!published.some(a=>a.slug===slug)||!related.length)return null;
 const rows=filter?related.filter(a=>subjects[a.slug].keywords.includes(filter)):related;
 const rank=(s:string)=>tags.filter(t=>subjects[s].keywords.includes(t)).length;
 const sorted=[...related].sort((a,b)=>Number(seen.includes(a.slug))-Number(seen.includes(b.slug))||rank(b.slug)-rank(a.slug));
 const current=published.find(a=>a.slug===slug)!;
 const then=sorted.find(a=>a.publishedAt.slice(0,4)!==current.publishedAt.slice(0,4));
 const same=sorted.find(a=>a!==then);
 const missed=sorted.find(a=>a!==same&&a!==then&&!seen.includes(a.slug));
 const path=(label:string,a:typeof then)=>a&&<p><strong>{label}</strong><br/><a href={'/articles/'+a.slug}>{a.title}</a><br/><small>{a.publishedDateLabel} · মিল রয়েছে {tags.filter(t=>subjects[a.slug].keywords.includes(t)).slice(0,3).join(' ও ')} প্রসঙ্গে</small></p>;
 return <><details className="paths-twelve"><summary>এই প্রসঙ্গে আরও পড়ুন</summary>
 {path('একই বিষয়ে আরও লেখা',same)}{path('তখন ও এখন',then)}{path('হয়তো পড়েননি',missed)}
 <p>সময়ের সঙ্গে লেখকের ভাবনা অনুসরণ করতে নিচে প্রসঙ্গ বেছে তারিখের ক্রমে পড়ুন।</p></details>
 <details className="reading-path"><summary>একই বিষয়ে আরও লেখা</summary>
 {!!entities.length&&<p>লেখায় উল্লিখিত ব্যক্তি ও প্রতিষ্ঠান · {entities.map(name=><a key={name} href={'/archive?q='+encodeURIComponent(name)}>{name} ↗ </a>)}</p>}
 <label>একই প্রসঙ্গ বেছে নিন <select value={filter} onChange={e=>{choose(e.target.value);compare('');display([]);}}><option value="">সব প্রসঙ্গ</option>
 {tags.filter(t=>related.some(a=>subjects[a.slug].keywords.includes(t))).map(t=><option key={t}>{t}</option>)}</select></label>
 <ol>{rows.map(a=><li key={a.slug}><small>{a.publishedDateLabel}</small> <a href={'/articles/'+a.slug}>{a.title}</a> <button aria-pressed={other===a.slug} onClick={()=>{display([]);compare(other===a.slug?'':a.slug);}}>{other===a.slug?'বন্ধ করুন':'পাশাপাশি পড়ুন'}</button></li>)}</ol>
 {other&&<div className="parallel-text" aria-live="polite">{!copy.length?'খোলা হচ্ছে…':copy.length===1?'লেখা খোলা যায়নি।':copy.map((body,i)=><section key={i} tabIndex={0}><h3>{archiveMetadata.find(a=>a.slug===(i?other:slug))?.title}</h3>{body.map((text,j)=><p key={j}>{text}</p>)}</section>)}</div>}</details></>;
}
