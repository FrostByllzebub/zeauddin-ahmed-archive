'use client';
import {useEffect,useState} from 'react';
import {useHydrated} from '../hooks/use-hydrated';
import {readReaderState,writeReaderState} from '../lib/reader-state';

export default function DaySwitch(){
 const ready=useHydrated();
 const [night,setNight]=useState(false);
 const [notice,say]=useState('');
 useEffect(()=>{
  const sync=()=>setNight(document.documentElement.dataset.readerTheme==='night');
  const observer=new MutationObserver(sync);
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-reader-theme']});
  sync();
  return()=>observer.disconnect();
 },[]);
 function toggle(){
  const theme=document.documentElement.dataset.readerTheme==='night'?'paper':'night';
  document.documentElement.dataset.readerTheme=theme;
  const saved=writeReaderState({...readReaderState(),theme});
  say(saved?'':'শুধু এই পাতায় রং বদলেছে।');
 }
 return <div className="theme-control"><button type="button" className="day-switch" disabled={!ready} aria-label={night?'দিনের মোড চালু করুন':'রাতের মোড চালু করুন'} onClick={toggle} title={night?'দিনের আলোতে পড়ুন':'রাতের মোড চালু করুন'}>
 <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
 {night?<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>:<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>}
 </svg><span>{night?'দিন':'রাত'}</span></button><span aria-live="polite">{notice}</span></div>;
}
