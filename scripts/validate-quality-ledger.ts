import type { QualityLedger, Baseline } from './quality-report-types';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {articles} from '../lib/articles';
import {consolidatedArticles} from '../lib/consolidated-articles';
const directory='reports/catalog-quality-2026-12';
const ledger=JSON.parse(fs.readFileSync(directory+'/ledger.json','utf8')) as QualityLedger;
const baseline=JSON.parse(fs.readFileSync(directory+'/'+ledger.baseline,'utf8')) as Baseline;
const baselineSlugs=new Set<string>(baseline.records.map((r)=>r.slug));
assert.equal(baselineSlugs.size,baseline.counts.articles,'Immutable baseline identity count changed');
for(const slug of baselineSlugs)assert(ledger.records.some((r)=>r.slug===slug),'Baseline ledger record lost '+slug);
const addedRows=ledger.records.filter((r)=>!baselineSlugs.has(r.slug));
for(const row of addedRows)assert(row.addedAfterBaseline&&row.intakeEvidence?.checkpoint,'New records need explicit intake evidence '+row.slug);
const activeRows=ledger.records.filter((r)=>!consolidatedArticles[r.slug]);
assert.equal(activeRows.length,articles.length,'Every current catalog entry needs a ledger row');
assert.equal(new Set(ledger.records.map((r)=>r.slug)).size,ledger.records.length,'Duplicate ledger identity');
for(const [alias,target] of Object.entries(consolidatedArticles))assert(ledger.records.some((r)=>r.slug===alias&&r.consolidatedInto===target),'Consolidation evidence missing '+alias);
// Recovered source candidates cannot disappear behind a complete canonical census.
const intakeCandidates=ledger.intakeCandidates??[];
assert(Array.isArray(intakeCandidates),'Intake candidate ledger must be an array');
assert.equal(new Set(intakeCandidates.map((c)=>c.id)).size,intakeCandidates.length,'Duplicate intake candidate');
for(const candidate of intakeCandidates){
 assert(candidate.id&&['pending','added','rejected'].includes(candidate.status),'Invalid intake candidate');
 assert(/^[a-z0-9-]+\.json$/.test(candidate.checkpoint)&&fs.existsSync(directory+'/'+candidate.checkpoint),'Intake candidate evidence missing '+candidate.id);
 if(candidate.status==='added')assert(articles.some(a=>a.slug===candidate.canonicalSlug),'Resolved intake has no canonical article '+candidate.id);
 if(candidate.status==='rejected')assert(candidate.resolutionNotes,'Rejected intake needs a reason '+candidate.id);
}
const pendingIntakes=intakeCandidates.filter((c)=>c.status==='pending').length;
let paragraphs=0,reviewed=0,corrected=0;
for(const a of articles){
 const r=ledger.records.find((r)=>r.slug===a.slug);assert(r,'Missing '+a.slug);
 const fields=a.body.flatMap((s,si)=>s.paragraphs.map((p,pi)=>({field:`body.${si}.paragraphs.${pi}`,sha256:createHash('sha256').update(p).digest('hex')})));
 assert.equal(r.paragraphCount,fields.length,'Paragraph count drift '+a.slug);
 for(const evidence of r.reviewedParagraphs)assert(fields.some(f=>f.field===evidence.field&&f.sha256===evidence.sha256),'Stale paragraph review '+a.slug+'/'+evidence.field);
 if(r.proofreading.startsWith('reviewed-')){
  assert.deepEqual(r.reviewedParagraphs,fields,'Incomplete paragraph review '+a.slug);
  assert(r.proofreadingEvidence?.titleAndCaptionReviewed,'Title/caption evidence missing '+a.slug);
  assert(r.proofreadingEvidence?.reviewedAt,'Review timestamp missing '+a.slug);
  const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
  if(r.proofreadingEvidence.titleSha256)assert.equal(r.proofreadingEvidence.titleSha256,hash(a.title),'Reviewed title drift '+a.slug);
  if(r.proofreadingEvidence.captionSha256)assert.equal(r.proofreadingEvidence.captionSha256,hash(a.heroCaption),'Reviewed caption drift '+a.slug);
  for(const h of r.proofreadingEvidence.headings??[])assert.equal(h.sha256,hash(a.body[h.section]?.heading??''),'Reviewed heading drift '+a.slug);
  assert.equal(r.unresolved.length,0,'Unresolved wording cannot be marked reviewed '+a.slug);
  if(r.proofreading==='reviewed-corrected'){assert(r.changes.length>0,'Corrections need exact before/after evidence');corrected++;}
  reviewed++;paragraphs+=fields.length;
 }
}
const verified=(status:string)=>['verified','verified-with-documented-unknowns'].includes(status);
const tracks=Object.fromEntries(['identity','datesAndProvenance','sourceAvailability','seo'].map(track=>[track,{verified:activeRows.filter((r)=>verified(r[track as 'identity' | 'datesAndProvenance' | 'sourceAvailability' | 'seo'])).length,remaining:activeRows.filter((r)=>!verified(r[track as 'identity' | 'datesAndProvenance' | 'sourceAvailability' | 'seo'])).length}]));
const unresolvedProvenanceIssues=activeRows.flatMap((r)=>r.provenanceIssues??[]).filter((issue)=>issue.status!=='resolved').length;
const summary={articles:articles.length,retainedBaselineRecords:baselineSlugs.size,addedAfterBaseline:addedRows.length,totalLedgerRecords:ledger.records.length,consolidated:Object.keys(consolidatedArticles).length,freshlyProofread:reviewed,corrected,reviewedParagraphs:paragraphs,remaining:articles.length-reviewed,tracks,unresolvedProvenanceIssues,pendingIntakes,complete:pendingIntakes===0&&reviewed===articles.length&&Object.values(tracks).every(track=>track.remaining===0)&&unresolvedProvenanceIssues===0};
fs.writeFileSync(directory+'/progress.json',JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary));
if(process.argv.includes('--require-complete'))assert(summary.complete,'Audit has required work remaining');
