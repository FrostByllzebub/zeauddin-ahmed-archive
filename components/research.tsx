'use client';
import {useEffect,useState} from 'react';
import {archiveMetadata} from '../lib/archiveMetadata';
import {exactPublicationDate} from '../lib/publication-dates';
import {shelf} from '../lib/shelf';
import {subjects} from '../lib/topics';
import {guides} from '../lib/guides';

const published=archiveMetadata.filter(a=>a.publication!=='অপ্রকাশিত পাণ্ডুলিপি');
export function Research({slug,citation}:{slug:string;citation:string}){
 const [speed,rate]=useState(1),[paused,pause]=useState(false);
 const [message,set]=useState(''),[speaking,speak]=useState(false);
 useEffect(()=>()=>{window.speechSynthesis?.cancel();},[]);
 const work=published.find(a=>a.slug===slug);
 if(!work)return null;
 const url='https://zeauddinahmed.com/articles/'+slug;
 const paragraphs=()=>Array.from(document.querySelectorAll('.article-body p[id]'),p=>p.textContent||'');
 const date=exactPublicationDate(work);
 function download(ris:boolean){
  const clean=(s:string)=>s.replace(/[{}\\%#&_$~^]/g,c=>'\\'+c);
  const text=ris?['TY  - NEWS','AU  - জিয়াউদ্দীন আহমেদ','TI  - '+work!.title,'T2  - '+work!.publication,...(date?['DA  - '+date.replaceAll('-','/')]:[]),'UR  - '+url,'ER  - '].join('\r\n')+'\r\n':
  '@article{zea-'+slug+',\n  author = {{জিয়াউদ্দীন আহমেদ}},\n  title = {'+clean(work!.title)+'},\n  journal = {'+clean(work!.publication)+'},\n'+(date?'  year = {'+date.slice(0,4)+'},\n  date = {'+date+'},\n':'')+'  url = {'+url+'}\n}\n';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=slug+(ris?'.ris':'.bib');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 }
 async function offline(){
  try{
   if(!('serviceWorker' in navigator))throw Error();
   const body=paragraphs();if(!body.length)throw Error();
   const reg=await navigator.serviceWorker.register('/offline/sw.js');
   if(!reg.active)await new Promise<void>((resolve,reject)=>{
    const worker=reg.installing||reg.waiting;
    if(!worker)return reject();
    const t=setTimeout(reject,20000);
    const check=()=>{if(worker.state==='activated'){clearTimeout(t);resolve();}else if(worker.state==='redundant'){clearTimeout(t);reject();}};
    worker.addEventListener('statechange',check);check();
   });
   localStorage.setItem('zea-copy:'+slug,JSON.stringify({title:work!.title,citation,body}));
   try{
    const src=document.querySelector<HTMLImageElement>('.article-hero img')?.getAttribute('src')||'';
    if(!/^\/articles\/[a-zA-Z0-9_/-]+\.(webp|png|jpg|jpeg)$/.test(src))throw Error();
    const image=await fetch(src,{credentials:'omit',redirect:'error'});
    if(!image.ok||!image.headers.get('content-type')?.startsWith('image/'))throw Error();
    await (await caches.open('zea-art-1')).put('/offline/art/'+slug,image);
    set('অফলাইন পাঠাগারে রাখা হয়েছে।');
   }catch{set('অফলাইন পাঠাগারে রাখা হয়েছে। প্রচ্ছদ রাখা যায়নি।');}
  }catch{set('রাখা যায়নি। সংযোগ ও ব্রাউজারের সংরক্ষণ সুবিধা দেখুন।');}
 }
 function listen(){
  const synth=window.speechSynthesis;
  if(speaking){synth.cancel();pause(false);speak(false);return;}
  const voice=synth?.getVoices().find(v=>/^bn\b/i.test(v.lang)&&v.localService);
  if(!voice){set('এই যন্ত্রে বাংলা কণ্ঠ পাওয়া যায়নি।');return;}
  set('');speak(true);
  const chunks=paragraphs().flatMap(p=>p.match(/[^।!?]+[।!?]*/g)||[]);
  const next=()=>{if(!chunks.length){speak(false);return;}const u=new SpeechSynthesisUtterance(chunks.shift());u.lang=voice.lang;u.voice=voice;u.rate=speed;u.onend=next;u.onerror=()=>speak(false);synth.speak(u);};
  next();
 }
 return <details id="listen-ten" className="research"><summary>শুনুন, অফলাইনে রাখুন ও তথ্যসূত্র নিন</summary><div className="room-controls">
 <label>পাঠের গতি <select disabled={speaking} value={speed} onChange={e=>rate(Number(e.target.value))}>{[0.75,1,1.25,1.5].map(n=><option key={n} value={n}>{n.toLocaleString('bn')}×</option>)}</select></label>
 {speaking&&<button onClick={()=>{if(paused)window.speechSynthesis.resume();else window.speechSynthesis.pause();pause(!paused);}}>{paused?'আবার শুনুন':'বিরতি'}</button>}<button onClick={listen}>{speaking?'থামুন':'শুনুন'}</button><button onClick={offline}>অফলাইনে রাখুন</button><a href={"/explore?compare="+slug+"#compare"}>অন্য লেখার সঙ্গে তুলনা</a><a href="/offline/read">অফলাইন পাঠাগার</a>
 <button onClick={()=>download(false)}>BibTeX</button><button onClick={()=>download(true)}>RIS</button></div><p role="status">{message}</p>
 <nav className="room-controls">{guides.filter(g=>g.parts?.includes(slug)||subjects[slug]?.topics.includes(g.key)).map(g=><a key={g.id} href={g.path}>{g.title}</a>)}</nav></details>;
}
export function Picks({saved,favorites}:{saved:string[];favorites:string[]}){
 const [shared,show]=useState<string[]>([]),[link,set]=useState('');
 useEffect(()=>{
  const sync=()=>show((new URLSearchParams(location.hash.slice(1)).get('read')||'').split(',').slice(0,10));
  const t=setTimeout(sync,0);window.addEventListener('hashchange',sync);
  return()=>{clearTimeout(t);window.removeEventListener('hashchange',sync);};
 },[]);
 const list=published.filter(a=>shared.includes(a.slug));
 const [recent,historyOf]=useState<string[]>([]);
 useEffect(()=>{const timer=setTimeout(()=>historyOf(shelf().history.slice(0,12).map(h=>h.slug)),0);return()=>clearTimeout(timer);},[saved]);
 const interests=recent.flatMap(s=>subjects[s]?.topics||[]);
 const reason=(slug:string)=>subjects[slug]?.topics.find(t=>favorites.includes(t))||subjects[slug]?.topics.find(t=>interests.filter(i=>i===t).length>=2);
 const picks=published.filter(a=>!saved.includes(a.slug)&&!recent.includes(a.slug)&&reason(a.slug)).sort((a,b)=>Number(favorites.includes(reason(b.slug)!))-Number(favorites.includes(reason(a.slug)!))).slice(0,5);
 return <div className="research"><a href="/offline/read">অফলাইন পাঠাগার ↗</a>
 {!!list.length&&<><h2>শেয়ার করা পাঠতালিকা</h2>{list.map(a=><p key={a.slug}><a href={'/articles/'+a.slug}>{a.title}</a></p>)}</>}
 {!!saved.length&&<details><summary>পাঠতালিকা শেয়ার করুন</summary><p>সংরক্ষিত প্রথম দশটি লেখার ঠিকানা শেয়ার হবে।</p>
 <button onClick={()=>set(location.origin+'/library#read='+saved.filter(s=>published.some(a=>a.slug===s)).slice(0,10).join(','))}>লিংক তৈরি করুন</button>
 {link&&<input aria-label="পাঠতালিকার লিংক" readOnly value={link} onFocus={e=>e.target.select()}/>}</details>}
 {!!picks.length&&<details><summary>পছন্দের বিষয়ে আরও পড়ুন</summary>{picks.map(a=><p key={a.slug}><small>{favorites.includes(reason(a.slug)!)?"প্রিয় বিষয়":"সম্প্রতি পড়েছেন"} · {reason(a.slug)}</small><br/><a href={'/articles/'+a.slug}>{a.title}</a></p>)}</details>}</div>;
}
