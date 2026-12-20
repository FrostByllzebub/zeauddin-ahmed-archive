export const assistantLimits = Object.freeze({question:240,bodyBytes:1536,inputBytes:12000,outputTokens:384,dailyAI:50,hourlyClient:5,dailyClient:20,timeoutMs:20000});
export const assistantModel='@cf/google/gemma-4-26b-a4b-it';
export type AssistantSource={id:number;slug:string;title:string;publication:string;date:string;excerpt:string};
export type AssistantReply={mode:'ai'|'search';answer:string;sources:AssistantSource[];searchUrl:string;reason?:string};
export const assistantSuggestions=['ব্যাংকিং নিয়ে লেখা খুঁজুন','মূল্যস্ফীতি নিয়ে কী লিখেছেন?','মুক্তিযুদ্ধ নিয়ে লেখা খুঁজুন'];
export function isAssistantReply(value:unknown):value is AssistantReply{
  if(!value||typeof value!=='object')return false;const r=value as AssistantReply;
  return ['ai','search'].includes(r.mode)&&typeof r.answer==='string'&&r.answer.length<=1600&&typeof r.searchUrl==='string'&&r.searchUrl.startsWith('/archive?')&&Array.isArray(r.sources)&&r.sources.length<=3&&r.sources.every(s=>s&&typeof s==='object'&&Number.isInteger(s.id)&&s.id>=1&&s.id<=3&&/^[a-z0-9-]{1,180}$/.test(s.slug)&&['title','publication','date','excerpt'].every(k=>typeof s[k as keyof AssistantSource]==='string'));
}
export function containsContact(value:string){return /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(value)||/[+০-৯\d][০-৯\d\s()-]{7,}[০-৯\d]/.test(value);}
export function validatedAnswer(value:unknown,sources:AssistantSource[]):string|null{
  if(!value||typeof value!=='object')return null;
  const answer=(value as {answer?:unknown}).answer;
  if(typeof answer!=='string'||answer.length<15||answer.length>1600||!/[\u0980-\u09ff]/.test(answer)||/[<>]|https?:|www\.|\]\(/i.test(answer)||containsContact(answer))return null;
  const refs=[...answer.matchAll(/\[(\d+)\]/g)].map(m=>Number(m[1]));
  if(!refs.length||refs.some(id=>!sources.some(s=>s.id===id)))return null;
  // Only catalog-generated links are ever rendered; model text remains plain text.
  return answer.trim();
}
