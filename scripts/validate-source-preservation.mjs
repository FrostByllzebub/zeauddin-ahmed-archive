import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {articles} from '../lib/articles.ts';
import {getRepublications} from '../lib/publication-history.ts';
import {validatePreservationIndex, validatePendingCaptureEvidence} from './source-preservation-index.ts';

const manifest = JSON.parse(fs.readFileSync('preservation/manifest.json', 'utf8'));
const live = JSON.parse(fs.readFileSync('public/source-preservation-status.json', 'utf8'));
const editions = articles.flatMap(a => getRepublications(a.slug).map(e => ({slug: a.slug, originalUrl: e.originalUrl})));
const coverage = validatePreservationIndex(live, articles, editions);
assert.equal(manifest.schemaVersion, 2, 'Refresh the preservation manifest schema');
assert.equal(manifest.catalogArticles, articles.length, 'Catalog changed: refresh preservation audit');
assert.equal(manifest.articlesWithoutOriginalUrl, articles.filter(a => !a.originalUrl).length);
const sources = articles.filter(a => a.originalUrl);
assert.equal(manifest.records.length, sources.length, 'Every primary source needs an audit result');
assert.equal(manifest.knownPrimarySourceUrls, sources.length, 'Manifest primary URL count is stale');
assert.equal(manifest.inventoriedPrimarySourceUrls, sources.length, 'Manifest coverage count is stale');
assert.equal(manifest.checkedSourceUrls, manifest.records.filter(r => r.status !== 'pending_capture').length, 'Manifest completed-outcome count is stale');
const root = path.resolve('preservation/originals') + path.sep;
let assetsVerified = 0;
function verifyAsset(asset) {
  const target = path.resolve(asset.path);
  assert(target.startsWith(root), 'Invalid preservation asset path');
  const bytes = fs.readFileSync(target);
  assert.equal(bytes.length, asset.bytes, 'Changed preservation asset size: ' + asset.path);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256, 'Changed source capture: ' + asset.path);
  assetsVerified++;
}
function verifyCapture(record) {
  assert(record.pdf && record.screenshot && record.assets?.length >= 3, 'Capture pair or provenance missing: ' + record.slug);
  assert(record.assets.some(a => a.path === record.pdf) && record.assets.some(a => a.path === record.screenshot), 'Capture pair lacks hashes');
  for (const asset of record.assets) verifyAsset(asset);
  assert(fs.readFileSync(record.pdf).subarray(0, 5).equals(Buffer.from('%PDF-')), 'Invalid preserved PDF');
  const image = fs.readFileSync(record.screenshot);
  assert(image.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ||
    image.subarray(0, 3).equals(Buffer.from([255,216,255])) ||
    (image.subarray(0, 4).toString() === 'RIFF' && image.subarray(8, 12).toString() === 'WEBP'), 'Invalid preserved screenshot');
}
function verifyCatalogIdentity(record) {
  const article = articles.find(a => a.slug === record.slug);
  assert(article, 'Preservation article no longer in catalog');
  assert.deepEqual(record.catalogIdentity, {title: article.title, author: article.author, publication: article.publication,
    onlineDate: article.publishedDateLabel.includes('অনির্দিষ্ট') ? null : article.publishedAt,
    publishedDateLabel: article.publishedDateLabel, printedDate: article.printedPublishedAt ?? null},
    'Current preservation catalog metadata drift: ' + record.slug);
}
const slugs = new Set();
const counts = {captured: 0, article_not_visible: 0, blocked: 0, pending_capture: 0};
for (const record of manifest.records) {
  assert(!slugs.has(record.slug), 'Duplicate primary preservation record'); slugs.add(record.slug);
  assert.equal(sources.find(a => a.slug === record.slug)?.originalUrl, record.url, 'Original primary URL changed');
  verifyCatalogIdentity(record);
  const publicRecord = live.records.find(r => r.slug === record.slug);
  assert(publicRecord && publicRecord.url === record.url && publicRecord.status === record.status, 'Public preservation status drift');
  assert(Object.hasOwn(counts, record.status), 'Unrecognized preservation outcome'); counts[record.status]++;
  if (record.status === 'captured') verifyCapture(record);
  if (record.status === 'pending_capture') {
    assert(record.reason && record.evidenceCheckpoint, 'Pending capture requires evidence');
    assert(fs.existsSync(record.evidenceCheckpoint), 'Pending capture evidence not found');
    validatePendingCaptureEvidence(record, JSON.parse(fs.readFileSync(record.evidenceCheckpoint, 'utf8')));
  }
}
const additional = manifest.additionalPublications ?? [];
assert.equal(additional.length, (live.additionalPublications ?? []).length, 'Additional publication inventory drift');
for (const record of additional) {
  assert(editions.some(e => e.slug === record.slug && e.originalUrl === record.url), 'Additional publisher is not recorded in publication history');
  verifyCatalogIdentity(record);
  const publication = getRepublications(record.slug).find(e => e.originalUrl === record.url);
  assert.equal(record.publication, publication.publication, 'Additional publisher name drift');
  assert.equal(record.date, publication.publishedAt, 'Additional publisher date drift');
  const publicRecord = live.additionalPublications.find(r => r.slug === record.slug && r.url === record.url);
  assert(publicRecord && publicRecord.status === record.status, 'Additional public status drift');
  assert.equal(record.status, 'captured'); verifyCapture(record);
}
for (const record of [...manifest.records, ...additional]) {
  for (const edition of record.editions ?? []) {
    assert.equal(edition.status, 'captured');
    assert(edition.visibleText && edition.publisherImage, 'Language/republication edition evidence missing');
    verifyCapture({...edition, slug: record.slug});
  }
}
for (const [status, count] of Object.entries(counts)) assert.equal(manifest.summary[status], count, 'Manifest summary drift: ' + status);
assert.equal(manifest.summary.additionalPublicationsCaptured, additional.length);
if (manifest.previousManifest) {
  const target = path.resolve(manifest.previousManifest.path);
  assert(target.startsWith(path.resolve('preservation/history') + path.sep), 'Invalid historical manifest path');
  assert.equal(createHash('sha256').update(fs.readFileSync(target)).digest('hex'), manifest.previousManifest.sha256, 'Historical manifest changed');
}
console.log('Source preservation passed: ' + JSON.stringify({...coverage, assetsVerified,
  primaryCaptured: counts.captured, pendingCaptures: counts.pending_capture}));
