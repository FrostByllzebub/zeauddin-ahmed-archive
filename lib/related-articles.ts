import exclusions from './exclusions18.json' with {type:'json'};
import series from './series.json' with {type:'json'};
import stats from './reading-stats.json' with {type:'json'};
import {exactPublicationDate} from './publication-dates';
import {readingPicks} from './reading-picks';
import { articles } from './articles';
import { searchTokens } from './search-normalization';
import { startingSlugs,subjects } from './topics';
const stop=new Set(searchTokens('বাংলাদেশ মানুষ তাদের তিনি তিনি তার তারা এবং কিন্তু অথবা থেকে জন্য সঙ্গে একটি অনেক কোনো যেমন তেমন হচ্ছে হয়েছে ছিলেন আমাদের আমার আপনার আমরা তাহলে কারণ যখন তখন এখন এমন যারা শুধু পর্যন্ত নিয়ে করতে করেন করা করে নয় আছে হবে'));
let vectors:Map<string,Map<string,number>>|undefined;
const pools=new Map<string,typeof articles>();
export function relatedPool(slug:string){const defaults=relatedArticles(slug);return pools.get(slug)??defaults;}
// Normalize selected inflections only for matching. Never change the printed prose.
const roots=searchTokens('নির্বাচন দুর্নীতি ব্যাংক ভাস্কর্য ধর্ষণ রোহিঙ্গা ফিলিস্তিন ইসরায়েল করোনা মুদ্রা ঋণ সংবিধান মূল্যস্ফীতি মুক্তিযুদ্ধ সরকার তালেবান কৃষক জঙ্গি হিজাব নারী রাশিয়া যুক্তরাষ্ট্র শ্রমিক ভারত শিক্ষা ভোট আদালত বন্যা চিকিৎসা');
const generic=new Set(searchTokens('কেন কীভাবে বাংলাদেশ বাংলাদেশের দেশের দেশে কত কী কোন কথা কিছু জন্য নিয়ে আছে এখন নতুন প্রয়োজন এবং ওপর হবে আর নয় করতে করা থেকে কাছে আমরা'));
function key(term:string){
 if(term.startsWith('ভারতবিদ্বেষ'))return 'ভারত';
 if(term.startsWith('ভিসানীতি'))return 'ভিসা';
 return roots.find(r=>term.startsWith(r)&&/^(?:ে|র|ের|দের|কে|য়|তে|ী|গুলো|ি|ীকে|িং|গুলোতে|ভাইরাস|ভাইরাসের)?$/.test(term.slice(r.length)))||term;
}
const entities=new Map(stats.map(a=>[a.slug,a.mentions.filter(m=>m!=='বাংলাদেশ')]));
const features=new Map(articles.map(a=>[a.slug,{
 title:new Set(searchTokens(a.title).filter(t=>t.length>=3&&!generic.has(t)&&!stop.has(t)&&!/[0-9]/.test(t)).map(key)),
 keywords:new Set((subjects[a.slug]?.keywords||[]).flatMap(searchTokens).filter(t=>!generic.has(t)&&!stop.has(t)).map(key)),
 entities:entities.get(a.slug)||[],series:series.find(group=>group.includes(a.slug))
}]));
const titleFrequency=new Map<string,number>();
for(const f of features.values())for(const term of f.title)titleFrequency.set(term,(titleFrequency.get(term)||0)+1);
const cache=new Map<string,typeof articles>();
function articleVectors(){
 if(vectors)return vectors;
 const frequencies=new Map<string,Map<string,number>>(),documents=new Map<string,number>();
 for(const article of articles){const counts=new Map<string,number>();for(const term of searchTokens(article.body.flatMap(s=>s.paragraphs).join(' '))){if(term.length<4 || stop.has(term) || /[0-9০-৯]/.test(term))continue;const root=key(term);counts.set(root,(counts.get(root)||0)+1);}frequencies.set(article.slug,counts);for(const term of counts.keys())documents.set(term,(documents.get(term)||0)+1);}
 vectors=new Map();
 for(const article of articles){const counts=frequencies.get(article.slug)!;const titleTerms=new Set(searchTokens(article.title));const scores=[...counts].filter(([term])=>(documents.get(term)||0)<articles.length*.45).map(([term,count])=>[term,(1+Math.log(count))*Math.log(1+articles.length/(documents.get(term)||1))*(titleTerms.has(term)?3:1)] as const).sort((a,b)=>b[1]-a[1]).slice(0,50);const norm=Math.sqrt(scores.reduce((sum,[,weight])=>sum+weight*weight,0))||1;vectors.set(article.slug,new Map(scores.map(([term,weight])=>[term,weight/norm])));}
 return vectors;
}
export function relatedArticles(slug:string) {
 const saved=cache.get(slug);if(saved)return saved;
 const current=articles.find(a=>a.slug===slug);if(!current)return [];
 const all=articleVectors(),vector=all.get(slug)!;const topic=subjects[slug]?.topics[0];
 const main=features.get(slug)!;
 const excluded=new Set(exclusions.filter(([from])=>from===slug).map(([,to])=>to));
 const ranked=articles.filter(a=>!excluded.has(a.slug)&&a.slug!==slug&&a.publicationStatus!=='unpublished').map(article=>{
  const f=features.get(article.slug)!;
  let score=topic&&subjects[article.slug]?.topics.includes(topic) ? .09:0;
  const other=all.get(article.slug)!;
  let overlap=0;
  for(const [term,weight] of vector)overlap+=weight*(other.get(term)||0);
  score+=overlap;
  for(const t of main.title)score+=f.title.has(t)?Math.max(.16,.56/Math.sqrt(1+(titleFrequency.get(t)||0)/10)):f.keywords.has(t) ? .12:0;
  for(const t of main.keywords)score+=f.keywords.has(t) ? .13:0;
  if(main.series&&main.series===f.series)score+=2;
  if(main.entities.some(m=>f.entities.includes(m)))score+=.07;
  // Prefer actual textual or keyword support over date, broad topic and name alone.
  const supported=overlap>0||subjects[slug]?.keywords.some(k=>subjects[article.slug]?.keywords.includes(k));
  if(!supported&&!(main.series&&main.series===f.series))score*=.16;
  return {article,score,supported};
 }).filter(a=>a.score>0).sort((a,b)=>b.score-a.score||b.article.publishedAt.localeCompare(a.article.publishedAt));
 // Resolve close matches across dates and publishers without promoting weak matches.
 const supported=ranked.filter(r=>r.supported||r.score>=2);
 const candidates=supported.length>=5?supported:ranked;
 const order:typeof articles=[];
 const years=new Set<string>(),papers=new Set<string>();
 while(candidates.length&&order.length<12){
  let best=0,high=-1;
  for(let i=0;i<Math.min(20,candidates.length);i++){
   const {article:a,score}=candidates[i];
   const adjusted=score*(1+(years.has(a.publishedAt.slice(0,4))?0:.09)+(papers.has(a.publication)?0:.06));
   if(adjusted>high){best=i;high=adjusted;}
  }
  const a=candidates.splice(best,1)[0].article;
  order.push(a);years.add(a.publishedAt.slice(0,4));papers.add(a.publication);
 }
 for(const candidate of startingSlugs){if(order.length>=3)break;const a=articles.find(a=>a.slug===candidate);if(a&&candidate!==slug&&!order.includes(a)&&a.publicationStatus!=='unpublished')order.push(a);}
 pools.set(slug,order);
 const top=readingPicks(choicesFor(current,order),[]).map(c=>order.find(a=>a.slug===c.slug)!);
 cache.set(slug,top);return top;
}

function choicesFor(current:typeof articles[number],order:typeof articles){
 const date=exactPublicationDate(current);
 return order.map(a=>{
  const other=exactPublicationDate(a);
  return {slug:a.slug,title:a.title,publication:a.publication,publishedDateLabel:a.publishedDateLabel,
   direction:date&&other?Math.sign(other.localeCompare(date)):0};
 });
}
export function relatedChoices(current:typeof articles[number]){
 return choicesFor(current,relatedPool(current.slug));
}

export function sharedTerms(from:string,to:string){
 const all=articleVectors(),other=all.get(to);
 return [...(all.get(from)??[])].filter(([t])=>other?.has(t)).sort(([a,av],[b,bv])=>bv*(other?.get(b)||0)-av*(other?.get(a)||0)).slice(0,2).map(([t])=>t);
}
