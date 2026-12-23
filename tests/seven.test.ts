import test from 'node:test';
import assert from 'node:assert/strict';
import {articles} from '../lib/articles';
import {editorialCovers} from '../lib/editorialCovers';
import {engagementRow} from '../lib/engage';
import {retrieveSources} from '../server/archive-assistant';
import annual from '../lib/annual.json' with {type:'json'};
import added from '../lib/phase7-art.json' with {type:'json'};
test('annual editions cover every eligible work',()=>{
 const eligible=articles.filter(a=>a.publicationStatus!=='unpublished'&&a.rightsStatus==='full_text_permitted');
 assert.equal(Object.values(annual).reduce((a,b)=>a+b,0),eligible.length);
 for(const [year,count] of Object.entries(annual))assert.equal(eligible.filter(a=>a.publishedAt.startsWith(year)).length,count);
});
test('all new covers assigned',()=>{
 assert.equal(Object.keys(added).length,134);
 for(const [id,a] of Object.entries(added))assert.equal(editorialCovers[id]?.src,a.src);
});
test('analytics discard raw text and unknown categories',()=>{
 const send=(slug:string)=>engagementRow({event:'search',slug,device:'desktop'},()=>true);
 assert.equal(send('টাকা'),null);assert.equal(send('99'),null);assert.equal(send('0')?.page,'read/search/0');
});
test('reading paths cite published paragraphs',()=>{
 const hits=retrieveSources('অর্থনীতি বুঝতে কোন পাঁচটি লেখা পড়ব?').sources;
 assert(hits.length>0&&hits.length<=5);
 for(const hit of hits)assert(hit.anchor);
});
test('paired years are distinct from a range and crisis matches are scoped',()=>{
 const pair=retrieveSources('২০২০ ও ২০২৫ সালে ব্যাংকিং খাত নিয়ে লেখকের বক্তব্যের পার্থক্য কী?').sources;
 assert.deepEqual(pair.map(s=>s.slug.slice(0,4)),['2020','2025']);
 assert.equal(retrieveSources('রোহিঙ্গা সংকট নিয়ে লেখক প্রথম কবে লিখেছেন?').sources.length,1);
 assert.match(retrieveSources('জ্বালানি সংকট').sources[0].title,/জ্বালানি/);
});
