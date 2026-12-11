import { articles } from './articles';
import { searchTokens } from './search-normalization';
import { startingSlugs,topicNames,topicSlugs } from './topics';
const stop=new Set(searchTokens('বাংলাদেশ মানুষ তাদের তিনি তিনি তার তারা এবং কিন্তু অথবা থেকে জন্য সঙ্গে একটি অনেক কোনো যেমন তেমন হচ্ছে হয়েছে ছিলেন আমাদের আমার আপনার আমরা তাহলে কারণ যখন তখন এখন এমন যারা শুধু পর্যন্ত নিয়ে করতে করেন করা করে নয় আছে হবে')); 
let vectors:Map<string,Map<string,number>>|undefined;
const cache=new Map<string,typeof articles>();
function articleVectors(){
 if(vectors)return vectors;
 const frequencies=new Map<string,Map<string,number>>(),documents=new Map<string,number>();
 for(const article of articles){const counts=new Map<string,number>();for(const term of searchTokens(article.body.flatMap(s=>s.paragraphs).join(' '))){if(term.length<4 || stop.has(term) || /[0-9০-৯]/.test(term))continue;counts.set(term,(counts.get(term)||0)+1);}frequencies.set(article.slug,counts);for(const term of counts.keys())documents.set(term,(documents.get(term)||0)+1);}
 vectors=new Map();
 for(const article of articles){const counts=frequencies.get(article.slug)!;const titleTerms=new Set(searchTokens(article.title));const scores=[...counts].filter(([term])=>(documents.get(term)||0)<articles.length*.45).map(([term,count])=>[term,(1+Math.log(count))*Math.log(1+articles.length/(documents.get(term)||1))*(titleTerms.has(term)?3:1)] as const).sort((a,b)=>b[1]-a[1]).slice(0,30);const norm=Math.sqrt(scores.reduce((sum,[,weight])=>sum+weight*weight,0))||1;vectors.set(article.slug,new Map(scores.map(([term,weight])=>[term,weight/norm])));}
 return vectors;
}
export function relatedArticles(slug:string) {
 const saved=cache.get(slug);if(saved)return saved;
 const current=articles.find(a=>a.slug===slug);if(!current)return [];
 const all=articleVectors(),vector=all.get(slug)!;const topic=topicNames.find(t=>topicSlugs(t).includes(slug));
 const ranked=articles.filter(a=>a.slug!==slug && a.publicationStatus!=='unpublished').map(article=>({article,score:(topic && topicSlugs(topic).includes(article.slug) ? 0.5 : 0)+[...vector].reduce((sum,[term,weight])=>sum+weight*(all.get(article.slug)!.get(term)||0),0)})).filter(a=>a.score>0).sort((a,b)=>b.score-a.score || b.article.publishedAt.localeCompare(a.article.publishedAt)).slice(0,3).map(a=>a.article);
 for(const candidate of startingSlugs){if(ranked.length===3)break;const article=articles.find(a=>a.slug===candidate);if(article && candidate!==slug && !ranked.includes(article))ranked.push(article);}
 cache.set(slug,ranked);return ranked;
}
