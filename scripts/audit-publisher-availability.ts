import fs from 'node:fs';
import {articles} from '../lib/articles';

// Read-only evidence gathering. A match is a review candidate, never an
// automatic editorial, provenance, date or capture certification.
const checkpoint=process.argv[2];
if(!checkpoint||!/^[a-z0-9-]+$/.test(checkpoint))throw Error('Supply a new checkpoint name.');
const output=`reports/catalog-quality-2026-12/${checkpoint}.json`;
if(fs.existsSync(output))throw Error('Keep previous evidence; choose a new checkpoint.');
const references=new Map<string,typeof articles>();
for(const article of articles)for(const url of new Set([article.originalUrl,...(article.sourceEditions??[]).map(e=>e.url)].filter(Boolean))){
 if(!/^https?:\/\//.test(url))throw Error('Unexpected source scheme '+article.slug);
 const rows=references.get(url)??[];rows.push(article);references.set(url,rows);
}
const normalize=(text:string)=>text.normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
const strip=(html:string)=>html.replace(/<!--[\s\S]*?-->/g,' ').replace(/<script\b[\s\S]*?<\/script>/gi,' ').replace(/<style\b[\s\S]*?<\/style>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|amp|quot|#39|#x27);/g,' ');
const entries=[...references],results: Array<{url: string; status?: number; classification: string; [key: string]: unknown}>=[];let next=0;
await Promise.all(Array.from({length:4},async()=>{while(next<entries.length){
 const [url,rows]=entries[next++];
 try{
  const response=await fetch(url,{signal:AbortSignal.timeout(20000),headers:{'User-Agent':'ZeauddinArchiveSourceAudit/1.0'}}),html=await response.text();
  const title=strip(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]??'').trim();
  const headings=[...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m=>strip(m[1]).trim());
  const text=normalize(strip(html));
  const matches=rows.map(a=>{const opening=a.body.flatMap(s=>s.paragraphs).find(p=>p.trim().length>80)??'';return {slug:a.slug,titleMatched:headings.some(h=>normalize(h)===normalize(a.title)),openingMatched:opening.length>0&&text.includes(normalize(opening).slice(0,100))};});
  const generic=/^মতামত\s*\|\s*সংবাদ$/.test(title)&&matches.every(m=>!m.openingMatched);
  results.push({url,finalUrl:response.url,status:response.status,title,headings,matches,classification:!response.ok?'http-error':generic?'generic-category-page':matches.some(m=>m.titleMatched&&m.openingMatched)?'possible-article-match':'content-needs-review',articleVerified:false});
 }catch(error){results.push({url,slugs:rows.map(a=>a.slug),classification:'network-error',error:String(error),articleVerified:false});}
 if(results.length%25===0)console.log('Source pages inspected: '+results.length);
}}));
const report={createdAt:new Date().toISOString(),scope:'Anonymous current URL availability and conservative content hints. HTTP 200 and possible matches do not certify article identity, dates, facts or saved captures. Edited publisher versions may not match owner manuscript openings.',canonicalArticles:articles.length,missingPublisherUrls:articles.filter(a=>![a.originalUrl,...(a.sourceEditions??[]).map(e=>e.url)].some(Boolean)).map(a=>a.slug),sources:results.sort((a,b)=>a.url.localeCompare(b.url)),summary:Object.fromEntries([...new Set(results.map(r=>r.classification))].map(c=>[c,results.filter(r=>r.classification===c).length]))};
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({sources:results.length,missingPublisherUrls:report.missingPublisherUrls.length,...report.summary}));
