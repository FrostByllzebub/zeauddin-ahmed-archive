import {getRepublications} from '../lib/publication-history';
import test from 'node:test';
import assert from 'node:assert/strict';
// These assertions cover the manuscript before presentation trimming.
import {editorialRecords as articles, catalogSourceRecords} from '../lib/articles';
import {applyRecoveredPublicationDate} from '../lib/recovered-publication-dates';
import {exactPublicationDate} from '../lib/publication-dates';
import {applyVerifiedArchivedSource} from '../lib/verified-archived-sources';
import {applyCatalogProvenance} from '../lib/catalog-provenance';
import confirmedEditions from '../reports/catalog-quality-2026-12/owner-edition-confirmation-223.json' with {type: 'json'};
import {applyCatalogCleanup} from '../lib/catalog-cleanup';

test('owner-confirmed Bhonta date keeps the manuscript and stable URL while separating the printed edition', () => {
  const source = catalogSourceRecords.find(a => a.slug === '2021-10-24-bhonta-anubhuti-chai')!;
  const snapshot = structuredClone(source);
  const base = applyVerifiedArchivedSource(applyCatalogProvenance(applyCatalogCleanup(source)));
  const actual = applyRecoveredPublicationDate(base);
  assert.deepEqual(actual, {...base, publishedAt: '2021-10-23', publishedDateLabel: '২৩ অক্টোবর ২০২১', printedPublishedAt: '2021-10-24'});
  assert.deepEqual(articles.find(a => a.slug === source.slug), actual);
  assert.deepEqual(source, snapshot);
  assert.equal(actual.body[0].paragraphs[0], 'আজ রবিবার, ২৪ অক্টোবর, ২০২১; দৈনিক সংবাদে আমার লেখা উপসম্পাদকীয়:');
  assert.equal(exactPublicationDate(actual), '2021-10-23');
  for (const field of ['title', 'author', 'publication', 'publishedAt', 'publishedDateLabel', 'printedPublishedAt', 'originalUrl'] as const) {
    assert.throws(() => applyRecoveredPublicationDate({...base, [field]: 'unverified'}), /source drift/);
  }
});

const cases = [
  {slug: '2018-01-01-kmiuniti-pulishing', date: '2018-01-21', label: '২১ জানুয়ারি ২০১৮'},
  {slug: '2018-01-01-ftoyabajir-yupkashthe-bli', date: '2018-01-07', label: '৭ জানুয়ারি ২০১৮'},
  {slug: '2018-01-01-shirchchhede-jllader-abhab', date: '2018-01-28', label: '২৮ জানুয়ারি ২০১৮'},
];
for (const {slug, date, label} of cases) {
test('primary publisher day preserves manuscript and URL: ' + slug, () => {
  const source = catalogSourceRecords.find(a => a.slug === slug)!;
  const frozen = structuredClone(source);
  const actual = applyRecoveredPublicationDate(source);
  assert.deepEqual(actual, {...source, publishedAt: date, publishedDateLabel: label});
  assert.deepEqual(articles.find(a => a.slug === slug), applyRecoveredPublicationDate(applyVerifiedArchivedSource(source)));
  assert.deepEqual(source, frozen);
  assert.equal(exactPublicationDate(source), undefined);
  assert.equal(exactPublicationDate(actual), date);
});

test('recovered day rejects conflicting identity and manuscript: ' + slug, () => {
  const source = catalogSourceRecords.find(a => a.slug === slug)!;
  for (const field of ['title', 'author', 'publication', 'publishedAt', 'publishedDateLabel'] as const) {
    assert.throws(() => applyRecoveredPublicationDate({...source, [field]: 'unverified'}), /source drift/);
  }
  assert.throws(() => applyRecoveredPublicationDate({...source, body: []}), /evidence drift/);
});
}
test('articles without recovered dates retain their original precision', () => {
  for (const a of catalogSourceRecords.filter(a => a.slug !== '2021-10-24-bhonta-anubhuti-chai' && !confirmedEditions.articles.some(e => e.slug === a.slug) && !cases.some(c => c.slug === a.slug) && a.slug !== '2021-01-17-capitol-hile-hamla-markin-gonotantrer-sankat' && a.slug !== '2024-07-27-kota-niye-supreme-court-er-ray' && a.slug !== '2023-08-04-chapano-takay-mulyosphiti')) assert.equal(applyRecoveredPublicationDate(a), a);
});

