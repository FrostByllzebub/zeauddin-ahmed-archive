'use client';
import {useEffect} from 'react';
export function PageIndex(){
 useEffect(()=>{
  let cancel=()=>{};
  function align(){
   cancel();
   const id=location.hash.slice(1);
   if(!['author-reading','years-title'].includes(id))return;
   const target=document.getElementById(id);
   if(!target)return;
   const controller=new AbortController();
   const timer=setTimeout(()=>controller.abort(),1800);
   const observer=new ResizeObserver(()=>{
    const box=target.getBoundingClientRect();
    if(box.bottom<60||box.top>innerHeight-80)target.scrollIntoView({block:'start',behavior:'instant'});
   });
   cancel=()=>controller.abort();
   controller.signal.addEventListener('abort',()=>{clearTimeout(timer);observer.disconnect();});
   for(const event of ['wheel','touchstart','keydown','pointerdown'])window.addEventListener(event,cancel,{signal:controller.signal});
   observer.observe(document.body);
  }
  align();window.addEventListener('hashchange',align);
  return()=>{cancel();window.removeEventListener('hashchange',align);};
 },[]);
 return <nav className="index18" aria-label="লেখক পরিচিতির বিভাগ">
  <a href="#author-reading">নির্বাচিত লেখা</a>
  <a href="#years-title">বছর ধরে পড়ুন</a>
 </nav>;
}
