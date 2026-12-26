import {normalizeSearchText} from './search-normalization';

export type Candidate19={slug:string;title:string;body:string;alternates?:string[]};
function pairs(s:string){
 const chars=Array.from(normalizeSearchText(s).replace(/\s+/g,''));
 return new Set(chars.slice(1).map((c,i)=>chars[i]+c));
}
export function headlineSignal(title:string,row:Candidate19){
 const t=normalizeSearchText(title);
 if(!t)return '';
 const names=[row.title,...row.alternates||[]];
 for(const [i,name] of names.entries())if(t===normalizeSearchText(name))return i?'edition-title':'exact-title';
 if(t.length<14)return '';
 const a=pairs(t);
 for(const name of names){
  const b=pairs(name);
  const hits=[...a].filter(x=>b.has(x)).length;
  if(hits>=10&&2*hits/(a.size+b.size)>=.86)return 'similar-title';
 }
 return '';
}
export function reason19(signal:string,n:number,score:number){
 return [signal,n>=8&&score>=.85?'shared-text':n>=8&&score>=.3?'partial-text':''].filter(Boolean);
}
