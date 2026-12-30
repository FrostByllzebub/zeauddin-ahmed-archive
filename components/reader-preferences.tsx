"use client";
import {engage} from '../lib/engage';
import {useEffect,useState} from 'react';
import {readReaderState,writeReaderState,type ReaderState} from '../lib/reader-state';
export default function ReaderPreferences({controls=true,children}:{controls?:boolean;children?:React.ReactNode}){
 const [gap,spacing]=useState('1'),[auto,resume]=useState(false);
 function option(key:string,value:string){
  if(key==='gap'){spacing(value);document.documentElement.style.setProperty('--seven-gap',value+'em');}
  else resume(value==='on');
  try{localStorage.setItem('zea-'+key,value);}catch{}
 }
 const [state,set]=useState<ReaderState>();
 useEffect(()=>{
  const update=()=>{const s=readReaderState();set(s);const root=document.documentElement;
   root.dataset.readerTheme=s.theme;root.style.setProperty('--reader-size',s.size+'px');
   root.style.setProperty('--reading-leading',String(s.spacing||1.85));
   root.style.setProperty('--reading-width',String(s.width||760)+'px');
  try{
   const value=localStorage.getItem('zea-gap');
   const gapValue=value&&['0.65','1','1.6'].includes(value)?value:'1';
   spacing(gapValue);root.style.setProperty('--seven-gap',gapValue+'em');
   resume(localStorage.getItem('zea-auto')==='on');
  }catch{} };
  const count=(e:MouseEvent)=>{if(!controls&&e.isTrusted&&e.target instanceof Element&&e.target.closest('a[download][href^="/editions/"]'))engage('bookDownload');};
  document.addEventListener('click',count);
  update();window.addEventListener('reader-change',update);window.addEventListener('storage',update);
  return()=>{document.removeEventListener('click',count);window.removeEventListener('reader-change',update);window.removeEventListener('storage',update);};
 },[controls]);
 if(!controls)return null;
 // Reserve the toolbar slot while local preferences load so adjacent targets stay put.
 if(!state)return <details name="tools14" aria-busy="true" inert><summary>পড়ার ধরন</summary></details>;
 const change=(patch:Partial<ReaderState>)=>writeReaderState({...readReaderState(),...patch});
 return <details name="tools14" className="reader-preferences"><summary>পড়ার ধরন</summary><div>{children}
 <label>অক্ষরের আকার <select value={state.size} onChange={e=>change({size:Number(e.target.value) as ReaderState['size']})}><option value="18">ছোট</option><option value="20">মাঝারি</option><option value="22">বড়</option></select></label>
 <label>লাইনের ফাঁক <select value={state.spacing||1.85} onChange={e=>change({spacing:Number(e.target.value)})}><option value="1.6">কম</option><option value="1.85">স্বাভাবিক</option><option value="2.1">বেশি</option></select></label>
 <label>লেখার প্রস্থ <select value={state.width||760} onChange={e=>change({width:Number(e.target.value)})}><option value="540">সরু</option><option value="650">মাঝারি</option><option value="760">প্রশস্ত</option></select></label>
 <button type="button" aria-pressed={state.theme==='paper'} onClick={()=>change({theme:"paper"})}>দিনের আলো</button>
 <button type="button" aria-pressed={state.theme==='night'} onClick={()=>change({theme:state.theme==='night'?'paper':'night'})}>রাতের রং</button>
 <button type="button" aria-pressed={state.theme==='sepia'} onClick={()=>change({theme:state.theme==='sepia'?'paper':'sepia'})}>সেপিয়া</button>
 <label>অনুচ্ছেদের ফাঁক<select value={gap} onChange={e=>option('gap',e.target.value)}><option value="0.65">কম</option><option value="1">স্বাভাবিক</option><option value="1.6">বেশি</option></select></label>
 <label><input type="checkbox" checked={auto} onChange={e=>option('auto',e.target.checked?'on':'off')}/> আবার খুললে আগের জায়গা থেকে পড়ুন</label>
 <button type="button" onClick={()=>window.print()}>প্রিন্ট করুন</button>
 <p>এই ব্রাউজারেই আপনার পছন্দ ও সংরক্ষিত লেখার তালিকা থাকে।</p></div></details>;
}
