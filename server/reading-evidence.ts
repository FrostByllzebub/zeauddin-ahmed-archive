import {evidenceSpans} from './evidence-spans';
import {paragraphId} from '../lib/paragraph-links';
import {getArticle,type ArchiveArticle} from '../lib/articles';
import {subjects} from '../lib/topics';
import {containsContact,evidenceOptions,type AssistantSource} from '../lib/assistant-policy';
import {relevantPassage} from '../lib/search-excerpt';
import {exactPublicationDate} from '../lib/publication-dates';
import {assistantQuery} from '../lib/assistant-query';
import {normalizeSearchText} from '../lib/search-normalization';

export function cited(a:ArchiveArticle,excerpt:string,id:number):AssistantSource{
 const needle=excerpt.replace(/\s/g,'');
 let anchor:string|undefined;
 for(const [i,s] of a.body.entries()){
  const j=s.paragraphs.findIndex(p=>p.replace(/\s/g,'').includes(needle));
  if(j>=0){anchor=paragraphId(a.slug,i,j);break;}
 }
 return {id,slug:a.slug,title:a.title,publication:a.publication,date:a.publishedDateLabel,excerpt,anchor,follow:subjects[a.slug]?.keywords[0]};
}
export function scopedEvidence(slug:string,question=''){
 const a=getArticle(slug);
 if(!a||a.publicationStatus==='unpublished'||a.rightsStatus!=='full_text_permitted')return [];
 const paragraphs=a.body.flatMap(s=>s.paragraphs);
 if(question&&!/মূল বক্তব্য|সারসংক্ষেপ|সারাংশ/.test(question)){
  const request=assistantQuery(question.replace(/এই লেখায়|এই লেখাতে|এই কলামে|কী বলেছেন|কী বলা হয়েছে|কী আছে|বলেছেন|বলা হয়েছে|লেখকের|মতামত/g,' '));
  if(request.unsupported)return [];
  if(request.terms.length){
   const results:string[]=[];
   for(const paragraph of paragraphs){
    const excerpt=relevantPassage(evidenceSpans(paragraph),request.query,s=>!containsContact(s)&&request.terms.every(t=>normalizeSearchText(s).includes(t))&&evidenceOptions({excerpt:s}).length>0);
    if(excerpt&&!results.includes(excerpt))results.push(excerpt);
    if(results.length===3)break;
   }
   return results.map((p,i)=>cited(a,p,i+1));
  }
 }
 const focus=subjects[slug]?.keywords.join(' ')||a.title;
 const selected=[paragraphs.slice(0,1),paragraphs.slice(1,-1),paragraphs.slice(-1)].map(original=>{
  const group=original.flatMap(evidenceSpans);
  const usable=(s:string)=>!containsContact(s)&&evidenceOptions({excerpt:s}).length>0;
  return relevantPassage(group,focus,usable)||group.flatMap(p=>evidenceOptions({excerpt:p})).find(usable);
 });
 return [...new Set(selected)].filter((p):p is string=>!!p).map((p,i)=>cited(a,p,i+1));
}
export function comparison(question:string){
 const q=normalizeSearchText(question);
 if(!/\bcompare\b|\bover time\b|(?:19|20)\d{2} (?:থেকে|ও) (?:19|20)\d{2}|সময়ের সঙ্গে|সাল অনুযায়ী|প্রকাশের ক্রমে|পার্থক্য|তুলনা|বিভিন্ন সময়|পরিবর্তিত|পরিবর্তন হয়েছে/.test(q))return null;
 const years=(q.match(/\b(?:19|20)\d{2}\b/g)||[]).map(Number);
 const subject=q.replace(/\b(?:19|20)\d{2}\b/g,' ').replace(/\b(?:compare|over time|from|between|and|to|in|on|the|articles|columns|views|changed|how|has|his)\b/g," ").replace(/(?:সময়ের সঙ্গে|বদলেছে|কী লিখেছেন|কি লিখেছেন|সাল অনুযায়ী|প্রকাশের ক্রমে|পার্থক্য|সালে |মতামতের|বক্তব্যের|দেখান|থেকে|সালের|মধ্যে|বিভিন্ন সময়ে|লেখকের|বক্তব্য|কীভাবে|পরিবর্তিত|পরিবর্তন হয়েছে|হয়েছে|তুলনা|করুন|সময় ধরে|নিয়ে|লেখাগুলো|করুন)/g,' ').trim();
 return {subject,start:years.length?Math.min(...years):0,end:years.length?Math.max(...years):9999};
}
export function selectYears<T extends {id:number}>(ranked:T[],works:ArchiveArticle[],range:{start:number;end:number}){
 const perYear=new Map<number,T>();
 for(const item of ranked){
  const a=works[item.id],year=Number(a.publishedAt.slice(0,4));
  if(exactPublicationDate(a)&&year>=range.start&&year<=range.end&&!perYear.has(year))perYear.set(year,item);
 }
 const ordered=[...perYear.keys()].sort((a,b)=>a-b);
 if(ordered.length<2)return [];
 return [...new Set([ordered[0],ordered[Math.floor(ordered.length/2)],ordered[ordered.length-1]])].map(y=>perYear.get(y)!);
}
