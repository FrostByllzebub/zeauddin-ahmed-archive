import {headlineSignal,reason19,type Candidate19} from './match19';
import {normalizeSearchText} from './search-normalization';
export function isByline(s:string){
 return /(?:^|\s)(?:জিয়াউদ্দ[ীি]ন আহমেদ|zeauddin ahmed)(?:\s|$)/.test(normalizeSearchText(s));
}
export function cleanURL(raw:string){
 try{
  const url=new URL(raw);
  if(url.protocol!=='https:'||url.username||url.password||url.port)return '';
  url.hash='';
  for(const key of [...url.searchParams.keys()])if(/^(?:fbclid|utm_|__|comment_id|ref$)/.test(key))url.searchParams.delete(key);
  return url.href;
 }catch{return '';}
}
export function key(url:string){
 const s=cleanURL(url);if(!s)return '';
 const u=new URL(s);try{decodeURI(u.pathname);}catch{return '';}
 const host=u.hostname.replace(/^www\./,'');
 const id=host==='shampratikdeshkal.com'?u.pathname.match(/\/news\/(\d+)/)?.[1]:undefined;
 return host+(id?'/news/'+id:decodeURI(u.pathname).normalize('NFC').replace(/\/$/,''))+u.search;
}
export function label(title:string,body:string,rows:Candidate19[]){
 const grams=(t:string)=>{const w=normalizeSearchText(t).split(' ');return new Set(w.slice(5).map((_,i)=>w.slice(i,i+6).join(' ')));};
 const a=grams(body);
 const matches=rows.flatMap(r=>{
  const signal=headlineSignal(title,r);
  const same=signal==='exact-title';
  const b=grams(r.body);let n=0;for(const g of a)if(b.has(g))n++;
  const score=n/Math.max(1,Math.min(a.size,b.size));
  return signal||(n>=8&&score>=0.3)?[{slug:r.slug,score,same,reasons:reason19(signal,n,score)}]:[];
 }).sort((a,b)=>b.score-a.score);
 return {kind:matches[0]?.score>=.85?'possible-republication':matches.length?'possible-variant':'candidate',matches:matches.slice(0,5)};
}
