"use client";

import { readReaderState, writeReaderState } from "../lib/reader-state";
import {useHydrated} from '../hooks/use-hydrated';
import { useSavedArticle } from "../hooks/use-saved-article";
import {remember,shelf} from '../lib/shelf';
import {engage} from '../lib/engage';
import {visibleCharacter,followReadingPosition} from './reading-position';
import {archiveReturn} from './archive-view';
import ReaderPreferences from "./reader-preferences";
import { useEffect, useState } from "react";

type ArticleReadingToolsProps = { title: string; modes:React.ReactNode; sharing:React.ReactNode; more:React.ReactNode };

export default function ArticleReadingTools({ title,modes,sharing,more }: ArticleReadingToolsProps) {
  const ready=useHydrated();
  useEffect(()=>{
   archiveReturn();
   const share=document.querySelector<HTMLAnchorElement>('.end14 a[href="#share14"]');
   function reveal(){const d=document.querySelector<HTMLDetailsElement>('#share14');if(d){d.open=true;d.querySelector('summary')?.focus();}}
   share?.addEventListener('click',reveal);
   return()=>share?.removeEventListener('click',reveal);
  },[]);
  const saved = useSavedArticle();
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const slug=window.location.pathname.split("/").pop()!;
    const initial=readReaderState();
    const body=document.querySelector<HTMLElement>(".article-body");
    const prior=shelf().history.find(x=>x.slug===slug);
    let auto=false;
    try{auto=!location.hash&&localStorage.getItem('zea-auto')==='on'&&!!prior&&prior.progress>.04&&prior.progress<.96;}catch{}
    const resume=prior?.progress??(initial.last?.slug===slug?initial.last.progress:0);
    const restoring=body&&(auto||location.hash==='#continue-reading')
      ?followReadingPosition(body,prior,resume):null;
    // A library import or erasure in another tab supersedes this view. Also
    // compare immediately before flushing, in case 'storage' is still queued.
    const position=()=>{
      const entry=shelf().history.find(x=>x.slug===slug);
      if(entry)return JSON.stringify(entry);
      const last=readReaderState().last;
      return last?.slug===slug?String(last.progress):undefined;
    };
    let expected=position(),stale=false;
    let pendingScroll:number|undefined;
    const intent=['wheel','touchmove','keydown','pointerdown'];
    function detach(){for(const name of intent)window.removeEventListener(name,readingIntent,true);}
    function readingIntent(event:Event){
      if(!event.isTrusted)return;
      if(event instanceof KeyboardEvent&&!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))return;
      if(event instanceof PointerEvent&&event.clientX<document.documentElement.clientWidth)return;
      pendingScroll??=window.scrollY;
    }
    function checkPosition(event?:StorageEvent){
      if(event?.key&&event.key!=='zea-shelf-v2'&&event.key!=='zea-reader-v1')return;
      const current=position();
      if(current===expected)return;
      expected=current;
      pendingScroll=undefined;
      stale=true;
      restoring?.stop();
      for(const name of intent)window.addEventListener(name,readingIntent,{capture:true,passive:true});
    }
    window.addEventListener('storage',checkPosition);
    const toolbar=document.querySelector<HTMLElement>('.toolbar14');
    const minimize=()=>{
      if(!toolbar||toolbar.matches(':focus-within')||toolbar.getBoundingClientRect().bottom>=0)return;
      toolbar.querySelectorAll<HTMLDetailsElement>(':scope > details[open]').forEach(panel=>{panel.open=false;});
    };
    let completed=false;
    engage('open',slug);
    let previous=0;
    const update = (flush=false) => {
      const rect=body?.getBoundingClientRect();
      if(!rect||!body||!rect.height)return;
      const fraction=rect.bottom<=window.innerHeight?1:Math.max(0,Math.min(1,-rect.top/Math.max(1,rect.height-window.innerHeight)));
      setProgress(Math.round(fraction*100));
      setShowTop(window.scrollY > 520);
      if(rect.top<0)minimize();
      if (!restoring?.active && (rect.top<=0||fraction===1) && (flush||Date.now()-previous > 600||body.getBoundingClientRect().bottom<=window.innerHeight&&!completed)) {
        checkPosition();
        if(stale)return;
        previous=Date.now();
        const p=Array.from(body.querySelectorAll('p[id]')).find(x=>x.getBoundingClientRect().bottom>0);
        remember({slug,progress:fraction,paragraph:p?.id,character:p?visibleCharacter(p):undefined,offset:p?Math.max(0,-p.getBoundingClientRect().top/Math.max(1,p.getBoundingClientRect().height)):0});
        writeReaderState({...readReaderState(),last:{slug,title,progress:fraction}});
        expected=position();
        if(fraction>=.98&&!completed){completed=true;engage('finish',slug);}
      }
    };
    let frame=0;
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});};
    const onScroll=()=>{
      // Navigating away or focusing a link does not resume a superseded view.
      if(stale&&pendingScroll!==undefined&&pendingScroll!==window.scrollY){
        checkPosition();
        if(pendingScroll!==undefined){stale=false;previous=0;detach();}
      }
      schedule();
    };
    const flush=()=>update(true);
    window.addEventListener('pagehide',flush);
    schedule();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      restoring?.stop();
      detach();
      window.removeEventListener('storage',checkPosition);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", schedule);
      window.removeEventListener('pagehide',flush);
      cancelAnimationFrame(frame);
    };
  }, [title]);

  const announce = (text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2200);
  };

  const copyArticle = async () => {
    const article = document.querySelector(".article-body");
    if (!article) return;
    const text = `${title}\n\n${Array.from(article.querySelectorAll("h2,p")).map(p=>p.textContent?.trim()).join("\n\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      announce("লেখাটি কপি হয়েছে");
    } catch {
      announce("কপি করা সম্ভব হয়নি");
    }
  };

  const shareArticle = async () => {
    const shareData = { title, text: title, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(window.location.href);
        announce("লিংক কপি হয়েছে");
      }
    } catch {
      // Sharing dialogs are commonly dismissed by the reader; no error is needed.
    }
  };

  return <>
    <div className="reading-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>

    <div className="article-tools">
      <button type="button" disabled={!ready} aria-pressed={saved} onClick={() => { const state=readReaderState();const slug=window.location.pathname.split("/").pop()!; const next=!state.saved.includes(slug); if (next && state.saved.length>=100) { announce("সর্বোচ্চ ১০০টি লেখা সংরক্ষণ করা যায়");return; } if(writeReaderState({...state,saved:next?[slug,...state.saved]:state.saved.filter(s=>s!==slug)})) { if(next)engage('save',slug);announce(next?"লেখাটি সংরক্ষিত হয়েছে":"সংরক্ষণ সরানো হয়েছে"); } else announce("এই ব্রাউজারে সংরক্ষণ করা যাচ্ছে না"); }}>{saved?"সংরক্ষিত":"সংরক্ষণ করুন"}</button>
    </div>
    <ReaderPreferences>{modes}</ReaderPreferences>
    <details id="share14" name="tools14"><summary>শেয়ার</summary><div className="room-controls">
      <button type="button" onClick={()=>void shareArticle()}>শেয়ার করুন</button>
      {sharing}</div></details>
    <details className="more14" name="tools14"><summary>আরও</summary><div className="room-controls">
      <div className="actions21"><button type="button" onClick={() => window.print()}>প্রিন্ট করুন</button>
      <button type="button" onClick={() => void copyArticle()}>লেখা কপি করুন</button></div>
      {more}</div></details>
    <p hidden tabIndex={-1} id="reading-position-warning">আগের অনুচ্ছেদটি পাওয়া যায়নি। <a href="#story-start">শুরু থেকে পড়ুন</a></p>
    <p className="notice14" role="status" aria-live="polite">{message}</p>
    {showTop && <button className="back-to-top" type="button" onClick={() => { document.getElementById('main-content')?.focus({preventScroll:true}); window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth' }); }} aria-label="পাতার ওপরে ফিরে যান">ওপরে ↑</button>}
  </>;
}
