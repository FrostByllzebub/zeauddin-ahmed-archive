'use client';
import {useEffect,useState} from 'react';
import {simplify} from '../lib/phase-ten';
export function Easy(){
 const [on,set]=useState(false),[ready,init]=useState(false),[msg,say]=useState('');
 useEffect(()=>{
  function read(){
   let v=false;
   try{v=simplify(localStorage.getItem('zea-easy'));}catch{}
   set(v);document.documentElement.classList.toggle('easy-ten',v);init(true);
  }
  read();window.addEventListener('storage',read);
  return()=>{window.removeEventListener('storage',read);document.documentElement.classList.remove('easy-ten');};
 },[]);
 return <div className="simple-ten"><button type="button" disabled={!ready} aria-pressed={on} onClick={()=>{
  document.documentElement.classList.toggle('easy-ten',!on);set(!on);say('');
  try{localStorage.setItem('zea-easy',on?'off':'on');}catch{say('শুধু এই পাতায় প্রযোজ্য।');}
 }}>{on?'সহজ পাঠ বন্ধ করুন':'সহজে পড়ুন'}</button>
 {on&&<><a href="#story-start">লেখায় যান</a><button type="button" onClick={()=>{
 const d=document.getElementById('listen-ten');
 if(d instanceof HTMLDetailsElement){const more=d.closest<HTMLDetailsElement>('.more14');if(more)more.open=true;d.open=true;d.scrollIntoView({block:'center'});d.querySelector('button')?.focus();}
 }}>পাঠ শুনুন</button></>}
 <span role="status">{msg}</span></div>;
}
