"use client";
import { useEffect, useState } from 'react';
import {Returning} from './returning';
import { readReaderState } from '../lib/reader-state';
export default function ReaderShelf() {
  const [last, setLast] = useState<ReturnType<typeof readReaderState>['last']>();
  useEffect(() => { const update = () => setLast(readReaderState().last); update(); window.addEventListener('reader-change',update); window.addEventListener('storage',update); return () => { window.removeEventListener('reader-change',update); window.removeEventListener('storage',update); }; },[]);
  return <><div className="reader-shelf"><a href="/library">আমার পাঠাগার</a><a href="/explore">বিষয়ভিত্তিক সংকলন</a><a href="/archive?saved=1">সংরক্ষিত লেখা</a>{last && last.progress > .02 && last.progress < .98 && <a href={`/articles/${last.slug}#continue-reading`}>পড়া চালিয়ে যান: {last.title}</a>}<a href="/feed.xml">নতুন লেখা অনুসরণ করুন (RSS)</a></div><Returning/></>;
}
