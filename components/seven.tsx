'use client';
import {useHydrated} from '../hooks/use-hydrated';
import {useState} from 'react';
import quotes from '../lib/legacy-quotes.json' with {type:'json'};
import {normalizeSearchText} from '../lib/search-normalization';
export function QuoteFinder(){
 const ready=useHydrated();const [q,set]=useState('');
 const items=quotes.filter(a=>normalizeSearchText(a.quote+' '+a.title).includes(normalizeSearchText(q)));
 return <details className="seven"><summary>নির্বাচিত উদ্ধৃতি</summary><label>উদ্ধৃতি খুঁজুন<input disabled={!ready} type="search" enterKeyHint="search" onKeyDown={e=>{if(e.key==="Escape")set("");}} value={q} onChange={e=>set(e.target.value)}/></label>
 {q&&<button type="button" onClick={e=>{e.currentTarget.parentElement?.querySelector("input")?.focus();set("");}}>খোঁজ মুছুন</button>}
 {!items.length&&<p role="status">কোনো উদ্ধৃতি পাওয়া যায়নি।</p>}
 {items.map(a=><blockquote key={a.slug}>{a.quote}<footer><a href={'/articles/'+a.slug+'#:~:text='+encodeURIComponent(a.quote).replaceAll('-','%2D')}>{a.title}</a></footer></blockquote>)}</details>;
}
