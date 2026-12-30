'use client';
import {normalizeSearchText} from '../lib/search-normalization';
import {expandWords} from '../lib/banglish';
import {useSection16} from '../hooks/use-section16';
import {Dashboard} from './dashboard15';
import {Portable} from './portable';
import {Picks} from './research';
import {useEffect,useState} from 'react';
import {archiveMetadata} from '../lib/archiveMetadata';
import {readReaderState,writeReaderState} from '../lib/reader-state';
import {parseShelf,shelf,storeShelf,importBookmarks,type Shelf} from '../lib/shelf';
import {topicNames} from '../lib/topics';
const titles=new Map<string,string>(archiveMetadata.map(a=>[a.slug,a.title]));
export default function Library(){
 const [data,set]=useState<Shelf>({history:[],favorites:[],folders:{}});
 const [saved,setSaved]=useState<string[]>([]),[message,note]=useState(''),[group,filter]=useState('');
 useEffect(()=>{const sync=()=>{const s=shelf(),r=readReaderState();if(!s.history.length&&r.last)s.history=[r.last];set(s);setSaved(r.saved);};sync();window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[]);
 const [undo,remember]=useState<{data:Shelf;saved:string[];after:string}>();
 function commit(next:Shelf,marks=saved,reversible=false){
  const previous=shelf();
  if(!storeShelf(next)){note('তথ্য রাখা যায়নি। ব্রাউজারে জায়গা আছে কি না দেখুন।');return;}
  if(!writeReaderState({...readReaderState(),saved:marks,last:next.history[0]?{...next.history[0],title:titles.get(next.history[0].slug)||''}:undefined})){storeShelf(previous);note('এই ব্রাউজারে সংরক্ষণ করা যাচ্ছে না।');return;}
  remember(reversible?{data,saved,after:JSON.stringify([shelf(),readReaderState()])}:undefined);
  set(next);setSaved(marks);note('পরিবর্তন সংরক্ষিত হয়েছে।');
 }
 function download(){
  const folders=Object.fromEntries(saved.map(s=>[s,data.folders[s]]));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({saved,folders})],{type:'application/json'}));a.download='zea-bookmarks.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 }
 const groups=[...new Set(saved.map(s=>data.folders[s]).filter(Boolean))];
 const hash=useSection16();
 const settings=hash==='personal'||hash==='favorites';
 const notes=hash==='notes15';
 useEffect(()=>{
  if(location.hash&&['personal','favorites','notes15','recent','finished','later','bookmarks','starred','reading'].includes(hash)){
   document.querySelector('.dashboard16')?.scrollIntoView({block:'start'});
  }
 },[hash]);
 const unfinished=data.history.filter(h=>h.progress<.98);
 const positions=new Map(unfinished.map(h=>[h.slug,h.character!=null||h.offset||!h.paragraph?'continue-reading':h.paragraph]));
 const later=saved.filter(s=>!data.history.some(h=>h.slug===s&&h.progress>=.98));
 const view=['recent','later','finished','bookmarks','starred'].includes(hash)?hash:unfinished.length?'recent':later.length?'later':data.history.length?'finished':'bookmarks';
 const [localFilter,setFilter]=useState({view:'',text:''});
 const text=localFilter.view===view?localFilter.text:'';
 const needle=normalizeSearchText(expandWords(text));
 const match=(slug:string)=>!needle||normalizeSearchText(titles.get(slug)||'').includes(needle);
 const stars=data.starred||[];
 function star(s:string){
  const active=stars.includes(s);
  return <button className="star23" aria-label={'পছন্দের লেখা · '+titles.get(s)} aria-pressed={active} onClick={()=>commit({...data,starred:active?stars.filter(v=>v!==s):[s,...stars]},saved,active)}>{active?'★ পছন্দের তালিকায়':'☆ পছন্দে রাখুন'}</button>;
 }
 const list=view==='starred'?stars:view==='later'?later:saved;
 const activeGroup=view!=='starred'&&groups.includes(group)&&list.some(s=>data.folders[s]===group)?group:'';
 const historyView=view==='recent'||view==='finished';
 const visibleHistory=data.history.filter(h=>(h.progress>=.98)===(view==='finished')&&titles.has(h.slug)&&match(h.slug));
 const visibleSaved=list.filter(s=>match(s)&&(!activeGroup||data.folders[s]===activeGroup));
 return <>
 <Dashboard view={view} saved={saved} data={data} hash={hash}/>
 <div className="feedback23" role="status">{message} {undo&&<button onClick={()=>{
 if(undo.after!==JSON.stringify([shelf(),readReaderState()])){remember(undefined);note('তথ্য বদলেছে। পাতাটি আবার খুলুন।');return;}
 commit(undo.data,undo.saved);
 }}>ফিরিয়ে আনুন</button>}</div>
 <div hidden={settings||notes}>
 <Picks saved={saved} favorites={data.favorites}/>
 {(text||(historyView?data.history.length:list.length)>1)&&<div className="reader-filter"><label>তালিকায় খুঁজুন <input type="search" maxLength={120} value={text} onChange={e=>setFilter({view,text:e.target.value})}/></label>
 {text&&<span role="status">{(historyView?visibleHistory:visibleSaved).length.toLocaleString('bn')}টি লেখা</span>}</div>}
 {text&&!(historyView?visibleHistory:visibleSaved).length&&<button onClick={()=>{filter('');setFilter({view,text:''});}}>সব দেখুন</button>}
 <section hidden={historyView||(!saved.length&&!data.history.length&&!['bookmarks','later','starred'].includes(hash))} id="bookmarks"><h2 id="later">{view==='starred'?'পছন্দের লেখা':view==='later'?'পরে পড়ব':'সংরক্ষিত লেখা'}</h2>
 {view!=='starred'&&groups.length>0&&list.length>0&&<label>সংগ্রহ <select value={activeGroup} onChange={e=>filter(e.target.value)}><option value="">সব সংগ্রহ</option>{groups.filter(g=>list.some(s=>data.folders[s]===g)).map(g=><option key={g}>{g}</option>)}</select></label>}
 {!list.length&&<p>এই তালিকায় এখনও কোনো লেখা নেই।</p>}
 {visibleSaved.map(s=><div className="shelf-row" key={s}><a href={'/articles/'+s+(view==='later'&&positions.get(s)?'#'+positions.get(s):'')}>{titles.get(s)}</a>
 {star(s)}{view!=='starred'&&<>
 <input key={data.folders[s]||''} aria-label={'সংগ্রহের নাম · '+titles.get(s)} placeholder="সংগ্রহের নাম" maxLength={40} defaultValue={data.folders[s]||''} onBlur={e=>commit({...data,folders:{...data.folders,[s]:e.target.value.trim()}})}/>
 {saved[0]!==s&&<button onClick={()=>commit(data,[s,...saved.filter(x=>x!==s)])}>সবার আগে রাখুন</button>}
 <button onClick={()=>commit(data,saved.filter(x=>x!==s),true)}>সরান</button></>}</div>)}</section>
 <section hidden={view!=='recent'&&view!=='finished'} id="recent"><h2 id="finished">{view==='finished'?'পড়া শেষ':'পড়া চালিয়ে যান'}</h2>
 {(view==='finished'?!data.history.some(h=>h.progress>=.98):!unfinished.length)?<p>এই তালিকায় এখনও কোনো লেখা নেই।</p>:<button onClick={()=>{if(confirm('পাঠের সমস্ত ইতিহাস মুছবেন?'))commit({...data,history:[]},saved,true);}}>পুরো ইতিহাস মুছুন</button>}
 <div>
 {visibleHistory.map((h,i,all)=><div key={h.slug}>{(!i||h.readAt!==all[i-1].readAt)&&<h3>{h.readAt?new Date(h.readAt).toLocaleDateString("bn",{dateStyle:"long",timeZone:"UTC"}):"আগের পাঠ · তারিখ নেই"}</h3>}<div className="shelf-row" key={h.slug}>
 <a href={'/articles/'+h.slug+(view==='finished'?'':'#'+positions.get(h.slug))}>{titles.get(h.slug)}</a><span>{Math.round(h.progress*100).toLocaleString('bn')}%</span>
 {star(h.slug)}<button onClick={()=>commit({...data,history:data.history.filter(x=>x.slug!==h.slug)},saved,true)}>ইতিহাস থেকে সরান</button></div></div>)}</div></section>
 </div>
 <div hidden={!!hash&&!settings}>
 <details id="favorites" className="fold16" open={hash==='favorites'}><summary>আমার পছন্দ · প্রিয় বিষয়</summary><div className="room-controls">{topicNames.map(t=>{
 const active=data.favorites.includes(t);return <button key={t} aria-pressed={active} onClick={()=>commit({...data,favorites:active?data.favorites.filter(v=>v!==t):[...data.favorites,t]})}>{t}</button>;
 })}</div>{data.favorites.length>0&&<button onClick={()=>commit({...data,favorites:[]})}>বিষয়ের পছন্দ মুছুন</button>}{data.favorites.map(t=><p key={t}><a href={'/archive?topic='+encodeURIComponent(t)}>{t} নিয়ে পড়ুন →</a></p>)}</details>
 </div>
 <section id="personal" hidden={!!hash&&!settings&&!notes}><h2>{notes?'আমার নোট':'তথ্য সংরক্ষণ ও ফিরিয়ে আনা'}</h2><p>আপনার পছন্দ, নোট ও পড়ার ইতিহাস এই ব্রাউজারেই থাকে। অন্য যন্ত্রে নিতে পুরো পাঠাগারের ব্যাকআপ নিন।</p><Portable/>
 <div hidden={notes}>
 <details><summary>সংরক্ষিত লেখা আমদানি ও রপ্তানি</summary><div className="room-controls"><button onClick={download}>তালিকা ডাউনলোড</button>
 <label>তালিকা যোগ করুন <input type="file" accept=".json" onChange={async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return;
 try{if(file.size>64000)throw Error();const v=importBookmarks(await file.text(),new Set(titles.keys()),saved);
 commit({...data,folders:{...v.folders,...data.folders}},v.saved);}
 catch{note('সঠিক তালিকা দিন। সর্বোচ্চ ১০০টি লেখা রাখা যায়।');}
 }}/></label></div></details>
 <details className="nine"><summary>পড়ার ইতিহাস আমদানি ও রপ্তানি</summary><p>ফাইলে লেখার পরিচয় ও পাঠের অবস্থান থাকে। এটি ব্যক্তিগত রাখুন। আমদানি করলে বর্তমান ইতিহাস বদলে যাবে।</p>
 <button disabled={!data.history.length} onClick={()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,history:data.history})],{type:'application/json'}));a.download='reading-history.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}}>ইতিহাস ডাউনলোড</button>
 <label>ইতিহাস আমদানি <input type="file" accept=".json" onChange={async e=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return;
 try{if(f.size>500000)throw Error();const raw=await f.text(),v=JSON.parse(raw),h=parseShelf(raw).history;
 if(v.version!==1||!h.length||h.length!==v.history.length||h.some(x=>!titles.has(x.slug))||new Set(h.map(x=>x.slug)).size!==h.length)throw Error();
 if(confirm('বর্তমান ইতিহাস বদলাবেন?'))commit({...shelf(),history:h},readReaderState().saved);
 }catch{note('ইতিহাসের ফাইলটি সঠিক নয়।');}
 }}/></label></details></div></section>
 </>;
}