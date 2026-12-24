import {articles} from '../lib/articles.ts';
import {handleArchiveSearch} from '../server/archive-search.ts';
import {normalizeSearchText} from '../lib/search-normalization.ts';
import assert from 'node:assert/strict';
const publicWorks=articles.filter(a=>a.publicationStatus!=='unpublished');
const misses=[];
let first=0;
for(const a of publicWorks){
 const phrase=normalizeSearchText(a.title).split(' ').filter(Boolean).slice(0,8).join(' ');
 const url=new URL('https://zeauddinahmed.com/api/archive-search');
 url.searchParams.set('q','"'+phrase+'"');
 const r=await handleArchiveSearch(new Request(url));
 assert(r.ok,a.slug);
 const {slugs}=await r.json();
 if(slugs[0]===a.slug)first++;
 if(!slugs.includes(a.slug))misses.push(a.slug);
}
console.log({queries:publicWorks.length,first,misses});
assert.equal(misses.length,0);
assert(publicWorks.length>=500);
