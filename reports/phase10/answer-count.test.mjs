import test from 'node:test';
import assert from 'node:assert/strict';
import {budgetFor,digest,classify,reviewed} from './answer-count.mjs';
const reply={answer:'এক দুই',mode:'ai',sources:[{id:1}]};
const row={id:'eight-1',question:'এক?',reply};
test('Exclude repeated questions, repeated answers, search and missing evidence',()=>{
 const attempts=[row,{...row,reply:{...reply,answer:'different'}},{question:'two',reply:{...reply,answer:' এক   দুই '}},{question:'three',reply:{...reply,mode:'search'}},{question:'four',reply:{...reply,sources:[],answer:'new'}},{question:'five'}];
 assert.deepEqual(classify(attempts,new Set(),new Set()).unique,[row]);
});
test('Both rolling limits and total apply',()=>{
 assert.equal(budgetFor([1,2,3,4],6,10),0);
 assert.equal(budgetFor(Array(16).fill(1),6,4000000),0);
 assert.equal(budgetFor([],149),1);
 assert.equal(budgetFor([],150),0);
 assert.equal(budgetFor([],6),4);
});
test('Require individual reason, matching answer and evidence for a pass',()=>{
 const r={id:row.id,question:row.question,digest:digest(reply.answer),verdict:'pass',reason:'Exact and relevant'};
 assert.ok(reviewed(r,row,true));
 assert.equal(reviewed(r,row,false),false);
 for(const change of [{reason:' '},{digest:'old'},{id:'other'},{question:'other'},{verdict:'pending'}])assert.equal(reviewed({...r,...change},row,true),false);
});
