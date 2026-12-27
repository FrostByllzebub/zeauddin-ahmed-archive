'use client';
import {Fragment} from 'react';
import {usePathname} from 'next/navigation';
import Link from './safe-link';

const reading=[['/archive','আর্কাইভ'],['/explore#books','বই'],['/explore#guides','ধারাবাহিক লেখা'],['/bibliography','লেখার তালিকা'],['/statistics','পরিসংখ্যান'],['/explore#terms','শব্দকোষ'],['/explore#compare','লেখা তুলনা']];
const about=[['/memories','স্মৃতির খাতা'],['/about','লেখক পরিচিতি'],['/policies','নীতি ও যোগাযোগ']];

export function SiteMenu({mobile=false}:{mobile?:boolean}){
 const path=usePathname();
 const links=mobile?[...reading,...about]:[...reading.slice(1),...about.slice(2)];
 return <details className="site-menu">
  <summary>{mobile?<NavIcon index={4}/>:null}আরও{!mobile&&<span aria-hidden="true">⌄</span>}</summary>
  <div>{links.map(([url,title],i)=>{
   const group=i===0?'পড়ুন':url==='/bibliography'?'গবেষণা':url===(mobile?'/memories':'/policies')?'অন্যান্য':'';
   return <Fragment key={url}>{group&&<strong className="menu-heading22">{group}</strong>}<Link href={url}>{title}</Link></Fragment>;
  })}
   {!path?.startsWith('/admin')&&<button type="button" className="open-helper14" onClick={e=>{
    const parent=e.currentTarget.closest('details');if(parent)parent.open=false;
    window.dispatchEvent(new Event('zea-open-helper'));
   }}>লেখা সহায়ক খুলুন</button>}
  </div>
 </details>;
}

const paths=[
 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 'M4 6h16M4 12h16M4 18h16'
];
export function NavIcon({index}:{index:number}){
 return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d={paths[index]}/></svg>;
}
