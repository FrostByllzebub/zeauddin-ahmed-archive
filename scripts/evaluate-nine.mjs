import assert from 'node:assert/strict';
import {articles} from '../lib/articles.ts';
import {evidence,focus,aliases}  from '../lib/comparison.ts';
import {normalizeSearchText as norm} from '../lib/search-normalization.ts';
import fs from 'node:fs';
let tail=0;const samples=[];
for(const a of articles){
 if(a.publicationStatus==='unpublished')continue;
 const p=a.body.flatMap(b=>b.paragraphs);
 const pair=p.flatMap((t,i)=>t.split(/[।?!]/u).map(s=>({i,words:norm(s).split(' ').filter(w=>w.length>=4)}))).find(v=>v.words.length>=4);
 if(!pair)continue;
 const q=pair.words.slice(0,3).join(' ');
 const hits=evidence(p,q);
 assert(hits.some(h=>h.i===pair.i&&p[h.i].includes(h.text)),a.slug);
 assert.equal(evidence(p,'unrelatedxyz '+q).length,0);
 const last=p.findLastIndex(t=>/[\u0980-\u09ff]{4,}/.test(t));
 if(last>=0){
 const suffix=norm(p[last]).split(' ').filter(w=>w.length>3).at(-1);
 if(suffix){assert(evidence(p,suffix).some(h=>h.i===last&&p[last].includes(h.text)),a.slug);tail++;}
 }
 samples.push([a.slug,pair.i,q]);
}
for(const [k,v] of aliases)assert.equal(focus('compare '+k+' over time'),v);
assert(samples.length>=480&&tail>=470);console.log("Closing paragraphs",tail);
const result={scope:'Extractive matching and absent-term controls, no live model calls',matched:samples.length,declined:samples.length,aliases:aliases.size,samples};
console.log(result.matched,result.declined,result.aliases);
if(process.argv.includes('--write'))fs.writeFileSync('reports/phase9/evaluation.json',JSON.stringify(result,null,2)+'\n');
