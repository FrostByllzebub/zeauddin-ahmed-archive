import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {articles,catalogSourceRecords} from '../lib/articles';
import {applyCatalogProvenance} from '../lib/catalog-provenance';
import {applyVerifiedLibrarySource} from '../lib/verified-library-sources';
import {articleSourceLink} from '../lib/verified-archived-sources';
import verified from '../reports/catalog-quality-2026-12/verified-library-source-links.json' with {type:'json'};

test('verified institutional source adds only its display link and preserves frozen article fields',()=>{
 for(const entry of verified.entries){
  const frozen=catalogSourceRecords.find(a=>a.slug===entry.slug)!;const snapshot=structuredClone(frozen);const base=applyCatalogProvenance(frozen);const actual=applyVerifiedLibrarySource(base);
  assert.deepEqual(actual,{...base,displayOriginalUrl:entry.displayOriginalUrl});assert.deepEqual(articles.find(a=>a.slug===entry.slug),actual);assert.deepEqual(frozen,snapshot);assert.equal(actual.originalUrl,'');assert.equal(articleSourceLink(actual)?.label,'গ্রন্থাগারে সংরক্ষিত কপি');
 }
 const other=articles.find(a=>!verified.entries.some(e=>e.slug===a.slug))!;assert.equal(applyVerifiedLibrarySource(other),other);
});

test('institutional mapping rejects identity drift and never overrides source visibility choices',()=>{
 for(const entry of verified.entries){
  const base=applyCatalogProvenance(catalogSourceRecords.find(a=>a.slug===entry.slug)!);
  for(const field of ['title','author','publication','publishedAt','originalUrl'] as const)assert.throws(()=>applyVerifiedLibrarySource({...base,[field]:'unverified change'}),/identity drift/);
  assert.throws(()=>applyVerifiedLibrarySource({...base,displayOriginalUrl:'https://example.com/'}),/presentation drift/);
  assert.throws(()=>applyVerifiedLibrarySource({...base,hideOriginalSource:true}),/presentation drift/);
 }
});

test('institutional evidence matches preserved asset hashes and explicit owner online-date confirmation',()=>{
 for(const entry of verified.entries){
  const report=JSON.parse(fs.readFileSync('reports/catalog-quality-2026-12/'+entry.evidence.checkpoint,'utf8'));assert.equal(report.sourcePdfSha256,entry.evidence.pdfSha256);assert.equal(report.url,entry.displayOriginalUrl);assert.equal(report.byline,entry.before.author);assert.equal(report.paragraphCorrespondence.length,articles.find(a=>a.slug===entry.slug)!.body.flatMap(s=>s.paragraphs).length);
  for(const asset of report.files)assert.equal(createHash('sha256').update(fs.readFileSync(asset.path)).digest('hex'),asset.sha256,asset.path);
  const owner=JSON.parse(fs.readFileSync('reports/catalog-quality-2026-12/owner-date-confirmation-205.json','utf8'));
  assert.equal(owner.slug,entry.slug);assert.equal(owner.onlineDate,entry.before.publishedAt);
  assert.equal(owner.answer,'৯ ফেব্রুয়ারি ২০২৫ অনলাইন প্রকাশের তারিখ');assert.equal(owner.printedDate,null);
 }
});
