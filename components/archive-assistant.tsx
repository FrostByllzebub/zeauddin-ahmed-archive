"use client";
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {Evidence,ReadingList} from './reading-research';
import {engage} from '../lib/engage';
import {usePathname} from 'next/navigation';
import {definitions} from '../lib/terms15';
import {normalizeSearchText} from '../lib/search-normalization';
import {subjects} from '../lib/topics';
import {assistantSuggestions,containsContact,isAssistantReply,type AssistantReply,type AssistantSource} from '../lib/assistant-policy';

import {useHydrated} from "../hooks/use-hydrated";

function sourceExcerpt(reply:AssistantReply,s:AssistantSource){
 if(s.quoteMode==='link')return '';
 if(reply.mode==='ai'&&reply.answer.includes('“'+s.excerpt+'” ['+s.id+']'))return '';
 return '“'+s.excerpt+'”';
}

function SourceCard({reply,source:s}:{reply:AssistantReply;source:AssistantSource}){
 const url='/articles/'+s.slug;
 const excerpt=sourceExcerpt(reply,s);
 return <li>
  <a href={url}><span>[{s.id}]</span> {s.title}</a>
  <small>{s.publication} · {s.date}</small>
  {s.quoteMode==='link'&&<small>এই অংশটি বুঝতে পুরো অনুচ্ছেদ পড়ুন।</small>}
  {excerpt&&(reply.mode==='ai'?<details><summary>নির্বাচিত অংশ দেখুন</summary><p>{excerpt}</p></details>:<p>{excerpt}</p>)}
  {s.anchor&&<><Evidence slug={s.slug} anchor={s.anchor}/><a href={url+'#'+s.anchor}>মূল অনুচ্ছেদ →</a></>}
 </li>;
}

