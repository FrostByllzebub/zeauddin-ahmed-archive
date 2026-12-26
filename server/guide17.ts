import {getArticle,articles} from '../lib/articles';
import {subjects} from '../lib/topics';
import {exactPublicationDate} from '../lib/publication-dates';
import {definitions} from '../lib/terms15';
import {normalizeSearchText,searchTokens} from '../lib/search-normalization';
import {containsContact,evidenceOptions,type AssistantReply} from '../lib/assistant-policy';
import {cited,scopedEvidence} from './reading-evidence';

const allowed=(a:typeof articles[number])=>a.publicationStatus!=='unpublished'&&a.rightsStatus==='full_text_permitted';
export function readingGuide(slug:string,question:string):AssistantReply|undefined{
 const simple=/^এই (?:লেখা|কলাম)(?:টি|টা)? সহজ করে (?:বুঝিয়ে|বুঝিয়ে) বলুন[।?]?$/.test(question);
 const earlier=/^এই বিষয়ে (?:লেখক )?আগে কী লিখেছেন[।?]?$/.test(question);
 const quotes=/^এই লেখার গুরুত্বপূর্ণ উদ্ধৃতি (?:দিন|দেখান)[।?]?$/.test(question);
 if(!simple&&!earlier&&!quotes)return;
 const article=getArticle(slug);
 if(!article||!allowed(article))return;
 const topic=subjects[slug]?.keywords[0]||'';
 const searchUrl='/archive?q='+encodeURIComponent(topic||article.title);
 if(earlier){
  const date=exactPublicationDate(article);
  const sources=[];
  let focus=topic;
  for(const keyword of (subjects[slug]?.keywords||[]).slice(0,3)){
   if(!date)break;
   const older=articles.filter(a=>allowed(a)&&exactPublicationDate(a)&&a.publishedAt<date&&subjects[a.slug]?.keywords.includes(keyword)).sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt));
   for(const a of older.slice(0,12)){
    const hit=scopedEvidence(a.slug,keyword).find(s=>s.anchor);
    if(hit)sources.push({...hit,id:sources.length+1});
    if(sources.length===3)break;
   }
   if(sources.length){focus=keyword;break;}
  }
  return {mode:'search',sources,searchUrl:focus?'/archive?q='+encodeURIComponent(focus):searchUrl,answer:sources.length?focus+' প্রসঙ্গে আগের লেখা থেকে উদ্ধৃতি, নতুন থেকে পুরোনো ক্রমে।':'নির্দিষ্ট তারিখসহ আগের লেখায় এই প্রসঙ্গের উদ্ধৃতি পাওয়া যায়নি।'};
 }
 const keywords=new Set((subjects[slug]?.keywords||[]).flatMap(searchTokens));
 const options=article.body.flatMap(section=>section.paragraphs).flatMap(excerpt=>evidenceOptions({excerpt}))
  .filter(t=>!containsContact(t)&&!/[<>]|https?:|www\./i.test(t)&&t.length>=35&&t.length<=310)
  .map(text=>({text,score:searchTokens(text).filter(t=>keywords.has(t)).length*2+(simple?1-text.length/310:0)}))
  .sort((a,b)=>b.score-a.score);
 const sources=[...new Set(options.map(o=>o.text))].slice(0,3).map((s,i)=>cited(article,s,i+1)).filter(s=>s.anchor).map((s,i)=>({...s,id:i+1}));
 if(!sources.length)return {mode:'search',sources,searchUrl,answer:'নির্ভরযোগ্য অনুচ্ছেদসহ উদ্ধৃতি পাওয়া যায়নি।'};
 const note=definitions.find(([word])=>sources.some(s=>normalizeSearchText(s.excerpt).includes(normalizeSearchText(word))));
 const answer=simple?(note?'আর্কাইভের টীকা · '+note[0]+' — '+note[1]:'সহজে পড়ার জন্য লেখাটি থেকে ছোট বাক্য বেছে দেওয়া হলো।'):'মূল লেখা থেকে নির্বাচিত উদ্ধৃতি। পুরো প্রসঙ্গ জানতে অনুচ্ছেদ খুলুন।';
 return {mode:'search',answer,sources,searchUrl};
}
