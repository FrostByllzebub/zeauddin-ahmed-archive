import {useState,useEffect} from 'react';
const key='zea-searches-v1';
export function SearchTools({papers,topics,picked,tags,update,tag,active}:{papers:string[];topics:readonly string[];picked:string[];tags:string[];update:(s:string[])=>void;tag:(s:string[])=>void;active:boolean}){
 const [saved,set]=useState<string[]>([]),[error,say]=useState('');
 useEffect(()=>{const timer=setTimeout(()=>{try{
  const stored=JSON.parse(localStorage.getItem(key)||'[]');
  if(Array.isArray(stored))set(stored.filter(s=>typeof s==='string'&&s.startsWith('/archive?')).slice(0,20));
 }catch{say('স্থানীয় তালিকা পাওয়া যায়নি।');}},0);return()=>clearTimeout(timer);},[]);
 function persist(next:string[]){try{localStorage.setItem(key,JSON.stringify(next));set(next);say('');}catch{say('এই ব্রাউজারে রাখা যায়নি।');}}
 function options(title:string,values:readonly string[],selected:string[],apply:(s:string[])=>void){
 return <fieldset><legend>{title}</legend>{values.map(v=><label key={v}><input type="checkbox" checked={selected.includes(v)} onChange={e=>apply(e.target.checked?[...selected,v]:selected.filter(x=>x!==v))}/>{v}</label>)}</fieldset>;
 }
 return <details className="research-search"><summary>বিস্তারিত অনুসন্ধান ও সংরক্ষিত খোঁজ ({saved.length.toLocaleString('bn')})</summary>
 <p>একাধিক পত্রিকা বাছলে যেকোনো একটির লেখা দেখতে পাবেন। বিষয়ও বাছলে শুধু সেই বিষয়গুলোর লেখা দেখাবে।</p>
 <div className="ed-diff">{options('পত্রিকা',papers,picked,update)}{options('বিষয়সমূহ',topics,tags,tag)}</div>
 <button disabled={!active||saved.length>=20} onClick={()=>persist([...new Set([location.pathname+location.search,...saved])])}>এই খোঁজ রাখুন</button>
 <p role="status">{error||'এই ব্রাউজারে সর্বোচ্চ ২০টি অনুসন্ধান রাখা যায়।'}</p>
 {saved.map(s=><p key={s}><a href={s}>{Array.from(new URLSearchParams(s.slice(9)).values()).join(' · ')}</a> <button onClick={()=>persist(saved.filter(v=>v!==s))}>মুছুন</button></p>)}</details>;
}
