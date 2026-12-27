import { searchTokens } from './search-normalization';
export function passageSentences(text:string){
 return (text.match(/[^।!?]+[।!?]+[”’"]?|[^।!?]+$/g)??[]).map(s=>s.trim()).filter(s=>s.length>=15&&s.length<=600);
}
// Pick a complete sentence or adjacent sentence pair. Never manufacture a
// sentence by joining unrelated fragments or dropping a negation mid-sentence.
export function relevantPassage(paragraphs:string[],query:string,accept:(text:string)=>boolean=()=>true){
 const terms=[...new Set(searchTokens(query))];let best={score:0,text:''};
 for(const paragraph of paragraphs){const sentences=passageSentences(paragraph);
  for(let i=0;i<sentences.length;i++)for(const size of [1,2]){
   const text=sentences.slice(i,i+size).join(' ');if(text.length>650||(size===2&&!paragraph.includes(text))||!accept(text))continue;
   const words=searchTokens(text),hits=terms.filter(q=>words.some(w=>w.startsWith(q)));
   const occurrences=terms.reduce((sum,q)=>sum+Math.min(3,words.filter(w=>w.startsWith(q)).length),0);
   const score=hits.length*100+occurrences*4+hits.length/Math.max(1,words.length);
   if(hits.length&&score>best.score)best={score,text};
  }
 }
 return best.text;
}
export function matchingExcerpt(paragraphs:string[],query:string) {
 const tokens=searchTokens(query);if(!tokens.length)return '';
 let best={score:0,text:paragraphs[0]||'',index:0};
 for(const paragraph of paragraphs){const words=paragraph.split(/\s+/);const found=new Set<string>();let first=-1;
  words.forEach((word,i)=>{const normalized=searchTokens(word);for(const token of tokens)if(normalized.some(w=>w.startsWith(token))){found.add(token);if(first<0)first=i;}});
  if(found.size>best.score)best={score:found.size,text:paragraph,index:first};
 }
 const passage=relevantPassage(paragraphs,query);if(passage)return passage;
 const words=best.text.split(/\s+/);const start=Math.max(0,best.index-12);const end=Math.min(words.length,start+45);
 return (start?'…':'')+words.slice(start,end).join(' ')+(end<words.length?'…':'');
}
