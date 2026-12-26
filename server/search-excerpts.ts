import {passageEvidence} from '../lib/passage15';
import { articles } from '../lib/articles';
import { matchingExcerpt } from '../lib/search-excerpt';
export function searchExcerpts(request:Request) {
 const url=new URL(request.url),query=url.searchParams.get('q')||'',slugs=(url.searchParams.get('slugs')||'').split(',');
 if(query.length>120 || !query.trim() || slugs.length>16 || slugs.some(s=>!/^[a-z0-9-]{1,180}$/.test(s)))return new Response('Invalid query',{status:400});
 const results=Object.fromEntries(slugs.map(slug=>{const article=articles.find(a=>a.slug===slug);if(article&&url.searchParams.get('detail')==='1')return [slug,passageEvidence(slug,article.title,article.body,query)];return [slug,article?matchingExcerpt(article.body.flatMap(s=>s.paragraphs),query):''];}));
 return new Response(JSON.stringify(results),{headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=60','X-Content-Type-Options':'nosniff'}});
}
