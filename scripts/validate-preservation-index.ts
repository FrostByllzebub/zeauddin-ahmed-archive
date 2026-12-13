import fs from 'node:fs';
import assert from 'node:assert/strict';
import {articles} from '../lib/articles';
import {getRepublications} from '../lib/publication-history';
import {validatePreservationIndex, validatePendingCaptureEvidence, type PreservationIndex} from './source-preservation-index';

const index = JSON.parse(fs.readFileSync('public/source-preservation-status.json', 'utf8')) as PreservationIndex;
const editions = articles.flatMap(a => getRepublications(a.slug).map(e => ({slug: a.slug, originalUrl: e.originalUrl})));
const summary = validatePreservationIndex(index, articles, editions);
for (const record of [...index.records, ...(index.additionalPublications ?? [])]) {
  if (record.status === 'pending_capture') {
    assert(fs.existsSync(record.evidenceCheckpoint!), 'Missing pending-capture evidence: ' + record.slug);
    validatePendingCaptureEvidence(record, JSON.parse(fs.readFileSync(record.evidenceCheckpoint!, 'utf8')));
  }
}
console.log('Preservation coverage gate passed: ' + JSON.stringify(summary));
