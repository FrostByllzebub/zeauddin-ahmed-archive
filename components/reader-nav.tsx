'use client';
import Link from './safe-link';
import {useEffect,useState} from 'react';

export function ReaderNav(){
 const [path,at]=useState('');
 useEffect(()=>{
  const timer=setTimeout(()=>at(location.pathname),0);
  const current=Array.from(document.querySelectorAll<HTMLAnchorElement>('.site-header nav a')).find(link=>link.pathname===location.pathname);
  current?.setAttribute('aria-current','page');
  return()=>{clearTimeout(timer);current?.removeAttribute('aria-current');};
 },[]);
 if(!path||path.startsWith('/admin'))return null;
 return <nav aria-label="দ্রুত নেভিগেশন" className="quick-nav">
 {[['/','প্রথম পাতা'],['/archive#archive-search','খুঁজুন'],['/archive','আর্কাইভ'],['/library','পাঠাগার']].map(([url,label])=>
 <a key={url} href={url} aria-current={url===path?'page':undefined}>{label}</a>)}
 <details onKeyDown={e=>{if(e.key==='Escape'){e.currentTarget.open=false;e.currentTarget.querySelector('summary')?.focus();}}}>
 <summary>আরও</summary><div><a href="/explore">সংকলন</a><a href="/bibliography">লেখার তালিকা</a><a href="/statistics">পরিসংখ্যান</a><Link href="/books">বই</Link><a href="/memories">স্মৃতির খাতা</a><a href="/about">লেখক পরিচিতি</a><a href="/policies">নীতি ও যোগাযোগ</a></div></details>
 </nav>;
}