for (const edition of confirmedEditions.articles) {
  test('confirmed online and print days preserve manuscript, source links and stable slug: ' + edition.slug, () => {
    const source = catalogSourceRecords.find(a => a.slug === edition.slug)!;
    const snapshot = structuredClone(source);
    const base = applyVerifiedArchivedSource(applyCatalogProvenance(source));
    const actual = applyRecoveredPublicationDate(base);
    assert.deepEqual(actual, {...base, publishedAt: edition.onlineDate, publishedDateLabel: edition.onlineLabel, printedPublishedAt: edition.printedDate});
    assert.equal(exactPublicationDate(actual), edition.onlineDate);
    assert.deepEqual(articles.find(a => a.slug === source.slug), actual);
    assert.deepEqual(source, snapshot);
    for (const field of ['title', 'author', 'publication', 'publishedAt', 'publishedDateLabel', 'printedPublishedAt', 'originalUrl'] as const) {
      assert.throws(() => applyRecoveredPublicationDate({...base, [field]: 'unverified'}), /source drift/);
    }
  });
}

test('owner-confirmed Capitol online day retains the print day privately and stable manuscript URL', () => {
  const source = catalogSourceRecords.find(a => a.slug === '2021-01-17-capitol-hile-hamla-markin-gonotantrer-sankat')!;
  const snapshot = structuredClone(source);
  const base = applyVerifiedArchivedSource(applyCatalogProvenance(source));
  const actual = applyRecoveredPublicationDate(base);
  assert.deepEqual(actual, {...base, publishedAt: '2021-01-16', publishedDateLabel: '১৬ জানুয়ারি ২০২১', printedPublishedAt: '2021-01-17'});
  assert.deepEqual(articles.find(a => a.slug === source.slug), actual);
  assert.deepEqual(source, snapshot);
  assert.equal(exactPublicationDate(actual), '2021-01-16');
  for (const field of ['title', 'author', 'publication', 'publishedAt', 'publishedDateLabel', 'printedPublishedAt'] as const) {
    assert.throws(() => applyRecoveredPublicationDate({...base, [field]: 'unverified'}), /source drift/);
  }
  assert.throws(() => applyRecoveredPublicationDate({...base, body: []}), /evidence drift/);
});

test('owner-confirmed quota print date does not replace the online day or article text', () => {
  const source = catalogSourceRecords.find(a => a.slug === '2024-07-27-kota-niye-supreme-court-er-ray')!;
  const snapshot = structuredClone(source);
  const base = applyCatalogProvenance(source);
  const actual = applyRecoveredPublicationDate(base);
  assert.deepEqual(actual, {...base, printedPublishedAt: '2024-07-28'});
  assert.deepEqual(articles.find(a => a.slug === source.slug), actual);
  assert.deepEqual(source, snapshot);
  assert.equal(exactPublicationDate(actual), '2024-07-27');
  assert(actual.authorNote.includes('owner explicitly confirmed'));
  assert(!actual.authorNote.includes('Printed edition date is unknown'));
  for (const field of ['title', 'author', 'publication', 'publishedAt', 'publishedDateLabel', 'printedPublishedAt'] as const) {
    assert.throws(() => applyRecoveredPublicationDate({...base, [field]: 'unverified'}), /source drift/);
  }
});

test('owner-confirmed newspaper editions keep the primary date distinct and preserve the linked republication', () => {
  const source = catalogSourceRecords.find(a => a.slug === '2023-08-04-chapano-takay-mulyosphiti')!;
  const snapshot = structuredClone(source);
  const base = applyCatalogProvenance(source);
  const actual = applyRecoveredPublicationDate(base);
  assert.deepEqual(actual, {...base, publication: 'সংবাদ', publishedAt: '2023-07-31', publishedDateLabel: '৩১ জুলাই ২০২৩', originalUrl: ''});
  assert.deepEqual(articles.find(a => a.slug === source.slug), actual);
  assert.deepEqual(source, snapshot);
  assert.equal(exactPublicationDate(actual), '2023-07-31');
  assert.equal(actual.printedPublishedAt, undefined);
  assert.deepEqual(getRepublications(source.slug).filter(e => e.publication === 'দৈনিক বাংলা'), [{title: 'ছাপানো টাকায় মূল্যস্ফীতি', publication: 'দৈনিক বাংলা', publishedAt: '2023-08-01', publishedDateLabel: '১ আগস্ট ২০২৩', originalUrl: source.originalUrl}]);
  for (const field of ['title', 'author', 'publication', 'publishedAt', 'publishedDateLabel', 'printedPublishedAt', 'originalUrl'] as const) {
    assert.throws(() => applyRecoveredPublicationDate({...base, [field]: 'unverified'}), /source drift/);
  }
});
