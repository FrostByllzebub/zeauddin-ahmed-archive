import type { QualityLedger } from './quality-report-types';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {articles} from '../lib/articles';
// Use only AFTER actually reading all paragraphs, headings, title and caption.
// This records a review decision; it does not perform or infer proofreading.
const [slug,count,notes]=process.argv.slice(2);
assert(slug&&count&&notes,'Usage: record-quality-review.ts <slug> <paragraphs-read> <review-notes>');
const article=articles.find(a=>a.slug===slug);assert(article,'Unknown canonical identity');
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
const paragraphs=article.body.flatMap((s,si)=>s.paragraphs.map((p,pi)=>({field:`body.${si}.paragraphs.${pi}`,sha256:hash(p)})));
assert.equal(Number(count),paragraphs.length,'Must explicitly confirm the full paragraph count');
const file='reports/catalog-quality-2026-12/ledger.json';const ledger=JSON.parse(fs.readFileSync(file,'utf8')) as QualityLedger;
const row=ledger.records.find((r)=>r.slug===slug);assert(row&&!row.consolidatedInto);assert.equal(row.unresolved.length,0,'Resolve or document uncertainty before closing a read');
row.proofreading=row.changes.length?'reviewed-corrected':'reviewed-no-change';
row.paragraphCount=paragraphs.length;row.reviewedParagraphs=paragraphs;
row.proofreadingEvidence={reviewedAt:new Date().toISOString(),titleAndCaptionReviewed:true,titleSha256:hash(article.title),captionSha256:hash(article.heroCaption),headings:article.body.map((s,i)=>({section:i,sha256:hash(s.heading??'')})),notes:[notes]};
fs.writeFileSync(file,JSON.stringify(ledger,null,2)+'\n');
console.log(JSON.stringify({slug,paragraphs:paragraphs.length,status:row.proofreading}));
