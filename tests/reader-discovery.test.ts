import test from 'node:test';
import assert from 'node:assert/strict';
import {parseLookup} from '../lib/discovery';
import {priorities} from '../lib/reader-insights';
import {proofHints} from '../lib/editorial-review';
test('mixed spelling, literal phrases and exclusions stay distinct',()=>{
 assert.equal(parseLookup('byank দুর্নিতি').text,'ব্যাংক দুর্নীতি');
 assert.equal(parseLookup('টাকার দাম কমে যাওয়া').text,'অবমূল্যায়ন');
 assert.equal(parseLookup('"byank" -bank').text,'byank');
 assert.deepEqual(parseLookup('byank -bank').exclude,['bank']);
});
test('monthly priorities respect suppressed device rows',()=>{
 const row={page:'read/',metric:'broken',device:'mobile',count:9};
 assert.deepEqual(priorities([row,{...row,device:'desktop'},{...row,metric:'miss',count:10}]),[['উত্তর ও উদ্ধৃতি পরীক্ষা',10]]);
});
test('Bengali word boundary for double negatives',()=>{
 const flagged=(s:string)=>proofHints(s).some(h=>h.why==='দ্বৈত নাকরণ');
 assert.ok(!flagged('বর্ণনা করা হয়নি।'));
 assert.ok(flagged('না করা হয়নি।'));
});
