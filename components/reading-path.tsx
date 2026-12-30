'use client';
import {useHydrated} from '../hooks/use-hydrated';
import {useEffect,useState} from 'react';
import {locateQuote} from '../lib/paragraph-links';
import {readingPicks,type Choice} from './related15';
import {shelf} from '../lib/shelf';
import {subjects} from '../lib/topics';
import {archiveMetadata} from '../lib/archiveMetadata';
type Entry={quote:string;anchor:string;memo:string};
function readNotes(key:string):Entry[]{
 const data=JSON.parse(localStorage.getItem(key)??'[]');
 if(!Array.isArray(data)||data.some(x=>typeof x?.quote!=='string'||typeof x.memo!=='string'||!/^#[a-z0-9-]+$/i.test(x.anchor)))throw new Error('Invalid notebook');
 return data;
}
const published=archiveMetadata.filter(a=>a.publication!=='অপ্রকাশিত পাণ্ডুলিপি'&&/^\d{4}-\d\d-\d\d$/.test(a.publishedAt));
export function Notebook({slug,quote,anchor,close,children}:{children:React.ReactNode;slug:string;quote:string;anchor:string;close:()=>void}){
 const key='zea-notes-v1:'+slug;
 const [items,set]=useState<Entry[]>([]),[targets,resolve]=useState<(string|null)[]>([]),[memo,write]=useState(''),[status,say]=useState('');
 useEffect(()=>{
  function refresh(event?:StorageEvent){
   if(event?.key&&event.key!==key)return;
   try{set(readNotes(key));}catch{say('স্থানীয় নোট পাওয়া যায়নি।');}
  }
  const timer=setTimeout(refresh,0);
  window.addEventListener('storage',refresh);
  return()=>{clearTimeout(timer);window.removeEventListener('storage',refresh);};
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
  try{
   const current=readNotes(key);
   if(JSON.stringify(current)!==JSON.stringify(items)){
    set(current);say('নোটের তালিকা বদলেছে। দেখে আবার চেষ্টা করুন।');return;
   }
   localStorage.setItem(key,JSON.stringify(next));resolve([]);set(next);say('এই ব্রাউজারে রাখা হয়েছে।');write('');close();
  }
  catch{say('সংরক্ষণ করা যায়নি।');}
 }
 return <><details name="tools14" className="local-memos"><summary>আমার নোট ({items.length.toLocaleString('bn')})</summary>
 <p>লেখার অংশ নির্বাচন করে দাগ দিন। নোট শুধু এই ব্রাউজারে থাকে।</p>
 {items.map((n,i)=><div key={i}>{targets[i]?<a href={'#'+targets[i]}>{n.quote}</a>:<span>{n.quote} <small>বর্তমান পাঠে উদ্ধৃতিটির অবস্থান নিশ্চিত করা যায়নি।</small></span>}<p>{n.memo}</p><button onClick={()=>store(items.filter((_,j)=>j!==i))}>মুছুন</button></div>)}</details>
 {quote&&<aside className="quote-dock">{children}<div className="memo-editor"><label>ব্যক্তিগত নোট (ঐচ্ছিক)<input maxLength={800} value={memo} onChange={e=>write(e.target.value)}/></label>
 <button onClick={()=>store([...items,{quote,anchor,memo}])}>দাগ দিয়ে রাখুন</button></div></aside>}
 <span role="status">{status}</span></>;
}
export function ReadingPath({slug,entities,choices}:{slug:string;entities:string[];choices:Choice[]}){
 const ready=useHydrated();
 const [seen,visited]=useState<string[]>([]);
 useEffect(()=>{const t=setTimeout(()=>visited(shelf().history.filter(h=>h.progress>=.98).map(h=>h.slug)),0);return()=>clearTimeout(t);},[slug]);
 const tags=subjects[slug]?.keywords||[];
 const [expanded,expand]=useState(false),[limit,show]=useState(6);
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
 const picks=readingPicks(choices,seen);
 const bySlug=new Set(choices.map(a=>a.slug));
 const related=!expanded&&picks.length?[]:published.filter(a=>a.slug!==slug&&(bySlug.has(a.slug)||tags.some(t=>subjects[a.slug]?.keywords.includes(t))))
  .sort((a,b)=>a.publishedAt.localeCompare(b.publishedAt));
 if(!picks.length&&!related.length)return null;
 const options=tags.filter(t=>related.some(a=>subjects[a.slug]?.keywords.includes(t)));
 const filtered=filter?related.filter(a=>subjects[a.slug].keywords.includes(filter)):related;
 const rows=expanded?filtered.slice(0,limit):picks;
 function reset(value=''){choose(value);show(6);compare('');display([]);}
 return <section className="related-reading reading-path" aria-labelledby="related-title">
  <header><h2 id="related-title">এই প্রসঙ্গে আরও পড়ুন</h2>
   <button type="button" aria-expanded={expanded} disabled={!ready} aria-controls="related-list" onClick={()=>{reset();expand(!expanded);}}>
    {expanded?'সংক্ষিপ্ত তালিকা ↑':'সব লেখা ও তুলনা ↓'}
   </button>
  </header>
  <div id="related-list">
   {expanded&&<div className="reading-filters">
    {!!options.length&&<label>প্রসঙ্গ <select value={filter} onChange={e=>reset(e.target.value)}><option value="">সব প্রসঙ্গ</option>
     {options.map(t=><option key={t}>{t}</option>)}</select></label>}
    <small role="status">{filtered.length.toLocaleString('bn')}টি লেখা · পুরোনো থেকে নতুন</small>
    {!!entities.length&&<div>ব্যক্তি ও প্রতিষ্ঠান · {entities.map(name=><a key={name} href={'/archive?q='+encodeURIComponent(name)}>{name} ↗ </a>)}</div>}
   </div>}
   <ul>{rows.map(a=><li key={a.slug}>
    <div><a href={'/articles/'+a.slug}>{a.title}</a>
     <small className="kin">{a.publication} · {a.publishedDateLabel}{seen.includes(a.slug)&&' · পড়া হয়েছে'}</small>
    </div>
    {expanded&&<button type="button" aria-expanded={other===a.slug} onClick={()=>{display([]);compare(other===a.slug?'':a.slug);}}>{other===a.slug?'তুলনা বন্ধ করুন':'পাশাপাশি পড়ুন'}</button>}
    {other===a.slug&&<div className="parallel-text" aria-live="polite">{!copy.length?'খোলা হচ্ছে…':copy.length===1?'লেখা খোলা যায়নি।':copy.map((body,i)=><section key={i} tabIndex={0}><h3>{archiveMetadata.find(a=>a.slug===(i?other:slug))?.title}</h3>{body.map((text,j)=><p key={j}>{text}</p>)}</section>)}</div>}
   </li>)}</ul>
   {expanded&&limit<filtered.length&&<button type="button" onClick={()=>show(n=>n+6)}>আরও লেখা দেখুন ↓</button>}
  </div>
 </section>;
}
