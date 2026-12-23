import test from 'node:test';
import assert from 'node:assert/strict';
import {lookupAlias,spellings,hints} from '../lib/lookup-eight';
import {translate,parseLookup} from '../lib/discovery';
import {isAssistantReply} from '../lib/assistant-policy';
import {articles} from '../lib/articles';
import {copyTen} from '../lib/phase-ten';
import report from '../reports/phase8/ledger.json' with {type:'json'};
import {createHash} from 'node:crypto';
for(const [raw,term] of Object.entries(spellings))test('lookup and literal safeguards · '+raw,()=>{
 assert.equal(translate(' '+raw.toUpperCase()+' '),term);
 assert.equal(lookupAlias('“'+raw+'”'),undefined);
 assert.equal(parseLookup('"'+raw+'"').text,raw);
 assert.equal(lookupAlias('-'+raw),undefined);
 assert(hints(raw).length<=4);
});
test('reading audit evidence is reproducible for the audited cohort',()=>{
 for(const row of report.ledger){
 const a=articles.find(a=>a.slug===row.slug);assert(a);
 assert.equal(createHash('sha256').update(JSON.stringify([a.title,copyTen(a,true).body])).digest('hex'),row.hash,row.slug);
 }
});
test('assistant refuses mismatched passage numbers',()=>{
 const r={mode:'ai',answer:'উদ্ধৃতি [2]',searchUrl:'/archive?q=a',sources:[{id:1,slug:'article',title:'a',date:'b',publication:'c',excerpt:'d'}]};
 assert.equal(isAssistantReply(r),false);
 assert.equal(isAssistantReply({...r,answer:'উদ্ধৃতি [1]'}),true);
 assert.equal(isAssistantReply({...r,sources:[...r.sources,...r.sources]}),false);
});
