import {paragraphId} from '../lib/paragraph-links';
import {getRepublications} from '../lib/publication-history';
import type {articles} from '../lib/articles';
export function intakeFlags(records:typeof articles){
 const issues:{slug:string;reason:string;other?:string}[]=[];
 const postings=new Map<string,number[]>(),sizes:number[]=[];
 records.forEach((a,i)=>{
  const flag=(reason:string,other?:string)=>issues.push({slug:a.slug,reason,other});
  const paragraphs=a.body.flatMap(s=>s.paragraphs);
  if(!a.title||!a.author||!a.publication||!a.publishedDateLabel||!a.heroImage||!paragraphs.length)flag('metadata');
  if(/(?:\([0-9]+\)|[০-৯]+|(?:প্রথম|দ্বিতীয়|শেষ) পর্ব)$/.test(a.title)&&!/[০-৯]{4}$/.test(a.title))flag('part-format');
  if(paragraphs.some(p=>p.trim()===a.title||p.trim()===a.author||/@[\w.-]+\.[a-z]{2,}|^লেখক\s*[:ঃ]|^সাবেক নির্বাহী পরিচালক/i.test(p)))flag('byline-or-contact');
  if(paragraphs.some(p=>/[।,]{2}|\s[।,]|।[অ-হ]/.test(p)))flag('punctuation');
  const ids=a.body.flatMap((s,j)=>s.paragraphs.map((_,k)=>paragraphId(a.slug,j,k)));
  if(new Set(ids).size!==ids.length||ids.some(id=>!/^p-\d+-\d+$/.test(id)))flag('paragraph-anchor');
  for(const e of getRepublications(a.slug))if(!e.publication||!e.publishedAt||!e.publishedDateLabel)flag('edition-notice');
  const words=paragraphs.join(' ').normalize().split(/\s+/);
  const grams=new Set<string>();
  for(let w=0;w+6<=words.length;w++)grams.add(words.slice(w,w+6).join(' '));
  const matches=new Map<number,number>();
  for(const gram of grams){
   const list=postings.get(gram)||[];
   for(const j of list)matches.set(j,(matches.get(j)||0)+1);
   list.push(i);postings.set(gram,list);
  }
  sizes.push(grams.size);
  for(const [j,n] of matches)if(n>=20&&n>=.55*Math.min(sizes[j],grams.size))flag('overlap',records[j].slug);
 });
 return issues;
}
