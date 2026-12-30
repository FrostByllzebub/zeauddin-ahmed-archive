import {passageSentences} from './search-excerpt';
import {assistantQuery} from './assistant-query';
import {searchTokens} from './search-normalization';
export const assistantLimits = Object.freeze({question:240,bodyBytes:1536,inputBytes:12000,outputTokens:384,dailyAI:50,hourlyClient:5,dailyClient:20,timeoutMs:20000});
export const assistantModel='@cf/google/gemma-4-26b-a4b-it';
export type AssistantSource={anchor?:string;follow?:string;id:number;slug:string;title:string;publication:string;date:string;excerpt:string;quoteMode?:'together'|'link'};
export type AssistantReply={mode:'ai'|'search';answer:string;sources:AssistantSource[];searchUrl:string;reason?:string};
export const assistantSuggestions=['ব্যাংকিং নিয়ে লেখা খুঁজুন','মূল্যস্ফীতি নিয়ে কী লিখেছেন?','মুক্তিযুদ্ধ নিয়ে লেখা খুঁজুন'];
export function isAssistantReply(value:unknown):value is AssistantReply{
  if(!value||typeof value!=='object')return false;const r=value as AssistantReply;
  if(!Array.isArray(r.sources)||r.sources.some((s,i)=>!s||s.id!==i+1))return false;
  if(r.mode==='ai'&&typeof r.answer==='string'&&(!r.sources.length||[...r.answer.matchAll(/\[(\d+)\]/g)].some(m=>!r.sources[Number(m[1])-1])))return false;
  return ['ai','search'].includes(r.mode)&&typeof r.answer==='string'&&r.answer.length<=1600&&typeof r.searchUrl==='string'&&r.searchUrl.startsWith('/archive?')&&Array.isArray(r.sources)&&r.sources.length<=(r.mode==='search'?5:3)&&r.sources.every(s=>s&&typeof s==='object'&&(s.anchor===undefined||/^p-\d+-\d+$/.test(s.anchor))&&(s.follow===undefined||typeof s.follow==='string')&&Number.isInteger(s.id)&&s.id>=1&&s.id<=(r.mode==='search'?5:3)&&/^[a-z0-9-]{1,180}$/.test(s.slug)&&['title','publication','date','excerpt'].every(k=>typeof s[k as keyof AssistantSource]==='string'));
}
export function containsContact(value:string){return /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(value)||/[+০-৯\d][০-৯\d\s()-]{7,}[০-৯\d]/.test(value.replace(/(?:[১২][০-৯]{3}|[12]\d{3})\s*[-–]\s*(?:[১২][০-৯]{3}|[12]\d{3})/g,''));}
// Keep the subject, its label and a dependent explanation in one verbatim quote.
export function linkedExplanation(text:string,sentences=passageSentences(text)){
 if(text.length>600||sentences.length!==3||sentences.join(' ')!==text||/[?!]/.test(text))return false;
 const subject=sentences[1].match(/^এই (\S{3,})/u)?.[1]?.replace(/কে$/u,"");
 return !!subject&&sentences[0].includes(subject)
  &&['তার ','তাঁর '].some(prefix=>sentences[2].startsWith(prefix+subject+' অনুয'));
}
export function evidenceOptions(source:Pick<AssistantSource,'excerpt'|'quoteMode'>){
 if(source.quoteMode==='link')return [];
 if(source.quoteMode==='together'&&(source.excerpt.length>600||source.excerpt.length<15||/[<>]|https?:|www\.|\]\(|\n\n|[?!]/iu.test(source.excerpt)))return [];
 const sentences=passageSentences(source.excerpt);
 return (source.quoteMode==='together'||linkedExplanation(source.excerpt,sentences)?[source.excerpt]:sentences).filter(text=>!containsContact(text)
  && !/(?:এই|সেই|ওই) (?:মুক্তিযোদ্ধা|ব্যক্তি|নারী|পুরুষ|লেখক|নেতা)(?:[টিরকে]+)?(?:\s|[।,]|$)/u.test(text)
  && !/^(?:এ কারণে|সেই কারণে|তাই বলে|এতে করে|এমনটা|এ কথার|ওই ঘটনার|এঁরা|তাঁরাও)\s/u.test(text)
  && !/^(?:তিনি|তাঁরা|এছাড়া|এছাড়া)\s|অবস্থানও একই/u.test(text)
  && !/^(?:উল্লিখিত|উপরোক্ত|পূর্বোক্ত|এই দুটি|সেই দুটি|এ দুটির)/.test(text)
  && !/\?$|(?:কী|কেন|কেমন|কিভাবে|কীভাবে).*[!?]$/.test(text));}
export function validatedAnswer(value:unknown,sources:AssistantSource[],question=''):string|null{
  if(!value||typeof value!=='object')return null;
  const selections=(value as {selections?:unknown}).selections;
  if(Object.keys(value).some(k=>k!=='selections')||!Array.isArray(selections)||selections.length<1||selections.length>2)return null;
  const seen=new Set<string>(),parts:string[]=[],terms=assistantQuery(question).terms;
  for(const selected of selections){
    if(!selected||typeof selected!=='object'||Object.keys(selected).some(k=>!['source','passage'].includes(k))||!Number.isInteger(selected.source)||!Number.isInteger(selected.passage))return null;
    const source=sources.find(s=>s.id===selected.source);if(!source)return null;
    const quote=evidenceOptions(source)[selected.passage-1],key=selected.source+':'+selected.passage;
    if(!quote||seen.has(key)||seen.has(quote.normalize())||!/[\u0980-\u09ff]/.test(quote)||/[<>]|https?:|www\.|\]\(/i.test(quote))return null;
    if(terms.length&&!terms.some(q=>searchTokens(quote).some(w=>w.startsWith(q))))return null;
    seen.add(quote.normalize());seen.add(key);parts.push(`${source.title} (${source.date})-এ লেখা আছে: “${quote}” [${source.id}]`);
  }
  const answer=parts.join('\n\n');return answer.length<=1600?answer:null;
}
