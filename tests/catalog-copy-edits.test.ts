import test from 'node:test';
import assert from 'node:assert/strict';
import {articles} from '../lib/articles';
import {applyCatalogCopyEdits,restoreCatalogCopyEdits} from '../lib/catalog-copy-edits';
test('owner-approved author spelling is consistent without altering historical evidence',()=>{
 assert(articles.every(a=>a.author==='জিয়াউদ্দীন আহমেদ'));
 for(const a of articles)assert.deepEqual(applyCatalogCopyEdits(restoreCatalogCopyEdits(a)),a);
 const a=articles.find(a=>a.slug==='2023-06-17-jatiyo-bajet-2023-2024')!;
 assert.throws(()=>applyCatalogCopyEdits({...restoreCatalogCopyEdits(a),author:'unapproved name'}));
});
