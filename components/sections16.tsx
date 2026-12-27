'use client';
import {useSection16} from '../hooks/use-section16';
import {Children,useEffect,useRef,useState,type ReactNode} from 'react';

export function SectionLinks(){
 useEffect(()=>{
  function reveal(){
   const target=document.getElementById(location.hash.slice(1));
   if(!target)return;
   const panel=target.closest<HTMLDetailsElement>('details.fold16');
   if(panel){panel.open=true; target.scrollIntoView({block:'start'});}
  }
  reveal();window.addEventListener('hashchange',reveal);
  return()=>window.removeEventListener('hashchange',reveal);
 },[]);
 return null;
}

export function ReadingList({children,count}:{children:ReactNode;count:number}){
 const [limit,set]=useState(count);
 const root=useRef<HTMLOListElement>(null);
 useEffect(()=>{
  const key='list16:'+location.pathname;
  const timer=setTimeout(()=>{
   let previous=12;
   try{previous=Number(sessionStorage.getItem(key));}catch{}
   set(Number.isInteger(previous)&&previous>12&&previous<=count?previous:12);
  },0);
  return()=>clearTimeout(timer);
 },[count]);
 function more(){
  const next=Math.min(count,limit+12);
  try{sessionStorage.setItem('list16:'+location.pathname,String(next));}catch{}
  set(next);
  requestAnimationFrame(()=>root.current?.children[limit]?.querySelector('a')?.focus());
 }
 return <><ol ref={root} className="guide16">{Children.toArray(children).slice(0,limit)}</ol>
 {limit<count&&<button className="next16" onClick={more}>আরও দেখুন · বাকি {(count-limit).toLocaleString('bn')}</button>}</>;
}

export function Chapters({children}:{children:ReactNode}){
 const fragment=useSection16();
 const [continuous,change]=useState(false);
 const chapters=Children.toArray(children);
 useEffect(()=>{
  const toc=document.getElementById('toc');
  if(!(toc instanceof HTMLDetailsElement))return;
  const show=()=>{toc.open=true;};
  const links=document.querySelectorAll('a[href="#toc"]');
  links.forEach(link=>link.addEventListener('click',show));
  if(fragment==='toc')show();
  return()=>links.forEach(link=>link.removeEventListener('click',show));
 },[fragment]);
 const index=/^c[0-9]+$/.test(fragment)?Number(fragment.slice(1)):-1;
 const valid=index>=0&&index<chapters.length;
 useEffect(()=>{
  if(!valid)return;
  const target=document.getElementById('c'+index);
  if(target){
   target.focus({preventScroll:true});
   target.scrollIntoView({block:'start',behavior:'instant'});
   try{sessionStorage.setItem('chapter16:'+location.pathname,String(index));}catch{}
  }
 },[index,valid]);
 const [last,remember]=useState(0);
 useEffect(()=>{
  const timer=setTimeout(()=>{
   try{remember(Number(sessionStorage.getItem('chapter16:'+location.pathname))||0);}catch{}
  },0);
  return()=>clearTimeout(timer);
 },[fragment]);
 return <>
 <div className="tools16 chapter-mode16">
 {!continuous&&<span>অধ্যায় {((valid?index:0)+1).toLocaleString("bn")} / {chapters.length.toLocaleString("bn")}</span>}
 <button className="next16" type="button" aria-pressed={continuous} onClick={()=>change(!continuous)}>
 {continuous?'একটি করে অধ্যায় পড়ুন':'পুরো বই একসঙ্গে পড়ুন'}</button>
 {!valid&&last>0&&last<chapters.length&&<a href={'#c'+last}>শেষবার পড়া অধ্যায় · {(last+1).toLocaleString('bn')} →</a>}
 </div>
 {chapters.map((chapter,i)=><div className="chapter-body16" key={i} hidden={!!fragment&&!continuous&&i!==(valid?index:0)}>{chapter}</div>)}
 </>;
}
