'use client';
import type {Shelf} from '../lib/shelf';
import {archiveMetadata} from '../lib/archiveMetadata';
const titles=new Map<string,string>(archiveMetadata.map(a=>[a.slug,a.title]));
export function Dashboard({data,saved}:{data:Shelf;saved:string[]}){
 const finished=new Set(data.history.filter(x=>x.progress>=.98).map(x=>x.slug));
 const current=data.history.filter(x=>x.progress>0&&!finished.has(x.slug));
 const groups=[{title:'যেখানে থেমেছিলেন',list:current.map(x=>x.slug)},{title:'পরে পড়ব',list:saved.filter(x=>!finished.has(x))},{title:'পড়া শেষ',list:[...finished]}];
 return <section className="panel15"><h2>আমার পড়া</h2><p>সংরক্ষিত লেখাগুলো পড়া শেষ না হওয়া পর্যন্ত ‘পরে পড়ব’ তালিকায় থাকে।</p>
 {groups.map(({title,list})=><details key={title}><summary>{title} · {list.length.toLocaleString('bn')}</summary>
 {!list.length&&<p>এখানে এখনো কোনো লেখা নেই।</p>}
 <ol>{list.map(slug=>{const pos=current.find(x=>x.slug===slug);return titles.has(slug)&&<li key={slug}><a href={'/articles/'+slug+(pos?.paragraph?'#'+pos.paragraph:'')}>{titles.get(slug)}</a>{pos&&' · '+Math.round(pos.progress*100).toLocaleString('bn')+'%'}</li>;})}</ol></details>)}
 <div className="strip15"><a href="#favorites">আমার পছন্দের বিষয়</a> <a href="#notes15" onClick={()=>{const d=document.querySelector<HTMLDetailsElement>('#notes15');if(d)d.open=true;}}>আমার উদ্ধৃতি ও নোট</a></div></section>;
}
