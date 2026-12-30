'use client';
import {useEffect,useState,useRef} from 'react';
import {shelf} from '../lib/shelf';

type Order='match'|'new'|'old';
const position='zea-archive-position';
export function useArchiveView(ready:boolean,loaded:boolean,rows:number,count:number,expand:(n:number)=>void){
 const [order,sort]=useState<Order>('match'),[illustrated,set]=useState(false);
 const [covers,images]=useState<Record<string,string>>({}),[seen,mark]=useState<Set<string>>(new Set());
 const [failed,error]=useState(false);
 const restored=useRef(false);
 useEffect(()=>{
  const timer=setTimeout(()=>{
   mark(new Set(shelf().history.filter(a=>a.progress>=.98).map(a=>a.slug)));
   try{set(localStorage.getItem('zea-illustrated')==='1');}catch{}
  },0);
  return()=>clearTimeout(timer);
 },[]);
 useEffect(()=>{
  if(!illustrated||Object.keys(covers).length)return;
  const controller=new AbortController();
  fetch('/archive-art.json',{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json() as Promise<Record<string,string>>;}).then(images).catch(()=>{if(!controller.signal.aborted)error(true);});
  return()=>controller.abort();
 },[illustrated,covers]);
 useEffect(()=>{
  if(!ready||!loaded||!rows||restored.current)return;
  const timer=setTimeout(()=>{
   try{
    const state=JSON.parse(sessionStorage.getItem(position)||'null');
    if(!state||state.url!==location.pathname+location.search||location.hash||Date.now()-state.at>3600000){restored.current=true;return;}
    if((state.order==='old'||state.order==='new')&&order!==state.order){sort(state.order);return;}
    if(Number.isInteger(state.count)&&state.count>count){expand(Math.min(rows,state.count));if(count<rows)return;}
    restored.current=true;
    sessionStorage.removeItem(position);
    requestAnimationFrame(()=>{
     const target=Array.from(document.querySelectorAll<HTMLAnchorElement>('.archive-article-link')).find(a=>a.pathname===state.article);
     if(!target)return;
     target.focus({preventScroll:true});
     // Late covers, fonts and snippets can change the height of preceding rows.
     // Keep the return point visible until the reader takes over.
     const events=['wheel','touchstart','pointerdown','keydown'];
     const reveal=()=>{
      if(!target.isConnected){stop();return;}
      const box=target.getBoundingClientRect();
      if(box.top<80||box.bottom>innerHeight-90)target.scrollIntoView({block:'center',behavior:'instant'});
     };
     const observer=new ResizeObserver(reveal);
     const deadline=setTimeout(stop,5000);
     function stop(){
      clearTimeout(deadline);observer.disconnect();
      for(const event of events)window.removeEventListener(event,stop,true);
     }
     for(const event of events)window.addEventListener(event,stop,{passive:true,capture:true});
     observer.observe(document.querySelector('#archive-results')||document.body);
     target.scrollIntoView({block:'center',behavior:'instant'});
    });
   }catch{restored.current=true;}
  },0);
  return()=>clearTimeout(timer);
 },[ready,loaded,rows,count,expand,order]);
 function remember(article:string){
  try{sessionStorage.setItem(position,JSON.stringify({url:location.pathname+location.search,count,order,article,at:Date.now()}));}catch{}
 }
 function toggle(){
  set(!illustrated);error(false);
  try{localStorage.setItem('zea-illustrated',illustrated?'0':'1');}catch{}
 }
 return {order,sort,illustrated,toggle,seen,covers,failed,remember};
}
export function archiveDestination():string|undefined{
 try{
  const item=JSON.parse(sessionStorage.getItem(position)||'null');
  if(item?.article===location.pathname&&Date.now()-item.at<3600000&&typeof item.url==='string'&&/^\/archive(?:\?|$)/.test(item.url))return item.url;
 }catch{/* Storage is optional. */}
}
export function archiveReturn(){
 const url=archiveDestination();
 if(!url)return;
 document.querySelectorAll<HTMLAnchorElement>('a[data-return]').forEach(a=>{a.href=url;});
}
