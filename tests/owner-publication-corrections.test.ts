import test from 'node:test';
import assert from 'node:assert/strict';
import {articles,catalogSourceRecords} from '../lib/articles';
import {applyCatalogCleanup,catalogSourceFieldToCurrentField} from '../lib/catalog-cleanup';
import {applyCatalogCopyEdits,restoreCatalogCopyEdits} from '../lib/catalog-copy-edits';
import {applyOwnerPublicationCorrection} from '../lib/owner-publication-corrections';

test('explicit owner publication corrections preserve dates, URLs and frozen attribution',()=>{
 for(const slug of ['2021-09-25-taleban-shasne-shriya-ain','2021-06-18-atirikt-atirnjn']){
  const source=catalogSourceRecords.find(a=>a.slug===slug)!;
  const current=articles.find(a=>a.slug===slug)!;
  assert.equal(source.publication,'সংবাদ');assert.equal(current.publication,'সাম্প্রতিক দেশকাল');
  assert.equal(current.originalUrl,source.originalUrl);assert.equal(current.publishedAt,source.publishedAt);
  assert(current.authorNote.includes('Owner explicitly confirmed'));
  assert.throws(()=>applyOwnerPublicationCorrection({...current,publication:'সংবাদ',publishedAt:'2020-01-01'}),/source drift/);
 }
});

test('June article drops only the supplied wrappers and URL, preserving reviewed prose and coordinates',()=>{
 const slug='2021-06-18-atirikt-atirnjn';
 const raw=catalogSourceRecords.find(a=>a.slug===slug)!;
 const current=articles.find(a=>a.slug===slug)!;
 assert.equal(raw.body[0].paragraphs.length,11);
 assert.deepEqual(current.body[0].paragraphs,raw.body[0].paragraphs.slice(3,10));
 assert.equal(raw.body[0].paragraphs[10],current.originalUrl);
 assert.equal(catalogSourceFieldToCurrentField(current,'body.0.paragraphs.3'),'body.0.paragraphs.0');
 assert.throws(()=>catalogSourceFieldToCurrentField(current,'body.0.paragraphs.10'),/removed source paragraph/);
 const original=restoreCatalogCopyEdits(raw);
 assert.deepEqual(applyCatalogCleanup(applyCatalogCopyEdits(original)).body,applyCatalogCopyEdits(applyCatalogCleanup(original)).body);
 const drift=structuredClone(raw);drift.body[0].paragraphs[0]='unapproved wrapper';
 assert.throws(()=>applyCatalogCleanup(drift),/cleanup source changed/);
});


test('Taleban cleanup retains nine substantive paragraphs, publication timestamp and original URL in source',()=>{
 const slug='2021-09-25-taleban-shasne-shriya-ain';
 const raw=catalogSourceRecords.find(a=>a.slug===slug)!;
 const current=articles.find(a=>a.slug===slug)!;
 assert.equal(raw.body[0].paragraphs[0],'প্রকাশ: ২৫ সেপ্টেম্বর ২০২১, ১১:৫৬ এএম');
 assert.equal(raw.body[0].paragraphs[15],current.originalUrl);
 assert.deepEqual(current.body[0].paragraphs,raw.body[0].paragraphs.slice(3,12));
 assert.equal(current.publication,'সাম্প্রতিক দেশকাল');
 assert.equal(current.publishedAt,'2021-09-25');
 assert.equal(catalogSourceFieldToCurrentField(current,'body.0.paragraphs.11'),'body.0.paragraphs.8');
 assert.throws(()=>catalogSourceFieldToCurrentField(current,'body.0.paragraphs.12'),/removed source paragraph/);
 const original=restoreCatalogCopyEdits(raw);
 assert.deepEqual(applyCatalogCleanup(applyCatalogCopyEdits(original)).body,applyCatalogCopyEdits(applyCatalogCleanup(original)).body);
 const drift=structuredClone(raw);drift.body[0].paragraphs[13]='different credit';
 assert.throws(()=>applyCatalogCleanup(drift),/cleanup source changed/);
});
