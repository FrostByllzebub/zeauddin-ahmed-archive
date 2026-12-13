import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePreservationIndex, validatePendingCaptureEvidence, type PreservationIndex} from '../scripts/source-preservation-index';

const articles = [
  {slug: 'captured', originalUrl: 'https://publisher.example/one'},
  {slug: 'pending', originalUrl: 'https://publisher.example/two'},
  {slug: 'unknown', originalUrl: ''},
];
function fixture(): PreservationIndex {
  return {schemaVersion: 2, catalogArticles: 3, originalUrls: 2, withoutOriginalUrl: 1,
    preserved: 1, articleNotVisible: 0, blocked: 0, pendingCapture: 1,
    capturedPrimarySources: 1, capturedAdditionalPublications: 0, inventoriedUrls: 2,
    currentOriginalUrlsWithPreservationEntry: 2, currentOriginalUrlsWithoutPreservationEntry: 0,
    records: [
      {slug: 'captured', url: articles[0].originalUrl, status: 'captured', checkedAt: '2026-12-13'},
      {slug: 'pending', url: articles[1].originalUrl, status: 'pending_capture', checkedAt: '2026-12-13',
        reason: 'Verified archived page awaits its first capture after documented rate limiting.',
        evidenceCheckpoint: 'reports/catalog-quality-2026-12/remaining-archive-capture-queue-271.json'},
    ]};
}

test('preservation coverage distinguishes documented pending capture from a completed capture', () => {
  assert.deepEqual(validatePreservationIndex(fixture(), articles),
    {articles: 3, primarySources: 2, capturedArticles: 1, pendingCaptures: 1, additionalPublications: 0});
});

test('a new publisher URL cannot publish with an unrecorded preservation outcome', () => {
  const index = fixture();
  index.catalogArticles = 4; index.originalUrls = 3;
  assert.throws(() => validatePreservationIndex(index, [...articles,
    {slug: 'new-column', originalUrl: 'https://publisher.example/new'}]), /Every primary URL/);
  assert.throws(() => validatePreservationIndex(fixture(), articles.map(a => a.slug === 'captured'
    ? {...a, originalUrl: 'https://publisher.example/changed'} : a)), /URL drift/);
});

test('duplicate outcomes and misleading completion counters fail the preservation gate', () => {
  const duplicate = fixture(); duplicate.records[1] = {...duplicate.records[0]};
  assert.throws(() => validatePreservationIndex(duplicate, articles), /Duplicate preservation outcome/);
  const claimedComplete = fixture(); claimedComplete.preserved = 2;
  assert.throws(() => validatePreservationIndex(claimedComplete, articles), /Captured-article count/);
  const stale = fixture(); stale.pendingCapture = 0;
  assert.throws(() => validatePreservationIndex(stale, articles), /Pending-capture count/);
  for (const field of ['capturedPrimarySources', 'capturedAdditionalPublications', 'inventoriedUrls',
    'currentOriginalUrlsWithPreservationEntry', 'currentOriginalUrlsWithoutPreservationEntry'] as const) {
    const drift = fixture(); drift[field]++;
    assert.throws(() => validatePreservationIndex(drift, articles), /stale|Untracked/);
  }
});

test('a pending capture needs a reason and a traversal-free evidence checkpoint', () => {
  const unexplained = fixture(); unexplained.records[1].reason = '';
  assert.throws(() => validatePreservationIndex(unexplained, articles), /concrete reason/);
  const unsafe = fixture(); unsafe.records[1].evidenceCheckpoint = 'reports/../../private.json';
  assert.throws(() => validatePreservationIndex(unsafe, articles), /safe evidence path/);
});

test('a verified alternate edition remains preserved without inventing a primary publisher URL', () => {
  const index = fixture();
  index.additionalPublications = [{slug: 'unknown', url: 'https://other.example/edition',
    status: 'captured', checkedAt: '2026-12-13'}];
  index.preserved = 2;
  index.capturedAdditionalPublications = 1; index.inventoriedUrls = 3;
  const editions = [{slug: 'unknown', originalUrl: 'https://other.example/edition'}];
  assert.equal(validatePreservationIndex(index, articles, editions).additionalPublications, 1);
  assert.equal(articles[2].originalUrl, '');
  assert.throws(() => validatePreservationIndex(index, articles, []), /Unverified additional publication/);
});

test('an existing queue file cannot justify a different or missing publisher source', () => {
  const record = fixture().records[1];
  validatePendingCaptureEvidence(record, {records: [{slug: record.slug, originalUrl: record.url}]});
  assert.throws(() => validatePendingCaptureEvidence(record, {records: []}), /exact source/);
  assert.throws(() => validatePendingCaptureEvidence(record, {records: [{slug: record.slug,
    originalUrl: 'https://publisher.example/different'}]}), /exact source/);
});
