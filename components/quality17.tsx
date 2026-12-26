'use client';
import {useState} from 'react';
import {archiveMetadata} from '../lib/archiveMetadata';

export type Quality17={scanned:number;rows:{slug:string;other:string;kind:string;paragraph:number}[]};
const labels:Record<string,string>={duplicate:'একই লেখা',overlap:'অনেকটা মিলে যায়',body:'শিরোনাম, নাম বা লিংক',punctuation:'যতিচিহ্ন ও অক্ষর',image:'প্রচ্ছদের মাপ',series:'ধারাবাহিকের পর্ব',links:'লিংক',metadata:'প্রকাশের তথ্য',weak:'সুপারিশের মিল কম'};
const titles=new Map<string,string>(archiveMetadata.map(a=>[a.slug,a.title]));
export function QualityQueue({report}:{report:Quality17}){
 const [kind,filter]=useState(''),[limit,more]=useState(12),[q,search]=useState('');
 const rows=report.rows.filter(r=>(!kind||r.kind===kind)&&(titles.get(r.slug)||'').normalize().includes(q.trim().normalize()));
 return <details className="fold16"><summary>সম্পাদনার জন্য পরীক্ষা · {report.scanned.toLocaleString('bn')}টি লেখা</summary>
 <p>এগুলো স্বয়ংক্রিয়ভাবে চিহ্নিত সম্ভাব্য সমস্যা। লেখা, প্রচ্ছদ বা প্রকাশের তথ্য বদলানো হয়নি।</p>
 <div className="room-controls"><label>পরীক্ষার ধরন <select value={kind} onChange={e=>{filter(e.target.value);more(12);}}>
 <option value="">সব</option>{Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label} · {report.rows.filter(r=>r.kind===key).length.toLocaleString('bn')}</option>)}</select></label>
 <label>শিরোনাম খুঁজুন <input type="search" value={q} onChange={e=>{search(e.target.value);more(12);}}/></label></div>
 <p role="status">{rows.length.toLocaleString('bn')}টি বিষয় পর্যালোচনার জন্য</p>
 <ol>{rows.slice(0,limit).map((r,i)=><li key={i}>{labels[r.kind]} · <a href={'/articles/'+r.slug}>{titles.get(r.slug)||r.slug}</a>
 {r.paragraph>0&&' · অনুচ্ছেদ '+r.paragraph.toLocaleString('bn')}
 {r.other&&titles.has(r.other)&&<> · <a href={'/articles/'+r.other}>{titles.get(r.other)}</a> · <a href={'/explore?compare='+r.slug+'&compare='+r.other+'#compare'}>তুলনা করুন</a></>}</li>)}</ol>
 {rows.length>limit&&<button type="button" onClick={()=>more(limit+12)}>আরও দেখুন</button>}</details>;
}
