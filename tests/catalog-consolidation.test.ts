import test from 'node:test';
import assert from 'node:assert/strict';
import {articles,catalogSourceRecords} from '../lib/articles';
import {consolidatedArticles} from '../lib/consolidated-articles';
import {legacyArticleSlugs} from '../lib/articleRedirects';
import {publicationArtifacts} from '../scripts/publication-artifacts';
import {applyCatalogCleanup} from '../lib/catalog-cleanup';
import {restoreCatalogCopyEdits} from '../lib/catalog-copy-edits';
import {parseReaderState} from '../lib/reader-state';
test('consolidated duplicate retains its source but only one public identity',()=>{
 const output=publicationArtifacts();
 for(const [alias,canonical] of Object.entries(consolidatedArticles)){
  const source=catalogSourceRecords.find(a=>a.slug===alias)!,target=articles.find(a=>a.slug===canonical)!;
  assert(source&&target);assert.deepEqual(applyCatalogCleanup({...source,slug:canonical}).body,restoreCatalogCopyEdits(target).body);assert.equal(source.title,target.title);
  assert.equal(source.body[0].paragraphs.length,13);
  assert.equal(target.body[0].paragraphs.length,7);
  assert.deepEqual(restoreCatalogCopyEdits(target).body[0].paragraphs,source.body[0].paragraphs.slice(3,10));
  assert(!articles.some(a=>a.slug===alias));assert.equal(legacyArticleSlugs[alias],canonical);
  assert(output.get('public/_redirects')!.includes(`/articles/${alias} /articles/${canonical} 301`));
  assert(!output.get('public/sitemap.xml')!.includes(`/articles/${alias}</loc>`));
  assert(!output.get('lib/archiveMetadata.ts')!.includes('"slug": "'+alias+'"'));
 }
});
test('saved articles and resume links survive duplicate consolidation',()=>{
 const [alias,canonical]=Object.entries(consolidatedArticles)[0];
 const state=parseReaderState(JSON.stringify({saved:[alias,canonical],last:{slug:alias,title:'আমেরিকাকে তুষ্ট রাখা কঠিন',progress:0.4}}));
 assert.deepEqual(state.saved,[canonical]);assert.equal(state.last?.slug,canonical);assert.equal(state.last?.progress,0.4);
});
