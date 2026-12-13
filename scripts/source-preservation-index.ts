import assert from 'node:assert/strict';

export type CatalogSource = {slug: string; originalUrl: string};
export type AdditionalSource = {slug: string; originalUrl: string};
type SourceRecord = {slug: string; url: string; status: string; checkedAt: string; reason?: string; evidenceCheckpoint?: string};
export type PreservationIndex = {
  schemaVersion: number;
  catalogArticles: number; originalUrls: number; withoutOriginalUrl: number;
  preserved: number; articleNotVisible: number; blocked: number; pendingCapture: number;
  capturedPrimarySources: number; capturedAdditionalPublications: number; inventoriedUrls: number;
  currentOriginalUrlsWithPreservationEntry: number; currentOriginalUrlsWithoutPreservationEntry: number;
  records: SourceRecord[]; additionalPublications?: SourceRecord[];
};

/** Coverage is not capture completion: pending records remain explicitly pending. */
export function validatePreservationIndex(index: PreservationIndex, articles: CatalogSource[], editions: AdditionalSource[] = []) {
  const primary = articles.filter(a => a.originalUrl);
  assert.equal(index.schemaVersion, 2, 'Preservation index schema must be current');
  assert.equal(index.catalogArticles, articles.length, 'Preservation catalog count is stale');
  assert.equal(index.originalUrls, primary.length, 'Preservation source count is stale');
  assert.equal(index.withoutOriginalUrl, articles.length - primary.length, 'Unknown-source count is stale');
  assert(Array.isArray(index.records), 'Preservation records required');
  assert.equal(index.records.length, primary.length, 'Every primary URL needs a preservation outcome');
  const slugs = new Set<string>();
  const statuses = new Set(['captured', 'article_not_visible', 'blocked', 'pending_capture']);
  const inspect = (record: SourceRecord) => {
    assert(statuses.has(record.status), 'Unrecognized preservation status: ' + record.slug);
    assert(record.checkedAt && Number.isFinite(Date.parse(record.checkedAt)), 'Missing preservation check date: ' + record.slug);
    assert(['https:', 'http:'].includes(new URL(record.url).protocol), 'Invalid preserved URL: ' + record.slug);
    if (record.status === 'pending_capture') {
      assert(record.reason && record.reason.trim().length >= 20, 'Pending capture needs a concrete reason: ' + record.slug);
      assert(record.evidenceCheckpoint && /^reports\/[A-Za-z0-9_./-]+\.json$/.test(record.evidenceCheckpoint)
        && !record.evidenceCheckpoint.split('/').includes('..'), 'Pending capture needs safe evidence path: ' + record.slug);
    }
  };
  for (const record of index.records) {
    assert(!slugs.has(record.slug), 'Duplicate preservation outcome: ' + record.slug);
    slugs.add(record.slug);
    const article = primary.find(a => a.slug === record.slug);
    assert(article && article.originalUrl === record.url, 'Preservation primary URL drift: ' + record.slug);
    inspect(record);
  }
  const additional = index.additionalPublications ?? [];
  const extraKeys = new Set<string>();
  for (const record of additional) {
    const key = record.slug + '\n' + record.url;
    assert(!extraKeys.has(key), 'Duplicate additional preservation source: ' + record.slug);
    extraKeys.add(key);
    assert(editions.some(e => e.slug === record.slug && e.originalUrl === record.url), 'Unverified additional publication: ' + record.slug);
    assert(!index.records.some(r => r.slug === record.slug && r.url === record.url), 'Additional source duplicates primary');
    inspect(record);
  }
  const all = [...index.records, ...additional];
  assert.equal(index.capturedPrimarySources, index.records.filter(r => r.status === 'captured').length, 'Primary-capture count is stale');
  assert.equal(index.capturedAdditionalPublications, additional.filter(r => r.status === 'captured').length, 'Additional-capture count is stale');
  assert.equal(index.inventoriedUrls, all.length, 'Inventoried-source count is stale');
  assert.equal(index.currentOriginalUrlsWithPreservationEntry, primary.length, 'Primary coverage count is stale');
  assert.equal(index.currentOriginalUrlsWithoutPreservationEntry, 0, 'Untracked primary publisher URL');
  const capturedArticles = new Set(all.filter(r => r.status === 'captured').map(r => r.slug));
  assert.equal(index.preserved, capturedArticles.size, 'Captured-article count is stale');
  assert.equal(index.articleNotVisible, all.filter(r => r.status === 'article_not_visible').length, 'Unavailable-source count is stale');
  assert.equal(index.blocked, all.filter(r => r.status === 'blocked').length, 'Blocked-source count is stale');
  assert.equal(index.pendingCapture, all.filter(r => r.status === 'pending_capture').length, 'Pending-capture count is stale');
  return {articles: articles.length, primarySources: primary.length, capturedArticles: capturedArticles.size,
    pendingCaptures: index.pendingCapture, additionalPublications: additional.length};
}

export function validatePendingCaptureEvidence(record: {slug: string; url: string}, evidence: unknown) {
  const rows = (evidence as {records?: {slug?: string; originalUrl?: string}[]} | null)?.records;
  assert(Array.isArray(rows) && rows.some(r => r.slug === record.slug && r.originalUrl === record.url),
    'Pending capture queue does not contain this exact source: ' + record.slug);
}
