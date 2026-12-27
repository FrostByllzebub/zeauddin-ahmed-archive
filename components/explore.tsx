'use client';
import CompareNine from './compare-nine';
import {useSection16} from '../hooks/use-section16';
import {Timeline} from './timeline15';
import {useHydrated} from '../hooks/use-hydrated';
import {bookSize} from '../lib/phase-ten';
import sizes from '../lib/book-bytes.json' with {type:'json'};
import library from '../lib/reading-editions.json' with {type:'json'};
import {guides} from '../lib/guides';
import {useEffect,useState} from 'react';
import {archiveMetadata} from '../lib/archiveMetadata';
import {themes,nearby,matchesTheme} from '../lib/themes19';
import {topicNames,topicSlugs} from '../lib/topics';
import collections from '../lib/collections.json' with {type:'json'};
import {editions} from '../lib/editions';
import {exactPublicationDate} from '../lib/publication-dates';
import NativeImage from './native-image';

const works=archiveMetadata.filter(a=>a.publication!=='অপ্রকাশিত পাণ্ডুলিপি');
type Work=typeof works[number];
const appearances=works.flatMap(a=>editions(a));
const years=[...new Set(works.map(a=>a.publishedAt.slice(0,4)))].sort().reverse();
const monthNames=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
const bn=(n:number)=>n.toLocaleString('bn');
const cover=(topic:string)=>'/subjects/'+String(topicNames.indexOf(topic)+1).padStart(2,'0')+'.webp';
function Rows({items}:{items:readonly Work[]}){
 return <ol className="reading-list">{items.map(w=><li key={w.slug}><a href={'/articles/'+w.slug}>{w.title}</a><small>{w.publication} · {w.publishedDateLabel}</small></li>)}</ol>;
}
function Chart({label,values,param}:{label:string;values:[string,number][];param:string}){
 const peak=Math.max(...values.map(x=>x[1]));
 return <div><h3>{label}</h3>{values.map(([name,count])=><a className="chart-row" key={name} href={'/archive?'+new URLSearchParams({[param]:name})}><span>{param==='year'?Number(name).toLocaleString('bn',{useGrouping:false}):name}</span><span>{bn(count)}</span><i style={{width:count/peak*100+'%'}}/></a>)}</div>;
}
const names:Record<string,string>={topics:'সব বিষয়',collections:'বাছাই করা সংকলন',perspectives:'সময় ও ভাবনা',past:'ফিরে দেখা',timeline:'প্রকাশের ইতিহাস',books:'বই',guides:'পাঠনির্দেশিকা ও ধারাবাহিক',compare:'লেখা তুলনা',terms:'শব্দকোষ',charts:'পরিসংখ্যান'};
export default function Explore(){
 const fragment=useSection16();
 const views=[
  {label:'বিষয় অনুযায়ী',ids:['topics','collections']},
  {label:'সময় অনুযায়ী',ids:['perspectives','past','timeline']},
  {label:'বই ও ধারাবাহিক',ids:['books','guides']},
  {label:'গবেষণা',ids:['compare','terms','charts']}
 ];
 const active=Math.max(0,views.findIndex(v=>v.ids.includes(fragment)));
 const selectedId=views[active].ids.includes(fragment)?fragment:views[active].ids[0];
 const hide=(id:string)=>!!fragment&&selectedId!==id;
 useEffect(()=>{
  // Restore nested fragment links after inactive panels have left the layout.
  if(Object.hasOwn(names,fragment) && location.hash){
   document.getElementById('collection-views')?.scrollIntoView({block:'start',behavior:'instant'});
  }
 },[fragment]);
 const [filter19,setFilter19]=useState('');
 const [topic,pick]=useState('');
 const [today,setToday]=useState(''),[year,select]=useState<string>(years[0]),[id,choose]=useState('');
 const ready=useHydrated();
 const [theme,setTheme]=useState(''),[paper,setPaper]=useState('');
 useEffect(()=>{
 const sync=()=>{const p=new URLSearchParams(location.search);setFilter19('');pick(p.get('topic')||'');choose(p.get('collection')||'');if(years.includes(p.get('year')||''))select(p.get('year')!);};
 sync();window.addEventListener('popstate',sync);
 const clock=setTimeout(()=>setToday(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Dhaka'}).format(new Date())),0);
 return()=>{clearTimeout(clock);window.removeEventListener('popstate',sync);};
 },[]);
 if(topicNames.includes(topic)){
  const all=works.filter(w=>topicSlugs(topic).includes(w.slug)).sort((a,b)=>a.publishedAt.localeCompare(b.publishedAt));
  const [intro,...terms]=themes[topic];
  const counts=terms.map(term=>({term,count:all.filter(w=>matchesTheme(w.slug,w.title,term)).length})).filter(r=>r.count);
  const items=filter19?all.filter(w=>matchesTheme(w.slug,w.title,filter19)):all;
  const links=nearby(topic);
  return <section className="topic-seven"><a href="/explore">সব বিষয়</a><h2>{topic}</h2>
  <aside className="theme19"><p>{intro}</p>
   {!!counts.length&&<nav aria-label="প্রসঙ্গ বাছুন">{['',...counts.map(r=>r.term)].map(t=><button type="button" key={t} aria-pressed={filter19===t} onClick={()=>setFilter19(t)}>{t||'সব প্রসঙ্গ'}</button>)}</nav>}
   <p role="status">{filter19||topic} · {bn(items.length)}টি লেখা</p>
   {!!links.length&&<nav aria-label="কাছাকাছি বিষয়">সম্পর্কিত বিষয় {links.map(r=><a key={r.name} href={'/explore?topic='+encodeURIComponent(r.name)}>{r.name}</a>)}</nav>}
  </aside>
  <a href={'/archive?topic='+encodeURIComponent(topic)}>এই বিষয়ে খুঁজুন · {bn(all.length)}টি লেখা</a>
  {years.slice().reverse().map(y=>{const list=items.filter(w=>w.publishedAt.startsWith(y));return list.length?<details key={y}><summary>{Number(y).toLocaleString('bn',{useGrouping:false})} · {bn(list.length)}টি লেখা</summary><Rows items={list}/></details>:null;})}
  </section>;
 }
 const selected=collections.find(c=>c.id===id);
 if(selected)return <section className="collection-intro"><a href="/explore">← সব সংকলন</a>
 <h2>{selected.title}</h2><p>{selected.intro}</p><p>{bn(selected.slugs.length)}টি লেখা · প্রস্তাবিত পাঠক্রম</p>
 <Rows items={selected.slugs.map(slug=>works.find(a=>a.slug===slug)!)}/></section>;
 const past=works.filter(a=>today&&exactPublicationDate(a)&&a.publishedAt.slice(0,4)<today.slice(0,4));
 const exact=past.filter(a=>a.publishedAt.slice(5)===today.slice(5));
 const month=past.filter(a=>a.publishedAt.slice(5,7)===today.slice(5,7)&&!exact.includes(a));
 const five=month.filter(a=>Number(a.publishedAt.slice(0,4))===Number(today.slice(0,4))-5);

 const related=works.filter(a=>(!paper||a.publication===paper)&&(!theme||topicSlugs(theme).includes(a.slug)));
 const counts=years.map(y=>related.filter(a=>a.publishedAt.startsWith(y+'-')).length);
 const peak=Math.max(1,...counts);
 const annual=related.filter(a=>a.publishedAt.startsWith(year+'-'));
 const dated=related.filter(a=>exactPublicationDate(a)).sort((a,b)=>a.publishedAt.localeCompare(b.publishedAt));
 const first=dated[0],last=dated.at(-1);
 const highlights=library.timeline.filter(t=>annual.some(a=>a.slug===t.slug));
 const byTopic=topicNames.map(t=>works.filter(w=>topicSlugs(t).includes(w.slug)));
 const pair=byTopic[(Number(today.slice(-2))||0)%topicNames.length].filter(w=>exactPublicationDate(w));
 return <>
 <nav id="collection-views" className="switch16" aria-label="সংকলনের বিভাগ">{views.map(({label,ids},i)=><a key={label} href={'#'+ids[0]} aria-current={i===active?'location':undefined}>{label}</a>)}</nav>
 <nav id="collection-tools" className="sub21" aria-label="এই বিভাগের তালিকা">{views[active].ids.map(id=><a key={id} href={'#'+id} aria-current={selectedId===id?'location':undefined}>{names[id]}</a>)}</nav>
 <div hidden={hide('compare')}><CompareNine/></div><div hidden={!!fragment&&active!==3}><div className="tools16"><a href="/bibliography">লেখার তালিকা ↗</a><a href="/statistics">বিস্তারিত পরিসংখ্যান ↗</a></div></div>
 <section className="topic-seven" hidden={hide('topics')} id="topics"><h2>কোন বিষয়ে পড়তে চান?</h2><div>{topicNames.map(t=><a key={t} href={'/explore?topic='+encodeURIComponent(t)}>{t}</a>)}</div>
 <button type="button" disabled={!today} onClick={()=>{const link=document.createElement('a');link.href='/articles/'+works[Math.floor(Math.random()*works.length)].slug;link.click();}}>যেকোনো একটি লেখা পড়ুন</button></section>
 <section hidden={hide('books')} id="books" className="book-list"><h2>বাছাই করা কলামের বই</h2><p>অনলাইনে পড়ুন অথবা পিডিএফ ও ইপাব সংস্করণ নামিয়ে রাখুন।</p><ol>{library.books.map(b=><li key={b.id}><a className="cover-ten" href={'/books/'+b.id}><NativeImage src={b.cover} width={612} height={408} loading="lazy" alt=""/><strong>{b.title}</strong></a>
 <small>{b.slugs.length.toLocaleString('bn')}টি লেখা</small>
 <div className="downloads-ten">{['pdf','epub'].map((format,i)=><a key={format} download href={'/editions/'+b.id+'.'+format} aria-label={format.toUpperCase()+' · '+bookSize((sizes as Record<string,number[]>)[b.id][i])+' · '+b.title}>{format.toUpperCase()} · {bookSize((sizes as Record<string,number[]>)[b.id][i])}</a>)}</div></li>)}</ol></section>
 <section hidden={hide('collections')} id="collections"><h2>বিষয়ভিত্তিক সংকলন</h2>
 <div className="room-grid">{collections.map((c,i)=><a className="room-card" key={c.id} href={'/explore?collection='+c.id}>
 <NativeImage src={i===1?'/articles/2025-06-14-obosheshe-note-bazaare-esheche.webp':cover(c.topic)} width={612} height={408} loading="lazy" alt=""/>
 <small>{bn(c.slugs.length)}টি লেখা</small><strong>{c.title} ↗</strong></a>)}</div></section>
 <Timeline hideYears={hide('perspectives')} hideTerms={hide('terms')}/><section hidden={hide('guides')} id="guides"><h2>পাঠনির্দেশিকা ও ধারাবাহিক</h2>{[false,true].map(parts=><nav className="room-controls" aria-label={parts?"ধারাবাহিক":"বিষয়"} key={String(parts)}><strong className="guide-kind22">{parts?"ধারাবাহিক লেখা":"বিষয়ভিত্তিক পাঠনির্দেশিকা"}</strong>{guides.filter(g=>!!g.parts===parts).map(g=><a key={g.id} href={g.path}>{g.title}</a>)}</nav>)}</section><section hidden={hide('past')} id="past"><h2>ফিরে দেখা</h2>
 {exact.length>0&&<><h3>আজকের দিনে</h3><Rows items={exact}/></>}
 {five.length>0&&<><h3>পাঁচ বছর আগে এই মাসে</h3><Rows items={five.slice(0,3)}/></>}
 {!!month.length&&<><h3>এই মাসে অতীতে</h3><Rows items={month.filter(a=>!five.includes(a)).slice(0,4)}/></>}
 {pair.length>1&&<><h3>তখন ও এখন · {topicNames[(Number(today.slice(-2))||0)%topicNames.length]}</h3><Rows items={[pair[pair.length-1],pair[0]]}/></>}</section>
 <section hidden={hide('timeline')} id="timeline"><h2>প্রকাশের সময়রেখা</h2>
 <div className="room-controls filters13">
 <label>লেখার বিষয় <select disabled={!ready} value={theme} onChange={e=>setTheme(e.target.value)}><option value="">সব বিষয়</option>{topicNames.map(t=><option key={t}>{t}</option>)}</select></label>
 <label>পত্রিকার নাম <select disabled={!ready} value={paper} onChange={e=>setPaper(e.target.value)}><option value="">সব পত্রিকা</option>{Array.from(new Set(works.map(a=>a.publication))).map(p=><option key={p}>{p}</option>)}</select></label>
 <button onClick={()=>{setPaper('');setTheme('');}}>সব দেখুন</button></div>
 {theme&&first&&last&&first.publishedAt.slice(0,4)!==last.publishedAt.slice(0,4)&&<a className="text-link" href={'/explore?compare='+first.slug+'&compare='+last.slug+'#compare'}>{theme} নিয়ে প্রথম ও সর্বশেষ তারিখযুক্ত লেখা পাশাপাশি পড়ুন →</a>}
 <div className="years13" aria-label="বছর অনুযায়ী লেখার সংখ্যা">{years.map((y,i)=>{const n=counts[i];return <span key={y} title={y+' · '+bn(n)}><i style={{height:Math.max(1,n*55/peak)+'px'}}/>{Number(y).toLocaleString('bn',{useGrouping:false})}<br/>{bn(n)}</span>;})}</div>
 <div className="room-controls">{years.map(y=><button key={y} aria-pressed={y===year} onClick={()=>{select(y);history.replaceState(null,'','/explore?year='+y+'#timeline');}}>{Number(y).toLocaleString('bn',{useGrouping:false})}</button>)}</div>
 {highlights.map(t=><p className="moment13" key={t.slug}><a href={'/articles/'+t.slug}>{t.label}</a> · {t.text}</p>)}
 {!annual.length&&<p>এই বছরে মিল নেই। অন্য বছর বেছে নিন।</p>}
 <p>{bn(annual.length)}টি লেখা · প্রধান প্রকাশের তারিখ অনুযায়ী</p>
 {Array.from({length:13},(_,m)=>{const items=annual.filter(w=>exactPublicationDate(w)?Number(w.publishedAt.slice(5,7))===m:m===0);
 return items.length?<details key={year+m}><summary>{m?monthNames[m-1]:'তারিখ অনির্দিষ্ট'} · {bn(items.length)}</summary><Rows items={items}/></details>:null;})}</section>
 <section hidden={hide('charts')} id="charts"><h2>এক নজরে সংগ্রহ</h2><p>{bn(works.length)}টি প্রকাশিত লেখা · পুনঃপ্রকাশসহ {bn(appearances.length)}টি প্রকাশনা। একটি লেখা একাধিক বিষয়ে থাকতে পারে।</p>
 <div className="room-grid">
 <Chart label="বছর অনুযায়ী প্রকাশ" param="year" values={[...new Set(appearances.map(e=>e.publishedAt.slice(0,4)))].sort().reverse().map(y=>[y,appearances.filter(a=>a.publishedAt.startsWith(y)).length])}/>
 <Chart label="পত্রিকা অনুযায়ী প্রকাশ" param="publication" values={[...new Set(appearances.map(e=>e.publication))].map(p=>[p,appearances.filter(e=>e.publication===p).length])}/>
 <Chart label="বিষয় অনুযায়ী লেখা" param="topic" values={topicNames.map((t,i)=>[t,byTopic[i].length])}/></div>
 <details><summary>বিষয়ের প্রচ্ছদ · ১২টি চিত্র</summary><p>আর্কাইভের জন্য এআই দিয়ে তৈরি প্রতীকী চিত্র।</p><div className="room-grid">{topicNames.map(t=><a key={t} href={'/archive?topic='+encodeURIComponent(t)}><NativeImage alt="" src={cover(t)} width={612} height={408} loading="lazy"/>{t}</a>)}</div></details></section>
 </>;
}
