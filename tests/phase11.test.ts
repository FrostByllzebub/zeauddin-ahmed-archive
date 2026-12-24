import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from '../scripts/paragraph-registry.mjs';
import {paragraphId,locateQuote} from '../lib/paragraph-links';
import {articles} from '../lib/articles';
import {retiredSiteRedirect} from '../lib/site-redirects';
import images from '../lib/legacy-cover-names.json' with {type:'json'};
import series from '../lib/series.json' with {type:'json'};
import {coverDescription} from '../lib/cover-description';
import {parseLookup} from '../lib/discovery';
import {handleArchiveSearch} from '../server/archive-search';

const body=(...paragraphs:string[])=>[{paragraphs}];
const first=register(body('এক','দুই','তিন'));
test('preserve reordered paragraphs across sections',()=>{
 const next=register([...body('তিন'),...body('এক','দুই')],first);
 assert.equal(next.rows[1][0].id,'p-1-1');
 assert.equal(next.rows[0][0].id,'p-1-3');
});
test('insertions never shift old links',()=>{
 const next=register(body('শুরু','এক','দুই','তিন'),first,{'1-1':'new'});
 assert.equal(next.rows[0][0].id,'p-0-1');
 assert.equal(next.rows[0][1].id,'p-1-1');
});
test('approved wording changes keep the same id',()=>{
 const next=register(body('এক।','দুই','তিন'),first,{'1-1':'p-1-1'});
 assert.equal(next.rows[0][0].id,'p-1-1');
 assert.notEqual(next.rows[0][0].hash,first.rows[0][0].hash);
});
test('retired links cannot be reused',()=>{
 const next=register(body('দুই','তিন'),first,{'p-1-1':'retire'});
 assert.deepEqual(next.retired,['p-1-1']);
 assert.throws(()=>register(body('এক','দুই','তিন'),next,{'1-1':'p-1-1'}));
});
test('ambiguous repeated paragraphs require an editor',()=>{
 assert.throws(()=>register(body('দুই','এক','এক'),register(body('এক','এক','দুই'))));
});
test('unapproved edits stop the build',()=>assert.throws(()=>register(body('এক','ভুল','তিন'),first)));
test('deletion requires explicit retirement',()=>assert.throws(()=>register(body('এক','তিন'),first)));
test('two paragraphs cannot claim one link',()=>assert.throws(()=>register(body('এক','এক','তিন'),first,{'p-1-2':'retire'})));
const rows=[{id:'a',text:'আগে ছিল'},{id:'b',text:'এখন আছে'}];
test('recover a unique displaced quotation',()=>assert.equal(locateQuote(rows,'a','এখন   আছে'),'b'));
test('never guess an ambiguous quotation',()=>assert.equal(locateQuote([...rows,{...rows[0],id:'c'}],'b','আগে'),null));
test('missing quotes are unlinked',()=>assert.equal(locateQuote(rows,'a','অন্য শব্দ'),null));
test('whitespace is not a quote',()=>assert.equal(locateQuote(rows,'a',' '),null));
test('registered identities match the rendered scheme',()=>{
 const registry=JSON.parse(fs.readFileSync('reports/phase11/paragraphs.json','utf8'));
 for(const a of articles)a.body.forEach((s,i)=>s.paragraphs.forEach((_,j)=>assert.equal(registry[a.slug].rows[i][j].id,paragraphId(a.slug,i,j))));
});
for(const group of series)test('numbering and chronology '+group[0],()=>{
 let last='';
 for(const [i,slug] of group.entries()){
  const a=articles.find(a=>a.slug===slug)!;
  assert(a.title.endsWith('('+(i+1).toLocaleString('bn')+')'));
  assert(a.publishedAt>last);last=a.publishedAt;
  assert.equal(a.rightsStatus,'full_text_permitted');
 }
});
test('every numbered installment is registered just once',()=>{
 const members=series.flat();
 assert.equal(new Set(members).size,members.length);
 assert.deepEqual(articles.filter(a=>/\([০-৯]{1,2}\)$/.test(a.title)).map(a=>a.slug).sort(),members.sort());
});
for(const name of images)test('legacy cover retained '+name,()=>{
 const source='/articles/generated-covers/'+name;
 assert(fs.existsSync('public'+source));
 const r=retiredSiteRedirect(new Request('https://example.org'+source));
 assert.equal(r?.status,301);
 assert.equal(r?.headers.get('location'),'https://example.org'+source.replace(/png$/,'webp'));
});
test('unknown cover names do not redirect',()=>assert.equal(retiredSiteRedirect(new Request('https://example.org/articles/generated-covers/other.png')),undefined));
test('title-only cover descriptions replaced',()=>{
 const alts=JSON.parse(fs.readFileSync('lib/cover-descriptions.json','utf8'));
 assert.equal(Object.keys(alts).length,132);
 for(const src of Object.keys(alts))assert.match(coverDescription(src,undefined,'fallback'),/[অ-হ]/);
});
for(const [q,expected] of [['দূর্নীতি','দুর্নীতি'],['ব্যাঙ্কের সংকট','ব্যাংকের সংকট'],['মুল্যস্ফীতি','মূল্যস্ফীতি']])test('archive spelling '+q,()=>assert.equal(parseLookup(q).text,expected));
test('literal search bypasses spelling substitution',()=>assert.equal(parseLookup('"দূর্নীতি"').text,'দূর্নীতি'));
test('year filters accept either digit set',async()=>{
 const query=async(y:string)=>(await handleArchiveSearch(new Request('https://example.org/api/archive-search?q=ব্যাংক&year='+y))).json();
 const expected=await query('2024') as {slugs:string[]};assert(expected.slugs.length);assert.deepEqual(await query('২০২৪'),expected);
});
