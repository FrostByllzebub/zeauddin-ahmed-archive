import test from 'node:test';
import assert from 'node:assert/strict';
import {articles} from '../lib/articles';
import {passageEvidence,nearWord} from '../lib/passage15';
import {intakeFlags} from '../scripts/intake15';
import {definitions} from '../lib/terms15';
test('rank passages, keep phrase order and original section anchors',()=>{
 const body=[{paragraphs:['ব্যাংক।']},{paragraphs:['খেলাপি ঋণ একটি সমস্যা।','ঋণ খেলাপি।']}];
 assert.deepEqual(passageEvidence('fixture','',body,'“খেলাপি ঋণ”').ids,['p-2-1']);
 assert.deepEqual(passageEvidence('fixture','',body,'মহাকাশ').ids,[]);
 assert.ok(nearWord('রাজস্ব','রাজস্'));assert.equal(definitions.length,6);
});
test('intake flags contact, punctuation and duplicate manuscripts without changing text',()=>{
 const a=articles[0],copy={...a,slug:'copy-test',body:[...a.body,{...a.body[0],paragraphs:['a@example.org','ভুল।।']}]};
 const before=JSON.stringify(copy);
 const flags=intakeFlags([a,copy]).map(x=>x.reason);
 for(const code of ['byline-or-contact','punctuation','overlap'])assert.ok(flags.includes(code));
 assert.equal(JSON.stringify(copy),before);
});
