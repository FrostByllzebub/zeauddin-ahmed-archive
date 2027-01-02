import test from 'node:test';
import assert from 'node:assert/strict';
import {articles} from '../lib/articles';
import {passageEvidence} from '../lib/passage15';
import {hasQuotedTerms,quotedMatches,findHits,previewMatch,searchPhrase,passageSpans} from '../lib/passage-matches';
import {normalizeSearchText} from '../lib/search-normalization';
import {parseShelf} from '../lib/shelf';
import {handleArchiveSearch} from '../server/archive-search';

for(const [raw,query,label] of [
 ['১৯৭১','1971','digits'],['বাংলাদেশ  ব্যাংক','বাংলাদেশ ব্যাংক','spaces'],
 ['খেলাপি ঋণ','khelapi loan','mixed'],['ইসরাইল','ইসরায়েল','variants'],
 ['দাবী','দাবি','vowels'],['মূল্যস্ফীতি','inflation','alias'],
 ['কেন্দ্রীয় ব্যাংক','central bank','phrase'],['খুশী','খুশি','short'],
 ['বাঙালী','বাঙালি','spelling'],['লণ্ডন','লন্ডন','foreign name'],
 ['ব্যাংক','ব্যাঙ্ক','Bangla alias'],['বিদেশী','বিদেশি','suffix'],
 ['টাঁকশাল','টাকশাল','length change'],['বড়','বড়','nukta'],
 ['ব্যাংক\nখাতে','ব্যাংক খাতে','newline'],['শুল্ক','shulko','Banglish'],
 ['গণ\u200dতন্ত্র','গণতন্ত্র','zero width'],['আয়—ব্যয়','আয় ব্যয়','punctuation'],
 ['GitHub','"github"','Latin case']
]){
 test('show the original form of a match with '+label,()=>{
  const text='একবার '+raw+'। আবার '+raw+'।';
  const hits=findHits([{id:'p-1-1',text}],searchPhrase(query));
  assert.deepEqual(hits.map(h=>previewMatch(h).match),[raw,raw]);
  assert.equal(hits[1].start,text.lastIndexOf(raw));
 });
}
test('avoid phantom matches from punctuation and exclusions',()=>{
 for(const input of ['','  ','…','-ব্যাংক'])assert.deepEqual(passageSpans('ব্যাংক',searchPhrase(input)),[]);
});
test('only alternate unquoted archive terms may be separated',()=>{
 const text='মূল্যস্ফীতি আর রাজস্ব';
 assert.equal(passageSpans(text,'মূল্যস্ফীতি রাজস্ব').length,0);
 assert.equal(passageSpans(text,'মূল্যস্ফীতি রাজস্ব',true).length,2);
 assert.equal(searchPhrase('"bank"'),'bank');
});
test('the same phrase appears twice at distinct locations in a paragraph',()=>{
 const text='বিশ্বের '.repeat(40)+'মূল্যস্ফীতি, মূল্যস্ফীতি।'+' দেশের'.repeat(40);
 const hits=findHits([{id:'p-1-1',text}],searchPhrase('মূল্যস্ফীতি'));
 assert.equal(hits.length,2);
 assert.ok(hits[0].end<hits[1].start);
 for(const h of hits){
  const snippet=previewMatch(h);
  assert.equal(snippet.match,'মূল্যস্ফীতি');
  assert.ok(snippet.before.startsWith('…')&&snippet.after.endsWith('…'));
 }
});
test('old positions still load, invalid character positions are ignored',()=>{
 for(const character of [0,23,-1,1.2,'3',null,undefined]){
  const {history}=parseShelf(JSON.stringify({history:[{slug:'story',progress:.2,paragraph:'p-1-1',offset:.4,character}]}));
  assert.equal(history[0].character,character===0||character===23?character:undefined);
  assert.equal(history[0].offset,.4);
 }
});
const texts=articles.filter(a=>a.publicationStatus!=='unpublished'&&a.rightsStatus==='full_text_permitted').flatMap(a=>a.body.flatMap(s=>s.paragraphs));
for(const query of ['বাংলাদেশ ব্যাংক','খেলাপি ঋণ','মূল্যস্ফীতি']){
 test('every actual preview includes the requested phrase '+query,()=>{
  const phrase=normalizeSearchText(query);
  let missedBefore=0;
  for(const text of texts){
   const expected=normalizeSearchText(text).split(phrase).length-1;
   if(!expected)continue;
   if(!normalizeSearchText(text.slice(0,80)).includes(phrase))missedBefore++;
   const hits=findHits([{text,id:'p-1-1'}],phrase);
   assert.equal(hits.length,expected);
   for(const h of hits){
    // Include dependent vowels attached to the final letter to avoid
    // tearing a Bengali grapheme apart at the boundary of a match.
    const shown=normalizeSearchText(previewMatch(h).match);
    assert.ok(shown.startsWith(phrase),shown);
    assert.match(shown.slice(phrase.length),/^\p{M}*$/u);
   }
  }
  assert.ok(missedBefore>20);
 });
}

