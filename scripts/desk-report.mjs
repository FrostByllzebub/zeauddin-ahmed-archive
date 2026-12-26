import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {articles} from '../lib/articles.ts';
import {normalizeSearchText} from '../lib/search-normalization.ts';
import {checkArtifactSize} from './check-artifact-size.ts';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const pending=read('reports/phase8/review.json');
const index=read('public/source-preservation-status.json');
const counts=new Map(),titles=new Set(),pairs=new Set();
for(const a of articles){
 const title=normalizeSearchText(a.title);titles.add(title);
 const words=normalizeSearchText(a.body.flatMap(s=>s.paragraphs).join(' ')).split(' ');
 const hits=new Map();
 for(let i=0;i+12<=words.length;i+=12){
  const key=words.slice(i,i+12).join(' ');
  const other=counts.get(key);
  if(other&&other!==a.slug)hits.set(other,(hits.get(other)||0)+1);
  counts.set(key,a.slug);
 }
 for(const [other,n] of hits)if(n>=3)pairs.add([other,a.slug].sort().join(' '));
}
function run(file,...args){
 const r=spawnSync(process.execPath,['--import','./scripts/register-typescript.mjs',file,...args],{encoding:'utf8',timeout:180000});
 if(r.status!==0)throw Error('Check failed: '+file);
 return r.stdout;
}
const capacity=checkArtifactSize();
const quality=JSON.parse(run('scripts/evaluate-search-quality.ts','--check'));
const assets=fs.existsSync('preservation/manifest.json')?JSON.parse(run('scripts/validate-source-preservation.mjs').split('Source preservation passed: ')[1]).assetsVerified:null;
const runs=spawnSync('gh',['run','list','--repo','FrostByllzebub/zeauddin-ahmed-archive','--branch','main','--limit','60','--json','workflowName,conclusion,createdAt,url,headSha'],{encoding:'utf8',timeout:25000});
const jobs=runs.status===0?JSON.parse(runs.stdout).filter(x=>x.conclusion):[];
const status=re=>{const j=jobs.find(x=>re.test(x.workflowName));return j?j.conclusion+' · '+j.createdAt+' · '+j.headSha.slice(0,7):'—';};
const sitemap=fs.readFileSync('public/sitemap.xml','utf8');
const queue=fs.existsSync('../discovery-private/queue.json')?read('../discovery-private/queue.json'):null;
const projections=fs.existsSync('output/capacity/latest.json')?read('output/capacity/latest.json').cases:[];
const media=read('lib/reading-stats.json');
run('scripts/covers13.mjs');
const covers=read('output/desk/covers.json');
const gaps=articles.filter(a=>a.publicationStatus!=='unpublished').flatMap(a=>{
 const issues=[...(covers.issues.find(row=>row.slug===a.slug)?.issues||[])],record=index.records.find(r=>r.slug===a.slug);
 if(media.find(r=>r.slug===a.slug)?.cover==='default')issues.push('প্রতীকী প্রচ্ছদ বাকি');
 if(!a.publication||!a.publishedAt||a.publishedDateLabel.includes('অনির্দিষ্ট'))issues.push('প্রকাশনার তথ্য');
 if(!record?.pdf||!record?.screenshot)issues.push('প্রকাশকের সংরক্ষিত কপি দেখুন');
 return issues.length?[{slug:a.slug,issues}]:[];
});
const auditPath='reports/phase10/live-progress.json';
const audit=fs.existsSync(auditPath)?JSON.parse(fs.readFileSync(auditPath,'utf8')):null;
const report={
 'প্রচ্ছদ পরীক্ষা / আলাদা ছবি / দেখে নিন':covers.count+' / '+covers.distinct+' / '+covers.issues.length,
 'সহায়ক পর্যালোচনা (সংরক্ষিত হিসাব)':audit?audit.reviewed+' / '+audit.target+' · প্রসঙ্গ প্রয়োজন '+audit.summary.needsContext:'—',
 'উদ্ধৃতি ও অনুচ্ছেদ':fs.existsSync('reports/phase11/paragraphs.json')?'নিবন্ধিত · প্রকাশের আগে যাচাই আবশ্যক':'—',
 'সম্পাদকীয় সিদ্ধান্ত':'উৎস যাচাই স্থগিত · ফেসবুক সংযুক্তি ৩টি অমীমাংসিত',
 'গত সাত দিনে প্রকাশিত':articles.filter(a=>a.publicationStatus!=='unpublished'&&Date.now()-Date.parse(a.publishedAt)>=0&&Date.now()-Date.parse(a.publishedAt)<604800000).length,
 'সম্ভাব্য মিল':pairs.size,
 'প্রকাশনার তথ্য অসম্পূর্ণ':articles.filter(a=>!a.publication||!a.publishedAt||a.publishedDateLabel.includes('অনির্দিষ্ট')).length,
 'পিডিএফ বা স্ক্রিনশট অনুপস্থিত':index.records.filter(r=>!r.pdf||!r.screenshot).length,
 'প্রকাশযোগ্য বই':read('lib/reading-editions.json').books.length,
 'সম্ভাব্য আকার (MiB)':projections.map(c=>c.count+' → '+c.estimatedPayloadMiB).join(' · ')||'—',
 'নতুন লেখার পর্যালোচনা বাকি':queue?.pending.length??'—',
 'সর্বশেষ অনুসন্ধান':queue?.checkedAt??'—',
 'উৎসের অবস্থা':queue?.health.map(h=>h.source+' '+h.status).join(' · ')??'—',
 'প্রতিবেদন':new Date().toISOString(),
 'ভাষা পর্যালোচনা বাকি':Object.values(pending).flat().length,
 'আগের প্রকাশনা যাচাই':'স্থগিত',
 'ফেসবুকের অপ্রাপ্য সংযুক্তি':3,
 'প্রকাশিত লেখা':articles.filter(a=>a.publicationStatus!=='unpublished').length,
 'অপ্রকাশিত':articles.filter(a=>a.publicationStatus==='unpublished').length,
 'একই শিরোনাম':articles.length-titles.size,
 'সম্ভাব্য পাঠের মিল':pairs.size,
 'সাইটম্যাপে অনুপস্থিত':articles.filter(a=>!sitemap.includes('/articles/'+a.slug+'</loc>')).length,
 'সংরক্ষিত মূল ও অতিরিক্ত সংস্করণ':index.capturedPrimarySources+' + '+index.capturedAdditionalPublications,
 'সংরক্ষণের অপেক্ষায়':index.pendingCapture,
 'ফাইল যাচাই':assets??'—',
 'প্রকাশ্য পিডিএফ / স্ক্রিনশট':index.records.filter(a=>a.pdf).length+' / '+index.records.filter(a=>a.screenshot).length,
 'খোঁজ ও সহকারী পরীক্ষার সংখ্যা':quality.cases,
 'প্রথম তিন ফলে সাফল্য (খোঁজ / সহকারী)':quality.archiveRecallAt3*100+'% / '+quality.assistantRecallAt3*100+'%',
 'সার্ভার / মোট (MiB)':capacity.workerGzipMebibytes+' / '+capacity.mebibytes,
 'ব্যাকআপ ও পুনরুদ্ধার':status(/backup/i),
 'সাইট পর্যবেক্ষণ':status(/monitor/i),
 'ব্রাউজার ও প্রবেশগম্যতা':status(/validat|browser|quality|archive ci/i)
};
fs.mkdirSync('output/desk',{recursive:true});
fs.writeFileSync('output/desk/report.json',JSON.stringify({format:'desk-v3',report,gaps,pending,pairs:[...pairs]},null,2));
console.log(report);
