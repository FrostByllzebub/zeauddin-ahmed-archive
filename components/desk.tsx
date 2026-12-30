'use client';
import {Trends} from './trends19';
import {QualityQueue,type Quality17} from './quality17';
import {ReviewTwelve} from './review-twelve';
import {Studio,Report} from './studio';
import {Board,Compare} from './editorial-board';
import {History} from './editorial-history';
import {propose} from '../lib/editorial-suggestions';
import {totals,priorities} from '../lib/reader-insights';
import {IntakePanel,type Packet} from './intake-panel';
import {confirmedVersions,type EditionInput} from '../lib/editorial-review';
import {correctionReason,screenManuscript,warnings} from '../lib/editorial24';
import {useEffect,useState} from 'react';
import {archiveMetadata} from '../lib/archiveMetadata';
import {topicNames,subjects} from '../lib/topics';
import {normalizeSearchText} from '../lib/search-normalization';
import {editions} from '../lib/editions';
type Count={page:string;metric:string;device:string;count:number};
const labels:Record<string,string>={bookDownload:'বই ডাউনলোডের অনুরোধ',compareRead:'তুলনা থেকে পাঠ',open:'খুলেছেন',finish:'শেষ পর্যন্ত',save:'সংরক্ষণ',empty:'ফলাফল নেই',useful:'সহায়ক',miss:'সহায়ক নয়',noanswer:'সূত্র মেলেনি',noComparison:'তুলনার সূত্র মেলেনি',noPassage:'লেখায় উত্তর মেলেনি'};
const steps=['একই লেখা আগে এসেছে কি না','মূল কপি সংরক্ষণ','প্রকাশ ও অধিকার যাচাই','পিডিএফ ও স্ক্রিনশট','বানান ও যতিচিহ্ন','প্রচ্ছদ পর্যালোচনা','বিষয়, পর্ব ও সম্পর্কিত লেখা','খোঁজ, শিরোনাম ও সহজপাঠ্যতা','সম্পাদকের অনুমোদন','স্টেজিং পরীক্ষা','প্রকাশ','ব্যাকআপ ও যাচাই'];
export default function Desk(){
 const [counts,set]=useState<Count[]>();
 const [report,setReport]=useState<Quality17>();
 useEffect(()=>{const c=new AbortController();fetch('/api/maintenance/vitals',{cache:'no-store',signal:c.signal}).then(async r=>{if(r.ok){const v=await r.json() as {engagement:Count[];quality?:Quality17};if(v.quality)setReport(v.quality);if(Array.isArray(v.engagement))set(v.engagement);}}).catch(()=>{});return()=>c.abort();},[]);
 if(!counts)return null;
 const popular=counts.filter(c=>c.metric==='open').reduce<Record<string,number>>((acc,c)=>{const t=subjects[c.page.slice(5)]?.topics[0];if(t)acc[t]=(acc[t]||0)+c.count;return acc;},{});
 return <section className="desk">
 <h2>সম্পাদনা ও পাঠের প্রতিবেদন</h2>
 <p>{archiveMetadata.length.toLocaleString('bn')}টি লেখা · {topicNames.length.toLocaleString('bn')}টি বিষয় · <a href="/explore#charts">সংগ্রহের পরিসংখ্যান</a></p>
 <nav className="ten-desk" aria-label="সম্পাদনার বিভাগ">{[['tasks13','কাজের তালিকা'],['health','আজকের অবস্থা'],['compose','নতুন লেখা'],['board','সম্পাদনা ও প্রকাশনা'],['publication-calendar','প্রকাশের ক্যালেন্ডার'],['recovery','সংরক্ষণ ও পুনরুদ্ধার'],['art-register','প্রচ্ছদ'],['moderation','স্মৃতির খাতা'],['requests','সংশোধনের অনুরোধ'],['trends','পরিসংখ্যান']].map(([id,t])=><a key={id} href={'#'+id} onClick={()=>{const el=document.getElementById(id);if(el instanceof HTMLDetailsElement)el.open=true;}}>{t}</a>)}</nav>
 <div id="health">{report&&<QualityQueue report={report}/>}<Health counts={counts}/></div><div id="board"><ReviewTwelve/><Board/><History/></div>
 <details id="art-register"><summary>প্রচ্ছদ পর্যালোচনা</summary><p>শিরোনাম বেছে নিয়ে মূল লেখায় প্রচ্ছদ ও বিকল্প পাঠ মিলিয়ে দেখুন।</p><CoverReview/></details>
 <details id="trends"><summary>পাঠের প্রবণতা · গত ২৮ দিন</summary><p>প্রতি দলে অন্তত ১০টি ঘটনা হলে দেখা যায়। একই ব্যক্তির একাধিক পাঠ থাকতে পারে।</p>
 <Trends counts={counts}/><Report counts={counts}/>{!counts.length&&<p>পর্যাপ্ত তথ্য এখনও নেই।</p>}
 {Object.entries(popular).map(([t,n])=><p key={t}>{t} · {n.toLocaleString('bn')}</p>)}
 <ol>{totals(counts).sort((a,b)=>(b.metrics.open||0)-(a.metrics.open||0)).slice(0,15).map(({slug,metrics})=><li key={slug}><a href={'/articles/'+slug}>{archiveMetadata.find(a=>a.slug===slug)?.title}</a> · {Object.entries(metrics).map(([k,n])=>labels[k]+' '+n.toLocaleString('bn')).join(' · ')}</li>)}</ol>
 <ol>{counts.map(c=><li key={[c.page,c.device,c.metric].join(':')}>{archiveMetadata.find(a=>a.slug===c.page.slice(5))?.title} · {labels[c.metric]||c.metric} · {c.device} · {c.count.toLocaleString('bn')}</li>)}</ol></details>
 <details id="compose"><summary>নতুন লেখা ও সংশোধন</summary><Intake/></details></section>;
}
function Health({counts}:{counts:Count[]}){
 const [pending,review]=useState<{slug:string;paragraph:number;issue:string}[]>([]);
 const [note,message]=useState('');
 async function monthly(){
  try{
   const response=await fetch('/api/maintenance/vitals?period=month',{cache:'no-store'});
   if(!response.ok)throw Error();
   const rows=(await response.json() as {engagement:Count[]}).engagement;
   if(!Array.isArray(rows))throw Error();
   const now=new Date(),month=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-1,1)).toISOString().slice(0,7);
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({month,generated:now.toISOString(),currentSnapshot:report,previousMonthUTC:rows,priorities:priorities(rows),last28Days:counts,pending,gaps},null,2)],{type:'application/json'}));a.download='archive-health-'+month+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);message('প্রতিবেদন তৈরি হয়েছে।');
  }catch{message('প্রতিবেদন তৈরি করা যায়নি।');}
 }
 const [gaps,list]=useState<{slug:string;issues:string[]}[]>([]);
 const [report,show]=useState<Record<string,string>>({});
 async function read(file:File){
  try{
   if(file.size>2000000)throw Error();
   const data=JSON.parse(await file.text());
   if(data.format!=='desk-v3'||!data.report)throw Error();
   review(archiveMetadata.flatMap(a=>{
    const issues=data.pending?.[a.slug];
    return Array.isArray(issues)?issues.filter(i=>typeof i?.issue==='string'&&Number.isInteger(i.paragraph)).map(i=>({slug:a.slug,issue:i.issue,paragraph:i.paragraph})):[];
   }));
   list(Array.isArray(data.gaps)?data.gaps.filter((g:{slug:string;issues:string[]})=>archiveMetadata.some(a=>a.slug===g?.slug)&&Array.isArray(g.issues)&&g.issues.every(x=>typeof x==='string')):[]);
   show(Object.fromEntries(Object.entries(data.report).map(([k,v])=>[k,String(v)])));
  }catch{review([]);list([]);show({'ত্রুটি':'সঠিক প্রতিবেদন বেছে নিন।'});}
 }
 return <details><summary>আর্কাইভের স্বাস্থ্য</summary><p>সর্বশেষ স্থানীয় report.json খুলুন। ড্যাশ মানে তথ্য পাওয়া যায়নি।</p>
 <input type="file" aria-label="স্বাস্থ্য প্রতিবেদন" accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f)void read(f);}}/>
 {Object.keys(report).length>0&&!report['ত্রুটি']&&<p>সিদ্ধান্ত বাকি · {pending.length.toLocaleString('bn')}টি। সংরক্ষণে ঘাটতি · {gaps.length.toLocaleString('bn')}টি।</p>}
 <button disabled={!Object.keys(report).length||!!report['ত্রুটি']} onClick={monthly}>একত্রে মাসিক প্রতিবেদন নামান</button><span role="status">{note}</span>
 {!!pending.length&&<details><summary>ভাষা পর্যালোচনা · {pending.length.toLocaleString('bn')}</summary><ol>{pending.map((p,i)=><li key={i}><a href={'/articles/'+p.slug}>{archiveMetadata.find(a=>a.slug===p.slug)?.title}</a> · অনুচ্ছেদ {p.paragraph.toLocaleString('bn')} · {p.issue}</li>)}</ol></details>}
 {!!gaps.length&&<details><summary>যেসব লেখায় কাজ বাকি</summary><ul className="ed-calendar">{gaps.map(g=><li key={g.slug}><a href={'/articles/'+g.slug}>{archiveMetadata.find(a=>a.slug===g.slug)?.title}</a> · {g.issues.join(' · ')}</li>)}</ul></details>}
 {Object.entries(report).map(([k,v])=><p key={k}><strong>{k}</strong> · {v}</p>)}</details>;
}
function Intake(){
 const [packet,put]=useState<Packet>(),[rows,update]=useState<EditionInput[]>([]);
 const [fields,change]=useState<Record<string,string>>({}),[checks,mark]=useState<string[]>([]),[decisions,vote]=useState<Record<number,boolean>>({});
 const [reasons,explain]=useState<Record<number,string>>({});
 function resetReview(){mark([]);vote({});explain({});}
 const field=(name:string,label:string,type='text')=><label key={name}>{label}<input type={type} value={fields[name]||''} onChange={e=>{change({...fields,[name]:e.target.value});mark([]);}}/></label>;
 const text=(name:string,label:string)=><label>{label}<textarea rows={6} value={fields[name]||''} onChange={e=>{change({...fields,[name]:e.target.value});resetReview();}}/></label>;
 const parts=(t='')=>t.trim()?t.trim().split(/\n\s*\n/):[];
 const original=parts(fields.original),draft=parts(fields.revised||fields.original);
 const matches=archiveMetadata.filter(a=>editions(a).some(e=>fields.title&&normalizeSearchText(e.title)===normalizeSearchText(fields.title))||a.slug===fields.workId);
 const review=draft.map((p,i)=>p===original[i]||decisions[i]?p:original[i]);
 const ready=original.length&&draft.length===original.length&&draft.every((p,i)=>p===original[i]||i in decisions);
 const flags=screenManuscript(draft.join('\n\n'),fields.title||'');
 const reason=(i:number)=>correctionReason(reasons[i],fields.reason);
 const missingReason=draft.findIndex((p,i)=>p!==original[i]&&decisions[i]&&!reason(i));
 function download(){
  if(missingReason!==-1){document.getElementById('reason24-'+missingReason)?.focus();return;}
  const versions=confirmedVersions(rows);
  const primary=versions.primary;
  const changes=original.map((before,i)=>({before,proposed:draft[i],after:review[i],accepted:decisions[i],paragraph:i+1,reason:decisions[i]?reason(i):undefined})).filter((_,i)=>original[i]!==draft[i]);
  const record={...fields,captureReview:packet?.notes.some(n=>n.startsWith('HOLD')||n.startsWith('Insufficient'))?'blocked':'manual',...(primary?{publishedAt:primary.date,publication:primary.publication,originalUrl:primary.url,publishedDateLabel:new Intl.DateTimeFormat('bn-BD',{dateStyle:'long',timeZone:'UTC'}).format(new Date(primary.date))}:{}),versions,packet,changes,reviewedAt:new Date().toISOString(),author:'জিয়াউদ্দীন আহমেদ',sourceType:'newspaper',sourceReference:primary?.url||fields.originalUrl,body:review,verificationStatus:'needs_review',rightsStatus:'hold',checks,decisions,matches:matches.map(a=>a.slug)};
  const screening=screenManuscript(review.join('\n\n'),fields.title||'');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...record,screening},null,2)],{type:'application/json'}));a.download='intake-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 }
 return <><p>খসড়া শুধু খোলা পাতায় থাকে। বন্ধ করার আগে ফাইল রাখুন। প্রকাশের জন্য আলাদা অনুমোদন ও পরীক্ষা প্রয়োজন।</p>
 <Studio fields={fields} restore={f=>{change(f);resetReview();update([]);put(undefined);}}/>
 <IntakePanel packet={packet} body={fields.revised||fields.original||''} rows={rows} update={value=>{mark([]);update(value);}} load={(p,f)=>{put(p);change(f);resetReview();update([]);}}/>
 <button type="button" disabled={!fields.original} onClick={()=>{change({...fields,revised:propose(fields.revised||fields.original)});resetReview();}}>খসড়ায় বানান ও যতিচিহ্নের প্রস্তাব দেখুন</button>
 <label>সংশোধনের কারণ বা সম্পাদকের মন্তব্য<input value={fields.reason||''} onChange={e=>change({...fields,reason:e.target.value})}/></label><p>সিদ্ধান্তের অপেক্ষায় · {draft.filter((p,i)=>original[i]!==p&&!(i in decisions)).length}</p>
 <div className="room-grid">{field('title','শিরোনাম')}{field('workId','স্লাগ')}{field('publication','পত্রিকা')}{field('publishedAt','প্রকাশ','date')}{field('publishedDateLabel','বাংলায় তারিখ')}{field('originalUrl','মূল লিংক','url')}{field('sourceTextPath','মূল কপির অবস্থান')}{field('heroImage','প্রচ্ছদের ফাইল')}{field('heroCaption','চিত্রের বর্ণনা')}{field('imageCredit','চিত্রের কৃতিত্ব')}{field('evidenceNotes','প্রমাণ ও ব্যাকআপের বিবরণ')}<label>প্রধান বিষয়<select onChange={e=>change({...fields,topic:e.target.value})}><option value="">বেছে নিন</option>{topicNames.map(t=><option key={t}>{t}</option>)}</select></label></div>
 {matches.map(a=><p key={a.slug}>সম্ভাব্য পুনঃপ্রকাশ · <a href={'/articles/'+a.slug} target="_blank" rel="noreferrer">{a.title}</a></p>)}
 <div className="room-grid">{text('original','মূল লেখা · অনুচ্ছেদের মাঝে ফাঁকা লাইন')}{text('revised','সংশোধিত পাঠ')}</div>
 {!!flags.length&&<details className="screen24" open><summary>খসড়ায় আরও যা পরীক্ষা করবেন · {flags.length.toLocaleString('bn')}</summary>
 <ol>{flags.map(f=><li key={f.paragraph+f.kind}>অনুচ্ছেদ {f.paragraph.toLocaleString('bn')} · {warnings[f.kind]}</li>)}</ol></details>}
 {original.length!==draft.length?<p>দুই পাঠে অনুচ্ছেদের সংখ্যা মিলিয়ে নিন।</p>:draft.map((p,i)=>original[i]!==p&&<fieldset key={i}><legend>অনুচ্ছেদ {i+1}</legend><Compare before={original[i]} after={p}/>{[true,false].map(yes=><button key={String(yes)} aria-pressed={decisions[i]===yes} onClick={()=>{mark([]);vote({...decisions,[i]:yes});}}>{yes?'সংশোধন গ্রহণ':'মূল পাঠ রাখুন'}</button>)}
 {decisions[i]&&<label>এই সংশোধনের কারণ<input id={'reason24-'+i} maxLength={500} required={!fields.reason?.trim()} placeholder={fields.reason?.trim()||'কারণ লিখুন'} value={reasons[i]||''} onChange={e=>{mark([]);explain({...reasons,[i]:e.target.value});}}/></label>}
 </fieldset>)}
 <details><summary>পাঠের পূর্বরূপ</summary><h3>{fields.title}</h3><p>{fields.publication} · {fields.publishedDateLabel}</p>{review.map((p,i)=><p key={i}>{p}</p>)}</details>
 <div className="intake18">
 <p role="status">{fields.title||'নতুন লেখা'} · {checks.length.toLocaleString('bn')} / {steps.length.toLocaleString('bn')}টি ধাপ সম্পন্ন</p>
 <progress aria-label="সম্পাদনার অগ্রগতি" max={steps.length} value={checks.length}/>
 <p>পরের কাজ · {steps.find(s=>!checks.includes(s))||'তালিকা সম্পন্ন। প্রকাশের সিদ্ধান্ত সম্পাদকের।'}</p>
 <p>আগের লেখার সঙ্গে সম্ভাব্য মিল · {new Set([...matches.map(a=>a.slug),...(packet?.matches||[]).map(a=>a.slug)]).size.toLocaleString('bn')}</p>
 {packet&&<p>ফাইলে পাওয়া গেছে · {['pdf','jpg','jpeg','png','webp','html'].filter(ext=>packet.files.some(f=>f.name.toLowerCase().endsWith('.'+ext)&&/^[a-f0-9]{64}$/i.test(f.sha256))).join(', ')||'সংরক্ষিত কপি পরীক্ষা করুন'}</p>}
 <p>তথ্য বদলালে আবার ধাপগুলো দেখুন। তালিকাটি খসড়ার সঙ্গে ডাউনলোড করা যায়।</p>
 {steps.map(step=><label key={step}><input type="checkbox" checked={checks.includes(step)} onChange={e=>mark(e.target.checked?[...checks,step]:checks.filter(c=>c!==step))}/>{step}</label>)}
 </div>
 {missingReason!==-1&&<p role="status">ফাইল রাখার আগে অনুচ্ছেদ {(missingReason+1).toLocaleString('bn')}-এর সংশোধনের কারণ লিখুন। সব সংশোধনের জন্য ওপরের মন্তব্যও ব্যবহার করতে পারেন।</p>}
 <button disabled={!ready} onClick={download}>পর্যালোচনার ফাইল রাখুন</button></>;
}

function CoverReview(){
 const [slug,set]=useState('');
 return <><label>প্রচ্ছদের লেখা<select value={slug} onChange={e=>set(e.target.value)}><option value="">বেছে নিন</option>{archiveMetadata.map(a=><option key={a.slug} value={a.slug}>{a.title}</option>)}</select></label>
 {slug&&<a href={'/articles/'+slug}>প্রচ্ছদ ও লেখা দেখুন</a>}</>;
}
