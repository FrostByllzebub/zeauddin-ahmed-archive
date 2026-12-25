'use client';
import {InText} from './reading-research';
import {Notebook} from './reading-path';
import {Research} from './research';
import {useEffect,useState} from 'react';
import {useHydrated} from '../hooks/use-hydrated';
import series from '../lib/series.json' with {type:'json'};

type Part={slug:string;title:string;paragraphs:string[]};
export default function ReadingActions({title,citation,slug}:{title:string;citation:string;slug:string}){
 const ready=useHydrated();
 const [focus,setFocus]=useState(false),[quote,setQuote]=useState(''),[anchor,setAnchor]=useState(''),[msg,note]=useState('');
 const [parts,show]=useState<Part[]>([]),[busy,pending]=useState(false);
 const url='https://zeauddinahmed.com/articles/'+slug;
 useEffect(()=>{
  const select=()=>{
   const s=window.getSelection();if(!s?.rangeCount||s.isCollapsed)return;
   const range=s.getRangeAt(0);
   const p=(range.startContainer instanceof Element?range.startContainer:range.startContainer.parentElement)?.closest('.article-body p[id]');
   if(!p||!p.contains(range.endContainer))return;
   const value=s.toString().trim();if(!value)return;
   setQuote(value);setAnchor('#'+p.id);note('');
  };
  document.addEventListener('selectionchange',select);
  return()=>document.removeEventListener('selectionchange',select);
 },[]);
 useEffect(()=>{document.documentElement.classList.toggle('quiet',focus);
 const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')setFocus(false);};
 window.addEventListener('keydown',esc);return()=>{document.documentElement.classList.remove('quiet');window.removeEventListener('keydown',esc);};},[focus]);
 async function copy(text:string){try{await navigator.clipboard.writeText(text);note('কপি হয়েছে।');}catch{note('কপি করা যায়নি।');}}
 async function card(){
  await document.fonts.ready;
  const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=900;const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.fillStyle='#f6efe4';ctx.fillRect(0,0,1200,900);ctx.fillStyle='#993e30';ctx.fillRect(80,90,90,8);
  ctx.font='bold 38px serif';ctx.fillText('জিয়ার দৃষ্টিতে',80,170);
  ctx.fillStyle='#1a2028';ctx.font='46px serif';let line='';const lines:string[]=[];
  for(const w of ('“'+quote+'”').split(/\s+/)){
   if(ctx.measureText(line+' '+w).width>1020&&line){lines.push(line);line='';}
   line+=(line?' ':'')+w;
  }
  lines.push(line);if(lines.length>7){note('কার্ডের জন্য আরও ছোট অংশ বেছে নিন।');return;}
  lines.forEach((l,i)=>ctx.fillText(l,80,275+i*65,1030));ctx.font='32px serif';ctx.fillText('জিয়াউদ্দীন আহমেদ · '+title,80,790,1020);ctx.fillText('zeauddinahmed.com',80,844);
  const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download=slug+'.png';a.click();
 }
 async function together(){
  if(parts.length){show([]);return;}
  pending(true);try{const r=await fetch('/api/series?slug='+encodeURIComponent(slug));if(!r.ok)throw Error();show(await r.json());}
  catch{note('সব পর্ব খোলা যায়নি। আবার চেষ্টা করুন।');}finally{pending(false);}
 }
 return <div className="reading-actions">
 <div className="room-controls"><button className="focus-switch" disabled={!ready} aria-pressed={focus} onClick={()=>setFocus(!focus)}>{focus?'স্বাভাবিক পাঠ':'নিরিবিলি পাঠ'}</button>
 <a href="/library">আমার পাঠাগার</a>
 {series.some(g=>g.includes(slug))&&<button disabled={!ready||busy} aria-expanded={!!parts.length} onClick={together}>{parts.length?'এক পর্বে ফিরুন':'সব পর্ব একসঙ্গে পড়ুন'}</button>}
 <InText/><Research slug={slug} citation={citation}/><details><summary>উদ্ধৃতি ও শেয়ার</summary>
 <p>{citation}</p><div className="room-controls"><button onClick={()=>copy(citation+' '+url)}>তথ্যসূত্র কপি</button>
 <a href={'https://wa.me/?text='+encodeURIComponent(title+' '+url)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
 <a href={'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)} target="_blank" rel="noopener noreferrer">Facebook</a></div>
 <p>একটি অনুচ্ছেদের অংশ নির্বাচন করে এখানে ফিরুন।</p>
 </details></div>
 <Notebook key={slug} slug={slug} quote={quote} anchor={anchor} close={()=>setQuote('')}><div className="room-controls">
 <button onClick={()=>copy('“'+quote+'” — '+citation+' '+url+anchor)}>উদ্ধৃতি কপি</button>
 <button onClick={()=>copy(url+anchor+':~:text='+encodeURIComponent(quote).replaceAll('-','%2D'))}>উদ্ধৃতির লিংক</button>
 <button onClick={()=>copy(url+anchor)}>অনুচ্ছেদের লিংক</button>
 <button onClick={card}>কার্ড ডাউনলোড</button><button onClick={()=>setQuote('')}>বন্ধ</button>
 </div></Notebook>
 <div aria-live="polite">{msg}</div>
 {parts.length>0&&<div className="combined">{parts.map(part=><section key={part.slug}><h2><a href={'/articles/'+part.slug}>{part.title}</a></h2>{part.paragraphs.map((p,i)=><p key={i}>{p}</p>)}</section>)}</div>}
 </div>;
}
