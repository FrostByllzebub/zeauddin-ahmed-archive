'use client';
import {type ReactNode,useEffect} from 'react';
import {useSection16} from '../hooks/use-section16';

export function HomeDiscovery({topics,books,children}:{topics:ReactNode;books:ReactNode;children:ReactNode}){
 const fragment=useSection16();
 const choices=[['rediscover16','ফিরে দেখা'],['home-topics','বিষয়'],['home-books','বই ও ধারাবাহিক']];
 const active=fragment==='home-topics'||fragment==='home-books'?fragment:'rediscover16';
 useEffect(()=>{
  if(['home-topics','home-books','rediscover16'].includes(fragment))
   document.getElementById('discover22')?.scrollIntoView({block:'start',behavior:'instant'});
 },[fragment]);
 return <div id="discover22" className="discover22" style={{scrollMarginTop:'6rem'}}>
  <nav className="switch16" aria-label="আরও পড়ুন">{choices.map(([id,label])=>
    <a key={id} href={'#'+id} aria-current={active===id?'location':undefined}>{label}</a>)}</nav>
  <div hidden={!!fragment&&active!=='rediscover16'}>{children}</div>
  <div hidden={!!fragment&&active!=='home-topics'}>{topics}</div>
  <div id="home-books" hidden={!!fragment&&active!=='home-books'}>{books}</div>
 </div>;
}
