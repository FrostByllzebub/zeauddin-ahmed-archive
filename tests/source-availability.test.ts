import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {articles} from '../lib/articles';
import {articleSourceLink} from '../lib/verified-archived-sources';
import {brokenSourceUrls} from '../lib/brokenSourceUrls';
import verified from '../reports/catalog-quality-2026-12/verified-unavailable-source-links-249.json' with {type: 'json'};

test('wrong-page source suppression requires preserved exact-response evidence and matching catalog URL', () => {
  assert.equal(verified.entries.length, 28);
  for (const entry of verified.entries) {
    const article = articles.find(article => article.slug === entry.slug)!;
    assert(article);
    assert.equal(article.originalUrl, entry.originalUrl);
    assert.equal(article.title, entry.catalogTitle);
    assert.equal(entry.status, 200);
    assert.equal(entry.pageTitle, 'মতামত | সংবাদ');
    assert.deepEqual(entry.canonicals, ['https://sangbad.net/opinion/']);
    assert.deepEqual(entry.ogUrls, entry.canonicals);
    assert.deepEqual(entry.ogTypes, ['website']);
    assert.deepEqual(entry.mainArticleHeadlines, []);
    assert.equal(createHash('sha256').update(fs.readFileSync(entry.snapshotPath)).digest('hex'), entry.sha256);
    assert.equal(articleSourceLink(article), undefined);
  }
});

test('verified display source survives a failed publisher URL and owner hiding always wins', () => {
  const originalUrl = verified.entries[0].originalUrl;
  for (const displayOriginalUrl of [
    'https://web.archive.org/web/20211024153332/http://sangbad.net.bd/opinion/post-editorial/44970/',
    'https://library.parliament.gov.bd:8081/news_file/example.pdf',
  ]) {
    assert.equal(articleSourceLink({originalUrl, displayOriginalUrl})?.url, displayOriginalUrl);
    assert.equal(articleSourceLink({originalUrl, displayOriginalUrl, hideOriginalSource: true}), undefined);
  }
});

test('network uncertainty and the owner-recovered Bangladesh Pratidin source are not falsely hidden', () => {
  for (const originalUrl of [
    'https://www.bd-pratidin.com/printnews/615927',
    'https://print.thesangbad.net/opinion/post-editorial/মাশরাফি+ভোট+প্রার্থী-42361/',
    'https://print.thesangbad.net/opinion/post-editorial/স্বাস্থ্য+খাতের+স্বীকৃতি-9200/',
  ]) {
    assert.equal(brokenSourceUrls.has(originalUrl), false);
    assert.equal(articleSourceLink({originalUrl})?.url, originalUrl);
  }
});
