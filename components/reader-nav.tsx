'use client';
import {useEffect,useState} from 'react';
import {NavIcon,SiteMenu} from './site-menu';

export function ReaderNav(){
 const [path,at]=useState('');
 useEffect(()=>{
  const timer=setTimeout(()=>at(location.pathname),0);
  return()=>clearTimeout(timer);
 },[]);
 useEffect(()=>{
  if(!path)return;
  const menus=Array.from(document.querySelectorAll<HTMLDetailsElement>('.site-menu'));
  const current=Array.from(document.querySelectorAll<HTMLAnchorElement>('.site-header nav a,.quick-nav details a')).filter(a=>a.pathname===path&&!a.hash);
  current.forEach(a=>a.setAttribute('aria-current','page'));
  function close(event:Event){
   for(const menu of menus){
    if(!menu.open)continue;
    if(event instanceof KeyboardEvent){
     if(event.key!=='Escape')continue;
     menu.querySelector('summary')?.focus();
    }else if(event.target instanceof Node&&menu.contains(event.target))continue;
    menu.open=false;
   }
  }
  document.addEventListener('keydown',close);
  document.addEventListener('pointerdown',close);
  document.addEventListener('focusin',close);
  return()=>{
   current.forEach(a=>a.removeAttribute('aria-current'));
   document.removeEventListener('keydown',close);
   document.removeEventListener('pointerdown',close);
   document.removeEventListener('focusin',close);
  };
 },[path]);
 if(!path||path.startsWith('/admin'))return null;
 return <nav aria-label="দ্রুত নেভিগেশন" className="quick-nav">
 {[['/','প্রথম পাতা'],['/archive#archive-search','খুঁজুন'],['/explore','সংকলন'],['/library','পাঠাগার']].map(([url,label],index)=>
 <a key={url} href={url} aria-current={(url===path||index===1&&path==='/archive')?'page':undefined}><NavIcon index={index}/>{label}</a>)}
 <SiteMenu mobile/>
 </nav>;
}
