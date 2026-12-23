import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {key,isByline,label} from '../lib/discovery-rules';
import {totals} from '../lib/reader-insights';
import {propose} from '../lib/editorial-suggestions';
import {getArticle} from '../lib/articles';
test('byline, repeat discovery and manuscript overlap',()=>{
 assert(isByline('জিয়াউদ্দীন আহমেদ'));
 assert(!isByline('অন্য লেখক'));
 assert.equal(key('https://www.sangbad.net/news/1/?fbclid=x'),'sangbad.net/news/1');
 assert.equal(key('https://example.org/%zz'),'');
 const body='one two three four five six seven eight nine ten eleven twelve thirteen fourteen';
 assert.equal(label('A',body,[{title:'B',slug:'b',body}]).kind,'possible-republication');
 assert.equal(label('A',body,[]).kind,'candidate');
});
test('review suggestions and private totals',()=>{
 assert.equal(propose('বিপনন ।'), 'বিপণন।');
 const row={page:'read/test',device:'mobile',metric:'open',count:9};
 assert.deepEqual(totals([row,{...row,count:11}]),[{slug:'test',metrics:{open:11}}]);
});
test('reading edition permissions and assets',()=>{
 for(const book of JSON.parse(fs.readFileSync('lib/reading-editions.json','utf8')).books){
  for(const slug of book.slugs){
   const article=getArticle(slug);
   assert.equal(article?.rightsStatus,'full_text_permitted');
   assert.notEqual(article?.publicationStatus,'unpublished');
  }
  for(const format of ['pdf','epub'])assert(fs.statSync('public/editions/'+book.id+'.'+format).size>1000);
 }
});

