import test from 'node:test';
import assert from 'node:assert/strict';
import {articles, catalogSourceRecords} from '../lib/articles';
import {applyRecoveredPublicationDate} from '../lib/recovered-publication-dates';
import {exactPublicationDate} from '../lib/publication-dates';

const slug = '2018-01-01-kmiuniti-pulishing';
test('primary publisher day resolves year-only precision without changing manuscript or URL', () => {
  const source = catalogSourceRecords.find(a => a.slug === slug)!;
  const frozen = structuredClone(source);
  const actual = applyRecoveredPublicationDate(source);
  assert.deepEqual(actual, {...source, publishedAt: '2018-01-21', publishedDateLabel: '২১ জানুয়ারি ২০১৮'});
  assert.deepEqual(articles.find(a => a.slug === slug), actual);
  assert.deepEqual(source, frozen);
  assert.equal(exactPublicationDate(source), undefined);
  assert.equal(exactPublicationDate(actual), '2018-01-21');
});

test('recovered day rejects conflicting identity, precision and manuscript evidence', () => {
  const source = catalogSourceRecords.find(a => a.slug === slug)!;
  for (const field of ['title', 'author', 'publication', 'publishedAt', 'publishedDateLabel'] as const) {
    assert.throws(() => applyRecoveredPublicationDate({...source, [field]: 'unverified'}), /source drift/);
  }
  assert.throws(() => applyRecoveredPublicationDate({...source, body: []}), /evidence drift/);
  for (const a of catalogSourceRecords.filter(a => a.slug !== slug)) assert.equal(applyRecoveredPublicationDate(a), a);
});
