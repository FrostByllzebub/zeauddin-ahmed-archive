import {consolidatedArticles} from './consolidated-articles';
export const READER_KEY = 'zea-reader-v1';
export type ReaderState = { saved: string[]; size: 18 | 20 | 22; theme: 'paper' | 'night' | 'sepia'; spacing?:number; width?:number; last?: { slug: string; title: string; progress: number } };
export function parseReaderState(value: string | null): ReaderState {
  const fallback: ReaderState = { saved: [], size: 20, theme: 'paper' };
  try {
    const data = JSON.parse(value ?? 'null');
    if (!data || typeof data !== 'object') return fallback;
    const slug = (s: unknown): s is string => typeof s === 'string' && /^[a-z0-9-]{1,180}$/.test(s);
    const canonical=(value:string)=>consolidatedArticles[value]??value;
    return { saved: Array.isArray(data.saved) ? [...new Set<string>(data.saved.filter(slug).map(canonical))].slice(0, 100) : [],
      size: [18,20,22].includes(data.size) ? data.size : 20, theme: data.theme === 'night' ? 'night' : data.theme==='sepia'?'sepia':'paper',
      ...([1.6,1.85,2.1].includes(data.spacing)?{spacing:data.spacing}:{}),
      ...([540,650,760].includes(data.width)?{width:data.width}:{}),
      ...(data.last && slug(data.last.slug) && typeof data.last.title === 'string' && Number.isFinite(data.last.progress)
        ? { last: { slug: canonical(data.last.slug), title: data.last.title.slice(0,300), progress: Math.max(0,Math.min(1,data.last.progress)) } } : {}) };
  } catch { return fallback; }
}
export function readReaderState() { try { return parseReaderState(localStorage.getItem(READER_KEY)); } catch { return parseReaderState(null); } }
export function writeReaderState(state: ReaderState) {
  try { localStorage.setItem(READER_KEY, JSON.stringify(state)); window.dispatchEvent(new Event('reader-change')); return true; } catch { return false; }
}
