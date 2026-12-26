'use client';
import {useEffect,useState} from 'react';
import {ExportSelection} from './exports19';
import {normalizeSearchText} from '../lib/search-normalization';
import {subjects,topicNames} from '../lib/topics';
import {archiveMetadata} from '../lib/archiveMetadata';
import {guideRows,guides} from '../lib/guides';
import {fetchArchiveJson} from '../lib/archive-search';
import {exactPublicationDate} from '../lib/publication-dates';
import {focus,evidence,span,within} from '../lib/comparison';
import {engage} from '../lib/engage';
import {containsContact} from '../lib/assistant-policy';

const works=archiveMetadata.filter(a=>a.publication!=='অপ্রকাশিত পাণ্ডুলিপি'&&exactPublicationDate(a)).sort((a,b)=>a.publishedAt.localeCompare(b.publishedAt));
const years=[...new Set(works.map(a=>a.publishedAt.slice(0,4)))];
const papers=[...new Set(works.map(a=>a.publication))];
type Work=typeof works[number];
function Highlight19({text,q}:{text:string;q:string}){
 const terms=q?focus(q).split(' ').filter(Boolean):[];
 return text.split(/(\s+)/).map((word,i)=>terms.some(t=>normalizeSearchText(word).includes(t))?<mark key={i}>{word}</mark>:word);
}
function Extract({work,q}:{work:Work;q:string}){
 const [rows,set]=useState<{id:string;text:string}[]>(),[more,show]=useState(false),[failed,fail]=useState(false);
 const url='/articles/'+work.slug;
 useEffect(()=>{
  const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
  let live=true;
  void (async()=>{try{
   const r=await fetch(url,{signal:c.signal});if(!r.ok)throw Error();
   const ps=Array.from(new DOMParser().parseFromString(await r.text(),'text/html').querySelectorAll('.article-body p[id]'));
   if(!ps.length)throw Error();
   const texts=ps.map(p=>p.textContent||'');
   const hits=q?evidence(texts,q):[{i:0,text:texts[0]}];
   if(live)set(hits.map(h=>({id:ps[h.i].id,text:h.text})));
  }catch{if(live)fail(true);}finally{clearTimeout(t);}})();
  return()=>{live=false;c.abort();clearTimeout(t);};
 },[url,q]);
 return <article><small>{work.publishedDateLabel} · {work.publication}</small><h3><a href={url}>{work.title}</a></h3>
 {failed?<p>উদ্ধৃতি খোলা যায়নি। মূল লেখা দেখুন।</p>:!rows?<p>পড়ছি…</p>:!rows.length?<p>একই বাক্যে সব শব্দ মেলেনি।</p>:<>
 {rows.slice(0,more?rows.length:1).map((r,i)=><blockquote key={i}><Highlight19 text={r.text} q={q}/> <a onClick={()=>engage("compareRead")} href={url+'#'+r.id}>প্রসঙ্গ পড়ুন</a></blockquote>)}
 {rows.length>1&&<button onClick={()=>show(!more)}>{more?'সংক্ষেপে দেখুন':'আরও উদ্ধৃতি'}</button>}</>}</article>;
}
export default function CompareNine(){
 const [term,type]=useState(''),[q,query]=useState(''),[results,list]=useState<string[]>(),[busy,wait]=useState(false),[msg,say]=useState('');
 const [from,start]=useState(''),[to,end]=useState(''),[group,choose]=useState(''),[yrs,select]=useState<string[]>([]),[pubs,pick]=useState<string[]>([]);
 const [chosen,mark]=useState<string[]>([]),[open,expand]=useState(false);
 const [topic19,pick19]=useState('');
 const guide=guides.find(g=>g.id===group);
 const allowed=guide?new Set<string>(guideRows(guide).map(a=>a.slug)):undefined;
 const matches=new Set(results);
 const rows=works.filter(a=>(!topic19||subjects[a.slug].topics.includes(topic19))&&(!results||matches.has(a.slug))&&(!allowed||allowed.has(a.slug))&&(!pubs.length||pubs.includes(a.publication))&&within(a.publishedAt,yrs,from,to));
 const selected=rows.filter(a=>chosen.includes(a.slug));
 async function run(raw:string){
  const word=focus(raw);
  if(!word||word.length>95||containsContact(raw)){say('ব্যক্তিগত তথ্য ছাড়া সংক্ষিপ্ত বিষয় লিখুন।');return;}
  wait(true);say('');mark([]);list([]);query(word);
  try{
   const r=await fetchArchiveJson<{slugs:string[]}>('/api/archive-search?q='+encodeURIComponent(word));
   if(!Array.isArray(r.slugs))throw Error();
   list(r.slugs);engage(r.slugs.length?'compare':'noComparison');
  }catch{say('অনুসন্ধান করা যায়নি। আবার চেষ্টা করুন।');}finally{wait(false);}
 }
 useEffect(()=>{
  const params=new URLSearchParams(location.search);
  if(!params.has('compare'))return;
  const t=setTimeout(()=>{
   expand(true);
   const ids=params.getAll('compare').filter(id=>works.some(a=>a.slug===id)).slice(0,3);
   if(ids.length){mark(ids);if(ids.length>1)list(ids);}
   const raw=params.get('focus')?.slice(0,95)||'';
   if(raw&&!containsContact(raw)){type(raw);if(ids.length)query(focus(raw));else void run(raw);}
   document.getElementById('compare')?.scrollIntoView();
  },0);return()=>clearTimeout(t);
 },[]);
 const link='/explore?'+new URLSearchParams([...selected.map(a=>['compare',a.slug]),['focus',q]])+'#compare';
 function filters(label:string,values:string[],checked:string[],apply:(x:string[])=>void){
  return <fieldset><legend>{label}</legend>{values.map(v=><label key={v}><input type="checkbox" checked={checked.includes(v)} onChange={()=>{mark([]);apply(checked.includes(v)?checked.filter(x=>x!==v):[...checked,v]);}}/>{v}</label>)}</fieldset>;
 }
 return <details className="nine" id="compare" open={open} onToggle={e=>expand(e.currentTarget.open)}><summary>লেখা তুলনা করুন</summary>
 <p>একটি বিষয়, ব্যক্তি, প্রতিষ্ঠান বা স্থানের নাম লিখুন। নির্দিষ্ট তারিখের প্রকাশিত লেখাগুলো থেকে সর্বোচ্চ তিনটি বেছে নিন।</p>
 <form onSubmit={e=>{e.preventDefault();void run(term);}} className="line-nine">
 <input required maxLength={95} aria-label="তুলনার বিষয়" placeholder="যেমন ব্যাংক, inflation বা nirbachon" value={term} onChange={e=>type(e.target.value)}/>
 <button disabled={busy}>সময়রেখা দেখুন</button></form>
 <div className="line-nine">{['ব্যাংক','মূল্যস্ফীতি','রাজনীতি','মুক্তিযুদ্ধ','ধর্ম','সংস্কৃতি','বাংলাদেশ ব্যাংক'].map(v=><button key={v} disabled={busy} onClick={()=>{type(v);void run(v);}}>{v}</button>)}</div>
 <details><summary>সংকলন, বছর ও পত্রিকা বাছুন</summary>
 <div className="line-nine"><label>সংকলন <select value={group} onChange={e=>{mark([]);choose(e.target.value);}}><option value="">সব সংকলন</option>{guides.map(g=><option key={g.id} value={g.id}>{g.title}</option>)}</select></label>
 <label>বিষয় <select aria-label="তুলনার বিভাগ" value={topic19} onChange={e=>{mark([]);pick19(e.target.value)}}><option value="">সব বিষয়</option>{topicNames.map(t=><option key={t}>{t}</option>)}</select></label>
  <label>শুরু <input type="date" value={from} onChange={e=>{mark([]);start(e.target.value);}}/></label><label>শেষ <input type="date" value={to} onChange={e=>{mark([]);end(e.target.value);}}/></label></div>
 {filters('বছর',years,yrs,select)}{filters('পত্রিকা',papers,pubs,pick)}</details>
 <p role="status">{busy?'খোঁজা হচ্ছে…':msg||(to&&from>to?'তারিখের ক্রম ঠিক করুন।':(q?q+' · ':'')+rows.length.toLocaleString('bn')+'টি লেখা')}</p>
 <div className="line-nine"><button disabled={busy||!rows.length} onClick={()=>mark(span(rows).map(a=>a.slug))}>শুরু, মাঝামাঝি ও শেষ</button>
 <button disabled={busy} onClick={()=>{type('');query('');list(undefined);mark([]);select([]);pick([]);choose('');pick19('');start('');end('');say('');history.replaceState(null,'','/explore#compare');}}>সব মুছুন</button></div>
 {!!rows.length&&<details><summary>নিজে বেছে নিন ({selected.length.toLocaleString('bn')}/৩)</summary>
 <div className="choices-nine">{open&&rows.map(a=><label key={a.slug}><input type="checkbox" disabled={selected.length>=3&&!chosen.includes(a.slug)} checked={chosen.includes(a.slug)} onChange={()=>mark(chosen.includes(a.slug)?chosen.filter(x=>x!==a.slug):[...chosen,a.slug])}/>{a.publishedDateLabel} · {a.title}</label>)}</div></details>}
 {!!selected.length&&<><h2 className="sr-only">বাছাই করা লেখার তুলনা</h2><p>{q?'মিলে যাওয়া বাক্য':'প্রথম অনুচ্ছেদ'} · এগুলো লেখকের বক্তব্য। সময়ের ব্যবধানে মত বদলেছে কি না, পূর্ণ লেখা পড়ে দেখুন।</p>
 <a href={link}>এই তুলনার স্থায়ী লিংক</a>
 <ExportSelection rows={selected}/>
 <div className="grid-nine">{selected.map(a=><Extract key={a.slug+':'+q} work={a} q={q}/>)}</div></>}
 </details>;
}
