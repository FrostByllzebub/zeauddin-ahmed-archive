import {articles} from '../lib/articles.ts';
import {subjects} from '../lib/topics.ts';
import {articleDescription,isArticleBoilerplate} from '../lib/article-seo.ts';
import {proofHints} from '../lib/editorial-review.ts';
import {existsSync} from 'node:fs';
import {publicIndex,handleArchiveSearch} from '../server/archive-search.ts';

const descriptions=new Set(),issues=[],queue=[],covers=new Map();
const index=publicIndex();
for(const a of articles){
 const p=a.body.flatMap(b=>b.paragraphs);
 const description=articleDescription(a);
 const flag=reason=>issues.push({slug:a.slug,reason});
 if(!a.title.trim()||a.title.trim()!==a.title||/\s{2,}|\([0-9]+\)$/.test(a.title))flag('title');
 if(!a.publication.trim()||!a.publishedDateLabel)flag('metadata');
 if(!subjects[a.slug]?.topics.length)flag('topic');
 if(!a.heroImage||!existsSync('public'+a.heroImage))flag('image');
 covers.set(a.heroImage,(covers.get(a.heroImage)||0)+1);
 if(!description||descriptions.has(description))flag('description');
 descriptions.add(description);
 if([p[0],p.at(-1)].some(t=>!t||isArticleBoilerplate(t,a)||/^https?:\/\//.test(t)))flag('boundary');
 if(!index.records.some(r=>r.slug===a.slug))flag('search');
 const hints=proofHints(p.join('\n\n'));
 if(hints.length)queue.push({slug:a.slug,hints});
}
if(process.argv.includes('--details'))console.log(JSON.stringify(queue));
const target=process.argv.find(x=>x.startsWith('--slug='))?.slice(7);
if(target){
 const a=articles.find(r=>r.slug===target);
 if(!a)throw Error('Unknown slug');
 const matches=await handleArchiveSearch(new Request('https://example.org/?q='+encodeURIComponent(a.title))).json();
 if(!matches.slugs.includes(a.slug))throw Error('Search miss');
 const origin='https://zeauddinahmed.com';
 const [page,map]=await Promise.all(['/articles/'+target,'/sitemap.xml'].map(async path=>{
 const r=await fetch(origin+path);if(!r.ok)throw Error(String(r.status));return r.text();
 }));
 if(!map.includes('/articles/'+target+'<')||!page.includes('rel="canonical" href="'+origin+'/articles/'+target+'"')||!page.includes('এই প্রসঙ্গে আরও পড়ুন'))throw Error('Check live canonical, sitemap and related links');
}
console.log(JSON.stringify({entries:articles.length,issues,descriptions:descriptions.size,distinctCovers:covers.size,hintRows:queue.length,hints:queue.reduce((n,r)=>n+r.hints.length,0)}));
if(issues.some(i=>['search','image','description','topic'].includes(i.reason)))process.exitCode=1;
