"use client";

import { readReaderState, writeReaderState } from "../lib/reader-state";
import ReaderPreferences from "./reader-preferences";
import { useEffect, useState } from "react";

type ArticleReadingToolsProps = { title: string };

export default function ArticleReadingTools({ title }: ArticleReadingToolsProps) {
  const [saved, setSaved] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const slug=window.location.pathname.split("/").pop()!;
    const initial=readReaderState(); setSaved(initial.saved.includes(slug));
    const body=document.querySelector<HTMLElement>(".article-body");
    if (window.location.hash === "#continue-reading" && initial.last?.slug === slug && body) {
      const resume=initial.last.progress;
      requestAnimationFrame(()=>window.scrollTo({top: body.offsetTop + resume * Math.max(0,body.offsetHeight-window.innerHeight)}));
    }
    let previous=0;
    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.round(Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100))) : 100);
      setShowTop(window.scrollY > 520);
      if (body && window.scrollY >= body.offsetTop && Date.now()-previous > 1200) {
        previous=Date.now(); const fraction=Math.max(0,Math.min(1,(window.scrollY-body.offsetTop)/Math.max(1,body.offsetHeight-window.innerHeight)));
        writeReaderState({...readReaderState(),last:{slug,title,progress:fraction}});
      }
    };
    let frame=0;
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});};
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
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
    <ReaderPreferences />
    <div className="article-tools" aria-label="লেখা ব্যবহারের সরঞ্জাম">
      <button type="button" aria-pressed={saved} onClick={() => { const state=readReaderState();const slug=window.location.pathname.split("/").pop()!; const next=!state.saved.includes(slug); if (next && state.saved.length>=100) { announce("সর্বোচ্চ ১০০টি লেখা সংরক্ষণ করা যায়");return; } if(writeReaderState({...state,saved:next?[slug,...state.saved]:state.saved.filter(s=>s!==slug)})) { setSaved(next); announce(next?"লেখাটি সংরক্ষিত হয়েছে":"সংরক্ষণ সরানো হয়েছে"); } else announce("এই ব্রাউজারে সংরক্ষণ করা যাচ্ছে না"); }}>{saved?"সংরক্ষিত":"সংরক্ষণ করুন"}</button>
      <button type="button" onClick={() => window.print()}>প্রিন্ট</button>
      <button type="button" onClick={() => void copyArticle()}>কপি</button>
      <button type="button" onClick={() => void shareArticle()}>শেয়ার</button>
    </div>
    <p className="sr-only" role="status" aria-live="polite">{message}</p>
    {showTop && <button className="back-to-top" type="button" onClick={() => { document.getElementById('main-content')?.focus({preventScroll:true}); window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth' }); }} aria-label="পাতার ওপরে ফিরে যান">ওপরে ↑</button>}
  </>;
}
