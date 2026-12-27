"use client";
import { useEffect, useState } from 'react';
import {shelf} from '../lib/shelf';
import {archiveMetadata} from '../lib/archiveMetadata';
import {subjects} from '../lib/topics';
export default function Daily(){
  const [picks,setPicks]=useState<{title:string;slug:string;publication:string;publishedDateLabel:string;label:string}[]>([]);
  useEffect(()=>{
    const update=()=>{
     const {history,favorites}=shelf(),seen=new Set(history.map(p=>p.slug));
     const day=Math.floor((Date.now()+21600000)/86400000);
     const works=archiveMetadata.filter(a=>a.publication!=='অপ্রকাশিত পাণ্ডুলিপি');
     const daily=works[day%works.length];
     const personal=works.find(a=>a.slug!==daily.slug&&!seen.has(a.slug)&&subjects[a.slug]?.topics.some(t=>favorites.includes(t)));
     const current=subjects[works[0].slug]?.keywords??[];
     const pool=works.filter(a=>a.slug!==personal?.slug&&a.slug!==daily.slug&&a.publishedAt.slice(0,4)<works[0].publishedAt.slice(0,4)&&subjects[a.slug]?.keywords.some(t=>current.includes(t)));
     const selected=[{...daily,label:'আজকের নির্বাচিত লেখা'}];
     if(personal)selected.push({...personal,label:'আপনার পছন্দের বিষয়'});
     if(pool.length)selected.push({...pool[day%pool.length],label:'একই প্রসঙ্গে আগের লেখা'});
     setPicks(selected);
    };
    const timer=setTimeout(update,0);window.addEventListener('storage',update);return()=>{clearTimeout(timer);window.removeEventListener('storage',update);};
  },[]);
 return <div className="today-list">{picks.map(p=><a key={p.slug} href={'/articles/'+p.slug}><small>{p.label}</small><span>{p.title}</span><small>{p.publication} · {p.publishedDateLabel}</small></a>)}</div>;
 }
