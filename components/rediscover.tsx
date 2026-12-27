'use client';
import Daily from './daily16';
import quotes from '../lib/legacy-quotes.json' with {type:'json'};
import {guides} from '../lib/guides';
import {useEffect,useState} from 'react';
import {exactPublicationDate} from '../lib/publication-dates';
export default function Rediscover(){
 const [view,select]=useState(0);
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
 return <section id="rediscover16" aria-labelledby="revisit-title"><header className="home-section-header"><h2 id="revisit-title">ফিরে দেখা</h2></header>
 <div className="revisit-options" role="group" aria-label="ফিরে দেখা">{['আজকের বাছাই','সপ্তাহের নির্বাচন','এই মাসে অতীতে','লেখকের ভাবনা'].map((label,i)=>
 <button type="button" key={label} aria-controls="revisit-results" aria-pressed={view===i} onClick={()=>select(i)}>{label}</button>)}</div>
 <div id="revisit-results" className="selection16" aria-live="polite">
 <div hidden={view!==0}><Daily/></div>
 <div hidden={view!==1}><a href={guides[week].path}>{guides[week].title} →</a></div>
 <div hidden={view!==2}>{pick?<><small>{pick.day?'আজকের দিনে':'এই মাসে অতীতে'} · {pick.label}</small><p><a href={'/articles/'+pick.slug}>{pick.title}</a></p></>:<p>এই মাসে আগের কোনো লেখা পাওয়া যায়নি।</p>}</div>
 <figure hidden={view!==3} className="quote-eight"><blockquote>“{quote.quote}”</blockquote><a href={'/articles/'+quote.slug}>{quote.title}</a></figure>
 </div>
 <nav className="tools16" aria-label="আরও পুরোনো লেখা"><a href="/explore#past">আরও পুরোনো লেখা →</a><a href="/explore#timeline">প্রকাশের সময়রেখা →</a><a href="/about#years-title">বছরভিত্তিক নির্বাচিত লেখা →</a></nav></section>;
}
