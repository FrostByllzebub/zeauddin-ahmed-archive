"use client";
import { useEffect, useState } from 'react';
import { readReaderState, writeReaderState } from '../lib/reader-state';
export default function ReaderPreferences({ controls = true }: { controls?: boolean }) {
  const [state,setState] = useState<ReturnType<typeof readReaderState>>();
  useEffect(() => { const update = () => { const value=readReaderState(); setState(value); document.documentElement.dataset.readerTheme=value.theme; document.documentElement.style.setProperty('--reader-size',`${value.size}px`); }; update(); window.addEventListener('reader-change',update); window.addEventListener('storage',update); return () => { window.removeEventListener('reader-change',update); window.removeEventListener('storage',update); }; },[]);
  if (!state || !controls) return null;
  return <details className="reader-preferences"><summary>পড়ার সেটিংস</summary><div><label>অক্ষরের আকার <select value={state.size} onChange={e=>{ const value={...readReaderState(),size:Number(e.target.value) as 18|20|22}; writeReaderState(value); setState(value); document.documentElement.style.setProperty('--reader-size',`${value.size}px`); }}><option value="18">ছোট</option><option value="20">মাঝারি</option><option value="22">বড়</option></select></label><button type="button" aria-pressed={state.theme==='night'} onClick={()=>{ const value={...readReaderState(),theme:state.theme==='night'?'paper' as const:'night' as const}; writeReaderState(value); setState(value); document.documentElement.dataset.readerTheme=value.theme; }}>রাতের রং</button><p>এই ব্রাউজারেই আপনার পছন্দ ও সংরক্ষিত লেখার তালিকা থাকে।</p></div></details>;
}
