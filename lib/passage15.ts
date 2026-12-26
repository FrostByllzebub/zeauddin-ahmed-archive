import {normalizeSearchText,searchTokens} from './search-normalization';
import {paragraphId} from './paragraph-links';
import {matchingExcerpt} from './search-excerpt';
export type Evidence={excerpt:string;ids:string[];title:boolean};
export function passageEvidence(slug:string,title:string,body:{paragraphs:string[]}[],query:string):Evidence{
 const q=query.replace(/(?:^|\s)-\S+/g,' ').trim();
 const phrases=Array.from(q.matchAll(/["“]([^"”]+)["”]/g),m=>normalizeSearchText(m[1]));
 const terms=[...new Set(searchTokens(q))];
 function score(text:string){
  const words=searchTokens(text);
  if(phrases.some(p=>!normalizeSearchText(text).includes(p)))return 0;
  return terms.filter(t=>words.some(w=>w.startsWith(t))).length;
 }
 const rows=body.flatMap((s,i)=>s.paragraphs.map((text,j)=>({text,id:paragraphId(slug,i,j),score:score(text)})));
 const best=Math.max(0,...rows.map(r=>r.score));
 const hits=rows.filter(r=>best>0&&r.score===best);
 return {title:score(title)>0,ids:hits.map(r=>r.id),excerpt:hits.length?matchingExcerpt([hits[0].text],q):''};
}
export function nearWord(a:string,b:string){
 if(a.length<4||Math.abs(a.length-b.length)>1)return false;
 let i=0,j=0,d=0;
 while(i<a.length&&j<b.length){
  if(a[i]===b[j]){i++;j++;continue;}
  if(++d>1)return false;
  if(a.length>=b.length)i++;
  if(b.length>=a.length)j++;
 }
 return d+a.length-i+b.length-j===1;
}
