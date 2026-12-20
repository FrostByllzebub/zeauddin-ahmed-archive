import { articles } from '../lib/articles';
import { publicationArtifacts } from './publication-artifacts';
const origin=(process.env.SITE_URL || 'https://zeauddinahmed.com').replace(/\/$/,'');
const artifacts=publicationArtifacts(),expected=JSON.parse(artifacts.get('public/catalog-version.json')!);
const headers=['Content-Security-Policy','X-Content-Type-Options','Strict-Transport-Security','Referrer-Policy','Permissions-Policy'];
async function check(path:string,method='GET',protectedDocument=false){const response=await fetch(origin+path,{method,headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error(`${path}: HTTP ${response.status}`);if(protectedDocument)for(const header of headers)if(!response.headers.get(header))throw Error(`${path}: missing ${header}`);return response;}
const version=await (await check('/catalog-version.json','GET',true)).json() as typeof expected;
if(version.revision!==expected.revision || version.count!==articles.length)throw Error('Production catalog does not match this source');
const manifest=await (await check('/search-manifest.json','GET',true)).json();
if(JSON.stringify(manifest)!==JSON.stringify(JSON.parse(artifacts.get('public/search-manifest.json')!)))throw Error('Production search index differs from source');
const requested=(process.env.CHANGED_ARTICLE_SLUGS || '').split(',').filter(Boolean),selected=requested.length?requested:articles.map(a=>a.slug);
let next=0;
await Promise.all(Array.from({length:6},async()=>{while(next<selected.length){const slug=selected[next++],article=articles.find(a=>a.slug===slug);if(!article)throw Error('Unknown article: '+slug);const html=await (await check('/articles/'+slug,'GET',true)).text();if(!html.includes(article.title)||!html.includes('https://zeauddinahmed.com/articles/'+slug))throw Error('Missing title or canonical: '+slug);const image=await check(article.heroImage,'HEAD');if(!image.headers.get('content-type')?.startsWith('image/'))throw Error('Missing article image: '+slug);}}));
for(const path of ['/','/archive','/memories','/about','/policies'])await check(path,'GET',true);
for(const path of ['/api/memories/admin','/api/editorial-requests/admin','/api/maintenance/backup','/api/maintenance/automated-backup','/api/maintenance/vitals']){const response=await fetch(origin+path);if(![401,403].includes(response.status))throw Error('Unauthenticated private endpoint not denied: '+path);}
await check('/feed.xml','GET',true);
console.log(`Verified source revision ${version.revision}, ${selected.length} article routes and images, document security headers, search, feed, and private endpoint denial.`);
