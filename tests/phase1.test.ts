import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {articles,editorialRecords} from '../lib/articles';
import {copyTen} from '../lib/phase-ten';
import ledger from '../reports/phase1/cleanup-ledger.json' with {type:'json'};
import series from '../lib/series.json' with {type:'json'};
import {subjects,topicNames} from '../lib/topics';
import {matchesEdition} from '../lib/editions';

test('every original and reading copy matches editorial review',()=>{
 const digest=(text:string[])=>createHash('sha256').update(text.join('\n\n')).digest('hex');
 for(const row of ledger) {
   assert.equal(digest(editorialRecords.find(a=>a.slug===row.slug)!.body[0].paragraphs),row.beforeSha256,row.slug);
   assert.equal(digest(copyTen(articles.find(a=>a.slug===row.slug)!,true).body[0].paragraphs),row.afterSha256,row.slug);
 }
});
test('subjects and series cover the complete catalog',()=>{
 assert.deepEqual(Object.keys(subjects).sort(),articles.map(a=>a.slug).sort());
 for(const {topics,keywords} of Object.values(subjects)){
   assert(topics.length>=1 && topics.length<=3 && topics.every(t=>topicNames.includes(t)));
   assert(keywords.length>=3 && keywords.length<=6);
 }
 assert.deepEqual(series.flat().sort(),articles.filter(a=>/\([০-৯]+\)$/.test(a.title)).map(a=>a.slug).sort());
 for(const group of series)group.forEach((slug,i)=>assert(articles.find(a=>a.slug===slug)!.title.endsWith('('+(i+1).toLocaleString('bn-BD')+')')));
});
test('edition year and publisher must belong to the same version',()=>{
 const a=articles.find(a=>a.slug==='2018-07-01-hyakarder-rajtb')!;
 assert(matchesEdition(a,'The Asian Age','2022'));
 assert(!matchesEdition(a,'The Asian Age','2018'));
 assert(matchesEdition(articles.find(a=>a.slug==='2023-03-09-imf-er-rin-o-shart')!,'সাম্প্রতিক দেশকাল','2023'));
});
