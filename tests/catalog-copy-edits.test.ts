import test from 'node:test';
import assert from 'node:assert/strict';
// These assertions cover the manuscript before presentation trimming.
import {editorialRecords as articles,catalogSourceRecords} from '../lib/articles';
import {applyCatalogCleanup,catalogSourceFieldToCurrentField} from '../lib/catalog-cleanup';
import {applyCatalogCopyEdits,restoreCatalogCopyEdits} from '../lib/catalog-copy-edits';

test('approved repeated paragraph is removed once while its complete continuation and source remain intact',()=>{
 const slug='2020-02-16-jngner-opr-astha-nei';
 const raw=catalogSourceRecords.find(a=>a.slug===slug)!,snapshot=structuredClone(raw);
 const cleaned=articles.find(a=>a.slug===slug)!;
 assert.equal(raw.body[0].paragraphs.length,9);
 assert.equal(cleaned.body[0].paragraphs.length,8);
 assert(raw.body[0].paragraphs[2].startsWith(raw.body[0].paragraphs[1]+' '));
 assert.deepEqual(cleaned.body[0].paragraphs,raw.body[0].paragraphs.filter((_,i)=>i!==1));
 assert.deepEqual(raw,snapshot);
 const drift=structuredClone(raw);drift.body[0].paragraphs[2]='A different continuation';
 assert.throws(()=>applyCatalogCleanup(drift),/duplicate cleanup source changed/);
 assert.equal(catalogSourceFieldToCurrentField(cleaned,'body.0.paragraphs.2'),'body.0.paragraphs.1');
 assert.throws(()=>catalogSourceFieldToCurrentField(cleaned,'body.0.paragraphs.1'),/removed source paragraph/);
});
test('owner-approved author spelling is consistent without altering historical evidence',()=>{
 assert(articles.every(a=>a.author==='জিয়াউদ্দীন আহমেদ'));
 for(const a of articles)assert.deepEqual(applyCatalogCopyEdits(restoreCatalogCopyEdits(a)),a);
 const a=articles.find(a=>a.slug==='2023-06-17-jatiyo-bajet-2023-2024')!;
 assert.throws(()=>applyCatalogCopyEdits({...restoreCatalogCopyEdits(a),author:'unapproved name'}));
});

test('source-coordinate edits round-trip before and after owner-requested paragraph cleanup',()=>{
 const slug='2021-12-23-amerikake-tusht-rakha-kthin-samprotik-deshkal';
 const raw=catalogSourceRecords.find(a=>a.slug===slug)!;
 const cleaned=articles.find(a=>a.slug===slug)!;
 const original=restoreCatalogCopyEdits(raw);
 const displayedOriginal=restoreCatalogCopyEdits(cleaned);
 assert.equal(raw.body[0].paragraphs.length,13);
 assert.equal(cleaned.body[0].paragraphs.length,7);
 assert.deepEqual(applyCatalogCleanup(original).body,displayedOriginal.body);
 assert.deepEqual(applyCatalogCleanup(applyCatalogCopyEdits(original)).body,applyCatalogCopyEdits(displayedOriginal).body);
 assert.equal(catalogSourceFieldToCurrentField(cleaned,'body.0.paragraphs.5'),'body.0.paragraphs.2');
 assert.throws(()=>catalogSourceFieldToCurrentField(cleaned,'body.0.paragraphs.1'),/removed source paragraph/);
 const drift={...displayedOriginal,body:displayedOriginal.body.map(section=>({...section,paragraphs:section.paragraphs.map(p=>p.replace('মাস্তানেরা বেশী নির্মূল','unexpected source wording'))}))};
 assert.throws(()=>applyCatalogCopyEdits(drift),/source drift/);
});
