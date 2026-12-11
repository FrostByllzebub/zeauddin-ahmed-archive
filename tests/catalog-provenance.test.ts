import test from 'node:test';
import assert from 'node:assert/strict';
import {articles,catalogSourceRecords} from '../lib/articles';
import {applyCatalogProvenance} from '../lib/catalog-provenance';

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
