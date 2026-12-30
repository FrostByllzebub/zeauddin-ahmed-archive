'use client';
import {useEffect,useState} from 'react';
import {archiveMetadata} from '../lib/archiveMetadata';
import {topicNames} from '../lib/topics';
import {normalizeSearchText as norm} from '../lib/search-normalization';
import {nearWord} from '../lib/passage15';
import {hasQuotedTerms} from '../lib/passage-matches';
import {translate} from '../lib/discovery';
import {hints} from '../lib/lookup-eight';
const people=['শেখ হাসিনা','মুহাম্মদ ইউনূস','ডোনাল্ড ট্রাম্প','বঙ্গবন্ধু','বেগম রোকেয়া','খালেদা জিয়া'];
const titles=archiveMetadata.filter(a=>a.publication!=='অপ্রকাশিত পাণ্ডুলিপি').map(a=>[a.title,norm(a.title)]);
const words=[...new Set([...topicNames,'বাংলাদেশ ব্যাংক','বিশ্বব্যাংক','জাতিসংঘ','আন্তর্জাতিক মুদ্রা তহবিল','শেখ হাসিনা','মুহাম্মদ ইউনূস','ডোনাল্ড ট্রাম্প',...archiveMetadata.flatMap(a=>a.title.split(/\s+/).map(w=>w.replace(/[^\u0980-\u09ff]/g,'')).filter(w=>w.length>=4))])].map(w=>[w,norm(w)]);
const key='zea-recent-searches';
function recent():string[]{try{const a=JSON.parse(sessionStorage.getItem(key)||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string'&&x.length<=120).slice(0,5):[];}catch{return [];}}
export function keepSearch(q:string,jump?:{ids:string[];lookup:string;path:string}){
 try{
  if(jump)sessionStorage.setItem('zea-jump',JSON.stringify({...jump,query:q,quoted:hasQuotedTerms(q),at:Date.now()}));
  else sessionStorage.removeItem('zea-jump');
  if(q.trim()&&q.length<=120)sessionStorage.setItem(key,JSON.stringify([q,...recent().filter(x=>x!==q)].slice(0,5)));
 }catch{}
}
export function Suggestions({q,choose,empty}:{q:string;choose:(s:string)=>void;empty:boolean}){
 const [past,set]=useState<string[]>([]);
 useEffect(()=>{const t=setTimeout(()=>set(recent()),0);return()=>clearTimeout(t);},[]);
 const n=norm(q);
 if(!q.trim())return past.length?<details className="strip15"><summary>এই ট্যাবে আগের খোঁজ</summary>{past.map(t=><button key={t} onClick={()=>choose(t)}>{t}</button>)}<button onClick={()=>{set([]);try{sessionStorage.removeItem(key);}catch{}}}>ইতিহাস মুছুন</button></details>:null;
 if(n.length<2||/["“”]|(^|\s)-/.test(q))return null;
 const equivalent=translate(q);
 const options=[...new Set([...(norm(equivalent)!==n?[equivalent]:[]),...hints(q),...words.filter(([,w])=>w!==n&&w.startsWith(n)).slice(0,3).map(([w])=>w),...words.filter(([,w])=>nearWord(n,w)).map(([w])=>w),...(empty?['ব্যাংক','নির্বাচন','মুক্তিযুদ্ধ']:[])])].slice(0,5);
 const target=norm(equivalent);
 const groups=[
  ['ব্যক্তি',people.filter(p=>norm(p).includes(target))],
  ['বিষয়',topicNames.filter(t=>norm(t).includes(target))],
  ['লেখা',titles.filter(([,v])=>v.includes(target)).map(([t])=>t)]
 ] as const;
 const seen=new Set(options);
 const extra=groups.map(([label,items])=>{const t=items.find(v=>!seen.has(v)&&v.length<=120);if(!t)return null;seen.add(t);return <span key={label}>{label} · <button type="button" onClick={()=>choose(t)}>{t}</button></span>});
 return options.length||extra.some(Boolean)?<div className="strip15">{empty?'অন্যভাবে খুঁজুন':'আরও খুঁজুন'} {options.map(t=><button type="button" key={t} onClick={()=>choose(t)}>{t}</button>)}{extra}</div>:null;
}
