"use client";
import {useEffect,useState} from 'react';
import {readReaderState,writeReaderState,type ReaderState} from '../lib/reader-state';
export default function ReaderPreferences({controls=true}:{controls?:boolean}){
 const [state,set]=useState<ReaderState>();
 useEffect(()=>{
  const update=()=>{const s=readReaderState();set(s);const root=document.documentElement;
   root.dataset.readerTheme=s.theme;root.style.setProperty('--reader-size',s.size+'px');
   root.style.setProperty('--reading-leading',String(s.spacing||1.85));
   root.style.setProperty('--reading-width',String(s.width||760)+'px');};
  update();window.addEventListener('reader-change',update);window.addEventListener('storage',update);
  return()=>{window.removeEventListener('reader-change',update);window.removeEventListener('storage',update);};
 },[]);
 if(!controls||!state)return null;
 const change=(patch:Partial<ReaderState>)=>writeReaderState({...readReaderState(),...patch});
 return <details className="reader-preferences"><summary>পড়ার সেটিংস</summary><div>
 <label>অক্ষরের আকার <select value={state.size} onChange={e=>change({size:Number(e.target.value) as ReaderState['size']})}><option value="18">ছোট</option><option value="20">মাঝারি</option><option value="22">বড়</option></select></label>
 <label>লাইনের ফাঁক <select value={state.spacing||1.85} onChange={e=>change({spacing:Number(e.target.value)})}><option value="1.6">কম</option><option value="1.85">স্বাভাবিক</option><option value="2.1">বেশি</option></select></label>
 <label>লেখার প্রস্থ <select value={state.width||760} onChange={e=>change({width:Number(e.target.value)})}><option value="540">সরু</option><option value="650">মাঝারি</option><option value="760">প্রশস্ত</option></select></label>
 <button type="button" aria-pressed={state.theme==='night'} onClick={()=>change({theme:state.theme==='night'?'paper':'night'})}>রাতের রং</button>
 <button type="button" aria-pressed={state.theme==='sepia'} onClick={()=>change({theme:state.theme==='sepia'?'paper':'sepia'})}>সেপিয়া</button>
 <p>এই ব্রাউজারেই আপনার পছন্দ ও সংরক্ষিত লেখার তালিকা থাকে।</p></div></details>;
}
