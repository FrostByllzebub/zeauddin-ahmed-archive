'use client';
import {useEffect,useState} from 'react';
import {readReaderState,writeReaderState} from '../lib/reader-state';
import {shelf} from '../lib/shelf';

export default function SeriesProgress({parts}:{parts:string[]}){
 const [ready,setReady]=useState(false);
 const [saved,setSaved]=useState(false),[finished,count]=useState(0),[message,say]=useState('');
 useEffect(()=>{
  function sync(){
   const state=readReaderState(),history=shelf().history;
   setReady(true);
   setSaved(parts.every(p=>state.saved.includes(p)));
   count(parts.filter(p=>history.some(h=>h.slug===p&&h.progress>=.98)).length);
  }
  const timer=setTimeout(sync,0);
  window.addEventListener('reader-change',sync);
  window.addEventListener('storage',sync);
  return ()=>{clearTimeout(timer);window.removeEventListener('reader-change',sync);window.removeEventListener('storage',sync);};
 },[parts]);
 function save(){
  const state=readReaderState();
  const next=[...new Set([...state.saved,...parts])];
  if(next.length>100){say('সব পর্ব রাখতে আগে সংরক্ষিত তালিকায় জায়গা খালি করুন।');return;}
  say(writeReaderState({...state,saved:next})?'সব পর্ব এই ব্রাউজারে রাখা হয়েছে।':'সংরক্ষণ করা যায়নি।');
 }
 return <div className="series-progress">
  <span>{parts.length.toLocaleString('bn')} পর্বের মধ্যে {finished.toLocaleString('bn')}টি পড়া শেষ</span>
  <button type="button" onClick={save} disabled={!ready||saved}>{saved?'সব পর্ব সংরক্ষিত':'সব পর্ব রাখুন'}</button>
  <span role="status">{message}</span>
 </div>;
}
