import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
import {retrieveSources} from '../server/archive-assistant';
import {handleArchiveSearch} from '../server/archive-search';
const fixture=JSON.parse(fs.readFileSync('reports/search-answer-quality/evaluation-set.json','utf8'));
const expansion=JSON.parse(fs.readFileSync('reports/phase4/questions.json','utf8'));
fixture.cases.push(...expansion,...JSON.parse(fs.readFileSync('reports/phase5/questions.json','utf8')));fixture.cases.push(...JSON.parse(fs.readFileSync('reports/phase6/questions.json','utf8')));fixture.cases.push(...JSON.parse(fs.readFileSync('reports/phase7/questions.json','utf8')));fixture.cases.push(...JSON.parse(fs.readFileSync('reports/phase8/questions.json','utf8')));fixture.version=7;
const checks=[];const times:number[]=[];
for(const c of fixture.cases){
 const started=performance.now(),found=retrieveSources(c.question).sources;times.push(performance.now()-started);
 const ids=found.map(s=>s.slug);let archiveIds:string[]=[];
 if(c.archiveQuery){const params=new URLSearchParams({q:c.archiveQuery});if(c.year)params.set('year',c.year);archiveIds=(await (await handleArchiveSearch(new Request('https://zeauddinahmed.com/api/archive-search?'+params))).json() as {slugs?: string[]}).slugs??[];}
 checks.push({id:c.id,kind:c.kind,question:c.question,assistantTop3:ids,assistantPass:c.kind==='unsupported'?ids.length===0:c.relevant.some((s:string)=>ids.includes(s)),exclusionsPass:!(c.excluded??[]).some((s:string)=>ids.includes(s)),assistantTop1:c.relevant.includes(ids[0]),archiveTop3:archiveIds.slice(0,3),archivePass:!c.archiveQuery?null:c.relevant.some((s:string)=>archiveIds.slice(0,3).includes(s))});
}
const positives=checks.filter(c=>c.kind==='positive'),negatives=checks.filter(c=>c.kind==='unsupported');
const archive=checks.filter(c=>c.archivePass!==null);
const report={verifiedAt:new Date().toISOString(),setVersion:fixture.version,cases:checks.length,positiveCases:positives.length,unsupportedCases:negatives.length,assistantRecallAt3:positives.filter(c=>c.assistantPass).length/positives.length,assistantHitAt1:positives.filter(c=>c.assistantTop1).length/positives.length,archiveRecallAt3:archive.filter(c=>c.archivePass).length/archive.length,exclusionFailures:checks.filter(c=>!c.exclusionsPass).length,unsupportedAbstention:negatives.filter(c=>c.assistantPass).length/negatives.length,latency:{coldMs:times[0],warmP95Ms:times.slice(1).sort((a,b)=>a-b)[Math.floor((times.length-2)*.95)]},checks};
const out=process.argv.find(a=>a.startsWith('--output='))?.slice(9);if(out)fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...report,checks:checks.filter(c=>!c.assistantPass||!c.exclusionsPass||c.archivePass===false)},null,2));
if(process.argv.includes('--check')&&(report.assistantRecallAt3<1||report.archiveRecallAt3<1||report.unsupportedAbstention<1||report.exclusionFailures))process.exitCode=1;
