import test from 'node:test';
import assert from 'node:assert/strict';
import {articleDescription} from '../lib/article-seo';
import {articles} from '../lib/articles';
import {publicationArtifacts} from '../scripts/publication-artifacts';
import {normalizeSearchText} from '../lib/search-normalization';

test('Bengali descriptions retain complete graphemes and word boundaries',()=>{
 const text='বাংলাদেশের অর্থনীতি ও মানুষের প্রত্যাশা '.repeat(30).trim();
 const description=articleDescription({title:'শিরোনাম',body:[{paragraphs:[text]}]});
 assert(description.endsWith('…'));
 const prefix=description.slice(0,-1);
 assert(text.startsWith(prefix+' '));
 assert([...new Intl.Segmenter('bn',{granularity:'grapheme'}).segment(description)].length<=160);
 assert.equal(articleDescription({title:'শিরোনাম',body:[]}), 'শিরোনাম');
 for(const a of articles)assert(articleDescription(a).trim().length>0,a.slug);
});
test('sitemap does not mislabel historical publication dates as page updates',()=>{
 const xml=publicationArtifacts().get('public/sitemap.xml')!;
 assert(!xml.includes('<lastmod>'));
 for(const a of articles)assert(xml.includes('/articles/'+a.slug));
});
test('documented spelling variants are equivalent for retrieval',()=>{
 assert.equal(normalizeSearchText('টাঁকশালের'),normalizeSearchText('টাকশালের'));
 assert.equal(normalizeSearchText('কাওয়্যা'),normalizeSearchText('কাউয়া'));
 assert.notEqual(normalizeSearchText('কাক'),normalizeSearchText('কাউয়া'));
});
