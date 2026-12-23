import test from 'node:test';
import assert from 'node:assert/strict';
import {engagementRow} from '../lib/engage';
import {comparison} from '../server/reading-evidence';
import {getArticle} from '../lib/articles';
import {editorialCovers} from '../lib/editorialCovers';
import fs from 'node:fs';
test('missing answer metric cannot include a question or identifier',()=>{
 const event={device:'mobile',event:'noanswer',slug:''};
 assert(engagementRow(event,()=>false));
 assert.equal(engagementRow({...event,question:'test'},()=>true),null);
 assert.equal(engagementRow({...event,slug:'test'},()=>true),null);
});
test('chronological request preserves subject and year boundaries',()=>{
 const result=comparison('২০১৮ থেকে ২০২৬ ব্যাংকিং নিয়ে সাল অনুযায়ী লেখাগুলো দেখান');
 assert.equal(result?.subject.trim(),'ব্যাংকিং');
 assert.equal(result?.start,2018);assert.equal(result?.end,2026);
});
test('new editorial covers have alt text, unique files and live catalog assignments',()=>{
 const art:Record<string,{src:string;alt:string}>=JSON.parse(fs.readFileSync('lib/phase5-art.json','utf8'));
 assert.equal(new Set(Object.values(art).map(a=>a.src)).size,75);
 for(const [slug,item] of Object.entries(art)){
  assert(item.alt.trim());
  assert.equal(editorialCovers[slug].src,item.src);
  assert(getArticle(slug));assert.equal(getArticle(slug)?.heroImage,'/articles/archive-editorial-default.svg');
  assert(fs.existsSync('public'+item.src));
 }
});
