import type { QualityLedger, WordingPacket, ProvenancePacket, PreservationReport } from './quality-report-types';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {articles} from '../lib/articles';
import {consolidatedArticles} from '../lib/consolidated-articles';

// Run validate-quality-ledger.ts first. This report never promotes review statuses.
const dir='reports/catalog-quality-2026-12';
const read=(name:string)=>JSON.parse(fs.readFileSync(`${dir}/${name}`,'utf8'));
const hash=(value:string)=>createHash('sha256').update(value).digest('hex');
const ledger=read('ledger.json') as QualityLedger;
const wording=read('owner-decision-packet-current.json') as WordingPacket;
const provenance=read('owner-provenance-decision-packet-258.json') as ProvenancePacket;
const preservation=JSON.parse(fs.readFileSync('public/source-preservation-status.json','utf8')) as PreservationReport;
const bySlug=new Map(articles.map(a=>[a.slug,a]));
const rows=ledger.records.filter((r)=>!consolidatedArticles[r.slug]);
const verified=(value:string)=>['verified','verified-with-documented-unknowns'].includes(value);
assert.equal(rows.length,articles.length);
let contexts=0;
for(const record of wording.records){
 const article=bySlug.get(record.slug);assert(article,`Question article missing: ${record.slug}`);
 assert.equal(hash(article.title),record.titleSha256,`Question title changed: ${record.slug}`);
 const row=rows.find((r)=>r.slug===record.slug);assert(row);
 for(const issue of record.issues){
  assert(row.unresolved.some((u)=>JSON.stringify(u)===JSON.stringify(issue.recordedIssue)),`Question no longer matches open issue: ${issue.id}`);
  for(const context of issue.contexts){
   const match=/^body\.(\d+)\.paragraphs\.(\d+)$/.exec(context.field);assert(match,`Unsupported question field: ${context.field}`);
   const text:string=article.body[Number(match[1])]?.paragraphs[Number(match[2])];
   assert.equal(text,context.text,`Question context changed: ${issue.id}`);
   assert.equal(hash(text),context.sha256,`Question context hash changed: ${issue.id}`);contexts++;
  }
 }
}
for(const record of provenance.records){
 const article=bySlug.get(record.slug);assert(article);
 const row=rows.find((r)=>r.slug===record.slug);assert(row);
 assert(row.provenanceIssues?.some((i)=>JSON.stringify(i)===JSON.stringify(record.recordedIssue)),`Provenance issue changed: ${record.id}`);
 // Packet serialization represents absent optional metadata as null.
 for(const [key,value] of Object.entries(record.currentMetadata))assert.deepEqual((article as unknown as Record<string, unknown>)[key]??null,value,`Provenance context changed: ${record.id}/${key}`);
}
const pendingWording=rows.filter((r)=>!r.proofreading.startsWith('reviewed-'));
assert.deepEqual(pendingWording.map((r)=>r.slug).sort(),wording.records.map((r)=>r.slug).sort(),'Owner packet does not cover the current wording backlog');
const openProvenance=rows.flatMap((r)=>(r.provenanceIssues??[]).filter((i)=>i.status!=='resolved').map((i)=>({slug:r.slug,id:i.id})));
assert.equal(openProvenance.length,provenance.records.length,'Provenance packet coverage changed');
const remaining=rows.filter((r)=>!verified(r.identity)||!verified(r.datesAndProvenance)||!r.proofreading.startsWith('reviewed-')).map((r)=>{
 const article=bySlug.get(r.slug);assert(article);
 const source=preservation.records.find((p)=>p.slug===r.slug);
 return {number:r.number,slug:r.slug,title:article.title,url:`https://zeauddinahmed.com/articles/${r.slug}`,
  identityPending:!verified(r.identity),datePending:!verified(r.datesAndProvenance),wordingPending:!r.proofreading.startsWith('reviewed-'),
  ownerWordingIds:wording.records.find((p)=>p.slug===r.slug)?.issues.map((i)=>i.id)??[],
  ownerProvenanceIds:provenance.records.filter((p)=>p.slug===r.slug).map((p)=>p.id),
  primarySourceUrl:article.originalUrl,sourceOutcome:source?.status??'no-retained-primary-url',
  candidatePublisherUrl:r.publisherAnchorCandidateEvidence?.candidateUrl??null,
  rejectedLeadEvidence:r.rejectedSourceLeadEvidence??null,
  nextEvidenceNeeded:[...(!verified(r.identity)?['Attributable full publisher text or equivalent primary record; a headline or HTTP200 alone is insufficient.']:[]),...(!verified(r.datesAndProvenance)?['Explicit publication date and edition context; do not infer online date from print/snapshot date.']:[]),...(!r.proofreading.startsWith('reviewed-')?['Owner response to the linked wording IDs; preserve current wording until resolved.']:[])]};
});
const report={generatedAt:new Date().toISOString(),ledgerSha256:hash(fs.readFileSync(`${dir}/ledger.json`,'utf8')),
 scope:'Current actionable backlog, not an approval or a substitute for source review. Historical reports remain immutable. No review statuses, wording, dates or source URLs changed.',
 counts:{articles:articles.length,identityPending:remaining.filter((r)=>r.identityPending).length,datePending:remaining.filter((r)=>r.datePending).length,wordingArticles:pendingWording.length,wordingDecisions:wording.records.reduce((n,r)=>n+r.issues.length,0),provenanceDecisions:openProvenance.length,ownerQuestionContextsVerified:contexts,sourceCapturesPending:preservation.pendingCapture,capturedCatalogArticles:preservation.preserved,primarySourcesUnavailable:preservation.records.filter((r)=>r.status==='article_not_visible').length,articlesWithoutPrimaryUrl:articles.filter(a=>!a.originalUrl).length},
 ownerPackets:{wording:'owner-decision-packet-current.md',provenance:'owner-provenance-decision-packet-258.md',allCurrentQuestionContextsMatch:true},
 completionProven:false,remainingRecords:remaining};
fs.writeFileSync(`${dir}/completion-backlog.json`,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report.counts));
