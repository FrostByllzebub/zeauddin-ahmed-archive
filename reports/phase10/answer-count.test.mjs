import {category,questionQueue} from './question-mix.mjs';
import {sampleFile} from './answer-count.mjs';
import {checkAnswer} from './check-answer.mjs';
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

const source={id:1,title:'শিরোনাম',date:'১ মে',publication:'সংবাদ',slug:'test',anchor:'p-1-1',excerpt:'একটি কথা। আরেকটি কথা।'};
const catalog=new Map([['test',{title:source.title,publication:source.publication,publishedDateLabel:source.date,body:[{paragraphs:[source.excerpt]}]}]]);
const line='শিরোনাম (১ মে)-এ লেখা আছে: “একটি কথা।” [1]';
const verify=(answer,sources=[source])=>checkAnswer({answer,sources},catalog).support;
test('Check every line including attribution, citation number and original wording',()=>{
 assert.equal(verify(line),true);
 assert.equal(verify(line+'\n\n'+line.replace('একটি','আরেকটি')),true);
 for(const invalid of [line+' unsupported',line+'\n\nunsupported',line+'\n\n'+line,line.replace('মে','জুন'),line.replace('একটি','অন্য'),line.replace('[1]','[2]')]){
  assert.equal(verify(invalid),false);
 }
});
test('Reject ambiguous IDs, broken paragraph links and misleading source data',()=>{
 assert.equal(verify(line,[source,source]),false);
 for(const changes of [{anchor:'p-1-2'},{slug:'wrong'},{excerpt:'একটি কথা। ভুল।'},{publication:'ভুল'}]){
  assert.equal(verify(line,[{...source,...changes}]),false);
 }
});

test('Rotate positive prompts, retaining targets and excluding attempted questions',()=>{
 const queue=questionQueue(new Set());
 assert.equal(new Set(queue.map(q=>q.id)).size,queue.length);
 assert.equal(new Set(queue.map(q=>digest(q.question))).size,queue.length);
 assert.ok(queue.every(q=>q.kind==='positive'&&q.relevant.length&&sampleFile.test(q.id+'.json')));
 assert.equal(new Set(queue.slice(0,5).map(q=>category(q.question))).size,5);
 const tried=new Set(queue.slice(0,4).map(q=>q.question));
 const next=questionQueue(tried);
 assert.equal(next.length,queue.length-4);
 assert.ok(next.every(q=>!tried.has(q.question)));
 assert.equal(new Set(next.slice(0,5).map(q=>category(q.question))).size,5);
 assert.equal(sampleFile.test('baseline.json'),false);
});

test('Sampler stops immediately on unavailable, quota and unknown errors without making live requests',async()=>{
 const {spawnSync}=await import('node:child_process');
 const sampler=new URL('./sample-live.mjs',import.meta.url).href;
 const script=`
  import fs from 'node:fs';
  import assert from 'node:assert/strict';
  const load=fs.readFileSync;
  fs.readFileSync=(file,...args)=>String(file).endsWith('/live-progress.json')?'{"reports":[]}':load(file,...args);
  fs.existsSync=()=>false;
  fs.mkdirSync=()=>{};
  fs.writeFileSync=()=>{};
  let calls=0;
  globalThis.fetch=async()=>{
   calls++;
   return {ok:true,json:async()=>({mode:'search',reason:calls===1?'insufficient_evidence':process.argv[1]})};
  };
  await import('${sampler}');
  assert.equal(calls,2);
 `;
 for(const reason of ['unavailable','limit','provider','not_connected','context_limit','unknown']){
  const result=spawnSync(process.execPath,['--input-type=module','-e',script,reason],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
 }
});

test('Accept an original line break inside a quotation without relaxing exact support',()=>{
 const excerpt='সরকার পরিবর্তনে \nজনগণের মধ্যে আশা ছিল।';
 const actual={...source,excerpt};
 const records=new Map([['test',{...catalog.get('test'),body:[{paragraphs:[excerpt]}]}]]);
 const quote=line.replace('একটি কথা।',excerpt);
 const supported=answer=>checkAnswer({answer,sources:[actual]},records).support;
 assert.equal(supported(quote),true);
 for(const changed of [quote.replace('\n',''),quote.replace('\n','\n\n'),quote.replace('আশা','ভরসা'),quote.replace('[1]','[2]'),quote.replace('মে','জুন'),quote+'\nঅন্য কথা।']){
  assert.equal(supported(changed),false);
 }
});
