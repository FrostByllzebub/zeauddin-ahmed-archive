import test from 'node:test';
import assert from 'node:assert/strict';
import {articles, catalogSourceRecords} from '../lib/articles';
import {applyRecoveredPublisherSource} from '../lib/recovered-publisher-sources';

const slug = '2026-10-04-mrityu-niye-ullasher-amanobik-shongskriti';

test('recovered Sangbad source fills missing URL and preserves all manuscript fields', () => {
  const source = catalogSourceRecords.find(a => a.slug === slug)!;
  const snapshot = structuredClone(source);
  const expected = {...source, originalUrl: 'https://sangbad.net/news/19510/'};
  assert.equal(source.originalUrl, '');
  assert.deepEqual(applyRecoveredPublisherSource(source), expected);
  assert.deepEqual(articles.find(a => a.slug === slug), expected);
  assert.deepEqual(source, snapshot);
});

test('recovered source rejects identity drift and replacement of an existing source', () => {
  const source = catalogSourceRecords.find(a => a.slug === slug)!;
  for (const field of ['title', 'publication', 'publishedAt'] as const) {
    assert.throws(() => applyRecoveredPublisherSource({...source, [field]: 'unverified'}), /source drift/);
  }
  assert.throws(() => applyRecoveredPublisherSource({...source, originalUrl: 'https://example.com/'}), /replace an existing URL/);
  for (const article of catalogSourceRecords.filter(a => a.slug !== slug)) {
    assert.equal(applyRecoveredPublisherSource(article), article);
  }
});
