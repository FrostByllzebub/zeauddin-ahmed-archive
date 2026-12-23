import fs from 'node:fs';
import { articles } from '../lib/articles';
import { legacyArticleSlugs } from '../lib/articleRedirects';
import { exactPublicationDate } from '../lib/publication-dates';
import {isRepresentativeArticleImage} from '../lib/article-seo';
import {editorialCovers} from '../lib/editorialCovers';
import {retiredSitePaths} from '../lib/site-redirects';
import {auditHasFailures,inspectPermanentRedirect} from './live-audit-checks';
const directory='reports/catalog-quality-2026-12';
const checkpointIndex=process.argv.indexOf('--checkpoint');
const checkpoint=checkpointIndex>=0?process.argv[checkpointIndex+1]:'live-baseline';
if(!checkpoint||!/^[a-z0-9-]+$/.test(checkpoint))throw Error('Use a simple checkpoint name.');
const output=directory+'/'+checkpoint+'.json';
if(fs.existsSync(output)) throw Error('Retain baseline evidence; choose a new explicit checkpoint for another crawl.');
const origin='https://zeauddinahmed.com';
const decode=(s:string)=>s.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#x27;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>');
const results: Awaited<ReturnType<typeof inspect>>[]=[];
async function inspect(a:typeof articles[number]){
 const url=origin+'/articles/'+a.slug;
 try{
  const response=await fetch(url,{signal:AbortSignal.timeout(20000)});const html=await response.text();
  const metas=[...html.matchAll(/<meta\b[^>]*>/g)].map(m=>Object.fromEntries([...m[0].matchAll(/([\w:-]+)="([^"]*)"/g)].map(p=>[p[1],decode(p[2])])));
  const meta=(key:string)=>metas.filter(m=>m.name===key||m.property===key).map(m=>m.content);
  const canonicals=[...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*>/g)].map(m=>decode(m[0].match(/href="([^"]+)"/)?.[1]??''));
  const structured=[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>{try{return JSON.parse(m[1])}catch{return null}});
  const article=structured.find(s=>s?.['@type']==='Article');
  const description=meta('description')[0]??'';
  const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/)?.[1]??'';
  return {slug:a.slug,url,status:response.status,canonical:canonicals,title:decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1]??''),description,checks:{httpOk:response.status===200,canonical:canonicals.length===1&&canonicals[0]===url,title:decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1]??'')===a.title+' | জিয়ার দৃষ্টিতে',description:meta('description').length===1&&description.length>0,ogUrl:meta('og:url')[0]===url,ogTitle:meta('og:title')[0]===a.title,ogImage:!!meta('og:image')[0],twitterImage:!!meta('twitter:image')[0],structuredParse:structured.length>0&&structured.every(s=>s!==null),structuredHeadline:article?.headline===a.title,structuredSection:article?.articleSection===a.section,ogSection:meta('article:section').length===1&&meta('article:section')[0]===a.section&&metas.filter(m=>m.property==='article:section').length===1,sectionInHead:head.includes('property="article:section"'),structuredAuthor:article?.author?.name===a.author,structuredCanonical:article?.mainEntityOfPage===url,structuredDate:exactPublicationDate(a)?article?.datePublished===a.publishedAt:!article?.datePublished&&meta('article:published_time').length===0,structuredImage:isRepresentativeArticleImage(editorialCovers[a.slug]?.src??a.heroImage)?typeof article?.image==='string'&&article.image.startsWith(origin+'/'):!article?.image,lang:/<html\b[^>]*lang="bn"/.test(html)},observations:{publisherSection:article?.articleSection??null,socialSection:meta('article:section'),descriptionEnding:description.slice(-18),authorUrl:article?.author?.url??null,schemaLanguage:article?.inLanguage??null,robots:meta('robots'),socialImage:meta('og:image')[0]??null}};
 }catch(e){return {slug:a.slug,url,error:String(e)}}
}
let next=0;
await Promise.all(Array.from({length:6},async()=>{while(next<articles.length){const a=articles[next++];results.push(await inspect(a));if(results.length%100===0)console.log('Audited '+results.length+' article pages');}}));
const urls=process.argv.includes('--skip-sources')?[]:[...new Set(articles.flatMap(a=>[a.originalUrl,...(a.sourceEditions??[]).map(e=>e.url)]).filter(Boolean))];
const sources: {url: string; status?: number; finalUrl?: string; title?: string; error?: string; articleContentVerified: boolean}[]=[];next=0;
await Promise.all(Array.from({length:4},async()=>{while(next<urls.length){const url=urls[next++];try{const r=await fetch(url,{signal:AbortSignal.timeout(15000),headers:{'User-Agent':'ZeauddinArchiveAudit/1.0'}});const text=await r.text();sources.push({url,status:r.status,finalUrl:r.url,title:decode(text.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]??'').replace(/\s+/g,' ').trim(),articleContentVerified:false});}catch(e){sources.push({url,error:String(e),articleContentVerified:false});}}}));
const sitemap=await (await fetch(origin+'/sitemap.xml')).text();
const failures=results.filter(r=>r.error||Object.values(r.checks ?? {}).some(v=>!v));
const redirectPairs=[...Object.entries(legacyArticleSlugs).map(([alias,target])=>[origin+'/articles/'+alias,origin+'/articles/'+target]),...retiredSitePaths.flatMap(path=>['','?year=2026&q='+encodeURIComponent('বাংলাদেশ')].map(query=>[origin+path+query,origin+'/archive'+query]))];
const redirects:Awaited<ReturnType<typeof inspectPermanentRedirect>>[]=[];next=0;
await Promise.all(Array.from({length:6},async()=>{while(next<redirectPairs.length){const [source,target]=redirectPairs[next++];redirects.push(await inspectPermanentRedirect(source,target));}}));
const report={createdAt:new Date().toISOString(),origin,articlePages:results.sort((a,b)=>a.slug.localeCompare(b.slug)),sources,summary:{articles:results.length,technicalFailures:failures.length,sitemapMissing:articles.filter(a=>!sitemap.includes(origin+'/articles/'+a.slug)).map(a=>a.slug),redirects:redirects.length,redirectFailures:redirects.filter(r=>!r.passed).length,sourceUrls:urls.length,sourceHttpSuccess:sources.filter(r=>r.status===200).length},redirects:redirects.sort((a,b)=>a.source.localeCompare(b.source)),scopeLimitations:['HTTP success does not establish source content identity or date.','No Search Console access: indexing, Google-selected canonical and field search performance are not certified.','Optional author URL and language missing are improvement candidates, not eligibility requirements.']};
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report.summary));
if(auditHasFailures(report.summary))process.exitCode=1;
