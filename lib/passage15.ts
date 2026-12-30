import {normalizeSearchText,searchTokens} from './search-normalization';
import {paragraphId} from './paragraph-links';
import {matchingExcerpt} from './search-excerpt';
import {parseLookup} from './discovery';
import {hasQuotedTerms,quotedGroups,quotedMatches,previewMatch} from './passage-matches';
export type Evidence={excerpt:string;ids:string[];title:boolean};
export function passageEvidence(slug:string,title:string,body:{paragraphs:string[]}[],query:string):Evidence{
 const quoted=hasQuotedTerms(query);
 const q=!quoted&&/["“]/.test(query)?parseLookup(query).text:query.replace(/(?:^|\s)-\S+/g,' ').trim();
 const groups=quoted?quotedGroups(query):[];
 const terms=[...new Set(searchTokens(q))];
 function score(text:string){
  const words=searchTokens(text);
  if(quoted){
   const line=' '+normalizeSearchText(text)+' ';
   const phrases=groups.filter(g=>g.whole&&line.includes(' '+g.term+' ')).length;
   if(!phrases)return 0;
   return phrases*(groups.length+1)+groups.filter(g=>!g.whole&&words.some(w=>w.startsWith(g.term))).length;
  }
  return terms.filter(t=>words.some(w=>w.startsWith(t))).length;
 }
 const rows=body.flatMap((s,i)=>s.paragraphs.map((text,j)=>({text,id:paragraphId(slug,i,j),score:score(text)})));
 const best=Math.max(0,...rows.map(r=>r.score));
 const hits=rows.filter(r=>best>0&&r.score===best);
 const first=hits[0];
 let excerpt='';
 if(first&&quoted){
  const span=quotedMatches(first.text,query)[0];
  if(span){
   const preview=previewMatch({...first,...span});
   excerpt=preview.before+preview.match+preview.after;
  }
 }else if(first)excerpt=matchingExcerpt([first.text],q);
 return {title:score(title)>0,ids:hits.map(r=>r.id),excerpt};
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
