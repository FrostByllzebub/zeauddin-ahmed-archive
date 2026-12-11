import { searchTokens } from './search-normalization';
export function matchingExcerpt(paragraphs:string[],query:string) {
 const tokens=searchTokens(query);if(!tokens.length)return '';
 let best={score:0,text:paragraphs[0]||'',index:0};
 for(const paragraph of paragraphs){const words=paragraph.split(/\s+/);const found=new Set<string>();let first=-1;
  words.forEach((word,i)=>{const normalized=searchTokens(word);for(const token of tokens)if(normalized.some(w=>w.startsWith(token))){found.add(token);if(first<0)first=i;}});
  if(found.size>best.score)best={score:found.size,text:paragraph,index:first};
 }
 const words=best.text.split(/\s+/);const start=Math.max(0,best.index-12);const end=Math.min(words.length,start+45);
 return (start?'…':'')+words.slice(start,end).join(' ')+(end<words.length?'…':'');
}
