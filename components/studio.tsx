'use client';
import {useState} from 'react';
import {archiveMetadata} from '../lib/archiveMetadata';
import {popularTerms} from '../lib/engage';
import {normalizeArticleSeriesTitle} from '../lib/article-series';
type Fields=Record<string,string>;
function download(value:unknown,name:string){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
export function Studio({fields,restore}:{fields:Fields;restore:(f:Fields)=>void}){
 const [history,set]=useState<{time:string;fields:Fields}[]>([]),[plan,schedule]=useState(''),[error,warn]=useState('');
 const stem=(s:string)=>normalizeArticleSeriesTitle(s).normalize().replace(/ \([০-৯]+\)$/,'').trim();
 const peers=fields.title?archiveMetadata.filter(a=>stem(a.title)===stem(fields.title)&&a.slug!==fields.workId):[];
 return <details className="seven"><summary>খসড়ার সংস্করণ ও প্রকাশের পরিকল্পনা</summary>
 <label>প্রস্তাবিত সময় (স্থানীয়)<input type="datetime-local" value={plan} onChange={e=>schedule(e.target.value)}/></label>
 <p>এটি সম্পাদকের জন্য স্মারক। স্বয়ংক্রিয় প্রকাশ হবে না। শুধু লেখার ঘরগুলো ফেরানো যায়। অনুমতি ও প্রকাশের তথ্য আবার যাচাই করুন।</p>
 {peers.map(a=><p key={a.slug}>সম্ভাব্য পুনঃপ্রকাশ বা পর্ব · <a href={'/articles/'+a.slug}>{a.title}</a> · {a.publishedDateLabel}{fields.publishedAt&&fields.publishedAt!==a.publishedAt?' · তারিখ আলাদা':''}</p>)}
 <button type="button" disabled={!fields.original} onClick={()=>set([...history,{time:new Date().toISOString(),fields:{...fields,plan}}])}>সংস্করণ রাখুন</button>
 <button type="button" disabled={!history.length} onClick={()=>download(history,'draft-history')}>সংস্করণগুলো নামান</button>
 <label>আগের সংস্করণ খুলুন<input type="file" accept=".json" onChange={async e=>{
  const f=e.target.files?.[0];if(!f)return;
  try{if(f.size>4000000)throw Error();const items=JSON.parse(await f.text());
   if(!Array.isArray(items)||!items.every(x=>typeof x?.time==='string'&&typeof x.fields?.original==='string'&&Object.values(x.fields).every(y=>typeof y==='string')))throw Error();
   set(h=>[...h,...items]);warn('');
  }catch{warn('সংস্করণের ফাইলটি পড়া যায়নি।');}
 }}/></label><p role="status">{error}</p>
 {history.map((h,i)=><p key={i}>{h.fields.title} · {h.time} · {h.fields.plan} <button type="button" onClick={()=>{if(fields.original)set([...history,{time:new Date().toISOString(),fields:{...fields,plan}}]);schedule(h.fields.plan||'');restore(h.fields);}}>ফিরিয়ে আনুন</button></p>)}
 <article><h3>{fields.title}</h3>{(fields.revised||fields.original||'').split(/\n+/).map((p,i)=><p key={i}>{p}</p>)}</article></details>;
}
type Count={page:string;metric:string;device:string;count:number};
export function Report({counts}:{counts:Count[]}){
 const [month,view]=useState<Count[]>(),[error,say]=useState('');
 const rows=month||counts;
 const label:Record<string,string>={compare:'তুলনা',summary:'সারাংশ',lookup:'অনুসন্ধান',passage:'অনুচ্ছেদ',broken:'লিংক সমস্যা',search:'খোঁজ',zero:'ফল নেই',finish:'শেষ পর্যন্ত',open:'পাঠ শুরু'};
 return <details><summary>মাসিক প্রতিবেদন ও অনুসন্ধান</summary>
 <button onClick={async()=>{try{const r=await fetch('/api/maintenance/vitals?period=month',{cache:'no-store'});if(!r.ok)throw Error();view((await r.json() as {engagement:Count[]}).engagement);say('');}catch{say('তথ্য পাওয়া যায়নি।');}}}>আগের পূর্ণ মাস</button>
 <button onClick={()=>view(undefined)}>গত ২৮ দিন</button>
 <button onClick={()=>download(rows,month?'previous-month':'28-days')}>প্রতিবেদন নামান</button>
 <p role="status">{error||((month?'আগের মাস · ':'গত ২৮ দিন · ')+rows.length.toLocaleString('bn')+'টি দল')}</p>
 <ol>{rows.filter(r=>label[r.metric]).map((r,i)=><li key={i}>{r.page.startsWith('read/search/')?popularTerms[Number(r.page.split('/').at(-1))]:archiveMetadata.find(a=>a.slug===r.page.slice(5))?.title} · {label[r.metric]} · {r.device} · {r.count.toLocaleString('bn')}</li>)}</ol></details>;
}
