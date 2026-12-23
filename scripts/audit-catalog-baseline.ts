import type { PriorSpellingReport } from './quality-report-types';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { articles } from '../lib/articles';
import { searchTokens } from '../lib/search-normalization';
import { matchingRecordIndexes, type SearchShard } from '../lib/archive-search';
import { legacyArticleSlugs } from '../lib/articleRedirects';
import { publicationArtifacts } from './publication-artifacts';

// A baseline is immutable. Rerunning must not replace review decisions or evidence.
const directory = 'reports/catalog-quality-2026-12';
const target = path.join(directory, 'baseline.json');
if (fs.existsSync(target)) throw new Error('Baseline already exists; retain it and create a separate progress checkpoint.');
const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const previous = JSON.parse(fs.readFileSync('reports/bengali-spelling-review.json', 'utf8')) as PriorSpellingReport;
const priorBySlug = new Map(previous.records.map((r) => [r.slug, r]));
const artifacts = publicationArtifacts();
const artifactDrift = [...artifacts].filter(([file, content]) => !fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== content).map(([file]) => file);
const groups = (key: (a: typeof articles[number]) => string) => {
 const m = new Map<string, string[]>();
 for (const a of articles) { const k=key(a); if(k) m.set(k,[...(m.get(k)??[]),a.slug]); }
 return [...m].filter(([,slugs])=>slugs.length>1).map(([value,slugs])=>({value,slugs}));
};
const queries = ['বাংলাদেশ ব্যাংক','বাংলাদেশ ব্যাং','ইসরাইল','ইসরায়েল','ইসলামী ব্যাংক','ইসলামি ব্যাংক','২০২৬','2026','মুক্তিযুদ্ধ','রবীন্দ্রনাথ','হুতি','রোহিঙ্গা','ভিসা নীতি','টাঁকশাল','টাকশাল','জিয়াউদ্দীন','জিয়াউদ্দীন','কাউয়া','কাওয়্যা','অর্থনীতি','পোশাক','পেঁয়াজ','অস্তিত্বহীনশব্দপরীক্ষা'];
const shards=[...artifacts].filter(([p])=>p.startsWith('public/search-shards/')).map(([,s])=>JSON.parse(s) as SearchShard);
const search=queries.map(query=>{
 const actual=shards.flatMap(shard=>matchingRecordIndexes(shard,query).map(i=>shard.records[i].slug)).sort();
 const tokens=searchTokens(query);
 const expected=articles.filter(a=>{const terms=searchTokens([a.title,a.author,a.publication,...a.body.flatMap(s=>[s.heading??'',...s.paragraphs])].join(' '));return tokens.every(q=>terms.some(t=>t.startsWith(q)));}).map(a=>a.slug).sort();
 return {query,matches:actual.length,indexMatchesCurrentPrefixContract:JSON.stringify(actual)===JSON.stringify(expected),slugs:actual};
});
const records=articles.map((a,index)=>{
 const prior=priorBySlug.get(a.slug);
 const paragraphs=a.body.flatMap(s=>s.paragraphs);
 return {number:index+1,slug:a.slug,title:a.title,url:'https://zeauddinahmed.com/articles/'+a.slug,publication:a.publication,publishedAt:a.publishedAt,publishedDateLabel:a.publishedDateLabel,publicationStatus:a.publicationStatus??'published',originalUrl:a.originalUrl,paragraphCount:paragraphs.length,textSha256:hash({title:a.title,heroCaption:a.heroCaption,body:a.body}),catalogSha256:hash(a),
 priorReview:prior?{number:prior.number,status:prior.status,reviewedSha256:prior.reviewedSha256??null,uncertain:prior.uncertain??[],preservedAmbiguities:prior.preservedAmbiguities??[],notes:prior.reviewNotes??[],hashContract:'Historical hash algorithm not yet reconciled; this is evidence, not a fresh certification.'}:null,
 integrity:{validDate:/^\d{4}-\d{2}-\d{2}$/.test(a.publishedAt)&&!Number.isNaN(Date.parse(a.publishedAt)),sourcePresent:!!a.originalUrl,heroPresent:fs.existsSync('public'+a.heroImage),paragraphsNonempty:paragraphs.every(p=>p.trim().length>0)},
 review:{identity:'pending',datesAndProvenance:'pending',sourceAvailability:'pending',proofreading:'pending',seo:'pending',reviewedParagraphs:[],changes:[],unresolved:[]}};
});
const baseline={format:1,createdAt:new Date().toISOString(),commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),scope:'All catalog entries; spelling and punctuation only for article text. No factual or stylistic rewriting.',counts:{articles:articles.length,paragraphs:records.reduce((n,r)=>n+r.paragraphCount,0),priorReviewRecords:records.filter(r=>r.priorReview).length,newToHistoricalLedger:records.filter(r=>!r.priorReview).length},artifactDrift,duplicateTitles:groups(a=>a.title.normalize('NFC').trim()),duplicateBodies:groups(a=>a.body.flatMap(s=>s.paragraphs).join(' ').replace(/\s+/g,' ').trim()),sharedOriginalUrls:groups(a=>a.originalUrl),redirectProblems:Object.entries(legacyArticleSlugs).filter(([alias,canonical])=>alias===canonical||!articles.some(a=>a.slug===canonical)||articles.some(a=>a.slug===alias)),search,records};
fs.mkdirSync(directory,{recursive:true});
fs.writeFileSync(target,JSON.stringify(baseline,null,2)+'\n');
fs.writeFileSync(path.join(directory,'ledger.json'),JSON.stringify({format:1,baseline:'baseline.json',owner:'archive editorial maintainer',records:records.map(({number,slug,title,url,textSha256,paragraphCount,review})=>({number,slug,title,url,baselineTextSha256:textSha256,paragraphCount,...review}))},null,2)+'\n');
console.log(JSON.stringify({...baseline.counts,artifactDrift,duplicateTitleGroups:baseline.duplicateTitles.length,duplicateBodyGroups:baseline.duplicateBodies.length,sharedOriginalUrlGroups:baseline.sharedOriginalUrls.length,redirectProblems:baseline.redirectProblems.length,integrityFailures:records.filter(r=>Object.values(r.integrity).some(v=>!v)).map(r=>({slug:r.slug,...r.integrity})),search:search.map(({query,matches,indexMatchesCurrentPrefixContract})=>({query,matches,indexMatchesCurrentPrefixContract}))},null,2));