test('mixed quoted groups keep word boundaries and rank the common paragraph first',()=>{
 const paragraphs=['বাংলাদেশ ব্যাংকে খেলাপি ঋণ','বাংলাদেশ ব্যাংক','বাংলাদেশ ব্যাংক ও খেলাপি ঋণ'];
 for(const query of ['"বাংলাদেশ ব্যাংক" "খেলাপি ঋণ"','“বাংলাদেশ ব্যাংক” ঋণ -মুনাফা']){
  const evidence=passageEvidence('sample','', [{paragraphs}], query);
  assert.deepEqual(evidence.ids,['p-1-3']);
  const matches=quotedMatches(paragraphs[2],query);
  assert.equal(matches.length,2);
  assert.equal(paragraphs[2].slice(matches[0].start,matches[0].end),'বাংলাদেশ ব্যাংক');
 }
});
test('rejecting a partial phrase does not skip a later overlapping whole-word match',()=>{
 const prefix='অবিকল ',start=prefix.length;
 for(const phrase of ['কল কল','কল কল কল']){
  const text=prefix+phrase,query='"'+phrase+'"';
  assert.deepEqual(quotedMatches(text,query),[{start,end:start+phrase.length}]);
  const result=passageEvidence('sample','',[{paragraphs:[text]}],query);
  assert.equal(result.excerpt,text);
  assert.deepEqual(result.ids,['p-1-1']);
 }
});
test('a corrected Banglish search uses the same Bengali lookup for ranking, excerpts and jumps',async()=>{
 const search=async(q:string)=>handleArchiveSearch(new Request('https://example.test/api/archive-search?q='+q)).json() as Promise<{correction?:string;slugs:string[]}>;
 const corrected=await search('bankk');
 assert.equal(corrected.correction,'ব্যাংক');
 assert.ok(corrected.slugs.length);
 assert.deepEqual(corrected.slugs,(await search('bank')).slugs);
 const text='দেশে নতুন ব্যাংক প্রতিষ্ঠা করা হয়েছে।';
 const result=passageEvidence('sample','',[{paragraphs:[text]}],corrected.correction);
 assert.deepEqual(result.ids,['p-1-1']);
 assert.equal(result.excerpt,text);
 const hits=findHits([{id:result.ids[0],text}],normalizeSearchText(corrected.correction),true);
 assert.deepEqual(hits.map(h=>previewMatch(h).match),['ব্যাংক']);
});
test('separate paragraphs remain accessible without treating an excluded phrase as a hit',()=>{
 const paragraphs=['বাংলাদেশ ব্যাংক','খেলাপি ঋণ','নগদ টাকা'];
 const {ids}=passageEvidence('sample','', [{paragraphs}], '"বাংলাদেশ ব্যাংক" "খেলাপি ঋণ" -"নগদ টাকা"');
 assert.deepEqual(ids,['p-1-1','p-1-2']);
});

test('an excluded phrase on its own must not hide the positive term or its paragraph link',()=>{
 for(const query of ['bank -"খেলাপি ঋণ"','ব্যাংক -"খেলাপি ঋণ"','bank -“খেলাপি ঋণ”']){
  assert.equal(hasQuotedTerms(query),false);
  const rows=[{paragraphs:['বাংলাদেশ ব্যাংক','খেলাপি ঋণ']}];
  const result=passageEvidence('sample','',rows,query);
  assert.deepEqual(result.ids,['p-1-1']);
  assert.match(result.excerpt,/বাংলাদেশ ব্যাংক/);
 }
});
