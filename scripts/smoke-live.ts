import { articles } from '../lib/articles';
import { publicationArtifacts } from './publication-artifacts';
const origin=(process.env.SITE_URL || 'https://zeauddinahmed.com').replace(/\/$/,'');
const artifacts=publicationArtifacts();
const expected=JSON.parse(artifacts.get('public/catalog-version.json')!);
const check=async(path:string)=>{const response=await fetch(origin+path,{headers:{'Cache-Control':'no-cache'}});if(!response.ok) throw new Error(`${path}: HTTP ${response.status}`);return response;};
const version=await (await check('/catalog-version.json')).json() as typeof expected;
if(version.revision!==expected.revision || version.count!==articles.length) throw new Error('Production catalog does not match this source');
const manifest=await (await check('/search-manifest.json')).json();
const localManifest=JSON.parse(artifacts.get('public/search-manifest.json')!);
if(JSON.stringify(manifest)!==JSON.stringify(localManifest)) throw new Error('Production search index differs from source');
const requested=(process.env.CHANGED_ARTICLE_SLUGS || '').split(',').filter(Boolean);
const selected=requested.length?requested:articles.map(a=>a.slug);
for(const slug of selected){
 const article=articles.find(a=>a.slug===slug);if(!article) throw new Error('Unknown article: '+slug);
 const html=await (await check('/articles/'+slug)).text();
 if(!html.includes(article.title) || !html.includes('https://zeauddinahmed.com/articles/'+slug)) throw new Error('Missing title or canonical: '+slug);
 const image=await check(article.heroImage);if(!image.headers.get('content-type')?.startsWith('image/')) throw new Error('Missing article image: '+slug);
}
for(const path of ['/api/memories/admin','/api/editorial-requests/admin']){
 const response=await fetch(origin+path);if(![401,403].includes(response.status))throw new Error('Unauthenticated private endpoint not denied: '+path);
}
await check('/feed.xml');
console.log(`Verified source revision ${version.revision}, ${selected.length} article routes and images, search, feed, and private endpoint denial.`);
