'use client';
import type {Shelf} from '../lib/shelf';
export function Dashboard({data,saved,view}:{data:Shelf;saved:string[];view:string}){
 const finished=new Set(data.history.filter(x=>x.progress>=.98).map(x=>x.slug));
 const groups=[
  ['recent','পড়া চালিয়ে যান',data.history.length-finished.size],
  ['later','পরে পড়ব',saved.filter(s=>!finished.has(s)).length],
  ['finished','পড়া শেষ',finished.size],
  ['bookmarks','সংরক্ষিত লেখা',saved.length]
 ] as const;
 return <div className="panel15 dashboard16">
 <nav className="switch16" aria-label="আমার পড়া">{groups.map(([id,label,count])=>
  <a key={id} href={'#'+id} aria-current={view===id?'location':undefined}>{label} · {count.toLocaleString('bn')}</a>)}</nav>
 {!saved.length&&!data.history.length?<p>লেখার ওপরে ‘সংরক্ষণ করুন’ চাপলে সেটি এখানে পাবেন। <a href="/archive">লেখা বেছে নিন →</a></p>:
 <p>সংরক্ষিত লেখাগুলো পড়া শেষ না হওয়া পর্যন্ত ‘পরে পড়ব’ তালিকায় থাকে।</p>}
 <div className="tools16"><a href="#notes15" onClick={()=>{const d=document.querySelector<HTMLDetailsElement>('#notes15');if(d)d.open=true;}}>নোট ও উদ্ধৃতি</a><a href="#favorites">আমার পছন্দ</a><a href="#personal">ব্যাকআপ</a></div>
 </div>;
}
