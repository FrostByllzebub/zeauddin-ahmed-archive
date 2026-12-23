import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
// These assertions cover the manuscript before presentation trimming.
import {editorialRecords as articles, catalogSourceRecords} from '../lib/articles';
import {applyCatalogCleanup} from '../lib/catalog-cleanup';
import {applyCatalogProvenance} from '../lib/catalog-provenance';
import {applyRecoveredPublisherSource} from '../lib/recovered-publisher-sources';
import {exactPublicationDate} from '../lib/publication-dates';
import {applyRecoveredPublicationDate} from '../lib/recovered-publication-dates';
import {applyArticleSeriesTitle} from '../lib/article-series';
import {applyVerifiedArchivedSource, articleSourceLink} from '../lib/verified-archived-sources';
import verified from '../reports/catalog-quality-2026-12/verified-archived-source-links.json' with {type: 'json'};

test('verified replay links preserve every field except source URLs and preserve frozen intake', () => {
  assert.equal(verified.entries.length, 70);
  for (const entry of verified.entries) {
    const frozen = catalogSourceRecords.find(a => a.slug === entry.slug)!;
    const snapshot = structuredClone(frozen);
    const base = applyRecoveredPublisherSource(applyCatalogProvenance(applyCatalogCleanup(frozen)));
    const actual = applyVerifiedArchivedSource(base);
    assert.deepEqual(Object.keys(entry.after).sort(), ['displayOriginalUrl', 'originalUrl']);
    assert.deepEqual(actual, {...base, ...entry.after});
    assert.deepEqual(articles.find(a => a.slug === entry.slug), applyArticleSeriesTitle(applyRecoveredPublicationDate(actual)));
    assert.deepEqual(frozen, snapshot);
    if (base.originalUrl) assert.equal(actual.originalUrl, base.originalUrl);
    const report = JSON.parse(fs.readFileSync('reports/catalog-quality-2026-12/' + entry.evidence.checkpoint, 'utf8'));
    const evidence = (report.articles ?? [report]).find((r: {slug: string}) => r.slug === entry.slug);
    assert.equal(evidence.archivedUrl, entry.evidence.archivedUrl);
    assert.equal(evidence.htmlSha256 ?? evidence.archivedHtmlSha256, entry.evidence.htmlSha256);
    if (evidence.htmlEvidence) assert.equal(createHash('sha256').update(fs.readFileSync(evidence.htmlEvidence)).digest('hex'), entry.evidence.htmlSha256, 'Raw publisher evidence bytes changed');
  }
});

test('archived source mapping rejects identity drift and never overwrites a different display choice', () => {
  for (const entry of verified.entries) {
    const frozen = catalogSourceRecords.find(a => a.slug === entry.slug)!;
    const base = applyRecoveredPublisherSource(applyCatalogProvenance(applyCatalogCleanup(frozen)));
    for (const field of ['title', 'author', 'publication', 'publishedAt', 'originalUrl'] as const) {
      assert.throws(() => applyVerifiedArchivedSource({...base, [field]: 'unrecorded change'}), /identity drift/);
    }
    assert.throws(() => applyVerifiedArchivedSource({...base, displayOriginalUrl: 'https://example.com/'}), /presentation drift/);
    assert.throws(() => applyVerifiedArchivedSource({...base, hideOriginalSource: true}), /presentation drift/);
  }
});

test('source labels distinguish archive copies and preserve the owner-hidden source', () => {
  const archived = articles.find(a => a.slug === verified.entries[0].slug)!;
  assert.equal(articleSourceLink(archived)?.label, 'সংরক্ষিত মূল পাতা');
  assert.equal(articleSourceLink(archived)?.isArchived, true);
  const hidden = articles.find(a => a.slug === '2023-12-16-transgender-o-shomajer-drishtibhongi')!;
  assert.equal(hidden.hideOriginalSource, true);
  assert.equal(articleSourceLink(hidden), undefined);
  const unknownDay = articles.find(a => a.slug === '2019-01-01-prkiya-shastiyogy-apradh-ny')!;
  assert.equal(exactPublicationDate(unknownDay), undefined, 'Archive replay must not invent an online publication day');
  assert.equal(articleSourceLink({originalUrl: '', displayOriginalUrl: ''}), undefined);
  assert.deepEqual(articleSourceLink({originalUrl: 'https://sangbad.net/news/19510/'}), {
    url: 'https://sangbad.net/news/19510/', isArchived: false, label: 'মূল পাতা',
  });
});

test('institutional PDF copy has an explicit library label and does not invent an original publisher URL', () => {
  const article = articles.find(a => a.slug === '2024-01-21-dwadash-jatiyo-shongshod-nirbachoner-ekrarnama')!;
  assert.equal(article.originalUrl, '');
  assert.equal(article.publishedAt, '2024-01-21');
  assert.deepEqual(articleSourceLink(article), {
    url: 'https://library.parliament.gov.bd:8081/news_file/8bb0606899bc31d234eede803e967af741336b4245928443eabf32ac1d94f3a0.pdf',
    isArchived: false, label: 'গ্রন্থাগারে সংরক্ষিত কপি',
  });
  assert.equal(articleSourceLink({...article, hideOriginalSource: true}), undefined);
});
