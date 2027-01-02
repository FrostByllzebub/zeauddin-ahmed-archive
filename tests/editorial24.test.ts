import assert from 'node:assert/strict';
import test from 'node:test';
import {correctionReason,issueId,priority,readResolutions,reviewManuscript,screenManuscript,type QualityIssue} from '../lib/editorial24';
import {reviewByteLimit,reviewPacket} from '../lib/review-twelve';

const issue:QualityIssue={kind:'body',slug:'synthetic',paragraph:2,other:'',revision:'a'.repeat(64)};
const at='2026-12-30T01:00:00.000Z';
const decision={id:issueId(issue),status:'dismissed',at};
const file=(...entries:unknown[])=>JSON.stringify({format:'quality-24',entries});
const journal=file(decision);

test('risk ordering separates possibly identifying content from punctuation and recommendations',()=>{
 assert.equal(priority('body'),'জরুরি');
 assert.equal(priority('duplicate'),'জরুরি');
 assert.equal(priority('punctuation'),'সাধারণ');
 assert.equal(priority('weak'),'ঐচ্ছিক');
});
test('a reviewed flag can be restored, confirmed and reopened with its existing history',()=>{
 const entries=[decision,{...decision,status:'confirmed'},{...decision,status:'suggested'}];
 assert.deepEqual(readResolutions(file(...entries),[issue]),entries);
});
test('another paragraph, issue type or linked column never inherits a dismissal',()=>{
 for(const variant of [{paragraph:3},{kind:'links' as const},{other:'another'},{slug:'different'}])
  assert.deepEqual(readResolutions(journal,[{...issue,...variant}]),[]);
});
test('a new text revision brings a dismissed flag back for review',()=>{
 assert.deepEqual(readResolutions(journal,[{...issue,revision:'b'.repeat(64)}]),[]);
});
test('old unversioned flags cannot silently skip a check',()=>{
 const old={...issue,revision:''};
 assert.deepEqual(readResolutions(file({...decision,id:issueId(old)}),[old]),[]);
});
test('status imports reject foreign formats and invalid actions, including prototype names',()=>{
 assert.throws(()=>readResolutions('{"entries":[]}',[issue]));
 for(const status of ['constructor','__proto__','invalid',3])assert.throws(()=>readResolutions(file({...decision,status}),[issue]));
});
test('corrupted time data invalidates an entire import',()=>{
 assert.throws(()=>readResolutions(file(decision,{...decision,at:'not-a-date'}),[issue]));
});
test('only documented decision fields survive import',()=>{
 assert.deepEqual(readResolutions(file({...decision,manuscript:'private'}),[issue]),[decision]);
});
test('manuscript check locates a standalone title even after date and formatting',()=>{
 assert.deepEqual(screenManuscript('আজ শুক্রবার\r\n“কী হলো?”\r\n\r\nমূল পাঠ।','কী হলো?'),[{paragraph:1,kind:'heading'}]);
});
test('the same words inside a sentence do not count as a duplicated heading',()=>{
 assert.deepEqual(screenManuscript('এই লেখার শিরোনাম নিয়ে কথা বলি।','লেখার শিরোনাম'),[]);
});
test('both spellings of the name and explicit byline labels flag once per paragraph',()=>{
 const rows=screenManuscript('জিয়াউদ্দীন আহমেদ\nজিয়াউদ্দিন আহমেদ\n\nলেখকঃ জিয়াউদ্দীন আহমেদ','');
 assert.deepEqual(rows,[{paragraph:1,kind:'byline'},{paragraph:2,kind:'byline'}]);
});
test('phone and email footers are flagged without leaking their values into warning data',()=>{
 assert.deepEqual(screenManuscript('লেখা।\n\n+৮৮০১৭১২-৩৪৫৬৭৮\n\nsample@example.com',''),[
  {paragraph:2,kind:'contact'},{paragraph:3,kind:'contact'}
 ]);
});
test('publication links are detected anywhere including bare and formatted domains',()=>{
 for(const text of ['https://example.com/news','[প্রকাশনা](https://example.org/opinion)','www.example.bd/path','মূল লিংক example.net/news'])
  assert.deepEqual(screenManuscript(text+'\n\nমূল লেখা।\n\nশেষ।',''),[{paragraph:1,kind:'url'}]);
});
test('legitimate mentions and empty submissions have no automatic flags',()=>{
 for(const body of ['','লেখক বলেন, দিনটি গুরুত্বপূর্ণ।','জিয়াউদ্দীন আহমেদ একটি প্রবন্ধ লিখেছেন।'])assert.deepEqual(screenManuscript(body,''),[]);
});
test('keeping the original footer restores the contact warning on the text selected for export',()=>{
 const original=['মূল পাঠ।','sample@example.com'],draft=['মূল পাঠ।','শেষ।'];
 const pending=reviewManuscript(original,draft,{},'');
 assert.equal(pending.ready,false);assert.deepEqual(pending.screening,[]);
 const kept=reviewManuscript(original,draft,{1:false},'');
 assert.equal(kept.ready,true);assert.deepEqual(kept.review,original);
 assert.deepEqual(kept.screening,[{paragraph:2,kind:'contact'}]);
 const revised=reviewManuscript(original,draft,{1:true},'');
 assert.equal(revised.ready,true);assert.deepEqual(revised.review,draft);assert.deepEqual(revised.screening,[]);
});
test('paragraph reasons override common comments and blanks cannot count as reasons',()=>{
 assert.equal(correctionReason(' বানান ','যতি'),'বানান');
 assert.equal(correctionReason('  ',' যতি '),'যতি');
 assert.equal(correctionReason('  '),'');
});
test('proposal decisions preserve legacy files and new reasons while rejecting invalid data',()=>{
 const source=[{slug:issue.slug,notes:[{kind:'review',paragraph:2,before:'old',context:'example',proposed:'new'}]}];
 const approved={id:'synthetic:2:0',action:'accept',after:'new',at};
 const read=(reason?:unknown)=>reviewPacket(JSON.stringify({source,entries:[{...approved,reason}]}),new Set([issue.slug]));
 assert.deepEqual(read().entries,[approved]);
 assert.equal(read('বানান').entries[0].reason,'বানান');
 for(const invalid of ['  ','x'.repeat(501),[],54])assert.throws(()=>read(invalid));
});
test('a Bengali decision at the file byte limit reopens and the next character is rejected',async()=>{
 const known=new Set([issue.slug]);
 const source=[{slug:issue.slug,notes:[{kind:'review',paragraph:2,before:'old',context:'example',proposed:'new'}]}];
 const packet=(reason:string,padding='')=>JSON.stringify({source,padding,entries:[{id:'synthetic:2:0',action:'accept',after:'new',at,reason}]});
 const padding=' '.repeat(reviewByteLimit-Buffer.byteLength(packet('ক')));
 const file=new Blob([packet('ক',padding)]);
 assert.equal(file.size,reviewByteLimit);
 assert.equal(reviewPacket(await file.text(),known).entries[0].reason,'ক');
 const larger=packet('কখ',padding);
 assert.ok(larger.length<=reviewByteLimit);
 assert.throws(()=>reviewPacket(larger,known),RangeError);
});
