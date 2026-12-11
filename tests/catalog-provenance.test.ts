import test from 'node:test';
import assert from 'node:assert/strict';
import {articles,catalogSourceRecords} from '../lib/articles';
import {applyCatalogProvenance} from '../lib/catalog-provenance';
import reconciliations from '../reports/catalog-quality-2026-12/provenance-reconciliations.json' with {type:'json'};

test('later owner confirmation preserves the frozen source and rejects unapproved date drift',()=>{
 const slug='2026-02-21-bnp-pass-jamat-o-pass';
 const source=catalogSourceRecords.find(a=>a.slug===slug)!;
 const current=articles.find(a=>a.slug===slug)!;
 assert(source.authorNote.includes('pending owner confirmation'));
 assert(current.authorNote.includes('owner explicitly confirmed ২১ ফেব্রুয়ারি ২০২৬'));
 const {authorNote:before,...sourceFields}=source;
 const {authorNote:after,...currentFields}=current;
 assert.notEqual(before,after);
 assert.deepEqual(sourceFields,currentFields);
 assert.throws(()=>applyCatalogProvenance({...source,publishedAt:'2025-02-21'}),/source drift/);
 assert.throws(()=>applyCatalogProvenance({...source,authorNote:'unrecorded change'}),/source drift/);
});

test('source-note reconciliation preserves frozen intake and every unrelated article field',()=>{
 for(const [slug,entry] of Object.entries(reconciliations.entries)){
  const source=catalogSourceRecords.find(article=>article.slug===slug)!;
  assert(source,slug);
  for(const [field,value] of Object.entries(entry.before))assert.equal(source[field as keyof typeof source],value,slug+'/'+field);
  const snapshot=structuredClone(source);
  const actual=applyCatalogProvenance(source);
  assert.deepEqual(actual,{...source,...entry.after},slug);
  assert.deepEqual(source,snapshot,'Frozen intake mutated: '+slug);
  assert.deepEqual(actual.body,source.body,slug);
  assert.equal(actual.publishedAt,source.publishedAt,slug);
  assert.equal(actual.publishedDateLabel,source.publishedDateLabel,slug);
  assert.equal(actual.originalUrl,source.originalUrl,slug);
  assert(Object.keys(entry.after).every(field=>field==='authorNote'||field==='section'));
  for(const field of ['authorNote','publishedAt','publication','section','originalUrl'] as const){
   assert.throws(()=>applyCatalogProvenance({...source,[field]:source[field]+' unrecorded'}),/source drift/,slug+'/'+field);
  }
 }
});

test('secondary source timestamps use Bangladesh dates without replacing primary dates',()=>{
 const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit'});
 for(const entry of Object.values(reconciliations.entries)){
  const evidence=entry.evidence.source as {publisherTimestamp?:string;timestamp?:string};
  const timestamp=evidence.publisherTimestamp??evidence.timestamp;
  if(!timestamp)continue;
  const local=date.format(new Date(timestamp));
  assert(entry.after.authorNote.includes(local),timestamp+' missing Bangladesh date '+local);
 }
 const category=articles.find(article=>article.slug==='2025-05-09-ontorborti-shorkar-shongskare-drishtanto-sthapon-na-korle-ar-hobe-na')!;
 assert.equal(category.section,'দেশ ও রাজনীতি');
 assert.equal(category.publishedAt,'2025-05-09');
});

test('edition-specific notes preserve the owner-confirmed print date and hidden source link',()=>{
 const slug='2023-12-16-transgender-o-shomajer-drishtibhongi';
 const source=catalogSourceRecords.find(article=>article.slug===slug)!;
 const current=applyCatalogProvenance(source);
 assert.equal(current.publishedAt,'2023-12-16');
 assert.equal(current.printedPublishedAt,'2023-12-17');
 assert.equal(current.hideOriginalSource,true);
 assert.equal(current.originalUrl,'https://sangbad.net.bd/opinion/post-editorial/111580/');
 assert.throws(()=>applyCatalogProvenance({...source,printedPublishedAt:'2023-12-16'}),/source drift/);
 assert.throws(()=>applyCatalogProvenance({...source,hideOriginalSource:false}),/source drift/);
});