function CopyAnswer({reply}:{reply:AssistantReply}){
 const [message,set]=useState('');
 return <><button type="button" onClick={async()=>{
  const refs=reply.sources.map(s=>['['+s.id+'] '+s.title+' · '+s.publication+' · '+s.date,sourceExcerpt(reply,s),'https://zeauddinahmed.com/articles/'+s.slug+(s.anchor?'#'+s.anchor:'')].filter(Boolean).join('\n'));
  try{await navigator.clipboard.writeText([reply.answer,...refs].join('\n\n'));set('কপি হয়েছে।');}catch{set('কপি করা যায়নি। লেখাটি নির্বাচন করে কপি করুন।');}
 }}>সূত্রসহ কপি করুন</button><span role="status">{message}</span></>;
}
type Turn={question:string;reply:AssistantReply};
export default function ArchiveAssistant(){
  const path=usePathname(),ready=useHydrated(),[open,setOpen]=useState(false),[question,setQuestion]=useState(''),[turns,setTurns]=useState<Turn[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const dialog=useRef<HTMLDialogElement>(null),launcher=useRef<HTMLButtonElement>(null),input=useRef<HTMLTextAreaElement>(null),result=useRef<HTMLElement>(null),conversation=useRef<HTMLDivElement>(null),pending=useRef<AbortController|null>(null),wasOpen=useRef(false);
  const hidden=path?.startsWith('/admin');
  useEffect(()=>{
    if(open){dialog.current?.showModal();input.current?.focus();}
    else if(wasOpen.current){pending.current?.abort();launcher.current?.focus({preventScroll:true});}
    wasOpen.current=open;
  },[open]);
  useEffect(()=>()=>pending.current?.abort(),[]);
  useEffect(()=>{if(open&&turns.length&&result.current&&conversation.current){const parent=conversation.current;parent.scrollTop+=result.current.getBoundingClientRect().top-parent.getBoundingClientRect().top-12;}},[turns,open]);
  async function ask(value:string,scope?:string){
    if(busy)return;const text=value.trim();setError('');
    if(text.length<2||text.length>240){setError('২ থেকে ২৪০ অক্ষরের মধ্যে প্রশ্ন লিখুন।');input.current?.focus();return;}
    if(containsContact(text)){setError('ইমেইল, ফোন নম্বর বা ব্যক্তিগত তথ্য দেবেন না।');input.current?.focus();return;}
    const term=definitions.find(([word])=>normalizeSearchText(text).startsWith(normalizeSearchText(word)));
    if(term&&/কাকে বলে|কী বোঝায়|মানে কী|অর্থ কী|ব্যাখ্যা করুন|বলতে কী|^.{2,30} কী[?।]?$/.test(text)&&!/লেখক|লিখেছেন|বলেছেন|তুলনা|এই লেখা/.test(text)){
      const reply:AssistantReply={mode:'search',answer:term[0]+' — '+term[1],reason:'glossary',sources:[],searchUrl:'/archive?q='+encodeURIComponent(term[0])};
      setTurns(old=>[...old.slice(-5),{question:text,reply}]);setQuestion('');return;
    }
    const controller=new AbortController();pending.current=controller;setBusy(true);
    const timer=setTimeout(()=>controller.abort(),25000);
    try{
      const response=await fetch('/api/archive-assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:text,scope}),signal:controller.signal});
      const reply=await response.json();if(!response.ok)throw Error(reply&&typeof reply==='object'&&'error' in reply&&typeof reply.error==='string'?reply.error:'এখন উত্তর পাওয়া যাচ্ছে না।');
      if(!isAssistantReply(reply))throw Error('উত্তর পাওয়া যায়নি। আর্কাইভে খুঁজুন বা আবার চেষ্টা করুন।');
      engage(scope?'passage':/তুলনা|সাল অনুযায়ী|পার্থক্য/.test(text)?'compare':/সারাংশ|মূল বক্তব্য/.test(text)?'summary':'lookup');
      if(!reply.sources.length)engage(/তুলনা|সাল অনুযায়ী/.test(text)?'noComparison':scope?'noPassage':'noanswer');
      setTurns(old=>[...old.slice(-5),{question:text,reply}]);setQuestion('');
    }catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:'সংযোগ পাওয়া যায়নি। আবার চেষ্টা করুন।');else if(dialog.current?.open)setError('উত্তর আসতে দেরি হচ্ছে। আবার চেষ্টা করুন বা আর্কাইভে খুঁজুন।');}
    finally{clearTimeout(timer);setBusy(false);pending.current=null;}
  }
  function submit(e:FormEvent){
   e.preventDefault();
   const previous=turns.at(-1)?.reply;
   const last=previous?.sources[0];
   const current=path?.startsWith('/articles/')?path.split('/')[2]:undefined;
   if(previous?.reason==='glossary'&&/^(এ বিষয়ে|এ নিয়ে|এই বিষয়ে)/.test(question.trim())){void ask(previous.answer.split(' — ')[0]+' '+question);return;}
   if(current&&/^(অনুচ্ছেদ |এই লেখাটি|এই বিষয়ে লেখক আগে|এই বিষয়ে লেখকের প্রথম|এই লেখার|এই কলামের|এই নিবন্ধ|এখানে |এই প্রবন্ধ)/.test(question.trim())){void ask(question,current);return;}
   if(path?.startsWith('/articles/')&&/^(এই লেখায়|এই লেখাতে|এই কলামে)/.test(question.trim())){void ask(question,path.split('/')[2]);return;}
   const dated=question.trim().match(/^([১২12][০-৯0-9]{3}) (?:সালে|সালের লেখা|সালে কী লিখেছেন)[?।]?$/);
   if(last?.follow&&dated)void ask(last.follow+' '+dated[1]+' সালের লেখা খুঁজুন');
   else if(last?.follow&&/^(compare (those|them)|over time|আগে কী বলেছিলেন|তখন কী বলেছিলেন|সময়ের সঙ্গে তুলনা)/i.test(question.trim()))void ask(last.follow+' নিয়ে সাল অনুযায়ী লেখাগুলো দেখান');
   else if(last&&/^(এই লেখা|এটি|এই কলাম|এটা|ওই লেখা)/.test(question.trim()))void ask(question,last.slug);
   else if(last?.follow&&/^(এ বিষয়ে|এই বিষয়ে|এ নিয়ে).*(আর|অন্য)/.test(question.trim()))void ask(last.follow+' নিয়ে কোন পাঁচটি লেখা পড়ব?');
   else if(last?.follow&&/^(এ বিষয়ে|এই বিষয়ে|আরও|আরো|অন্য বছর|আগের বছর)/.test(question.trim()))void ask(last.follow+' নিয়ে সাল অনুযায়ী লেখাগুলো দেখান');
   else void ask(question);
  }
  const [muted,mute]=useState(false);
  useEffect(()=>{
   function restore(){try{mute(sessionStorage.getItem('zea-hide-helper')==='1');}catch{}}
   function reopen(){try{sessionStorage.removeItem('zea-hide-helper');}catch{}mute(false);setOpen(true);}
   const timer=setTimeout(restore,0);
   let last=window.scrollY;
   function scroll(){
    if(Math.abs(window.scrollY-last)<15&&window.scrollY>40)return;
    launcher.current?.classList.toggle('compact14',window.scrollY>100&&window.scrollY>last);
    last=window.scrollY;
   }
   window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('zea-open-helper',reopen);
   return()=>{clearTimeout(timer);window.removeEventListener('scroll',scroll);window.removeEventListener('zea-open-helper',reopen);};
  },[]);
  if(hidden)return null;
  const topic=path?.startsWith('/articles/')?subjects[path.split('/')[2]]?.keywords[0]:null;
  return <>
    <button ref={launcher} type="button" className="assistant-launcher" hidden={muted} disabled={!ready} aria-busy={!ready} aria-haspopup="dialog" aria-expanded={open} aria-controls={open?'archive-assistant':undefined} onClick={()=>setOpen(true)}>
      <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M20 11a8 8 0 0 1-8 8H5l-3 3V11a9 9 0 0 1 18 0Z"/><path d="M7 9h8M7 13h5"/></svg><span>লেখা সহায়ক</span>
    </button>
    {open&&<dialog ref={dialog} id="archive-assistant" className="assistant-dialog" aria-labelledby="assistant-title" aria-describedby="assistant-description" onCancel={e=>{e.preventDefault();setOpen(false);}}>
      <div className="assistant-panel">
        <header className="assistant-header"><div><h2 id="assistant-title">লেখা সহায়ক</h2><p>প্রশ্ন থেকে প্রকাশিত লেখায়</p></div><button type="button" className="assistant-close" aria-label="সহায়ক বন্ধ করুন" onClick={()=>setOpen(false)}>×</button></header>
        <div ref={conversation} className="assistant-conversation" tabIndex={0} aria-label="কথোপকথন">
          <button type="button" className="hide14" onClick={()=>{
           try{sessionStorage.setItem('zea-hide-helper','1');}catch{}
           mute(true);setOpen(false);
           requestAnimationFrame(()=>Array.from(document.querySelectorAll<HTMLElement>('.site-menu summary')).find(s=>s.offsetWidth)?.focus({preventScroll:true}));
          }}>এই ট্যাবে লুকান · ‘আরও’ থেকে খুলুন</button>
          <p id="assistant-description" className="assistant-intro">আমি প্রকাশিত লেখা খুঁজতে সাহায্য করি। AI মূল লেখা থেকে প্রাসঙ্গিক উদ্ধৃতি বেছে দেয়—লিংক থেকে পুরো প্রসঙ্গ মিলিয়ে নিন। এটি লেখকের হয়ে কথা বলে না।</p>
          {!turns.length&&<div className="assistant-welcome"><a href="/explore#terms">শব্দের অর্থ দেখুন</a><h3>লেখা সম্পর্কে কী জানতে চান?</h3><p>বিষয়টি লিখুন, অথবা একটি প্রশ্ন বেছে নিন।{topic&&' এই কলাম নিয়ে জানতে “এই লেখায়” দিয়ে শুরু করুন।'}</p><div className="assistant-suggestions">{path?.startsWith('/articles/')&&<button type="button" disabled={busy} onClick={()=>void ask('এই লেখার মূল বক্তব্য',path.split('/')[2])}>এই লেখার মূল বক্তব্য</button>}
          {topic&&path&&<details><summary>এই লেখা নিয়ে আরও প্রশ্ন</summary><small>যেমন লিখুন — অনুচ্ছেদ ২ সহজ করে বলুন</small>{['এই লেখাটি সহজ করে বুঝিয়ে বলুন','এই বিষয়ে লেখক আগে কী লিখেছেন?','এই বিষয়ে লেখকের প্রথম লেখাটি কোনটি?','এই লেখার গুরুত্বপূর্ণ উদ্ধৃতি দেখান'].map(prompt=><button type="button" key={prompt} disabled={busy} onClick={()=>void ask(prompt,path.split('/')[2])}>{prompt}</button>)}</details>}
          <button type="button" disabled={busy} onClick={()=>void ask('২০১৯ থেকে ২০২৬ মূল্যস্ফীতি তুলনা করুন')}>বিভিন্ন বছরে মূল্যস্ফীতি</button>{topic&&<button disabled={busy} onClick={()=>void ask(topic+' নিয়ে সাল অনুযায়ী লেখাগুলো দেখান')}>{topic} নিয়ে বিভিন্ন বছরের লেখা</button>}<ReadingList/>{!topic&&<button type="button" disabled={busy} onClick={()=>void ask(assistantSuggestions[0])}>{assistantSuggestions[0]}</button>}<details className="more22"><summary>আরও প্রশ্ন দেখুন</summary>{assistantSuggestions.slice(topic?0:1).map(q=><button type="button" key={q} disabled={busy} onClick={()=>void ask(q)}>{q}</button>)}</details></div></div>}
          {turns.map((turn,index)=><section ref={index===turns.length-1?result:undefined} className="assistant-turn" key={index} aria-label={`প্রশ্ন ${index+1}`}>
            <p className="assistant-question">{turn.question}</p>
            <div className="assistant-answer"><p className="assistant-mode">{turn.reply.reason==='glossary'?'আর্কাইভের টীকা':turn.reply.mode==='ai'?'AI নির্বাচিত উদ্ধৃতি':'আর্কাইভ অনুসন্ধান'}</p><p>{turn.reply.answer}</p>{turn.reply.reason==='glossary'&&<a href="/explore#terms">বিষয় ও পরিভাষা →</a>}{!!turn.reply.sources.length&&<><small>উদ্ধৃতি সরাসরি কলাম থেকে নেওয়া। লেখকের মতামত, অন্যের বক্তব্য ও ঘটনার বিবরণ আলাদা করে বুঝতে পুরো অনুচ্ছেদ পড়ুন।</small><CopyAnswer reply={turn.reply}/>{new Set(turn.reply.sources.map(s=>s.slug)).size>1&&<a href={"/explore?"+new URLSearchParams([...[...new Set(turn.reply.sources.map(s=>s.slug))].slice(0,3).map(slug=>["compare",slug]),["focus",turn.reply.sources[0].follow||""]])+"#compare"}>সূত্রগুলো পাশাপাশি পড়ুন</a>}</>}
              {!!turn.reply.sources.length&&<ol className="assistant-sources" aria-label="উত্তরের সূত্র">{turn.reply.sources.map(s=><SourceCard key={s.id} reply={turn.reply} source={s}/>)}</ol>}
              <div className="assistant-suggestions">
              {turn.reply.sources[0]&&<button disabled={busy} onClick={()=>void ask('এই লেখার মূল বক্তব্য',turn.reply.sources[0].slug)}>প্রথম লেখার মূল বক্তব্য</button>}
              {turn.reply.sources[0]?.follow&&<button disabled={busy} onClick={()=>void ask(turn.reply.sources[0].follow+' বিভিন্ন সময়ে তুলনা করুন')}>সময়ের সঙ্গে তুলনা</button>}
              {turn.reply.sources[0]?.follow&&<button disabled={busy} onClick={()=>void ask(turn.reply.sources[0].follow!+' নিয়ে লেখা খুঁজুন')}>{turn.reply.sources[0].follow} নিয়ে আরও পড়ুন</button>}
              <button onClick={e=>{engage('useful');e.currentTarget.disabled=true;}}>সহায়ক হয়েছে</button><button onClick={e=>{engage('miss');e.currentTarget.disabled=true;}}>সহায়ক হয়নি</button></div>
              <a className="assistant-search-link" href={turn.reply.searchUrl}>আর্কাইভে আরও খুঁজুন</a>
            </div>
          </section>)}
        </div>
        <div className="assistant-status" role="status" aria-live="polite">{busy?'প্রকাশিত লেখায় খুঁজছি…':turns.length?'উত্তর প্রস্তুত। সূত্রের লিংক থেকে পুরো লেখা পড়তে পারেন।':''}</div>
        <form onSubmit={submit} className="assistant-form" aria-busy={busy}>
          <label htmlFor="assistant-question">আপনার প্রশ্ন</label>
          <textarea ref={input} id="assistant-question" rows={2} maxLength={240} value={question} disabled={busy} onChange={e=>setQuestion(e.target.value)} placeholder="যেমন: ব্যাংকিং নিয়ে কী লিখেছেন?" aria-describedby={'assistant-privacy'+(error?' assistant-error':'')} aria-invalid={!!error} />
          {error&&<div id="assistant-error" className="assistant-error" role="alert"><p>{error}</p><a href={'/archive?q='+encodeURIComponent(question.trim())}>সরাসরি আর্কাইভে খুঁজুন</a></div>}
          <div className="assistant-actions"><button type="submit" disabled={busy}>প্রশ্ন পাঠান</button>{!!turns.length&&<button type="button" disabled={busy} onClick={()=>{setTurns([]);setQuestion('');setError('');input.current?.focus();}}>আলাপ মুছুন</button>}</div>
          <p id="assistant-privacy">ব্যক্তিগত তথ্য দেবেন না। AI চালু থাকলে প্রশ্ন ও নির্বাচিত প্রকাশিত অংশ Cloudflare-এ যায়। সাইট আলাপ সংরক্ষণ করে না। <a href="/policies#archive-assistant-privacy">ব্যবহার ও গোপনীয়তা</a></p>
        </form>
      </div>
    </dialog>}
  </>;
}
