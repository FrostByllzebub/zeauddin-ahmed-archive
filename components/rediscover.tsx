'use client';
import quotes from '../lib/legacy-quotes.json' with {type:'json'};
import {guides} from '../lib/guides';
import {useEffect,useState} from 'react';
import {exactPublicationDate} from '../lib/publication-dates';
export default function Rediscover(){
 const [week,chooseWeek]=useState<number|null>(null);
 const [pick,set]=useState<{title:string;slug:string;label:string;day:boolean}>();
 useEffect(()=>{
 let active=true;
 async function choose(){
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Dhaka'}).format(new Date());
 chooseWeek(Math.floor(Date.parse(today)/604800000)%guides.length);
 const {archiveMetadata}=await import('../lib/archiveMetadata');
 const month=archiveMetadata.filter(a=>a.publication!=='অপ্রকাশিত পাণ্ডুলিপি'&&exactPublicationDate(a)&&a.publishedAt.slice(0,4)<today.slice(0,4)&&a.publishedAt.slice(5,7)===today.slice(5,7));
 const onDay=month.filter(a=>a.publishedAt.slice(5)===today.slice(5));
 const pool=onDay.length?onDay:month;
 if(!pool.length||!active)return;
 const a=pool[Number(today.slice(-2))%pool.length];
 set({slug:a.slug,title:a.title,label:a.publishedDateLabel,day:onDay.length>0});
 }
 void choose().catch(()=>{});return()=>{active=false;};
 },[]);
 if(week===null)return null;
 const quote=quotes[week%quotes.length];
 return <><section className="rediscover"><div><a className="text-link" href="/explore#past">ফিরে দেখা →</a>
 {pick&&<p>{pick.day?'আজকের দিনে':'এই মাসে অতীতে'} · {pick.label}</p>}</div>
 {pick&&<h2><a href={'/articles/'+pick.slug}>{pick.title}</a></h2>}
 <div><a className="text-link" href={guides[week].path}>সপ্তাহের নির্বাচন · {guides[week].title} →</a><p><a href="/explore#timeline">সময়রেখা দেখুন →</a></p></div></section><figure className="quote-eight"><figcaption>লেখকের ভাবনা</figcaption><blockquote>“{quote.quote}”</blockquote><a href={'/articles/'+quote.slug}>{quote.title}</a></figure></>;
}
