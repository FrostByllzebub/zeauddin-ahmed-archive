import test from 'node:test';
import assert from 'node:assert/strict';
import {confirmedVersions,proofHints} from '../lib/editorial-review';
import {guides,guideRows} from '../lib/guides';
import {getArticle} from '../lib/articles';
import pilot from '../lib/pilot.json' with {type:'json'};
import {parseLookup,suggest} from '../lib/discovery';
import {retrieveSources} from '../server/archive-assistant';
import {handleArchiveSearch} from '../server/archive-search';
import {normalizeSearchText} from '../lib/search-normalization';
test('20 guides, no orphaned recommendations, 30 distinct illustrated columns',()=>{
 assert.equal(new Set(guides.map(g=>g.path)).size,20);
 for(const g of guides){
  const rows=guideRows(g);assert(rows.length>1,g.key);
  for(const pick of g.picks)assert(rows.some(a=>a.slug===pick),g.key+' '+pick);
 }
 assert.equal(new Set(Object.values(pilot).map(c=>c.src)).size,30);
 for(const slug of Object.keys(pilot))assert.equal(getArticle(slug)?.rightsStatus,'full_text_permitted');
});
test('earliest confirmed edition only, preserve pending and flag proofreading cases',()=>{
 const versions=confirmedVersions(['2023-02-01','2023-03-09','2023-02-25','2023-02-31'].map((date,i)=>({publication:'Example',url:'',date,confirmed:i!==0})));
 assert.equal(versions.primary.date,'2023-02-25');assert.equal(versions.pending.length,2);assert.equal(versions.additional[0].date,'2023-03-09');
 assert(proofHints('আমি আমি ।।').length>=3);
});
test('archive transliteration, exact phrase and exclusion with related citations',async()=>{
 const search=async(q:string)=>(await handleArchiveSearch(new Request('https://example.org/?q='+encodeURIComponent(q))).json() as {slugs:string[]}).slugs;
 const bn=await search('খেলাপি ঋণ');
 assert(bn.length>0);assert.deepEqual(await search('khelapi rin'),bn);
 const hits=await search('“বাংলাদেশ ব্যাংক” -খেলাপি');
 assert(hits.length>0);
 for(const slug of hits){
  const a=getArticle(slug)!;
  assert(!(' '+normalizeSearchText(a.body.flatMap(b=>b.paragraphs).join(' '))+' ').includes(' খেলাপি '));
 }
 assert.equal(parseLookup('khelapi rin').text,'খেলাপি ঋণ');
 assert.equal(suggest('বাংলাদেশশ'),'বাংলাদেশ');
 const sources=retrieveSources('২০১৯ থেকে ২০২৬ khelapi rin তুলনা করুন').sources;
 assert(sources.length>=2);
 for(const source of sources)assert(source.anchor&&getArticle(source.slug)?.body.some(s=>s.paragraphs.some(p=>p.replace(/\s/g,'').includes(source.excerpt.replace(/\s/g,'')))));
});
