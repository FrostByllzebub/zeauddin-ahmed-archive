import test from 'node:test';
import assert from 'node:assert/strict';
import {focus,span,within,evidence,aliases} from '../lib/comparison';
import {engagementRow} from '../lib/engage';
import {comparison} from '../server/reading-evidence';
import {assistantQuery} from '../lib/assistant-query';
import {parseShelf} from '../lib/shelf';
for(const [english,bn] of aliases)test('cross-language comparison · '+english,()=>{
 assert.equal(focus('COMPARE '+english.toUpperCase()+' over time?'),bn);
 assert.deepEqual(evidence(['শিরোনাম।','আলোচনা। '+bn+' নিয়ে কথা।'],english),[{i:1,text:bn+' নিয়ে কথা।'}]);
 assert.deepEqual(evidence(['নমুনা।'],english),[]);
});
test('exact date intersections',()=>{
 assert(within('2023-01-01',['2021','2023'],'2023-01-01','2023-01-01'));
 assert(!within('2022-01-01',['2021','2023'],'',''));
 assert(!within('2023-02-01',[],'','2023-01-31'));
 assert.deepEqual(span([1,2,3,4,5]),[1,3,5]);assert.deepEqual(span([1,2]),[1,2]);
});
test('no invented supporting passages',()=>{
 assert.deepEqual(evidence(['বাংলাদেশ। ব্যাংক।'],'বাংলাদেশ ব্যাংক'),[]);
 assert.deepEqual(evidence(['আমি।'],'?'),[]);
});
test('private history scale and invalid rows',()=>{
 const history=Array.from({length:1251},(_,i)=>({slug:'a-'+i,progress:1}));
 assert.equal(parseShelf(JSON.stringify({history})).history.length,1250);
 assert.equal(parseShelf('{"history":[{"slug":"../","progress":1}]}').history.length,0);
});
test('aggregate events forbid arbitrary context',()=>{
 for(const event of ['bookDownload','compareRead']){
 const data={event,slug:'',device:'mobile'};
 assert(engagementRow(data,()=>false));assert.equal(engagementRow({...data,slug:'my-search'},()=>true),null);
 }
});
test('dated English comparison preserves requested scope',()=>{
 const range=comparison('Compare nirbachon from 2018 to 2026');
 assert.equal(range?.start,2018);assert.equal(range?.end,2026);
 assert.deepEqual(assistantQuery(range!.subject).terms,['নির্বাচন']);
});
