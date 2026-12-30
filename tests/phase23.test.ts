import test from 'node:test';
import assert from 'node:assert/strict';
import {articles} from '../lib/articles';
import {validate} from '../lib/portable';
import {parseShelf} from '../lib/shelf';
import {normalizeSearchText} from '../lib/search-normalization';
import {handleArchiveSearch} from '../server/archive-search';

import {expandWords} from '../lib/banglish';
const works=articles.filter(a=>a.publicationStatus!=='unpublished');
const known=new Set(works.map(a=>a.slug));
const items=works.map(a=>({slug:a.slug,year:a.publishedAt.slice(0,4),body:' '+normalizeSearchText(a.body.flatMap(s=>s.paragraphs).join(' '))+' '}));
const catalog=new Map(items.map(a=>[a.slug,a]));
const seen=new Set<string>();
let total=0;
const groups=Array.from({length:42},()=>[] as {slug:string;phrase:string;year:string;negative:boolean}[]);
for(const [i,{slug,body,year}] of items.entries()){
 const words=body.trim().split(' ');
 for(let k=0;k<8;k++){
  // Retain the original six samples and add two positions between them.
  const start=Math.floor((words.length-6)*(k<6 ? k/5 : k===6 ? .1 : .9));
  const phrase=words.slice(start,start+6).join(' ');
  if(!phrase||phrase.length>118||seen.has(phrase))continue;
  seen.add(phrase);
  groups[i%groups.length].push({slug,phrase,year:k%2?year:'',negative:false});
  if(k===2)groups[i%groups.length].push({slug,phrase,year:year==='2020'?'2021':'2020',negative:true});
 }
}
for(const [i,group] of groups.entries()){
 total+=group.length;
 test('Bengali quoted passages with and without date filters, partition '+(i+1),async()=>{
  assert(group.length);
  for(const row of group){
   const url=new URL('https://example.org/api/archive-search');
   url.searchParams.set('q','"'+row.phrase+'"');
   if(row.year)url.searchParams.set('year',row.year.replace(/[0-9]/g,n=>'০১২৩৪৫৬৭৮৯'[+n]));
   const res=await handleArchiveSearch(new Request(url));
   assert(res.ok);
   const {slugs}=await res.json() as {slugs:string[]};
   assert.equal(slugs.includes(row.slug),!row.negative,row.slug);
   for(const slug of slugs){
    const hit=catalog.get(slug);
    assert(hit&&hit.body.includes(' '+row.phrase+' '),slug);
    if(row.year)assert.equal(hit.year,row.year);
   }
  }
 });
}
test('retrieval coverage includes 4000 distinct passages and wrong-year controls',()=>{
 assert(seen.size>=4000&&total>=seen.size+500);
});
const sample={folders:{},favorites:['সমাজ'],history:[]};
test('older reader backups preserve subject preferences without stars',()=>{
 assert.deepEqual(parseShelf(JSON.stringify(sample)),sample);
});
test('article stars are independent of subject preferences',()=>{
 const starred=[works[0].slug,works[1].slug];
 const raw=JSON.stringify({...sample,starred});
 assert.deepEqual(parseShelf(raw),{...sample,starred});
 assert.deepEqual(validate({'zea-shelf-v2':raw},known),{'zea-shelf-v2':raw});
});
for(const starred of [['unlisted-article'],[works[0].slug,works[0].slug],[null],{},['../path']]){
 test('reject invalid star import '+JSON.stringify(starred),()=>{
  assert.throws(()=>validate({'zea-shelf-v2':JSON.stringify({...sample,starred})},known));
 });
}

for(const [term,value] of [['khelapi loan','খেলাপি ঋণ'],['remitans','রেমিট্যান্স'],['dorpotro','দরপত্র'],['shulko','শুল্ক'],['inflation','মূল্যস্ফীতি']]){
 test('unquoted search alias '+term,()=>{
  assert.equal(expandWords(term),value);
  assert.equal(expandWords('"'+term+'"'),'"'+term+'"');
  assert.equal(expandWords('-'+term),'-'+term);
 });
}
