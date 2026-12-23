import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {articles} from '../lib/articles';
import {searchTokens} from '../lib/search-normalization';
import {checkArtifactSize} from './check-artifact-size';
const build=checkArtifactSize(),mb=1048576;
const cases=[1000,1250].map(count=>{
 const rows=Array.from({length:count},(_,i)=>({...articles[i%articles.length],slug:'fixture-'+i}));
 const index=new Map<string,number[]>();
 rows.forEach((a,i)=>{
  for(const term of new Set(searchTokens(a.title+' '+a.body.flatMap(b=>b.paragraphs).join(' ')))){
   if(!index.has(term))index.set(term,[]);
   index.get(term)!.push(i);
  }
 });
 for(const term of ['বাংলাদেশ','ব্যাংক','নির্বাচন'])assert(index.get(term)?.some(i=>i>=count/2));
 const extra=rows.slice(articles.length);
 // Per-entry compression avoids an unrealistically good ratio from repeated fixtures.
 const added=extra.reduce((n,row)=>n+gzipSync(JSON.stringify(row)).length,0);
 const worker=build.workerGzipBytes+added;
 const bytes=build.bytes+Buffer.byteLength(JSON.stringify(extra))+extra.length*(48+40+10)*1024;
 return {count,terms:index.size,postings:index.size?Array.from(index.values()).reduce((n,a)=>n+a.length,0):0,estimatedWorkerMiB:+(worker/mb).toFixed(2),estimatedPayloadMiB:+(bytes/mb).toFixed(2),warning:worker>8.55*mb||bytes>198*mb,overBudget:worker>9.5*mb||bytes>220*mb};
});
assert(cases.every(c=>c.estimatedWorkerMiB<8.55&&c.estimatedPayloadMiB<175),'Review capacity headroom before release');
assert(cases.every(c=>!c.overBudget),'Capacity projection exceeded deployment budget');
const result={build,cases,model:'In-memory search simulations. Forecast assumes 48 KiB per additional image, 40 KiB reserve for routing growth (no standalone RSC copies) and 10 KiB index per work. No synthetic publication.'};
fs.mkdirSync('output/capacity',{recursive:true});fs.writeFileSync('output/capacity/latest.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
